'use client'
import { useState, useRef, useEffect } from 'react'
import { usePathname } from 'next/navigation'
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

export function FloatingChat() {
  const { t, lang } = useT()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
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
      const handler = () => { /* voices loaded */ }
      window.speechSynthesis.onvoiceschanged = handler
      return () => {
        window.speechSynthesis.onvoiceschanged = null
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  if (pathname === '/chat') return null

  const langCodes: Record<string, string> = { fr: 'fr-FR', en: 'en-US', es: 'es-ES', id: 'id-ID', zh: 'zh-CN' }

  const speak = (text: string, index: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = langCodes[lang] || 'fr-FR'
    const voice = getBestVoice(utter.lang)
    if (voice) utter.voice = voice
    utter.rate = 1.0
    utter.pitch = 1.0
    utter.onstart = () => setSpeaking(index)
    utter.onend = () => setSpeaking(null)
    utter.onerror = () => setSpeaking(null)
    window.speechSynthesis.speak(utter)
  }

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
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
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="group fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-gradient-to-br from-primary-700 to-primary-900 px-5 py-3 text-white shadow-2xl transition-all hover:scale-105 hover:shadow-gold-500/50 dark:from-gold-500 dark:to-gold-700 dark:text-primary-950"
          aria-label="AI MUSLIM"
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-lg font-black backdrop-blur-sm">
            🕌
            <span className="absolute -right-1 -top-1 flex h-3 w-3 items-center justify-center rounded-full bg-green-500">
              <span className="h-2 w-2 animate-pulse rounded-full bg-green-300" />
            </span>
          </span>
          <span className="font-bold tracking-wide">AI MUSLIM</span>
        </button>
      )}

      {open && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[600px] max-h-[calc(100vh-3rem)] w-[400px] max-w-[calc(100vw-3rem)] flex-col overflow-hidden rounded-2xl border border-parchment-200 bg-white shadow-2xl dark:border-primary-800 dark:bg-primary-900">
          {/* Header avec branding */}
          <div className="flex items-center justify-between bg-gradient-to-r from-primary-700 to-primary-900 px-4 py-3 text-white dark:from-gold-500 dark:to-gold-700 dark:text-primary-950">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-xl backdrop-blur-sm">
                🕌
              </span>
              <div>
                <p className="text-base font-bold tracking-wide leading-tight">AI MUSLIM</p>
                <p className="text-[10px] opacity-80">Coran & Sunna authentique</p>
              </div>
            </div>
            <button onClick={() => { stopSpeaking(); setOpen(false) }} className="rounded-full p-1.5 hover:bg-white/20 dark:hover:bg-black/10" aria-label="Fermer">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 6.4L17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z" />
              </svg>
            </button>
          </div>

          <div className="border-b border-amber-300 bg-amber-50 px-3 py-2 text-[10px] leading-tight text-amber-900 dark:border-amber-700 dark:bg-amber-900/30 dark:text-amber-100">
            {t('chat.disclaimer')}
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-parchment-50 p-4 dark:bg-primary-950">
            {messages.length === 0 && (
              <div className="mt-8 text-center">
                <p className="mb-2 text-4xl">🕌</p>
                <p className="text-sm text-primary-500 dark:text-parchment-300">{t('chat.subtitle')}</p>
              </div>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={cn(
                  'rounded-xl p-3 text-sm',
                  m.role === 'user'
                    ? 'ml-auto max-w-[85%] bg-primary-700 text-white dark:bg-gold-500 dark:text-primary-950'
                    : 'mr-auto max-w-[85%] bg-white text-primary-900 shadow-sm dark:bg-primary-800 dark:text-parchment-50'
                )}
              >
                <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                {m.role === 'assistant' && (
                  <button
                    onClick={() => speaking === i ? stopSpeaking() : speak(m.content, i)}
                    className={cn(
                      'mt-2 flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition',
                      speaking === i
                        ? 'bg-gold-500 text-white'
                        : 'bg-primary-100 text-primary-700 hover:bg-primary-200 dark:bg-primary-700 dark:text-parchment-100 dark:hover:bg-primary-600'
                    )}
                    aria-label={speaking === i ? 'Arrêter' : 'Écouter'}
                  >
                    {speaking === i ? (
                      <>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></svg>
                        <span>Arrêter</span>
                      </>
                    ) : (
                      <>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" /></svg>
                        <span>Écouter</span>
                      </>
                    )}
                  </button>
                )}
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
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" /></svg>
            </button>
          </div>
        </div>
      )}
    </>
  )
}