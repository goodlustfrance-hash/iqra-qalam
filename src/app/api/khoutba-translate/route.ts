import { askAI, hasAIProvider } from '@/lib/ai-chain'
import { jsonBody } from '@/lib/validate'
import {
  buildKhoutbaSystemPrompt,
  buildKhoutbaUserMessage,
  targetLanguage,
  NOTHING_TO_TRANSLATE,
} from '@/lib/khoutba-prompt'

export const runtime = 'nodejs'

// Un segment est ce que l'imam dit entre deux pauses : quelques phrases au
// plus. Au-delà, ce n'est plus de la parole transcrite mais un abus du
// service — chaque caractère accepté ici est facturé chez le fournisseur.
const MAX_SEGMENT_CHARS = 700
const MAX_CONTEXT_CHARS = 400

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status, headers: { 'Content-Type': 'application/json' },
  })
}

/**
 * Texte venu du micro. Les chevrons sont retirés : la reconnaissance vocale
 * n'en produit jamais, et les laisser permettrait de refermer nos balises
 * pour glisser des instructions à côté du segment.
 */
function spoken(raw: unknown, max: number): string {
  if (typeof raw !== 'string') return ''
  return raw.replace(/[<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max)
}

export async function POST(req: Request) {
  if (!hasAIProvider()) {
    return json({ error: 'No AI provider configured', code: 'no_key' }, 503)
  }

  const body = await jsonBody(req)
  const lang = targetLanguage(body?.lang)
  const segment = spoken(body?.segment, MAX_SEGMENT_CHARS)
  if (!body || !lang || !segment) {
    return json({ error: 'Invalid request', code: 'bad_request' }, 400)
  }
  // On garde la FIN du contexte : c'est elle qui précède le segment.
  const context = spoken(body.context, 4 * MAX_CONTEXT_CHARS).slice(-MAX_CONTEXT_CHARS)

  const result = await askAI(
    [
      { role: 'system', content: buildKhoutbaSystemPrompt(lang.name) },
      { role: 'user', content: buildKhoutbaUserMessage(segment, context) },
    ],
    // Un sous-titre qui arrive après 12 s n'est plus un sous-titre.
    { temperature: 0.2, timeoutMs: 12_000 },
  )

  if (!result.ok) {
    const code = result.status === 401 || result.status === 403 ? 'bad_key'
      : result.status === 429 ? 'rate_limit'
      : 'upstream'
    return json({ error: 'AI service error', code, upstream: result.status }, 502)
  }

  const reply = (result.reply || '').trim()
  const nothing = reply === NOTHING_TO_TRANSLATE || reply === '...'
  return json({ translation: nothing ? '' : reply })
}
