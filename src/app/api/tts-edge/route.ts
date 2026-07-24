import { NextRequest } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 15

async function streamElementsTTS(text: string, voice: string): Promise<Response | null> {
  try {
    const url = `https://api.streamelements.com/kappa/v2/speech?voice=${encodeURIComponent(voice)}&text=${encodeURIComponent(text)}`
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
        'X-TTS-Provider': `polly-${voice.toLowerCase()}`,
      },
    })
  } catch {
    return null
  }
}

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

// Map: our voice param → StreamElements/Polly voice name
function mapVoice(voice: string): string {
  const v = voice.toLowerCase()
  if (v.includes('female') || v.includes('zariyah') || v.includes('salma')) return 'Zeina'
  return 'Zeina' // Only reliable Arabic voice on StreamElements
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const text = url.searchParams.get('text')?.slice(0, 500)
  const requestedVoice = url.searchParams.get('voice') || 'Zeina'

  if (!text) {
    return new Response(JSON.stringify({ error: 'text required' }), {
      status: 400, headers: { 'Content-Type': 'application/json' },
    })
  }

  const seVoice = mapVoice(requestedVoice)
  const seRes = await streamElementsTTS(text, seVoice)
  if (seRes) return seRes

  console.warn('[TTS] StreamElements failed, falling back to Google')
  return googleTTS(text)
}
