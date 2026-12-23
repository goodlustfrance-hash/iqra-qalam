import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { rateLimit, clientKey } from '@/lib/rate-limit'

/**
 * Garde-fou d'entrée des routes API.
 *
 * Il ne fait PAS d'autorisation : chaque route vérifie déjà la session côté
 * serveur, et c'est là que ça doit rester. Un contrôle d'accès placé dans le
 * middleware repose sur l'hypothèse que le middleware est toujours exécuté —
 * hypothèse qui est tombée avec CVE-2025-29927, où un simple en-tête le
 * court-circuitait. Ici le middleware ne fait que limiter le débit et bloquer
 * les appels venus d'un autre site : le contourner ne donne accès à rien.
 */

interface Budget {
  /** Requêtes autorisées par fenêtre. */
  limit: number
  windowMs: number
  /** Refuser les appels dont le navigateur annonce une origine tierce. */
  sameOriginOnly?: boolean
}

const MINUTE = 60_000

// Les plafonds sont calés sur l'usage réel de l'application, pas sur un chiffre
// rond : une page de lecture précharge la synthèse de chaque mot survolé, d'où
// un budget vocal large, alors qu'une inscription légitime est rare.
const BUDGETS: [RegExp, Budget][] = [
  // Chaque appel consomme des jetons facturés chez le fournisseur d'IA.
  [/^\/api\/islam-chat/, { limit: 20, windowMs: 5 * MINUTE, sameOriginOnly: true }],
  // Traduction d'un prêche en direct : un segment toutes les quelques secondes
  // pendant une demi-heure. Le débit est soutenu mais régulier — le plafond
  // laisse passer un appareil qui écoute, pas une boucle qui vide le quota d'IA.
  [/^\/api\/khoutba-translate/, { limit: 40, windowMs: MINUTE, sameOriginOnly: true }],
  // Lecture à voix haute de ces mêmes sous-titres : au plus un appel par
  // phrase traduite, facturé au caractère chez Google Cloud.
  [/^\/api\/khoutba-speak/, { limit: 40, windowMs: MINUTE, sameOriginOnly: true }],
  // Chaque appel est une synthèse Azure facturée au caractère.
  [/^\/api\/tts-edge/, { limit: 240, windowMs: MINUTE, sameOriginOnly: true }],
  // Création de comptes en masse.
  [/^\/api\/register/, { limit: 5, windowMs: 60 * MINUTE }],
  // Essais de mots de passe : le coût d'une attaque par dictionnaire doit
  // devenir prohibitif bien avant qu'elle n'aboutisse.
  [/^\/api\/auth\/(callback|signin)\/credentials/, { limit: 10, windowMs: 10 * MINUTE }],
  // Filet général sur le reste de l'API.
  [/^\/api\//, { limit: 300, windowMs: MINUTE }],
]

function budgetFor(pathname: string): Budget | null {
  for (const [pattern, budget] of BUDGETS) {
    if (pattern.test(pathname)) return budget
  }
  return null
}

/**
 * Vrai seulement si le navigateur affirme que l'appel vient d'un AUTRE site.
 *
 * L'absence d'indication laisse passer : un client hors navigateur n'en envoie
 * aucune, et la bloquer casserait les anciens Safari sans rien empêcher — le
 * plafond de débit couvre ce cas. Ce contrôle vise ce que le débit ne couvre
 * pas : un site tiers qui ferait appeler nos routes payantes par ses visiteurs.
 */
function isCrossSite(req: NextRequest): boolean {
  const fetchSite = req.headers.get('sec-fetch-site')
  if (fetchSite) return fetchSite === 'cross-site'

  const origin = req.headers.get('origin') || req.headers.get('referer')
  if (!origin) return false
  try {
    return new URL(origin).host !== req.nextUrl.host
  } catch {
    return true
  }
}

/**
 * Une requete qui modifie l'etat.
 *
 * Ces methodes ne peuvent pas etre declenchees par un simple lien ou une
 * image : les exiger meme origine ferme la falsification de requete sans
 * gener la navigation ni les redirections OAuth, qui sont des GET.
 */
const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  const budget = budgetFor(pathname)
  if (!budget) return NextResponse.next()

  // Toute ecriture doit venir de l'application elle-meme.
  //
  // La verification de session ne suffit pas : le navigateur joint le cookie
  // a une requete partie d'un autre site. Un formulaire tiers en
  // Content-Type: text/plain, dont le corps est du JSON valide, echappe au
  // controle preliminaire CORS et arrive intact — req.json() le lit sans
  // regarder le type declare. La cible etait reelle : POST /api/bookmarks,
  // PUT /api/preferences, DELETE /api/memorization.
  const mutating = MUTATING.has(req.method)

  if ((budget.sameOriginOnly || mutating) && isCrossSite(req)) {
    return NextResponse.json(
      { error: 'Origine non autorisée', code: 'cross_origin' },
      { status: 403 }
    )
  }

  const { ok, remaining, retryAfter } = rateLimit(
    `${pathname.split('/').slice(0, 4).join('/')}:${clientKey(req)}`,
    budget.limit,
    budget.windowMs
  )

  if (!ok) {
    return NextResponse.json(
      { error: 'Trop de requêtes, réessaie dans un instant.', code: 'rate_limited' },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } }
    )
  }

  // On retire l'en-tête qui permettait de se faire passer pour une
  // sous-requête interne de Next et de sauter le middleware (CVE-2025-29927).
  // La version installée le corrige déjà ; le retirer coûte un test et couvre
  // le jour où une dépendance réintroduirait le comportement.
  const headers = new Headers(req.headers)
  headers.delete('x-middleware-subrequest')

  const res = NextResponse.next({ request: { headers } })
  res.headers.set('X-RateLimit-Remaining', String(remaining))
  return res
}

export const config = {
  matcher: ['/api/:path*'],
}
