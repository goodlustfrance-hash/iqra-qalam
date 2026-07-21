export const runtime = 'nodejs'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const text = searchParams.get('text')
  const lang = searchParams.get('lang') || 'ar'
  const slow = searchParams.get('slow') === 'true'

  if (!text) return new Response('Missing text', { status: 400 })

  const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${lang}&q=${encodeURIComponent(text)}${slow ? '&ttsspeed=0.5' : ''}`

  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Referer: 'https://translate.google.com/',
      },
    })
    if (!res.ok) return new Response('TTS failed', { status: 502 })
    const buffer = await res.arrayBuffer()
    return new Response(buffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=86400, immutable',
      },
    })
  } catch (err) {
    console.error('TTS proxy error:', err)
    return new Response('TTS proxy error', { status: 500 })
  }
}