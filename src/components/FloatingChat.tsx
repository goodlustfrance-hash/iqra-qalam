'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { usePathname } from 'next/navigation'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'
import { isRecognitionSupported, createRecognition } from '@/lib/chat-voice'

interface Message { role: 'user' | 'assistant'; content: string }

const CrescentStar = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.28 15.52c-1.29 3.15-4.35 5.36-7.94 5.36-4.73 0-8.57-3.84-8.57-8.57 0-3.59 2.21-6.65 5.36-7.94-0.62 1.34-0.96 2.83-0.96 4.4 0 5.72 4.64 10.36 10.36 10.36 0.6 0 1.18-0.05 1.75-0.15z" />
    <polygon points="18,3.5 18.9,5.8 21.3,5.8 19.4,7.3 20.1,9.6 18,8.2 15.9,9.6 16.6,7.3 14.7,5.8 17.1,5.8" />
  </svg>
)

export function FloatingChat() {
  const { t, lang } = useT()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [recording, setRecording] = useState(false)
  const [recSupported, setRecSupported] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const recRef = useRef<ReturnType<typeof createRecognition>>(null)

  useEffect(() => { setRecSupported(isRecognitionSupported()) }, [])
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }) }, [messages])
  useEffect(() => () => { recRef.current?.abort() }, [])

  const startRecording = useCallback(() => {
    if (recording) { recRef.current?.stop(); return }
    const langMap: Record<string, string> = { fr: 'fr-FR', en: 'en-US', es: 'es-ES', id: 'id-ID', zh: 'zh-CN' }
    const rec = createRecognition(langMap[lang] || 'fr-FR')
    if (!rec) return
    recRef.current = rec
    let finalText = ''
    rec.onresult = (e) => {
      let interim = ''
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i]
        if (r.isFinal) finalText += r[0].transcript
        else interim += r[0].transcript
      }
      setInput((finalText + interim).trim())
    }
    rec.onend = () => { setRecording(false); recRef.current = null }
    rec.onerror = () => { setRecording(false); recRef.current = null }
    try { rec.start(); setRecording(true); setInput('') } catch { setRecording(false) }
  }, [lang, recording])

  const send = async () => {
    if (!input.trim() || loading) return
    if (recording) recRef.current?.stop()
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
    } catch { setError(t('chat.error')) } finally { setLoading(false) }
  }

  if (pathname === '/chat') return null

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="group fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-gradient-to-br from-primary-700 to-primary-900 px-5 py-3 text-white shadow-2xl transition-all hover:scale-105 hover:shadow-gold-500/50 dark:from-gold-500 dark:to-gold-700 dark:text-primary-950"
          aria-label="AI MUSLIM"
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
            <CrescentStar size={20} />
            <span className="absolute -right-1 -top-1 flex h-3 w-3 items-center justify-center rounded-full bg-green-500">
              <span className="h-2 w-2 animate-pulse rounded-full bg-green-300" />
            </span>
          </span>
          <span className="font-bold tracking-wide">AI MUSLIM</span>
        </button>
      )}

      {open && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[600px] max-h-[calc(100vh-3rem)] w-[400px] max-w-[calc(100vw-3rem)] flex-col overflow-hidden rounded-2xl border border-parchment-200 bg-white shadow-2xl dark:border-primary-800 dark:bg-primary-900">
          <div className="flex items-center justify-between bg-gradient-to-r from-primary-700 to-primary-900 px-4 py-3 text-white dark:from-gold-500 dark:to-gold-700 dark:text-primary-950">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                <CrescentStar size={22} />
              </span>
              <div>
                <p className="text-base font-bold tracking-wide leading-tight">AI MUSLIM</p>
                <p className="text-[10px] opacity-80">Coran & Sunna authentique</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="rounded-full p-1.5 hover:bg-white/20 dark:hover:bg-black/10" aria-label="Fermer">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.4L17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z" /></svg>
            </button>
          </div>

          <div className="border-b border-amber-300 bg-amber-50 px-3 py-2 text-[10px] leading-tight text-amber-900 dark:border-amber-700 dark:bg-amber-900/30 dark:text-amber-100">
            {t('chat.disclaimer')}
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-parchment-50 p-4 dark:bg-primary-950">
            {messages.length === 0 && (
              <div className="mt-6 text-center">
                <div className="mb-3 flex justify-center text-primary-500 dark:text-gold-300"><CrescentStar size={40} /></div>
                <p className="mb-2 font-display text-base italic leading-relaxed text-gold-700 dark:text-gold-300">
                  As-salamu alaykum wa rahmatullahi wa barakatuh
                </p>
                <p className="text-sm text-primary-500 dark:text-parchment-300">{t('chat.subtitle')}</p>
              </div>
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

          <div className="flex items-center gap-2 border-t border-parchment-200 bg-white p-2 dark:border-primary-800 dark:bg-primary-900">
            {recSupported && (
              <button
                onClick={startRecording}
                disabled={loading}
                className={cn(
                  'flex flex-shrink-0 items-center justify-center rounded-full h-10 w-10 transition',
                  recording
                    ? 'animate-pulse bg-red-500 text-white'
                    : 'bg-parchment-100 text-primary-700 hover:bg-parchment-200 dark:bg-primary-800 dark:text-gold-300 dark:hover:bg-primary-700'
                )}
                aria-label={recording ? t('chat.stopRec') : t('chat.startRec')}
                title={recording ? t('chat.stopRec') : t('chat.startRec')}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z" />
                </svg>
              </button>
            )}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
              placeholder={recording ? t('chat.listening') : t('chat.placeholder')}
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