import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { prisma } from './prisma'
import { normalizeEmail } from './credentials'

/**
 * Empreinte factice, comparée quand aucun compte ne correspond.
 *
 * Sans elle, une adresse inconnue renvoie immédiatement et une adresse connue
 * attend le calcul bcrypt : l'écart de temps suffit à trier une liste
 * d'adresses en deux, sans jamais deviner un seul mot de passe. Le coût 12
 * reproduit celui des empreintes réelles.
 */
const DECOY_HASH = '$2a$12$Ukj24aFTxw8F6awgkXpC8uPc1uTpA.YAEt5Ug94kwSGJ0gEI22EtO'

/**
 * Ralentissement progressif par COMPTE.
 *
 * Le plafond du middleware compte par adresse IP : il n'arrete pas une
 * attaque repartie sur des centaines de machines contre un seul compte.
 * Ici chaque echec sur une meme adresse ajoute un delai, ce qui rend le
 * dictionnaire impraticable.
 *
 * Un delai plutot qu'un verrouillage, deliberement : verrouiller donnerait a
 * n'importe qui le moyen d'exclure un utilisateur de son compte en echouant
 * volontairement. Un utilisateur legitime qui se trompe une ou deux fois ne
 * remarque rien.
 */
const FAILURE_WINDOW_MS = 15 * 60 * 1000
const DELAY_STEP_MS = 250
const DELAY_MAX_MS = 3000
const echecs = new Map<string, { count: number; last: number }>()

function penalite(email: string): number {
  const e = echecs.get(email)
  if (!e || Date.now() - e.last > FAILURE_WINDOW_MS) {
    echecs.delete(email)
    return 0
  }
  return Math.min(e.count * DELAY_STEP_MS, DELAY_MAX_MS)
}

function noterEchec(email: string): void {
  // Meme borne que le limiteur de debit : la table ne doit pas devenir
  // elle-meme un moyen d'epuiser la memoire.
  if (echecs.size > 5000) echecs.clear()
  const e = echecs.get(email)
  const frais = !e || Date.now() - e.last > FAILURE_WINDOW_MS
  echecs.set(email, { count: frais ? 1 : e.count + 1, last: Date.now() })
}

export const authOptions: NextAuthOptions = {
  session: {
    strategy: 'jwt',
    // Une session volée (poste partagé, sauvegarde de navigateur) cesse
    // d'ouvrir le compte au bout de trente jours.
    maxAge: 30 * 24 * 60 * 60,
  },
  // Les cookies next-auth sont déjà httpOnly, secure et sameSite=lax en
  // production ; on ne redéclare rien pour ne pas affaiblir ces valeurs.
  pages: { signIn: '/login' },
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Mot de passe', type: 'password' },
      },
      async authorize(credentials) {
        const email = normalizeEmail(credentials?.email)
        const password = credentials?.password
        // bcrypt n'utilise que les 72 premiers octets : au-delà, c'est du
        // calcul offert à qui envoie un très long mot de passe.
        if (!email || typeof password !== 'string' || password.length > 72) return null

        const user = await prisma.user.findUnique({ where: { email } })

        // Comparaison exécutée dans TOUS les cas, y compris compte inexistant
        // ou inscrit via un fournisseur externe : le temps de réponse ne doit
        // pas dépendre de l'existence du compte.
        const attente = penalite(email)
        if (attente > 0) await new Promise((r) => setTimeout(r, attente))

        const valid = await bcrypt.compare(password, user?.password ?? DECOY_HASH)
        if (!user?.password || !valid) {
          noterEchec(email)
          return null
        }
        echecs.delete(email)

        return { id: user.id, email: user.email, name: user.name, image: user.image }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.id = user.id
      return token
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string
      }
      return session
    },
  },
}
