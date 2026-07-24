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

  // Test 1: Token endpoint
  let token = ''
  try {
    const res = await fetch(`https://${region}.api.cognitive.microsoft.com/sts/v1.0/issueToken`, {
      method: 'POST',
      headers: { 'Ocp-Apim-Subscription-Key': key, 'Content-Length': '0' },
    })
    if (res.ok) {
      token = await res.text()
      report.tokenTest = `✅ Token OK (${token.length} chars)`
    } else {
      report.tokenTest = `❌ ${res.status}: ${(await res.text()).slice(0, 300)}`
      return new Response(JSON.stringify(report, null, 2), { headers: { 'Content-Type': 'application/json' } })
    }
  } catch (e) {
    report.tokenTest = `❌ ${(e as Error).message}`
    return new Response(JSON.stringify(report, null, 2), { headers: { 'Content-Type': 'application/json' } })
  }

  // Test 2: Actual synthesis with Hamed
  const testVoices = ['ar-SA-HamedNeural', 'ar-EG-ShakirNeural', 'ar-JO-TaimNeural']
  const results: Record<string, string> = {}
  for (const voice of testVoices) {
    const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='ar-SA'><voice name='${voice}'>مرحبا</voice></speak>`
    try {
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
      if (res.ok) {
        const buf = await res.arrayBuffer()
        results[voice] = `✅ OK — ${buf.byteLength} bytes MP3`
      } else {
        results[voice] = `❌ ${res.status} — ${(await res.text()).slice(0, 200)}`
      }
    } catch (e) {
      results[voice] = `❌ ${(e as Error).message}`
    }
  }
  report.synthesisTests = results
  report.testListenUrl = '/api/tts-test — visite cette URL pour ENTENDRE le résultat de Hamed directement'

  return new Response(JSON.stringify(report, null, 2), { headers: { 'Content-Type': 'application/json' } })
}
