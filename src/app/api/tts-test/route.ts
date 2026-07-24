export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const key = process.env.AZURE_SPEECH_KEY
  const region = process.env.AZURE_SPEECH_REGION
  if (!key || !region) return new Response('Env vars missing', { status: 500 })

  const url = new URL(req.url)
  const voice = url.searchParams.get('voice') || 'ar-SA-HamedNeural'
  const text = url.searchParams.get('text') || 'السلام عليكم ورحمة الله وبركاته'

  // Get token
  const tokenRes = await fetch(`https://${region}.api.cognitive.microsoft.com/sts/v1.0/issueToken`, {
    method: 'POST',
    headers: { 'Ocp-Apim-Subscription-Key': key, 'Content-Length': '0' },
  })
  if (!tokenRes.ok) return new Response(`Token failed: ${await tokenRes.text()}`, { status: 500 })
  const token = await tokenRes.text()

  // Synthesize
  const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='ar-SA'><voice name='${voice}'>${text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</voice></speak>`
  const ttsRes = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      'User-Agent': 'iqra-qalam',
    },
    body: ssml,
  })

  if (!ttsRes.ok) {
    return new Response(`TTS failed ${ttsRes.status}: ${await ttsRes.text()}`, { status: 500 })
  }

  const buffer = await ttsRes.arrayBuffer()
  return new Response(buffer, {
    headers: {
      'Content-Type': 'audio/mpeg',
      'Content-Disposition': `inline; filename="test-${voice}.mp3"`,
      'X-TTS-Provider': 'azure-neural',
      'X-TTS-Voice': voice,
      'X-Audio-Size': String(buffer.byteLength),
    },
  })
}
