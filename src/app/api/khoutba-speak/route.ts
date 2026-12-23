import { jsonBody } from '@/lib/validate'
import { targetLanguage } from '@/lib/khoutba-prompt'

// Même réglage que /api/tts-edge : un simple relais HTTP, donc edge (démarrage
// à froid court) et une région proche des utilisateurs.
export const runtime = 'edge'
export const preferredRegion = ['cdg1', 'fra1']
export const dynamic = 'force-dynamic'

// Un sous-titre traduit, pas un texte libre : chaque caractère lu est facturé.
const MAX_CHARS = 1000

// Voix masculine de la gamme Chirp 3 HD, la plus naturelle de Google Cloud.
// Le nom complet est <variante>-Chirp3-HD-<prénom> ; le prénom est
// surchargeable sans redéploiement (autres voix d'homme : Orus, Algieba,
// Iapetus, Schedar…).
const DEFAULT_VOICE = 'Charon'

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status, headers: { 'Content-Type': 'application/json' },
  })
}

interface Attempt {
  audio?: ArrayBuffer
  status: number
}

async function synthesize(key: string, text: string, voice: Record<string, string>): Promise<Attempt> {
  try {
    const res = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        // Texte brut, pas de SSML : rien à échapper, donc rien à injecter.
        input: { text },
        voice,
        audioConfig: { audioEncoding: 'MP3' },
      }),
      signal: AbortSignal.timeout(12_000),
    })
    if (!res.ok) {
      const err = await res.text().catch(() => '')
      console.error(`[khoutba-speak] Google Cloud ${res.status} (${voice.name || voice.ssmlGender}): ${err.slice(0, 300)}`)
      return { status: res.status }
    }
    const data = (await res.json()) as { audioContent?: string }
    if (!data.audioContent) return { status: 502 }

    const bin = atob(data.audioContent)
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    return { audio: bytes.buffer, status: 200 }
  } catch (err) {
    console.error('[khoutba-speak] Google Cloud unreachable:', (err as Error).message)
    return { status: 504 }
  }
}

export async function POST(req: Request) {
  const key = process.env.GOOGLE_TTS_API_KEY
  if (!key) return json({ error: 'No TTS key configured', code: 'no_key' }, 503)

  const body = await jsonBody(req)
  const lang = targetLanguage(body?.lang)
  const text = typeof body?.text === 'string' ? body.text.trim().slice(0, MAX_CHARS) : ''
  if (!lang || !text) return json({ error: 'Invalid request', code: 'bad_request' }, 400)

  const persona = process.env.KHOUTBA_TTS_VOICE || DEFAULT_VOICE
  const named = { languageCode: lang.tts, name: `${lang.tts}-Chirp3-HD-${persona}` }

  let used = named.name
  let attempt = await synthesize(key, text, named)
  // Panne passagère : un seul nouvel essai, un sous-titre n'attend pas.
  if (!attempt.audio && (attempt.status === 429 || attempt.status >= 500)) {
    attempt = await synthesize(key, text, named)
  }
  // Voix refusée (prénom mal saisi, variante retirée) : on laisse Google
  // choisir une voix d'homme pour la langue plutôt que de rester muet.
  if (!attempt.audio && (attempt.status === 400 || attempt.status === 404)) {
    used = `${lang.tts}-male-default`
    attempt = await synthesize(key, text, { languageCode: lang.tts, ssmlGender: 'MALE' })
  }

  if (!attempt.audio) {
    const code = attempt.status === 401 || attempt.status === 403 ? 'bad_key'
      : attempt.status === 429 ? 'rate_limit'
      : 'upstream'
    return json({ error: 'TTS service error', code, upstream: attempt.status }, 502)
  }

  return new Response(attempt.audio, {
    headers: {
      'Content-Type': 'audio/mpeg',
      // Chaque phrase est unique : rien à gagner à la garder en cache.
      'Cache-Control': 'no-store',
      'X-TTS-Voice': used,
    },
  })
}
