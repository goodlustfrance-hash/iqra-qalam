import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import {
  normalizeEmail, isValidEmail, passwordProblem, cleanName,
} from '@/lib/credentials'
import { jsonBody } from '@/lib/validate'

export async function POST(req: Request) {
  try {
    const body = await jsonBody(req)
    if (!body) {
      return NextResponse.json({ error: 'Requête invalide' }, { status: 400 })
    }

    const email = normalizeEmail(body.email)
    if (!isValidEmail(email)) {
      return NextResponse.json({ error: 'Adresse e-mail invalide' }, { status: 400 })
    }

    const problem = passwordProblem(body.password)
    if (problem) {
      return NextResponse.json({ error: problem }, { status: 400 })
    }
    // passwordProblem a deja rejete tout ce qui n'est pas une chaine ; ce
    // cast le redit au verificateur de types, qui ne suit pas la fonction.
    const password = body.password as string

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      // Cette réponse révèle qu'un compte existe pour cette adresse. C'est
      // assumé : sans envoi d'e-mail de confirmation, la masquer rendrait le
      // formulaire inutilisable. Le plafond de 5 inscriptions par heure et par
      // IP (middleware) empêche d'en faire un outil d'énumération de masse.
      return NextResponse.json({ error: 'Cet email est déjà utilisé' }, { status: 409 })
    }

    // Coût 12 plutôt que 10 : environ quatre fois plus long à casser hors
    // ligne si la base fuitait, pour un délai encore imperceptible ici.
    const hashed = await bcrypt.hash(password, 12)
    const user = await prisma.user.create({
      data: { email, name: cleanName(body.name), password: hashed },
    })

    return NextResponse.json({ id: user.id, email: user.email, name: user.name })
  } catch (err) {
    // Le détail part dans les journaux, jamais dans la réponse : un message
    // d'erreur de base de données renseigne un attaquant sur le schéma.
    console.error('Register error:', err)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
