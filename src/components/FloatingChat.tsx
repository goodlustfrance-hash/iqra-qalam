'use client'
import { useState, useRef, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'

interface Message { role: 'user' | 'assistant'; content: string }

export function FloatingChat() {
  const { t } = useT()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  // Masque le widget sur la page /chat pour éviter le doublon
  if (pathname === '/chat') return null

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
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex h-16 w-16 items-center justify-center rounded-full bg-primary-700 text-white shadow-2xl transition hover:scale-110 hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400"
          aria-label="AI MUSLIM"
          title="AI MUSLIM"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z" />
          </svg>
        </button>
      )}

      {open && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[600px] max-h-[calc(100vh-3rem)] w-[400px] max-w-[calc(100vw-3rem)] flex-col overflow-hidden rounded-2xl border border-parchment-200 bg-white shadow-2xl dark:border-primary-800 dark:bg-primary-900">
          <div className="flex items-center justify-between border-b border-parchment-200 bg-primary-700 px-4 py-3 text-white dark:border-primary-800 dark:bg-gold-500 dark:text-primary-950">
            <div className="flex items-center gap-2">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
              </svg>
              <p className="font-bold">AI MUSLIM</p>
            </div>
            <button onClick={() => setOpen(false)} className="rounded-full p-1 hover:bg-white/20 dark:hover:bg-black/10" aria-label="Fermer">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 6.4L17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z" />
              </svg>
            </button>
          </div>

          <div className="border-b border-amber-300 bg-amber-50 px-3 py-2 text-[10px] leading-tight text-amber-900 dark:border-amber-700 dark:bg-amber-900/30 dark:text-amber-100">
            {t('chat.disclaimer')}
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-parchment-50 p-4 dark:bg-primary-950">
            {messages.length === 0 && (
              <p className="mt-8 text-center text-sm text-primary-500 dark:text-parchment-300">
                💬 {t('chat.subtitle')}
              </p>
            )}
            {messages.map((m, i) => (
              <div key={i} className={cn(
                'rounded-xl p-3 text-sm',
                m.role === 'user'
                  ? 'ml-auto max-w-[85%] bg-primary-700 text-white dark:bg-gold-500 dark:text-primary-950'
                  : 'mr-auto max-w-[85%] bg-white text-primary-900 shadow-sm dark:bg-primary-800 dark:text-parchment-50'
              )}>
                <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
              </div>
            ))}
            {loading && (
              <div className="mr-auto max-w-[85%] animate-pulse rounded-xl bg-white p-3 text-sm text-primary-500 dark:bg-primary-800 dark:text-parchment-300">
                {t('chat.sending')}
              </div>
            )}
            {error && <p className="text-center text-xs text-red-600 dark:text-red-300">{error}</p>}
          </div>

          <div className="flex gap-2 border-t border-parchment-200 bg-white p-2 dark:border-primary-800 dark:bg-primary-900">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
              placeholder={t('chat.placeholder')}
              disabled={loading}
              className="min-w-0 flex-1 rounded-lg border border-parchment-200 bg-white px-3 py-2 text-sm text-primary-900 focus:border-primary-500 focus:outline-none disabled:opacity-50 dark:border-primary-700 dark:bg-primary-950 dark:text-parchment-50"
            />
            <button
              onClick={send}
              disabled={loading || !input.trim()}
              className="flex flex-shrink-0 items-center justify-center rounded-lg bg-primary-700 px-3 py-2 text-white transition hover:bg-primary-800 disabled:opacity-50 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400"
              aria-label={t('chat.send')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  )
}