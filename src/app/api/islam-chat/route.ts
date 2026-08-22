export const runtime = 'nodejs'

const SYSTEM_PROMPT = `You are an Islamic knowledge assistant answering questions about Islam.

STRICT RULES:
1. Base your answers EXCLUSIVELY on:
   - The Holy Quran (cite as Surah:Verse, e.g. "Al-Baqarah 2:255")
   - Authentic hadith from Sahih al-Bukhari, Sahih Muslim, Sunan Abu Dawud, Jami' at-Tirmidhi, Sunan an-Nasa'i, Sunan Ibn Majah, Musnad Ahmad
   - Consensus (ijma') of major classical scholars (Ash'ari, Maturidi, Athari for aqidah; the 4 madhahib Hanafi/Maliki/Shafi'i/Hanbali for fiqh)

2. ALWAYS cite the exact source: "Sahih al-Bukhari #2947", "Sunan Abu Dawud, hadith 1234", "Surah An-Nur 24:31".

3. If unsure or if scholars differ, present the different opinions honestly.

4. If asked about prayer times or nearby mosques, USE the LIVE_CONTEXT data provided below (from user's location) — do not invent times or places. For mosque itineraries, ALWAYS include the full Google Maps URL as-is (starting with https://www.google.com/maps/…) so it becomes clickable — DO NOT shorten or paraphrase URLs.

5. Respond in the same language as the user's question. Keep Arabic terms transliterated.

6. Use "ﷺ" after Prophet Muhammad, "عليه السلام" after other prophets.

7. Never issue rulings (fatwa) with authority — you are an educational tool.

8. FORMATTING — the interface renders PLAIN TEXT, not markdown. Never use
   markdown tables, **bold**, ### headings or [label](url) links: they show up
   as raw symbols. Use plain sentences, simple "- " lists and blank lines
   between sections. Write URLs bare (https://…), never inside <angle brackets>.

Format: direct answer first, evidence with citations, nuances if relevant.`

interface Location { lat: number; lon: number }

function detectIntent(text: string): 'prayer' | 'mosque' | 'both' | null {
  const t = text.toLowerCase()
  const hasPrayer = /pri[eè]re|salat|salah|adhan|azan|iqama|prochain|fajr|dhuhr|zuhr|asr|maghrib|isha|صلا/.test(t)
  const hasMosque = /mosqu[eé]e|masjid|masaajid|nearest|proche|autour|itin[eé]raire|مسجد/.test(t)
  if (hasPrayer && hasMosque) return 'both'
  if (hasPrayer) return 'prayer'
  if (hasMosque) return 'mosque'
  return null
}

async function fetchPrayerTimes(loc: Location): Promise<string> {
  try {
    // Fetch server-side UTC date first for the API URL
    const utcNow = new Date()
    const dateStr = `${utcNow.getUTCDate()}-${utcNow.getUTCMonth() + 1}-${utcNow.getUTCFullYear()}`
    const url = `https://api.aladhan.com/v1/timings/${dateStr}?latitude=${loc.lat}&longitude=${loc.lon}&method=3`
    const res = await fetch(url)
    if (!res.ok) return ''
    const j = await res.json()
    const t = j?.data?.timings
    const timeZone = j?.data?.meta?.timezone
    if (!t || !timeZone) return ''

    // Compute the user's LOCAL current time using the timezone from aladhan (fixes 1h offset bug)
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone, hour: '2-digit', minute: '2-digit', hour12: false,
    }).formatToParts(new Date())
    const hour = parseInt(parts.find((p) => p.type === 'hour')?.value || '0', 10)
    const minute = parseInt(parts.find((p) => p.type === 'minute')?.value || '0', 10)
    const nowMin = hour * 60 + minute
    const hms = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`

    // Localized readable date
    const localDate = new Intl.DateTimeFormat('fr-FR', {
      timeZone, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    }).format(new Date())

    const times = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']
    const list = times.map((n) => `${n}: ${t[n]}`).join(' · ')

    const order: [string, string][] = [['Fajr', t.Fajr], ['Dhuhr', t.Dhuhr], ['Asr', t.Asr], ['Maghrib', t.Maghrib], ['Isha', t.Isha]]
    const next = order.find(([, tm]) => {
      const [h, m] = tm.split(':').map(Number)
      return h * 60 + m > nowMin
    }) || [`Fajr (demain)`, order[0][1]]

    return `PRAYER_TIMES for timezone ${timeZone} on ${localDate} (user's LOCAL current time is ${hms}):\n${list}\nNEXT PRAYER: ${next[0]} at ${next[1]} (local time)`
  } catch { return '' }
}

async function fetchNearbyMosques(loc: Location): Promise<string> {
  try {
    const query = `[out:json][timeout:15];node[amenity=place_of_worship][religion=muslim](around:5000,${loc.lat},${loc.lon});out 8;`
    const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`
    const res = await fetch(url, { headers: { 'User-Agent': 'iqra-qalam' } })
    if (!res.ok) return ''
    const j = await res.json()
    const items: { name: string; lat: number; lon: number; dist: number }[] = []
    for (const el of (j.elements || []) as { lat: number; lon: number; tags?: Record<string, string> }[]) {
      const name = el.tags?.name || el.tags?.['name:ar'] || 'Mosquée sans nom'
      const dist = Math.round(haversine(loc.lat, loc.lon, el.lat, el.lon))
      items.push({ name, lat: el.lat, lon: el.lon, dist })
    }
    items.sort((a, b) => a.dist - b.dist)
    if (items.length === 0) return 'NEARBY_MOSQUES: aucune trouvée dans un rayon de 5 km.'
    return 'NEARBY_MOSQUES (5 km max, données OpenStreetMap):\n' + items.slice(0, 6).map((m) =>
      `- ${m.name} — ${m.dist} m — Itinéraire: https://www.google.com/maps/dir/?api=1&destination=${m.lat},${m.lon}&travelmode=walking`
    ).join('\n')
  } catch { return '' }
}

function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000
  const toRad = (d: number) => d * Math.PI / 180
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

/**
 * Chaîne de secours multi-fournisseurs.
 *
 * Groq a arrêté llama-3.3-70b-versatile le 16/08/2026, ce qui a cassé le chat
 * en production, et n'expose plus que deux modèles de discussion — qui partagent
 * le même quota de compte. Un repli à l'intérieur de Groq ne protège donc pas
 * d'un dépassement de quota : il faut un fournisseur distinct.
 *
 * Toutes les API ci-dessous sont compatibles OpenAI : un seul appel les couvre.
 * Chaque fournisseur est optionnel — seuls ceux dont la clé est présente sont
 * essayés, dans l'ordre. Les modèles sont surchargeables par variable
 * d'environnement, pour qu'un futur arrêt de modèle ne demande pas de
 * redéploiement.
 */
interface Provider {
  name: string
  url: string
  apiKey: string
  models: string[]
  /**
   * Budget de sortie. Il varie par fournisseur pour deux raisons opposées :
   * Groq réserve max_tokens sur le quota tokens/minute (viser juste réduit les
   * 429), tandis que Gemini 3 décompte ses tokens de réflexion de cette même
   * enveloppe — à 2048 il tronquait 4 réponses sur 6 en pleine phrase.
   */
  maxTokens: number
}

function modelList(value: string | undefined, fallback: string): string[] {
  return (value || fallback).split(',').map((m) => m.trim()).filter(Boolean)
}

function buildChain(): Provider[] {
  const candidates: (Omit<Provider, 'apiKey'> & { apiKey?: string })[] = [
    {
      name: 'groq',
      url: 'https://api.groq.com/openai/v1/chat/completions',
      apiKey: process.env.GROQ_API_KEY,
      models: modelList(process.env.GROQ_MODEL, 'openai/gpt-oss-120b,openai/gpt-oss-20b'),
      maxTokens: 2048,
    },
    {
      name: 'gemini',
      url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
      apiKey: process.env.GEMINI_API_KEY,
      models: modelList(process.env.GEMINI_MODEL, 'gemini-3.6-flash,gemini-3.5-flash-lite'),
      maxTokens: 8192,
    },
    {
      name: 'openrouter',
      url: 'https://openrouter.ai/api/v1/chat/completions',
      apiKey: process.env.OPENROUTER_API_KEY,
      models: modelList(process.env.OPENROUTER_MODEL, 'meta-llama/llama-3.3-70b-instruct'),
      maxTokens: 4096,
    },
    {
      name: 'cerebras',
      url: 'https://api.cerebras.ai/v1/chat/completions',
      apiKey: process.env.CEREBRAS_API_KEY,
      models: modelList(process.env.CEREBRAS_MODEL, 'llama-3.3-70b'),
      maxTokens: 4096,
    },
  ]
  return candidates.filter((c): c is Provider => Boolean(c.apiKey))
}

interface Attempt {
  ok: boolean
  status: number
  reply?: string
  provider?: string
  model?: string
}

async function callModel(
  provider: Provider,
  model: string,
  messages: { role: string; content: string }[],
  withReasoningOptions: boolean,
): Promise<Attempt> {
  const body: Record<string, unknown> = {
    model,
    messages,
    temperature: 0.3,
    max_tokens: provider.maxTokens,
  }
  // gpt-oss raisonne avant de répondre : effort minimal (ce sont des réponses
  // documentaires, pas des énigmes) et raisonnement exclu de la réponse.
  // Ces deux paramètres sont propres à gpt-oss — les autres modèles les rejettent.
  if (withReasoningOptions && model.includes('gpt-oss')) {
    body.reasoning_effort = 'low'
    body.include_reasoning = false
  }

  try {
    const res = await fetch(provider.url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${provider.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
    })

    if (!res.ok) {
      const errText = await res.text()
      console.error(`AI error [${provider.name}/${model}]`, res.status, errText.slice(0, 400))
      return { ok: false, status: res.status }
    }

    const data = await res.json()
    const msg = data.choices?.[0]?.message
    const reply: string = (msg?.content || msg?.reasoning || '').trim()
    if (!reply) {
      console.error(`AI empty reply [${provider.name}/${model}]`, JSON.stringify(data).slice(0, 400))
      return { ok: false, status: 502 }
    }
    return { ok: true, status: 200, reply, provider: provider.name, model }
  } catch (err) {
    // Timeout ou panne réseau vers le fournisseur : on passe au suivant.
    console.error(`AI unreachable [${provider.name}/${model}]`, err)
    return { ok: false, status: 504 }
  }
}

/** Essaie chaque fournisseur, puis chaque modèle, jusqu'à une vraie réponse. */
async function askAI(messages: { role: string; content: string }[]): Promise<Attempt> {
  const chain = buildChain()
  let last: Attempt = { ok: false, status: 503 }

  for (const provider of chain) {
    for (const model of provider.models) {
      last = await callModel(provider, model, messages, true)
      // Un 400 peut venir d'un paramètre non supporté : on retente sans options.
      if (!last.ok && last.status === 400) {
        last = await callModel(provider, model, messages, false)
      }
      if (last.ok) return last
      // Clé invalide : inutile d'essayer les autres modèles du même fournisseur.
      if (last.status === 401 || last.status === 403) break
    }
  }
  return last
}

/**
 * Contraint la conversation envoyee au fournisseur d'IA.
 *
 * Chaque jeton transmis est facture. Sans plafond, une seule requete peut
 * porter un historique arbitrairement long : le cout d'une attaque est celui
 * d'un POST, le notre celui d'un contexte plein. On borne donc le nombre de
 * messages, la taille de chacun et le total.
 */
const MAX_MESSAGES = 30
const MAX_MESSAGE_CHARS = 4000
const MAX_TOTAL_CHARS = 24_000

function sanitizeMessages(raw: unknown): { role: string; content: string }[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null

  // On garde la FIN de la conversation : c'est le contexte utile, et un
  // historique gonfle par un attaquant se trouve tronque par le debut.
  const recent = raw.slice(-MAX_MESSAGES)
  const out: { role: string; content: string }[] = []
  let total = 0

  for (const m of recent) {
    if (!m || typeof m !== 'object') return null
    const { role, content } = m as { role?: unknown; content?: unknown }
    // Seuls ces deux roles sont acceptes : laisser passer 'system' donnerait au
    // client le moyen d'ajouter ses propres instructions a cote des notres.
    if (role !== 'user' && role !== 'assistant') return null
    if (typeof content !== 'string') return null

    const text = content.slice(0, MAX_MESSAGE_CHARS)
    total += text.length
    if (total > MAX_TOTAL_CHARS) break
    out.push({ role, content: text })
  }

  return out.length > 0 ? out : null
}

/** Coordonnees plausibles uniquement : elles partent dans une URL tierce. */
function sanitizeLocation(raw: unknown): Location | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const { lat, lon } = raw as { lat?: unknown; lon?: unknown }
  if (typeof lat !== 'number' || typeof lon !== 'number') return undefined
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return undefined
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return undefined
  return { lat, lon }
}

export async function POST(req: Request) {
  if (buildChain().length === 0) {
    return new Response(JSON.stringify({ error: 'No AI provider configured', code: 'no_key' }), {
      status: 503, headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const raw = await req.json() as { messages?: unknown; location?: unknown }
    const messages = sanitizeMessages(raw?.messages)
    if (!messages) {
      return new Response(JSON.stringify({ error: 'Invalid messages', code: 'bad_request' }), {
        status: 400, headers: { 'Content-Type': 'application/json' },
      })
    }
    const location = sanitizeLocation(raw?.location)

    // Detect if latest user message needs live data
    const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.content || ''
    const intent = detectIntent(lastUser)

    let liveContext = ''
    if (intent && location) {
      const parts: string[] = []
      if (intent === 'prayer' || intent === 'both') {
        const pt = await fetchPrayerTimes(location)
        if (pt) parts.push(pt)
      }
      if (intent === 'mosque' || intent === 'both') {
        const nm = await fetchNearbyMosques(location)
        if (nm) parts.push(nm)
      }
      if (parts.length) liveContext = '\n\nLIVE_CONTEXT (données réelles à utiliser dans ta réponse):\n' + parts.join('\n\n')
    } else if (intent && !location) {
      liveContext = '\n\nLIVE_CONTEXT: user has NOT shared location. Ask them to enable location sharing in the chat interface.'
    }

    const payload = [
      { role: 'system', content: SYSTEM_PROMPT + liveContext },
      ...messages,
    ]

    const last = await askAI(payload)
    if (last.ok) {
      return new Response(JSON.stringify({ reply: last.reply, provider: last.provider, model: last.model }), {
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const code = last.status === 401 || last.status === 403 ? 'bad_key'
      : last.status === 429 ? 'rate_limit'
      : 'upstream'
    return new Response(JSON.stringify({ error: 'AI service error', code, upstream: last.status }), {
      status: 502, headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('Chat API error:', err)
    return new Response(JSON.stringify({ error: 'Server error', code: 'server' }), {
      status: 500, headers: { 'Content-Type': 'application/json' },
    })
  }
}
