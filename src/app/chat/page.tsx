'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { Header } from '@/components/Header'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'
import { isRecognitionSupported, createRecognition } from '@/lib/chat-voice'
import { ChatText } from '@/components/ChatText'

interface Message { role: 'user' | 'assistant'; content: string }

export default function ChatPage() {
  const { t, lang } = useT()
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

    const needsLocation = /pri[eè]re|salat|salah|namaz|prochain|horaire|adhan|athan|fajr|dhuhr|zuhr|asr|maghrib|isha|mosqu[eé]e|masjid|proche|autour|itin[eé]raire|où|near|nearest/i.test(userMsg.content)
    let location: { lat: number; lon: number } | undefined
    if (needsLocation) {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        setMessages((m) => [...m, { role: 'assistant', content: '⚠️ Ton navigateur ne supporte pas la géolocalisation.' }])
        setLoading(false)
        return
      }
      const stored = localStorage.getItem('iqra-user-location')
      if (stored) {
        try {
          const p = JSON.parse(stored) as { lat: number; lon: number; ts: number }
          if (Date.now() - p.ts < 30 * 60 * 1000) location = { lat: p.lat, lon: p.lon }
        } catch {}
      }
      if (!location) {
        setMessages((m) => [...m, { role: 'assistant', content: '📍 Je récupère ta position… (clique **Autoriser** si ton navigateur demande)' }])
        try {
          const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
            navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 })
          )
          location = { lat: pos.coords.latitude, lon: pos.coords.longitude }
          localStorage.setItem('iqra-user-location', JSON.stringify({ ...location, ts: Date.now() }))
          setMessages((m) => m.slice(0, -1))
        } catch (e) {
          const err = e as GeolocationPositionError
          let msg = '❌ Impossible d\'obtenir ta position.'
          if (err.code === 1) msg = '❌ Tu as refusé l\'accès à ta position. Autorise-la dans les réglages du site (🔒 dans la barre d\'adresse) puis réessaie.'
          else if (err.code === 2) msg = '❌ Position indisponible. Vérifie que la géolocalisation est activée sur ton appareil.'
          else if (err.code === 3) msg = '❌ Délai dépassé. Réessaie dans un endroit avec meilleur GPS/Wi-Fi.'
          setMessages((m) => [...m.slice(0, -1), { role: 'assistant', content: msg }])
          setLoading(false)
          return
        }
      }
    }

    try {
      const res = await fetch('/api/islam-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages, location }),
      })
      if (!res.ok) {
        // Le serveur renvoie un code : on évite d'accuser à tort la connexion de l'utilisateur.
        const body = await res.json().catch(() => ({} as { code?: string }))
        const code = (body as { code?: string }).code
        if (code === 'no_key') setError(t('chat.configMissing'))
        else if (code === 'rate_limit') setError(t('chat.rateLimited'))
        else setError(t('chat.serviceDown'))
        setLoading(false)
        return
      }
      const data = await res.json()
      setMessages((m) => [...m, { role: 'assistant', content: data.reply }])
    } catch {
      // Ici seulement le fetch lui-même a échoué : c'est bien un problème réseau.
      setError(typeof navigator !== 'undefined' && navigator.onLine === false ? t('chat.offline') : t('chat.error'))
    } finally { setLoading(false) }
  }

  return (
    <>
      <Header />
      <main className="mx-auto flex h-[calc(100vh-64px)] max-w-3xl flex-col px-6 py-6">
        <div className="mb-4 flex items-center justify-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-green-600 to-green-800 shadow-lg overflow-hidden ring-2 ring-gold-400">
            <img src="/ai-icon.png" alt="" className="h-10 w-10 object-contain" />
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
            <div className="mt-12 text-center">
              <p className="mb-3 font-display text-xl italic text-gold-700 dark:text-gold-300">
                As-salamu alaykum wa rahmatullahi wa barakatuh
              </p>
              <p className="text-sm text-primary-500 dark:text-parchment-300">
                💬 {t('chat.subtitle')}
              </p>
            </div>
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
              <ChatText text={m.content} />
            </div>
          ))}
          {loading && (
            <div className="mr-auto max-w-[85%] animate-pulse rounded-xl bg-parchment-100 p-4 text-sm text-primary-500 dark:bg-primary-800 dark:text-parchment-300">
              {t('chat.sending')}
            </div>
          )}
          {error && <p className="text-center text-sm text-red-600 dark:text-red-300">{error}</p>}
        </div>

        <div className="flex items-center gap-2">
          {recSupported && (
            <button
              onClick={startRecording}
              disabled={loading}
              className={cn(
                'flex flex-shrink-0 items-center justify-center rounded-full h-12 w-12 transition',
                recording
                  ? 'animate-pulse bg-red-500 text-white'
                  : 'bg-parchment-100 text-primary-700 hover:bg-parchment-200 dark:bg-primary-800 dark:text-gold-300 dark:hover:bg-primary-700'
              )}
              aria-label={recording ? t('chat.stopRec') : t('chat.startRec')}
              title={recording ? t('chat.stopRec') : t('chat.startRec')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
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