'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { usePathname } from 'next/navigation'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'
import { isRecognitionSupported, createRecognition } from '@/lib/chat-voice'
import { ChatText } from '@/components/ChatText'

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

    // Détection: si la question parle de prière/mosquée, tenter d'obtenir la géoloc
    const needsLocation = /pri[eè]re|salat|salah|namaz|prochain|horaire|adhan|athan|fajr|dhuhr|zuhr|asr|maghrib|isha|mosqu[eé]e|masjid|proche|autour|itin[eé]raire|où|near|nearest/i.test(userMsg.content)
    let location: { lat: number; lon: number } | undefined
    if (needsLocation) {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        setMessages((m) => [...m, { role: 'assistant', content: '⚠️ Ton navigateur ne supporte pas la géolocalisation.' }])
        setLoading(false)
        return
      }
      // Cache local (30 min)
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

  // Sur /khoutba le bouton flottant recouvrirait les sous-titres en cours de lecture.
  if (pathname === '/chat' || pathname === '/khoutba' || pathname === '/qalam' || pathname === '/mathourat' || pathname.startsWith('/citadelle/')) return null

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="group fixed bottom-6 right-6 z-50 h-24 w-24 sm:h-28 sm:w-28 rounded-full transition-transform hover:scale-110 focus:outline-none"
          aria-label="IRSHAD IA"
          style={{ filter: 'drop-shadow(0 8px 20px rgba(0,0,0,0.4))' }}
        >
          <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" className="h-full w-full">
            <defs>
              <path id="ai-arc-top" d="M 18,60 A 42,42 0 0,1 102,60" />
              <radialGradient id="ai-ring" cx="50%" cy="30%" r="80%">
                <stop offset="0%" stopColor="#134e4a" />
                <stop offset="60%" stopColor="#0f3d3a" />
                <stop offset="100%" stopColor="#052e2b" />
              </radialGradient>
              <radialGradient id="ai-green" cx="30%" cy="25%" r="85%">
                <stop offset="0%" stopColor="#4ade80" />
                <stop offset="45%" stopColor="#16a34a" />
                <stop offset="90%" stopColor="#166534" />
                <stop offset="100%" stopColor="#0f3d24" />
              </radialGradient>
              <linearGradient id="ai-shine" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.75" />
                <stop offset="60%" stopColor="#ffffff" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
            </defs>

            <circle cx="60" cy="60" r="58" fill="url(#ai-ring)" stroke="#f2c14e" strokeWidth="1.2" />

            <text fill="#f2c14e" fontSize="15" fontWeight="900" letterSpacing="3.2" fontFamily="ui-sans-serif, system-ui, sans-serif" textAnchor="middle" style={{ filter: 'drop-shadow(0 1px 1.5px rgba(0,0,0,0.55))' }}>
              <textPath href="#ai-arc-top" startOffset="50%">IRSHAD IA</textPath>
            </text>

            {/* Étoile 5 branches en bas pour équilibre */}
            <g fill="#f2c14e" stroke="#8a6300" strokeWidth="0.4" style={{ filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.45))' }}>
              <polygon points="60,98 61.8,103.5 67.7,103.5 62.9,106.9 64.7,112.4 60,109 55.3,112.4 57.1,106.9 52.3,103.5 58.2,103.5" />
            </g>

            <circle cx="60" cy="60" r="32" fill="url(#ai-green)" stroke="#f2c14e" strokeWidth="0.9" />
            <ellipse cx="52" cy="48" rx="13" ry="5" fill="url(#ai-shine)" opacity="0.65" />

            <image href="/ai-icon.png" x="32" y="32" width="56" height="56" preserveAspectRatio="xMidYMid meet" />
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
                <img src="/ai-icon.png" alt="" className="h-9 w-9 object-contain" />
              </span>
              <div>
                <p className="text-base font-bold tracking-wide leading-tight">IRSHAD IA</p>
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
                <div className="mb-3 flex justify-center"><img src="/ai-icon.png" alt="" className="h-16 w-16 object-contain" /></div>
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
                <ChatText text={m.content} />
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
