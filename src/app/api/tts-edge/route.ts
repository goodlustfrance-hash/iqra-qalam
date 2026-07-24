import { NextRequest } from 'next/server'
import WebSocket from 'ws'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 15

const TRUSTED_CLIENT_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4'

function randomHex(len: number): string {
  const chars = '0123456789abcdef'
  let s = ''
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * 16)]
  return s
}

function generateAudio(text: string, voice: string, timeoutMs = 10000): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const connectionId = randomHex(32)
    const wsUrl = `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=${TRUSTED_CLIENT_TOKEN}&ConnectionId=${connectionId}`

    const ws = new WebSocket(wsUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36 Edg/121.0.0.0',
        'Origin': 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold',
      },
    })

    const chunks: Buffer[] = []
    let settled = false

    const finish = (err?: Error, buf?: Buffer) => {
      if (settled) return
      settled = true
      try { ws.close() } catch { /* noop */ }
      if (err) reject(err)
      else resolve(buf ?? Buffer.concat(chunks))
    }

    const timeout = setTimeout(() => finish(new Error('Edge TTS timeout')), timeoutMs)

    ws.on('open', () => {
      try {
        const now = new Date().toISOString().slice(0, -1) + 'Z'
        const config = JSON.stringify({
          context: {
            synthesis: {
              audio: {
                metadataoptions: { sentenceBoundaryEnabled: 'false', wordBoundaryEnabled: 'false' },
                outputFormat: 'audio-24khz-48kbitrate-mono-mp3',
              },
            },
          },
        })
        ws.send(
          `X-Timestamp:${now}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n${config}`
        )
        const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        const ssml =
          `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'>` +
          `<voice name='${voice}'><prosody pitch='+0Hz' rate='+0%' volume='+0%'>${escaped}</prosody></voice>` +
          `</speak>`
        ws.send(
          `X-RequestId:${randomHex(32)}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${now}\r\nPath:ssml\r\n\r\n${ssml}`
        )
      } catch (e) {
        clearTimeout(timeout)
        finish(e as Error)
      }
    })

    ws.on('message', (data: Buffer, isBinary: boolean) => {
      if (isBinary) {
        if (data.length < 2) return
        const headerLen = data.readUInt16BE(0)
        if (data.length < 2 + headerLen) return
        const audio = data.slice(2 + headerLen)
        if (audio.length > 0) chunks.push(audio)
      } else {
        const msg = data.toString('utf-8')
        if (msg.includes('Path:turn.end')) {
          clearTimeout(timeout)
          finish(undefined, Buffer.concat(chunks))
        }
      }
    })

    ws.on('error', (err) => {
      clearTimeout(timeout)
      finish(err)
    })

    ws.on('close', () => {
      clearTimeout(timeout)
      if (chunks.length > 0) finish(undefined, Buffer.concat(chunks))
      else finish(new Error('Connection closed without audio'))
    })
  })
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
      'X-TTS-Provider': 'google-fallback',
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
    const buffer = await generateAudio(text, voice)
    if (buffer.length === 0) throw new Error('Empty audio buffer')
    return new Response(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-TTS-Provider': 'edge-neural',
        'X-TTS-Voice': voice,
      },
    })
  } catch (err) {
    console.error('[TTS-EDGE] Failed:', (err as Error).message)
    return fallbackGoogle(text)
  }
}
