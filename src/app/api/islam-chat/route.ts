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
 * Groq décommissionne régulièrement ses modèles (llama-3.3-70b-versatile a été
 * arrêté le 16/08/2026, ce qui a cassé le chat en production). On garde donc une
 * liste ordonnée : le premier modèle qui répond gagne. GROQ_MODEL permet de
 * changer de modèle depuis les variables d'environnement, sans redéploiement.
 */
const MODELS = (process.env.GROQ_MODEL || 'openai/gpt-oss-120b,openai/gpt-oss-20b')
  .split(',')
  .map((m) => m.trim())
  .filter(Boolean)

interface GroqAttempt {
  ok: boolean
  status: number
  reply?: string
  error?: string
}

async function callGroq(
  apiKey: string,
  model: string,
  messages: { role: string; content: string }[],
  withReasoningOptions: boolean,
): Promise<GroqAttempt> {
  const body: Record<string, unknown> = {
    model,
    messages,
    temperature: 0.3,
    // Les modèles de raisonnement consomment des tokens de réflexion comptés
    // dans max_tokens : marge large pour ne pas tronquer la réponse finale.
    max_tokens: 4096,
  }
  // gpt-oss raisonne avant de répondre : effort minimal (les réponses sont
  // documentaires, pas des énigmes) et raisonnement exclu de la réponse.
  // gpt-oss n'accepte pas reasoning_format, seulement ces deux paramètres.
  if (withReasoningOptions && model.includes('gpt-oss')) {
    body.reasoning_effort = 'low'
    body.include_reasoning = false
  }

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(45_000),
  })

  if (!res.ok) {
    const errText = await res.text()
    console.error(`Groq error [${model}]`, res.status, errText.slice(0, 500))
    return { ok: false, status: res.status, error: errText.slice(0, 300) }
  }

  const data = await res.json()
  const msg = data.choices?.[0]?.message
  const reply: string = (msg?.content || msg?.reasoning || '').trim()
  if (!reply) {
    console.error(`Groq empty reply [${model}]`, JSON.stringify(data).slice(0, 500))
    return { ok: false, status: 502, error: 'empty reply' }
  }
  return { ok: true, status: 200, reply }
}

export async function POST(req: Request) {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'GROQ_API_KEY not configured', code: 'no_key' }), {
      status: 503, headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const { messages, location } = await req.json() as { messages: { role: string; content: string }[]; location?: Location }
    if (!Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: 'Invalid messages', code: 'bad_request' }), {
        status: 400, headers: { 'Content-Type': 'application/json' },
      })
    }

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

    let last: GroqAttempt = { ok: false, status: 502, error: 'no model attempted' }
    for (const model of MODELS) {
      last = await callGroq(apiKey, model, payload, true)
      // Un 400 peut venir d'un paramètre non supporté : on retente sans options.
      if (!last.ok && last.status === 400) {
        last = await callGroq(apiKey, model, payload, false)
      }
      if (last.ok) {
        return new Response(JSON.stringify({ reply: last.reply, model }), {
          headers: { 'Content-Type': 'application/json' },
        })
      }
      // 401/403 = clé invalide : inutile d'essayer les autres modèles.
      if (last.status === 401 || last.status === 403) break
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
