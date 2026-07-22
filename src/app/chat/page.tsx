'use client'
import { useState, useRef, useEffect } from 'react'
import { Header } from '@/components/Header'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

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
      if (res.status === 503) {
        setError(t('chat.configMissing'))
        setLoading(false)
        return
      }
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
        <div className="mb-4 text-center">
          <h1 className="mb-1 text-2xl font-bold text-primary-900 dark:text-parchment-50">
            {t('chat.title')}
          </h1>
          <p className="text-sm text-primary-600 dark:text-parchment-200">
            {t('chat.subtitle')}
          </p>
        </div>

        <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-900/30 dark:text-amber-100">
          {t('chat.disclaimer')}
        </div>

        <div
          ref={scrollRef}
          className="mb-4 flex-1 space-y-4 overflow-y-auto rounded-xl border border-parchment-200 bg-white/60 p-4 dark:border-primary-800 dark:bg-primary-900/50"
        >
          {messages.length === 0 && (
            <p className="mt-16 text-center text-sm text-primary-500 dark:text-parchment-300">
              💬 {t('chat.subtitle')}
            </p>
          )}
          {messages.map((m, i) => (
            <div
              key={i}
              className={cn(
                'rounded-xl p-4 text-sm',
                m.role === 'user'
                  ? 'ml-auto max-w-[85%] bg-primary-700 text-white dark:bg-gold-500 dark:text-primary-950'
                  : 'mr-auto max-w-[85%] bg-parchment-100 text-primary-900 dark:bg-primary-800 dark:text-parchment-50'
              )}
            >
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
          {error && (
            <p className="text-center text-sm text-red-600 dark:text-red-300">{error}</p>
          )}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
            placeholder={t('chat.placeholder')}
            disabled={loading}
            className="flex-1 rounded-lg border border-parchment-200 bg-white px-4 py-3 text-primary-900 focus:border-primary-500 focus:outline-none disabled:opacity-50 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-50"
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            className="rounded-lg bg-primary-700 px-6 py-3 font-medium text-white transition hover:bg-primary-800 disabled:opacity-50 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400"
          >
            {t('chat.send')}
          </button>
        </div>
      </main>
    </>
  )
}'use client'
import { useState, useRef, useEffect } from 'react'
import { Header } from '@/components/Header'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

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
      if (res.status === 503) {
        setError(t('chat.configMissing'))
        setLoading(false)
        return
      }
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
        <div className="mb-4 text-center">
          <h1 className="mb-1 text-2xl font-bold text-primary-900 dark:text-parchment-50">
            {t('chat.title')}
          </h1>
          <p className="text-sm text-primary-600 dark:text-parchment-200">
            {t('chat.subtitle')}
          </p>
        </div>

        <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-900/30 dark:text-amber-100">
          {t('chat.disclaimer')}
        </div>

        <div
          ref={scrollRef}
          className="mb-4 flex-1 space-y-4 overflow-y-auto rounded-xl border border-parchment-200 bg-white/60 p-4 dark:border-primary-800 dark:bg-primary-900/50"
        >
          {messages.length === 0 && (
            <p className="mt-16 text-center text-sm text-primary-500 dark:text-parchment-300">
              💬 {t('chat.subtitle')}
            </p>
          )}
          {messages.map((m, i) => (
            <div
              key={i}
              className={cn(
                'rounded-xl p-4 text-sm',
                m.role === 'user'
                  ? 'ml-auto max-w-[85%] bg-primary-700 text-white dark:bg-gold-500 dark:text-primary-950'
                  : 'mr-auto max-w-[85%] bg-parchment-100 text-primary-900 dark:bg-primary-800 dark:text-parchment-50'
              )}
            >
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
          {error && (
            <p className="text-center text-sm text-red-600 dark:text-red-300">{error}</p>
          )}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
            placeholder={t('chat.placeholder')}
            disabled={loading}
            className="flex-1 rounded-lg border border-parchment-200 bg-white px-4 py-3 text-primary-900 focus:border-primary-500 focus:outline-none disabled:opacity-50 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-50"
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            className="rounded-lg bg-primary-700 px-6 py-3 font-medium text-white transition hover:bg-primary-800 disabled:opacity-50 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400"
          >
            {t('chat.send')}
          </button>
        </div>
      </main>
    </>
  )
}