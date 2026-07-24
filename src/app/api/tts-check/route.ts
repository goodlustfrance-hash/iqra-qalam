export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  const key = process.env.AZURE_SPEECH_KEY
  const region = process.env.AZURE_SPEECH_REGION

  const report: Record<string, unknown> = {
    AZURE_SPEECH_KEY: key ? `✅ défini (${key.length} chars, commence par "${key.slice(0, 4)}…")` : '❌ NON DÉFINI',
    AZURE_SPEECH_REGION: region ? `✅ défini : "${region}"` : '❌ NON DÉFINI',
  }

  if (!key || !region) {
    return new Response(JSON.stringify(report, null, 2), { headers: { 'Content-Type': 'application/json' } })
  }

  // Test 1: Token (informatif)
  try {
    const res = await fetch(`https://${region}.api.cognitive.microsoft.com/sts/v1.0/issueToken`, {
      method: 'POST',
      headers: { 'Ocp-Apim-Subscription-Key': key, 'Content-Length': '0' },
    })
    report.tokenTest = res.ok ? `✅ Token OK (${(await res.text()).length} chars)` : `⚠️ ${res.status}`
  } catch (e) { report.tokenTest = `⚠️ ${(e as Error).message}` }

  // Test 2: Synthèse directe avec la clé (auth réelle utilisée par l'app)
  const testVoices = ['ar-SA-HamedNeural', 'ar-EG-ShakirNeural']
  const results: Record<string, string> = {}
  for (const voice of testVoices) {
    const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='ar-SA'><voice name='${voice}'>مرحبا</voice></speak>`
    try {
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
      if (res.ok) {
        const buf = await res.arrayBuffer()
        results[voice] = `✅ OK — ${buf.byteLength} bytes MP3`
      } else {
        const body = await res.text()
        results[voice] = `❌ ${res.status} ${res.statusText} — ${body.slice(0, 300) || '(body vide)'}`
      }
    } catch (e) {
      results[voice] = `❌ ${(e as Error).message}`
    }
  }
  report.synthesisTests = results
  report.testListenUrl = '/api/tts-test — visite pour ENTENDRE Hamed'

  return new Response(JSON.stringify(report, null, 2), { headers: { 'Content-Type': 'application/json' } })
}
