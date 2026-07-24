export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  const key = process.env.AZURE_SPEECH_KEY
  const region = process.env.AZURE_SPEECH_REGION

  const report: Record<string, unknown> = {
    AZURE_SPEECH_KEY: key ? `✅ défini (${key.length} chars, commence par "${key.slice(0, 4)}…")` : '❌ NON DÉFINI',
    AZURE_SPEECH_REGION: region ? `✅ défini : "${region}"` : '❌ NON DÉFINI',
  }

  if (key && region) {
    try {
      const res = await fetch(`https://${region}.api.cognitive.microsoft.com/sts/v1.0/issueToken`, {
        method: 'POST',
        headers: { 'Ocp-Apim-Subscription-Key': key, 'Content-Length': '0' },
      })
      const body = await res.text()
      if (res.ok) {
        report.tokenTest = `✅ Token Azure OK (${body.length} chars)`
      } else {
        report.tokenTest = `❌ Erreur ${res.status}: ${body.slice(0, 300)}`
      }
    } catch (e) {
      report.tokenTest = `❌ Exception: ${(e as Error).message}`
    }
  } else {
    report.tokenTest = '⚠️ Impossible de tester (env vars manquantes)'
  }

  report.help = 'Si AZURE_SPEECH_KEY manque : Vercel → Settings → Environment Variables → ajouter → Redeploy'

  return new Response(JSON.stringify(report, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}
