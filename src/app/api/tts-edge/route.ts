import { NextRequest } from 'next/server'

// Edge plutot que nodejs : demarrage a froid bien plus court pour une route
// qui ne fait que relayer un appel HTTP.
export const runtime = 'edge'
// La fonction tournait a iad1 (Washington) alors que les requetes entrent par
// Paris : un aller-retour transatlantique s'ajoutait a chaque synthese.
export const preferredRegion = ['cdg1', 'fra1']
export const dynamic = 'force-dynamic'

// ─── Azure Speech Services (auth par clé directe, pas de token) ────────
function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}

interface AzureAttempt {
  response?: Response
  /** true seulement si un nouvel essai a une chance d'aboutir. */
  retryable: boolean
}

async function azureTTS(text: string, voice: string): Promise<AzureAttempt> {
  const region = process.env.AZURE_SPEECH_REGION
  const key = process.env.AZURE_SPEECH_KEY
  if (!region || !key) return { retryable: false }

  try {
    const ssml =
      `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='ar-SA'>` +
      `<voice name='${voice}'>${escapeXml(text)}</voice>` +
      `</speak>`

    const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': key,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
        'User-Agent': 'iqra-qalam-app',
      },
      body: ssml,
    })

    if (!res.ok) {
      const errBody = await res.text().catch(() => '')
      console.error(`[TTS] Azure ${res.status}: ${errBody.slice(0, 300)}`)
      // Une cle ou une requete invalide (4xx) donnera la meme erreur au second
      // essai : seuls 429 et 5xx valent une reprise.
      return { retryable: res.status >= 500 || res.status === 429 }
    }
    if (!res.body) return { retryable: true }

    // On relaie le flux tel quel au lieu de bufferiser tout le MP3 : le
    // navigateur recoit les premiers octets pendant qu'Azure synthetise encore,
    // et peut commencer a jouer sans attendre le fichier complet.
    return {
      retryable: false,
      response: new Response(res.body, {
        headers: {
          'Content-Type': 'audio/mpeg',
          'Cache-Control': 'public, max-age=31536000, immutable',
          'X-TTS-Provider': 'azure-neural',
          'X-TTS-Voice': voice,
        },
      }),
    }
  } catch (err) {
    console.error('[TTS] Azure error:', (err as Error).message)
    return { retryable: true }
  }
}

// ─── StreamElements (fallback #1) ──────────────────────────────────────
async function streamElementsTTS(text: string): Promise<Response | null> {
  try {
    const url = `https://api.streamelements.com/kappa/v2/speech?voice=Zeina&text=${encodeURIComponent(text)}`
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
        'Referer': 'https://streamelements.com/',
      },
    })
    if (!res.ok) return null
    const buffer = await res.arrayBuffer()
    if (buffer.byteLength === 0) return null
    return new Response(buffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-TTS-Provider': 'polly-zeina',
      },
    })
  } catch {
    return null
  }
}

// ─── Google Translate TTS (fallback #2) ────────────────────────────────
async function googleTTS(text: string): Promise<Response> {
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=ar&client=tw-ob`
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
      'Referer': 'https://translate.google.com/',
    },
  })
  if (!res.ok || !res.body) return new Response('TTS failed', { status: 502 })
  return new Response(res.body, {
    headers: {
      'Content-Type': 'audio/mpeg',
      'Cache-Control': 'public, max-age=3600',
      'X-TTS-Provider': 'google-fallback',
    },
  })
}

// ─── Main handler ──────────────────────────────────────────────────────
async function synthesize(text: string): Promise<Response> {
  const voice = 'ar-SA-HamedNeural'
  let attempt = await azureTTS(text, voice)
  if (!attempt.response && attempt.retryable) attempt = await azureTTS(text, voice)
  if (attempt.response) return attempt.response
  console.error('[TTS] Azure failed — verify AZURE_SPEECH_KEY & AZURE_SPEECH_REGION on Vercel and redeploy')
  return googleTTS(text)
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const text = url.searchParams.get('text')?.slice(0, 2000)
  if (!text) {
    return new Response(JSON.stringify({ error: 'text required' }), {
      status: 400, headers: { 'Content-Type': 'application/json' },
    })
  }
  return synthesize(text)
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const text = (body?.text || '').slice(0, 3000)
    if (!text) {
      return new Response(JSON.stringify({ error: 'text required' }), {
        status: 400, headers: { 'Content-Type': 'application/json' },
      })
    }
    return synthesize(text)
  } catch {
    return new Response('Bad request', { status: 400 })
  }
}
