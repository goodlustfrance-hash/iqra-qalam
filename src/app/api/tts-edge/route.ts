import { NextRequest } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 15

// ─── Azure Speech Services ─────────────────────────────────────────────
// Token cache (10-min TTL, reused across warm invocations)
let cachedToken: { token: string; expiresAt: number } | null = null

async function getAzureToken(region: string, key: string): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) {
    return cachedToken.token
  }
  const res = await fetch(`https://${region}.api.cognitive.microsoft.com/sts/v1.0/issueToken`, {
    method: 'POST',
    headers: { 'Ocp-Apim-Subscription-Key': key, 'Content-Length': '0' },
  })
  if (!res.ok) throw new Error(`Azure token failed: ${res.status}`)
  const token = await res.text()
  cachedToken = { token, expiresAt: Date.now() + 9 * 60 * 1000 }
  return token
}

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}

async function azureTTS(text: string, voice: string): Promise<Response | null> {
  const region = process.env.AZURE_SPEECH_REGION
  const key = process.env.AZURE_SPEECH_KEY
  if (!region || !key) return null

  try {
    const token = await getAzureToken(region, key)
    const ssml =
      `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='ar-SA'>` +
      `<voice name='${voice}'>${escapeXml(text)}</voice>` +
      `</speak>`

    const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
        'User-Agent': 'iqra-qalam',
      },
      body: ssml,
    })

    if (!res.ok) {
      const errBody = await res.text().catch(() => '')
      console.error(`[TTS] Azure failed ${res.status}: ${errBody.slice(0, 200)}`)
      cachedToken = null // invalidate token on failure
      return null
    }

    const buffer = await res.arrayBuffer()
    if (buffer.byteLength === 0) return null

    return new Response(buffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-TTS-Provider': `azure-neural`,
        'X-TTS-Voice': voice,
      },
    })
  } catch (err) {
    console.error('[TTS] Azure error:', (err as Error).message)
    return null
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
  if (!res.ok) return new Response('TTS failed', { status: 502 })
  const buffer = await res.arrayBuffer()
  return new Response(buffer, {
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
  let azureRes = await azureTTS(text, voice)
  if (!azureRes) azureRes = await azureTTS(text, voice)
  if (azureRes) return azureRes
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
