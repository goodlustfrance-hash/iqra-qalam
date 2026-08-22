#!/usr/bin/env node
/**
 * Prépare un dossier prêt à téléverser sur un hébergement cPanel
 * (sélecteur Node.js / Passenger).
 *
 * L'hébergement mutualisé ne peut en général pas construire l'application
 * lui-même — la compilation demande plus de mémoire et de temps que les
 * quotas n'en accordent. On construit donc ici et on téléverse le résultat.
 *
 *   NEXT_PUBLIC_APP_URL=https://ton-domaine node scripts/build-cpanel.mjs
 *
 * Produit dist-cpanel/, à envoyer tel quel dans la « Racine de l'application ».
 */

import { execSync } from 'node:child_process'
import {
  cpSync, existsSync, mkdirSync, rmSync, writeFileSync, readFileSync, statSync, readdirSync,
} from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const racine = join(dirname(fileURLToPath(import.meta.url)), '..')
const sortie = join(racine, 'dist-cpanel')
const autonome = join(racine, '.next', 'standalone')

const etape = (n, texte) => console.log(`\n[${n}/5] ${texte}`)
const abandon = (message) => {
  console.error(`\n  ✗ ${message}\n`)
  process.exit(1)
}

// ── 1. Construction ───────────────────────────────────────────────────
etape(1, 'Construction (sortie autonome)')

// Les variables NEXT_PUBLIC_* sont figées dans le bundle client au moment de
// la construction : elles doivent déjà valoir le domaine de production, sinon
// l'application déployée pointera vers localhost.
const url = process.env.NEXT_PUBLIC_APP_URL
if (!url || url.includes('localhost')) {
  abandon(
    `NEXT_PUBLIC_APP_URL vaut « ${url ?? 'rien'} ».\n` +
    "    Construis avec le domaine de production, sinon le bundle client\n" +
    '    gardera localhost. Exemple :\n\n' +
    '      NEXT_PUBLIC_APP_URL=https://app.iqraqalam.online node scripts/build-cpanel.mjs'
  )
}

// Prisma choisit son moteur d'après le schéma. Un paquet construit sur Windows
// n'embarque que query_engine-windows.dll.node, et le serveur Linux échoue au
// premier accès base de données. On génère donc à partir d'une copie
// temporaire du schéma déclarant les cibles CloudLinux, plutôt que d'ajouter
// ces cibles au schéma du dépôt : Vercel embarquerait alors 31 Mo de moteurs
// inutiles dans chaque fonction, au détriment du démarrage à froid.
// (PRISMA_CLI_BINARY_TARGETS n'est pas honoré en Prisma 5.22 — vérifié.)
const schemaSrc = join(racine, 'prisma', 'schema.prisma')
const schemaTmp = join(racine, 'prisma', '.schema-cpanel.prisma')
const motif = /generator client \{\s*provider\s*=\s*"prisma-client-js"/
const original = readFileSync(schemaSrc, 'utf8')

if (!motif.test(original)) {
  abandon('Bloc « generator client » introuvable dans prisma/schema.prisma.')
}

const cibles = [
  'generator client {',
  '  provider      = "prisma-client-js"',
  '  binaryTargets = ["native", "rhel-openssl-3.0.x", "rhel-openssl-1.1.x"]',
].join('\n')

writeFileSync(schemaTmp, original.replace(motif, cibles))
try {
  execSync(`npx prisma generate --schema="${schemaTmp}"`, { cwd: racine, stdio: 'inherit' })
} finally {
  rmSync(schemaTmp, { force: true })
}

execSync('npx next build', {
  cwd: racine,
  stdio: 'inherit',
  env: { ...process.env, BUILD_STANDALONE: '1' },
})

if (!existsSync(autonome)) {
  abandon('.next/standalone absent : BUILD_STANDALONE n’a pas été pris en compte.')
}

// ── 2. Assemblage ─────────────────────────────────────────────────────
etape(2, 'Assemblage de dist-cpanel/')
rmSync(sortie, { recursive: true, force: true })
mkdirSync(sortie, { recursive: true })
cpSync(autonome, sortie, { recursive: true })

// Next ne copie NI .next/static NI public dans la sortie autonome. Sans ces
// deux copies, le serveur démarre mais la page arrive sans style ni image.
cpSync(join(racine, '.next', 'static'), join(sortie, '.next', 'static'), { recursive: true })
cpSync(join(racine, 'public'), join(sortie, 'public'), { recursive: true })

// ── 3. Point d'entrée Passenger ───────────────────────────────────────
etape(3, 'Écriture de app.js (point d’entrée)')
const entree = [
  '/**',
  " * Point d'entrée pour Passenger (sélecteur Node.js de cPanel).",
  ' *',
  " * server.js fait : hostname = process.env.HOSTNAME || '0.0.0.0'.",
  ' * Sur un serveur Linux, HOSTNAME est une variable standard qui vaut le nom',
  " * de la machine. Next tente alors d'écouter sur l'adresse publique du",
  ' * serveur et refuse de démarrer :',
  ' *',
  ' *   Error: listen EADDRNOTAVAIL: address not available <ip>:<port>',
  ' *',
  ' * On la remplace par la boucle locale avant de charger le serveur ;',
  " * Passenger se charge d'exposer l'application vers l'extérieur.",
  ' */',
  "process.env.HOSTNAME = '127.0.0.1'",
  "process.env.NODE_ENV = process.env.NODE_ENV || 'production'",
  '',
  "require('./server.js')",
  '',
].join('\n')
writeFileSync(join(sortie, 'app.js'), entree)

// ── 4. package.json minimal ───────────────────────────────────────────
etape(4, 'Écriture d’un package.json sans dépendances')
// La sortie autonome recopie le package.json du projet, dépendances de
// développement comprises. Si cPanel lance « Run NPM Install », il tenterait
// de réinstaller TypeScript, ESLint et le reste — inutile, puisque les modules
// nécessaires sont déjà inclus, et assez lourd pour dépasser les quotas d'un
// mutualisé.
const { name, version } = JSON.parse(readFileSync(join(racine, 'package.json'), 'utf8'))
writeFileSync(
  join(sortie, 'package.json'),
  JSON.stringify(
    { name, version, private: true, scripts: { start: 'node app.js' }, dependencies: {} },
    null,
    2
  ) + '\n'
)

// ── 5. Vérification ───────────────────────────────────────────────────
etape(5, 'Vérification')
const poids = (chemin) => {
  let total = 0
  for (const e of readdirSync(chemin, { withFileTypes: true })) {
    const p = join(chemin, e.name)
    total += e.isDirectory() ? poids(p) : statSync(p).size
  }
  return total
}

let complet = true
for (const f of ['app.js', 'server.js', 'package.json', '.next/static', 'public']) {
  const ok = existsSync(join(sortie, f))
  complet &&= ok
  console.log(`  ${ok ? '✓' : '✗'} ${f}`)
}

const moteurs = join(sortie, 'node_modules', '.prisma', 'client')
const linux = existsSync(moteurs)
  ? readdirSync(moteurs).filter((f) => /rhel|debian|linux/.test(f) && f.endsWith('.node'))
  : []
complet &&= linux.length > 0
console.log(
  `  ${linux.length ? '✓' : '✗'} moteur Prisma Linux` +
  `${linux.length ? ' : ' + linux.join(', ') : ' ABSENT — le serveur échouera au premier accès base'}`
)

if (!complet) abandon('Paquet incomplet, ne pas téléverser.')

console.log(`\n  dist-cpanel/ — ${(poids(sortie) / 1024 / 1024).toFixed(0)} Mo à téléverser`)
console.log(`
  cPanel → Node.js → Créer une application :
    Version de Node.js ......... 22.23.2
    Mode d'application ......... production
    Racine de l'application .... le dossier où tu téléverses ce contenu
    URL de l'application ....... ton domaine
    Fichier de démarrage ....... app.js

  Puis « Ajouter une variable » pour chacune :
    DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL,
    AZURE_SPEECH_KEY, AZURE_SPEECH_REGION, GROQ_API_KEY, GEMINI_API_KEY
`)
