import { NextRequest } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 15

async function streamToBuffer(stream: NodeJS.ReadableStream): Promise<Buffer> {
  const chunks: Buffer[] = []
  for await (const chunk of stream as AsyncIterable<Buffer>) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  }
  return Buffer.concat(chunks)
}

async function fallbackGoogle(text: string): Promise<Response> {
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=ar&client=tw-ob`
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
      'Referer': 'https://translate.google.com/',
    },
  })
  if (!res.ok) return new Response('TTS failed', { status: 502 })
  return new Response(res.body, {
    headers: {
      'Content-Type': 'audio/mpeg',
      'Cache-Control': 'public, max-age=3600',
    },
  })
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const text = url.searchParams.get('text')?.slice(0, 500)
  const voice = url.searchParams.get('voice') || 'ar-SA-HamedNeural'

  if (!text) {
    return new Response(JSON.stringify({ error: 'text required' }), {
      status: 400, headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    // Dynamic import so build never fails if package is missing locally
    const mod = await import('msedge-tts') as {
      MsEdgeTTS: new () => {
        setMetadata: (voice: string, format: string) => Promise<void>
        toStream: (text: string) => { audioStream: NodeJS.ReadableStream }
      }
      OUTPUT_FORMAT: { AUDIO_24KHZ_48KBITRATE_MONO_MP3: string }
    }
    const tts = new mod.MsEdgeTTS()
    await tts.setMetadata(voice, mod.OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3)
    const { audioStream } = tts.toStream(text)
    const buffer = await streamToBuffer(audioStream)

    if (buffer.length === 0) throw new Error('Empty audio')

    return new Response(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch (err) {
    console.error('Edge TTS failed, falling back to Google:', err)
    return fallbackGoogle(text)
  }
}
