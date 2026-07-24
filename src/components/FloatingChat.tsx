'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { usePathname } from 'next/navigation'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'
import { isRecognitionSupported, createRecognition } from '@/lib/chat-voice'
import { CrescentStar3D } from '@/components/CrescentStar3D'

interface Message { role: 'user' | 'assistant'; content: string }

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
          className="group fixed bottom-6 right-6 z-50 h-24 w-24 sm:h-28 sm:w-28 rounded-full transition-transform hover:scale-110 focus:outline-none"
          aria-label="AI MUSLIM"
          style={{ filter: 'drop-shadow(0 8px 20px rgba(0,0,0,0.4))' }}
        >
          <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" className="h-full w-full">
            <defs>
              <path id="ai-muslim-arc" d="M 60,60 m -48,0 a 48,48 0 1,1 96,0 a 48,48 0 1,1 -96,0" />
              <radialGradient id="ai-muslim-ring" cx="50%" cy="30%" r="80%">
                <stop offset="0%" stopColor="#134e4a" />
                <stop offset="60%" stopColor="#0f3d3a" />
                <stop offset="100%" stopColor="#052e2b" />
              </radialGradient>
              <radialGradient id="ai-muslim-green" cx="30%" cy="25%" r="85%">
                <stop offset="0%" stopColor="#4ade80" />
                <stop offset="45%" stopColor="#16a34a" />
                <stop offset="90%" stopColor="#166534" />
                <stop offset="100%" stopColor="#0f3d24" />
              </radialGradient>
              <radialGradient id="ai-muslim-gold" cx="28%" cy="22%" r="95%">
                <stop offset="0%" stopColor="#fff8dc" />
                <stop offset="18%" stopColor="#ffe888" />
                <stop offset="42%" stopColor="#f2c14e" />
                <stop offset="70%" stopColor="#b8860b" />
                <stop offset="100%" stopColor="#5c3d00" />
              </radialGradient>
              <linearGradient id="ai-muslim-shine" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.75" />
                <stop offset="60%" stopColor="#ffffff" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
            </defs>

            <circle cx="60" cy="60" r="58" fill="url(#ai-muslim-ring)" stroke="#f2c14e" strokeWidth="1.2" />

            <text fill="#f2c14e" fontSize="10.5" fontWeight="800" letterSpacing="3.2" fontFamily="ui-sans-serif, system-ui, sans-serif">
              <textPath href="#ai-muslim-arc" startOffset="0">
                ✦ AI MUSLIM ✦ AI MUSLIM ✦ AI MUSLIM
              </textPath>
            </text>

            <circle cx="60" cy="60" r="34" fill="url(#ai-muslim-green)" stroke="#f2c14e" strokeWidth="0.9" />
            <ellipse cx="52" cy="46" rx="14" ry="6" fill="url(#ai-muslim-shine)" opacity="0.7" />

            <g transform="translate(40 40) scale(1.66)">
              <path
                d="M20.28 15.52c-1.29 3.15-4.35 5.36-7.94 5.36-4.73 0-8.57-3.84-8.57-8.57 0-3.59 2.21-6.65 5.36-7.94-0.62 1.34-0.96 2.83-0.96 4.4 0 5.72 4.64 10.36 10.36 10.36 0.6 0 1.18-0.05 1.75-0.15z"
                fill="url(#ai-muslim-gold)"
                stroke="#8a6300"
                strokeWidth="0.2"
              />
              <path
                d="M5.5 8.5 Q7.5 5.8 11 5.2 Q10 6.8 8.2 8.4 Q6.8 9.4 5.5 8.5 Z"
                fill="url(#ai-muslim-shine)"
              />
              <circle cx="6.4" cy="7.2" r="0.55" fill="#ffffff" opacity="0.95" />
              <polygon
                points="18,3.5 18.9,5.8 21.3,5.8 19.4,7.3 20.1,9.6 18,8.2 15.9,9.6 16.6,7.3 14.7,5.8 17.1,5.8"
                fill="url(#ai-muslim-gold)"
                stroke="#8a6300"
                strokeWidth="0.2"
              />
              <circle cx="17.5" cy="5.3" r="0.32" fill="#ffffff" opacity="0.95" />
            </g>
          </svg>

          <span className="pointer-events-none absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-green-500 ring-2 ring-white dark:ring-primary-900">
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-200" />
          </span>
        </button>
      )}

      {open && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[600px] max-h-[calc(100vh-3rem)] w-[400px] max-w-[calc(100vw-3rem)] flex-col overflow-hidden rounded-2xl border border-parchment-200 bg-white shadow-2xl dark:border-primary-800 dark:bg-primary-900">
          <div className="flex items-center justify-between bg-gradient-to-r from-primary-700 to-primary-900 px-4 py-3 text-white dark:from-gold-500 dark:to-gold-700 dark:text-primary-950">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                <CrescentStar3D size={22} />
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
                <div className="mb-3 flex justify-center text-primary-500 dark:text-gold-300"><CrescentStar3D size={40} /></div>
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