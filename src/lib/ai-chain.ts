/**
 * Chaîne de secours multi-fournisseurs.
 *
 * Groq a arrêté llama-3.3-70b-versatile le 16/08/2026, ce qui a cassé le chat
 * en production, et n'expose plus que deux modèles de discussion — qui partagent
 * le même quota de compte. Un repli à l'intérieur de Groq ne protège donc pas
 * d'un dépassement de quota : il faut un fournisseur distinct.
 *
 * Toutes les API ci-dessous sont compatibles OpenAI : un seul appel les couvre.
 * Chaque fournisseur est optionnel — seuls ceux dont la clé est présente sont
 * essayés, dans l'ordre. Les modèles sont surchargeables par variable
 * d'environnement, pour qu'un futur arrêt de modèle ne demande pas de
 * redéploiement.
 */

export interface ChatMessage {
  role: string
  content: string
}

interface Provider {
  name: string
  url: string
  apiKey: string
  models: string[]
  /**
   * Budget de sortie. Il varie par fournisseur pour deux raisons opposées :
   * Groq réserve max_tokens sur le quota tokens/minute (viser juste réduit les
   * 429), tandis que Gemini 3 décompte ses tokens de réflexion de cette même
   * enveloppe — à 2048 il tronquait 4 réponses sur 6 en pleine phrase.
   */
  maxTokens: number
}

export interface Attempt {
  ok: boolean
  status: number
  reply?: string
  provider?: string
  model?: string
}

export interface AskOptions {
  temperature?: number
  /** Délai par tentative. Le chat peut attendre ; un sous-titre en direct, non. */
  timeoutMs?: number
}

function modelList(value: string | undefined, fallback: string): string[] {
  return (value || fallback).split(',').map((m) => m.trim()).filter(Boolean)
}

function buildChain(): Provider[] {
  const candidates: (Omit<Provider, 'apiKey'> & { apiKey?: string })[] = [
    {
      name: 'groq',
      url: 'https://api.groq.com/openai/v1/chat/completions',
      apiKey: process.env.GROQ_API_KEY,
      models: modelList(process.env.GROQ_MODEL, 'openai/gpt-oss-120b,openai/gpt-oss-20b'),
      maxTokens: 2048,
    },
    {
      name: 'gemini',
      url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
      apiKey: process.env.GEMINI_API_KEY,
      models: modelList(process.env.GEMINI_MODEL, 'gemini-3.6-flash,gemini-3.5-flash-lite'),
      maxTokens: 8192,
    },
    {
      name: 'openrouter',
      url: 'https://openrouter.ai/api/v1/chat/completions',
      apiKey: process.env.OPENROUTER_API_KEY,
      models: modelList(process.env.OPENROUTER_MODEL, 'meta-llama/llama-3.3-70b-instruct'),
      maxTokens: 4096,
    },
    {
      name: 'cerebras',
      url: 'https://api.cerebras.ai/v1/chat/completions',
      apiKey: process.env.CEREBRAS_API_KEY,
      models: modelList(process.env.CEREBRAS_MODEL, 'llama-3.3-70b'),
      maxTokens: 4096,
    },
  ]
  return candidates.filter((c): c is Provider => Boolean(c.apiKey))
}

/** Vrai si au moins une clé de fournisseur est configurée. */
export function hasAIProvider(): boolean {
  return buildChain().length > 0
}

async function callModel(
  provider: Provider,
  model: string,
  messages: ChatMessage[],
  withReasoningOptions: boolean,
  opts: AskOptions,
): Promise<Attempt> {
  const body: Record<string, unknown> = {
    model,
    messages,
    temperature: opts.temperature ?? 0.3,
    max_tokens: provider.maxTokens,
  }
  // gpt-oss raisonne avant de répondre : effort minimal (ce sont des réponses
  // documentaires, pas des énigmes) et raisonnement exclu de la réponse.
  // Ces deux paramètres sont propres à gpt-oss — les autres modèles les rejettent.
  if (withReasoningOptions && model.includes('gpt-oss')) {
    body.reasoning_effort = 'low'
    body.include_reasoning = false
  }

  try {
    const res = await fetch(provider.url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${provider.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(opts.timeoutMs ?? 30_000),
    })

    if (!res.ok) {
      const errText = await res.text()
      console.error(`AI error [${provider.name}/${model}]`, res.status, errText.slice(0, 400))
      return { ok: false, status: res.status }
    }

    const data = await res.json()
    const msg = data.choices?.[0]?.message
    const reply: string = (msg?.content || msg?.reasoning || '').trim()
    if (!reply) {
      console.error(`AI empty reply [${provider.name}/${model}]`, JSON.stringify(data).slice(0, 400))
      return { ok: false, status: 502 }
    }
    return { ok: true, status: 200, reply, provider: provider.name, model }
  } catch (err) {
    // Timeout ou panne réseau vers le fournisseur : on passe au suivant.
    console.error(`AI unreachable [${provider.name}/${model}]`, err)
    return { ok: false, status: 504 }
  }
}

/** Essaie chaque fournisseur, puis chaque modèle, jusqu'à une vraie réponse. */
export async function askAI(messages: ChatMessage[], opts: AskOptions = {}): Promise<Attempt> {
  const chain = buildChain()
  let last: Attempt = { ok: false, status: 503 }

  for (const provider of chain) {
    for (const model of provider.models) {
      last = await callModel(provider, model, messages, true, opts)
      // Un 400 peut venir d'un paramètre non supporté : on retente sans options.
      if (!last.ok && last.status === 400) {
        last = await callModel(provider, model, messages, false, opts)
      }
      if (last.ok) return last
      // Clé invalide : inutile d'essayer les autres modèles du même fournisseur.
      if (last.status === 401 || last.status === 403) break
    }
  }
  return last
}
