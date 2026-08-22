/**
 * Limiteur de débit à fenêtre glissante, en mémoire.
 *
 * Portée réelle : une instance de fonction. Sur Vercel les instances sont
 * éphémères et réparties par région, donc ce compteur ne garantit pas un
 * plafond global — il rend simplement une inondation naïve coûteuse et lente
 * là où elle était gratuite et instantanée. Pour un plafond strict il faudrait
 * un compteur partagé (Vercel KV / Upstash) : l'interface ci-dessous est
 * volontairement réduite à `check()` pour que la substitution ne touche
 * qu'un fichier.
 */

export interface RateLimitResult {
  ok: boolean
  /** Requêtes restantes dans la fenêtre courante. */
  remaining: number
  /** Secondes à attendre avant la prochaine tentative autorisée. */
  retryAfter: number
}

interface Window {
  /** Horodatages des requêtes encore dans la fenêtre. */
  hits: number[]
}

const buckets = new Map<string, Window>()

// Sans plafond, un attaquant qui fait varier son IP ferait grossir la Map
// jusqu'à saturer la mémoire de l'instance : la limite deviendrait elle-même
// le vecteur de déni de service.
const MAX_BUCKETS = 10_000

function sweep(now: number, windowMs: number): void {
  for (const [key, w] of buckets) {
    if (w.hits.length === 0 || now - w.hits[w.hits.length - 1] > windowMs) {
      buckets.delete(key)
    }
  }
}

export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now()

  if (buckets.size > MAX_BUCKETS) sweep(now, windowMs)
  if (buckets.size > MAX_BUCKETS) buckets.clear()

  const w = buckets.get(key) ?? { hits: [] }
  // Fenêtre glissante : on écarte les coups sortis de la fenêtre plutôt que de
  // remettre un compteur à zéro à heure fixe — sinon deux rafales à cheval sur
  // la bascule laissent passer le double du plafond.
  const cutoff = now - windowMs
  const hits = w.hits.filter((t) => t > cutoff)

  if (hits.length >= limit) {
    buckets.set(key, { hits })
    const retryAfter = Math.max(1, Math.ceil((hits[0] + windowMs - now) / 1000))
    return { ok: false, remaining: 0, retryAfter }
  }

  hits.push(now)
  buckets.set(key, { hits })
  return { ok: true, remaining: limit - hits.length, retryAfter: 0 }
}

/**
 * Identifie l'appelant. Sur Vercel, `x-forwarded-for` est réécrit par le proxy
 * de bordure : le premier élément est l'IP réelle du client et ne peut pas
 * être usurpé par un en-tête envoyé à la main.
 */
export function clientKey(req: Request): string {
  const fwd = req.headers.get('x-forwarded-for')
  if (fwd) return fwd.split(',')[0].trim()
  return req.headers.get('x-real-ip') || 'anonyme'
}
