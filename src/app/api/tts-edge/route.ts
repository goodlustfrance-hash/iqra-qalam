import { NextRequest } from 'next/server'

// Edge plutot que nodejs : demarrage a froid bien plus court pour une route
// qui ne fait que relayer un appel HTTP. Google Cloud TTS est un simple POST
// avec cle, donc parfaitement compatible avec ce runtime (contrairement a
// Edge TTS gratuit, qui exige un WebSocket et un jeton anti-abus fragile).
export const runtime = 'edge'
// La fonction tournait a iad1 (Washington) alors que les requetes entrent par
// Paris : un aller-retour transatlantique s'ajoutait a chaque synthese.
export const preferredRegion = ['cdg1', 'fra1']
export const dynamic = 'force-dynamic'

interface Attempt {
  response?: Response
  /** Sur echec, true seulement si un nouvel essai a une chance d'aboutir. */
  retryable?: boolean
}

function ok(body: BodyInit, provider: string, immutable = true): Response {
  return new Response(body, {
    headers: {
      'Content-Type': 'audio/mpeg',
      // Le contenu d'une voix donnee pour un texte donne ne change jamais :
      // on met en cache longtemps. La cle de cache cote client (audio.ts)
      // porte un numero de version qui change avec la voix, donc un
      // changement de fournisseur n'est jamais masque par un ancien cache.
      'Cache-Control': immutable
        ? 'public, max-age=31536000, immutable'
        : 'public, max-age=3600',
      'X-TTS-Provider': provider,
    },
  })
}

// ─── Google Cloud Text-to-Speech (voix masculine MSA, palier gratuit) ──
async function googleCloudTTS(text: string): Promise<Attempt> {
  const key = process.env.GOOGLE_TTS_API_KEY
  if (!key) return { retryable: false }

  // ar-XA-Wavenet-B et -C sont masculines ; -A et -D feminines. La voix est
  // surchargeable sans redeploiement au cas ou une autre conviendrait mieux.
  const voice = process.env.GOOGLE_TTS_VOICE || 'ar-XA-Wavenet-B'

  try {
    const res = await fetch(
      `https://texttospeech.googleapis.com/v1/text:synthesize?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          // On envoie du texte brut, pas du SSML : rien a echapper, donc
          // aucune injection possible par le contenu.
          input: { text },
          voice: { languageCode: 'ar-XA', name: voice },
          audioConfig: { audioEncoding: 'MP3', sampleRateHertz: 24000 },
        }),
      }
    )

    if (!res.ok) {
      const err = await res.text().catch(() => '')
      console.error(`[TTS] Google Cloud ${res.status}: ${err.slice(0, 300)}`)
      // 4xx (cle invalide, voix inconnue) echouera pareil au second essai ;
      // seuls 429 et 5xx valent une reprise.
      return { retryable: res.status >= 500 || res.status === 429 }
    }

    const json = (await res.json()) as { audioContent?: string }
    if (!json.audioContent) return { retryable: true }

    // La reponse est le MP3 encode en base64. atob est disponible aussi bien
    // dans le runtime edge que sur Node : on decode en octets bruts.
    const bin = atob(json.audioContent)
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)

    return { response: ok(bytes, 'google-cloud-wavenet') }
  } catch (err) {
    console.error('[TTS] Google Cloud error:', (err as Error).message)
    return { retryable: true }
  }
}

// ─── Azure Speech Services (dormant : sans cle, ignore) ────────────────
// Conserve pour le jour ou un abonnement Azure serait reactive : il suffit de
// reposer AZURE_SPEECH_KEY et AZURE_SPEECH_REGION. Sinon cette fonction rend
// la main immediatement.
function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}

async function azureTTS(text: string): Promise<Attempt> {
  const region = process.env.AZURE_SPEECH_REGION
  const key = process.env.AZURE_SPEECH_KEY
  if (!region || !key) return { retryable: false }

  const voice = process.env.AZURE_TTS_VOICE || 'ar-SA-HamedNeural'
  try {
    const ssml =
      `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='ar-SA'>` +
      `<voice name='${voice}'>${escapeXml(text)}</voice></speak>`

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
      return { retryable: res.status >= 500 || res.status === 429 }
    }
    if (!res.body) return { retryable: true }
    return { response: ok(res.body, 'azure-neural') }
  } catch (err) {
    console.error('[TTS] Azure error:', (err as Error).message)
    return { retryable: true }
  }
}

// ─── Google Translate TTS (dernier recours, voix feminine) ─────────────
// Ne demande aucune cle et n'echoue quasiment jamais : c'est le filet qui
// evite le silence si le fournisseur principal tombe. Sa voix est feminine —
// elle n'apparait donc que si Google Cloud est indisponible.
async function googleTranslateTTS(text: string): Promise<Response> {
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=ar&client=tw-ob`
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
      'Referer': 'https://translate.google.com/',
    },
  })
  if (!res.ok || !res.body) return new Response('TTS failed', { status: 502 })
  // Cache court : c'est un repli, on veut retenter le fournisseur principal
  // des qu'il revient.
  return ok(res.body, 'google-translate-fallback', false)
}

// ─── Chaine principale ─────────────────────────────────────────────────
async function synthesize(text: string): Promise<Response> {
  // 1. Google Cloud TTS — voix masculine, avec une reprise sur erreur passagere.
  let attempt = await googleCloudTTS(text)
  if (!attempt.response && attempt.retryable) attempt = await googleCloudTTS(text)
  if (attempt.response) return attempt.response

  // 2. Azure, si un jour une cle est de nouveau fournie.
  attempt = await azureTTS(text)
  if (!attempt.response && attempt.retryable) attempt = await azureTTS(text)
  if (attempt.response) return attempt.response

  // 3. Dernier recours qui n'echoue pas (voix feminine).
  if (process.env.GOOGLE_TTS_API_KEY) {
    console.error('[TTS] Google Cloud a echoue — repli sur la voix Google Translate. Verifie GOOGLE_TTS_API_KEY.')
  }
  return googleTranslateTTS(text)
}

export async function GET(req: NextRequest) {
  const text = new URL(req.url).searchParams.get('text')?.slice(0, 2000)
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
    // Google Cloud accepte jusqu'a 5000 octets ; l'arabe pese ~2 octets par
    // caractere, donc on borne a 2000 caracteres pour rester sous la limite.
    const text = (body?.text || '').slice(0, 2000)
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
