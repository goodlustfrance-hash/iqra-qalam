'use client'
import { useState, useRef, useEffect } from 'react'
import { Header } from '@/components/Header'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'

interface Message { role: 'user' | 'assistant'; content: string }

const CrescentStar = ({ size = 24 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.28 15.52c-1.29 3.15-4.35 5.36-7.94 5.36-4.73 0-8.57-3.84-8.57-8.57 0-3.59 2.21-6.65 5.36-7.94-0.62 1.34-0.96 2.83-0.96 4.4 0 5.72 4.64 10.36 10.36 10.36 0.6 0 1.18-0.05 1.75-0.15z" />
    <polygon points="18,3.5 18.9,5.8 21.3,5.8 19.4,7.3 20.1,9.6 18,8.2 15.9,9.6 16.6,7.3 14.7,5.8 17.1,5.8" />
  </svg>
)

export default function ChatPage() {
  const { t } = useT()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    if (!input.trim() || loading) return
    const userMsg: Message = { role: 'user', content: input.trim() }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/islam-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      })
      if (res.status === 503) { setError(t('chat.configMissing')); setLoading(false); return }
      if (!res.ok) throw new Error('API error')
      const data = await res.json()
      setMessages((m) => [...m, { role: 'assistant', content: data.reply }])
    } catch {
      setError(t('chat.error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Header />
      <main className="mx-auto flex h-[calc(100vh-64px)] max-w-3xl flex-col px-6 py-6">
        <div className="mb-4 flex items-center justify-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary-700 to-primary-900 text-white shadow-lg dark:from-gold-500 dark:to-gold-700 dark:text-primary-950">
            <CrescentStar size={26} />
          </span>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-primary-900 dark:text-parchment-50">{t('chat.title')}</h1>
            <p className="text-sm text-primary-600 dark:text-parchment-200">{t('chat.subtitle')}</p>
          </div>
        </div>

        <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-900/30 dark:text-amber-100">
          {t('chat.disclaimer')}
        </div>

        <div ref={scrollRef} className="mb-4 flex-1 space-y-4 overflow-y-auto rounded-xl border border-parchment-200 bg-white/60 p-4 dark:border-primary-800 dark:bg-primary-900/50">
          {messages.length === 0 && (
            <p className="mt-16 text-center text-sm text-primary-500 dark:text-parchment-300">
              💬 {t('chat.subtitle')}
            </p>
          )}
          {messages.map((m, i) => (
            <div key={i} className={cn(
              'rounded-xl p-4 text-sm',
              m.role === 'user'
                ? 'ml-auto max-w-[85%] bg-primary-700 text-white dark:bg-gold-500 dark:text-primary-950'
                : 'mr-auto max-w-[85%] bg-parchment-100 text-primary-900 dark:bg-primary-800 dark:text-parchment-50'
            )}>
              <p className="mb-1 text-xs font-semibold opacity-70">
                {m.role === 'user' ? t('chat.you') : t('chat.assistant')}
              </p>
              <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
            </div>
          ))}
          {loading && (
            <div className="mr-auto max-w-[85%] animate-pulse rounded-xl bg-parchment-100 p-4 text-sm text-primary-500 dark:bg-primary-800 dark:text-parchment-300">
              {t('chat.sending')}
            </div>
          )}
          {error && <p className="text-center text-sm text-red-600 dark:text-red-300">{error}</p>}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
            placeholder={t('chat.placeholder')}
            disabled={loading}
            className="min-w-0 flex-1 rounded-lg border border-parchment-200 bg-white px-4 py-3 text-primary-900 focus:border-primary-500 focus:outline-none disabled:opacity-50 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-50"
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            className="flex flex-shrink-0 items-center justify-center rounded-lg bg-primary-700 px-4 py-3 font-medium text-white transition hover:bg-primary-800 disabled:opacity-50 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400 sm:px-6"
            aria-label={t('chat.send')}
          >
            <span className="hidden sm:inline">{t('chat.send')}</span>
            <svg className="sm:hidden" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" /></svg>
          </button>
        </div>
      </main>
    </>
  )
}