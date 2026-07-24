'use client'
import { useState, useRef, useEffect } from 'react'
import { Header } from '@/components/Header'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'

interface Message { role: 'user' | 'assistant'; content: string }

function getBestVoice(langCode: string): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null
  const voices = window.speechSynthesis.getVoices()
  const baseLang = langCode.split('-')[0].toLowerCase()
  const langVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(baseLang))
  if (langVoices.length === 0) return null
  const priorities = ['Google', 'Neural', 'Premium', 'Enhanced', 'Denise', 'Julie', 'Amelie', 'Samantha', 'Zira', 'Microsoft']
  for (const pref of priorities) {
    const found = langVoices.find((v) => v.name.includes(pref))
    if (found) return found
  }
  return langVoices[0]
}

export default function ChatPage() {
  const { t, lang } = useT()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [speaking, setSpeaking] = useState<number | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices()
      return () => { window.speechSynthesis.cancel() }
    }
  }, [])

  const langCodes: Record<string, string> = { fr: 'fr-FR', en: 'en-US', es: 'es-ES', id: 'id-ID', zh: 'zh-CN' }

  const speak = (text: string, index: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = langCodes[lang] || 'fr-FR'
    const voice = getBestVoice(utter.lang)
    if (voice) utter.voice = voice
    utter.onstart = () => setSpeaking(index)
    utter.onend = () => setSpeaking(null)
    utter.onerror = () => setSpeaking(null)
    window.speechSynthesis.speak(utter)
  }

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
    setSpeaking(null)
  }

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
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary-700 to-primary-900 text-2xl text-white shadow-lg dark:from-gold-500 dark:to-gold-700 dark:text-primary-950">
            🕌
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
              {m.role === 'assistant' && (
                <button
                  onClick={() => speaking === i ? stopSpeaking() : speak(m.content, i)}
                  className={cn(
                    'mt-3 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition',
                    speaking === i
                      ? 'bg-gold-500 text-white'
                      : 'bg-primary-100 text-primary-700 hover:bg-primary-200 dark:bg-primary-700 dark:text-parchment-100 dark:hover:bg-primary-600'
                  )}
                >
                  {speaking === i ? (
                    <>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></svg>
                      Arrêter
                    </>
                  ) : (
                    <>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" /></svg>
                      Écouter
                    </>
                  )}
                </button>
              )}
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