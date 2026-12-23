'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Header } from '@/components/Header'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'
import { createRecognition, isRecognitionSupported } from '@/lib/chat-voice'
import { TARGET_LANGUAGES, targetLanguage, type TargetLangCode } from '@/lib/khoutba-prompt'

// La reconnaissance vocale se règle par pays : un prêche en darija est bien
// mieux transcrit avec le réglage marocain qu'avec l'arabe du Golfe.
const ACCENTS = [
  { code: 'ar-SA', label: 'Classique / Golfe' },
  { code: 'ar-MA', label: 'Maroc (darija)' },
  { code: 'ar-DZ', label: 'Algérie' },
  { code: 'ar-TN', label: 'Tunisie' },
  { code: 'ar-EG', label: 'Égypte' },
]

const LANG_KEY = 'iqra-khoutba-lang'
const ACCENT_KEY = 'iqra-khoutba-accent'

// Après une phrase reconnue, on attend un court instant une éventuelle suite
// avant d'envoyer : deux bouts de phrase partent alors en un seul appel.
const FLUSH_DELAY_MS = 350
const FLUSH_CHARS = 180
// Sous les plafonds du serveur (700 / 400).
const SEGMENT_MAX = 600
const CONTEXT_MAX = 400
const MAX_LINES = 150
const MAX_RETRIES = 3

interface Line { id: number; text: string; pending: boolean }

type Outcome =
  | { kind: 'ok'; text: string }
  | { kind: 'retry'; waitMs: number }
  | { kind: 'skip' }
  | { kind: 'fatal' }

type WakeLockSentinelLike = { release: () => Promise<void> }
type WakeLockNavigator = Navigator & {
  wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Découpe aux espaces un passage trop long pour un seul appel. */
function chunks(text: string): string[] {
  if (text.length <= SEGMENT_MAX) return [text]
  const out: string[] = []
  let current = ''
  for (const word of text.split(/\s+/)) {
    if (current && current.length + word.length + 1 > SEGMENT_MAX) {
      out.push(current)
      current = word
    } else {
      current = current ? `${current} ${word}` : word
    }
  }
  if (current) out.push(current)
  return out
}

export default function KhoutbaPage() {
  const { lang: uiLang } = useT()
  const [supported, setSupported] = useState<boolean | null>(null)
  const [listening, setListening] = useState(false)
  const [target, setTarget] = useState<TargetLangCode>('fr')
  const [accent, setAccent] = useState('ar-SA')
  const [lines, setLines] = useState<Line[]>([])
  const [interim, setInterim] = useState('')
  const [micNotice, setMicNotice] = useState<string | null>(null)
  const [netNotice, setNetNotice] = useState<string | null>(null)

  // Tout l'état lu par les rappels du micro et de la file de traduction vit
  // dans des refs : ces rappels survivent aux rendus et liraient sinon des
  // valeurs figées au moment où l'écoute a démarré.
  const activeRef = useRef(false)
  const recRef = useRef<ReturnType<typeof createRecognition>>(null)
  const targetRef = useRef<TargetLangCode>('fr')
  const accentRef = useRef('ar-SA')
  const bufferRef = useRef<string[]>([])
  const busyRef = useRef(false)
  const contextRef = useRef('')
  const lastFinalRef = useRef('')
  const startedAtRef = useRef(0)
  const quickEndsRef = useRef(0)
  const idRef = useRef(0)
  const flushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  // ── Écran allumé ────────────────────────────────────────────────────────
  // Un téléphone qui se met en veille coupe le micro au bout d'une minute :
  // sans ce verrou, la traduction s'arrêterait en plein prêche.
  const acquireWakeLock = useCallback(async () => {
    try {
      const nav = navigator as WakeLockNavigator
      if (nav.wakeLock && !wakeLockRef.current) {
        wakeLockRef.current = await nav.wakeLock.request('screen')
      }
    } catch { /* refusé (batterie faible) : l'écoute continue sans verrou */ }
  }, [])

  const releaseWakeLock = useCallback(() => {
    wakeLockRef.current?.release().catch(() => {})
    wakeLockRef.current = null
  }, [])

  // ── Traduction ──────────────────────────────────────────────────────────
  const translate = async (segment: string): Promise<Outcome> => {
    try {
      const res = await fetch('/api/khoutba-translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ segment, context: contextRef.current, lang: targetRef.current }),
      })
      if (res.ok) {
        const data = await res.json()
        return { kind: 'ok', text: typeof data.translation === 'string' ? data.translation : '' }
      }
      if (res.status === 429) {
        const wait = Number(res.headers.get('Retry-After')) || 5
        return { kind: 'retry', waitMs: Math.min(wait, 15) * 1000 }
      }
      const data = await res.json().catch(() => null)
      if (res.status === 503 || data?.code === 'bad_key') return { kind: 'fatal' }
      if (data?.code === 'rate_limit') return { kind: 'retry', waitMs: 4000 }
      return { kind: 'skip' }
    } catch {
      // Le fetch lui-même a échoué : réseau coupé, on retente.
      return { kind: 'retry', waitMs: 3000 }
    }
  }

  /** Prend dans la file autant de phrases qu'un appel peut en porter. */
  const takeSegment = (): string => {
    const parts: string[] = []
    let size = 0
    while (bufferRef.current.length > 0) {
      const next = bufferRef.current[0]
      if (parts.length > 0 && size + next.length + 1 > SEGMENT_MAX) break
      parts.push(next)
      size += next.length + 1
      bufferRef.current.shift()
    }
    return parts.join(' ')
  }

  // Un seul appel à la fois : l'ordre des sous-titres est celui du prêche, et
  // ce qui est dit pendant un appel part groupé dans le suivant.
  const pump = async () => {
    if (busyRef.current) return
    busyRef.current = true
    let retries = 0
    try {
      while (bufferRef.current.length > 0) {
        const segment = takeSegment()
        const id = ++idRef.current
        const drop = () => setLines((l) => l.filter((x) => x.id !== id))
        setLines((l) => [...l, { id, text: '', pending: true }].slice(-MAX_LINES))

        const outcome = await translate(segment)

        if (outcome.kind === 'retry' && retries < MAX_RETRIES) {
          retries++
          drop()
          bufferRef.current.unshift(segment)
          setNetNotice('La traduction prend du retard, elle reprend dans un instant.')
          await sleep(outcome.waitMs)
          continue
        }
        retries = 0
        // Traduit ou non, le passage a été prononcé : il sert de contexte au suivant.
        contextRef.current = `${contextRef.current} ${segment}`.trim().slice(-CONTEXT_MAX)

        if (outcome.kind === 'ok') {
          const text = outcome.text
          if (text) setLines((l) => l.map((x) => (x.id === id ? { id, text, pending: false } : x)))
          else drop()
          setNetNotice(null)
        } else if (outcome.kind === 'fatal') {
          drop()
          bufferRef.current = []
          setNetNotice('Le service de traduction n\'est pas disponible pour le moment.')
          stop()
        } else {
          drop()
          setNetNotice('Un passage n\'a pas pu être traduit.')
        }
      }
    } finally {
      busyRef.current = false
    }
  }

  const pushFinal = (raw: string) => {
    const text = raw.trim()
    const prev = lastFinalRef.current
    if (!text || text === prev) return
    // Chrome sur Android renvoie parfois le texte cumulé à chaque résultat :
    // on ne garde que ce qui est nouveau.
    const fresh = prev && text.startsWith(prev) ? text.slice(prev.length).trim() : text
    lastFinalRef.current = text
    if (fresh.length < 2) return

    bufferRef.current.push(...chunks(fresh))
    const size = bufferRef.current.reduce((n, s) => n + s.length, 0)
    if (flushTimerRef.current) clearTimeout(flushTimerRef.current)
    if (size >= FLUSH_CHARS) void pump()
    else flushTimerRef.current = setTimeout(() => void pump(), FLUSH_DELAY_MS)
  }

  // ── Micro ───────────────────────────────────────────────────────────────
  const startRecognition = () => {
    const rec = createRecognition(accentRef.current)
    if (!rec) return
    rec.continuous = true
    lastFinalRef.current = ''
    startedAtRef.current = Date.now()

    rec.onresult = (e) => {
      quickEndsRef.current = 0
      let live = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i]
        const text = r[0]?.transcript ?? ''
        if (r.isFinal) pushFinal(text)
        else live += text
      }
      setInterim(live.trim())
    }

    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        setMicNotice('Le micro est bloqué. Autorise-le pour ce site (cadenas dans la barre d\'adresse), puis relance.')
        stop()
      } else if (e.error === 'audio-capture') {
        setMicNotice('Aucun micro détecté sur cet appareil.')
        stop()
      } else if (e.error === 'language-not-supported') {
        if (accentRef.current !== 'ar-SA') {
          // Réglage régional absent de ce navigateur : l'arabe standard prend le relais au redémarrage.
          accentRef.current = 'ar-SA'
          setAccent('ar-SA')
        } else {
          setMicNotice('Ce navigateur ne reconnaît pas l\'arabe parlé.')
          stop()
        }
      } else if (e.error === 'network') {
        setMicNotice('Connexion instable : l\'écoute reprend dès que possible.')
      }
      // « no-speech » et « aborted » : simples silences, le redémarrage suffit.
    }

    rec.onend = () => {
      recRef.current = null
      setInterim('')
      if (!activeRef.current) return
      // Le navigateur coupe l'écoute après un silence : on la relance. Mais si
      // elle retombe aussitôt plusieurs fois de suite, insister ne sert à rien.
      quickEndsRef.current = Date.now() - startedAtRef.current < 1500 ? quickEndsRef.current + 1 : 0
      if (quickEndsRef.current >= 5) {
        setMicNotice('L\'écoute s\'interrompt aussitôt lancée. Vérifie le micro et la connexion, puis relance.')
        stop()
        return
      }
      restartTimerRef.current = setTimeout(startRecognition, 300)
    }

    recRef.current = rec
    try {
      rec.start()
    } catch {
      setMicNotice('Impossible de démarrer le micro.')
      stop()
    }
  }

  const start = () => {
    if (activeRef.current) return
    activeRef.current = true
    quickEndsRef.current = 0
    setMicNotice(null)
    setNetNotice(null)
    setListening(true)
    void acquireWakeLock()
    startRecognition()
  }

  const stop = () => {
    activeRef.current = false
    setListening(false)
    if (restartTimerRef.current) clearTimeout(restartTimerRef.current)
    // stop() et non abort() : le navigateur rend la dernière phrase entendue.
    recRef.current?.stop()
    releaseWakeLock()
    if (flushTimerRef.current) clearTimeout(flushTimerRef.current)
    void pump()
  }

  // ── Cycle de vie ────────────────────────────────────────────────────────
  const teardown = useCallback(() => {
    activeRef.current = false
    bufferRef.current = []
    if (restartTimerRef.current) clearTimeout(restartTimerRef.current)
    if (flushTimerRef.current) clearTimeout(flushTimerRef.current)
    recRef.current?.abort()
    releaseWakeLock()
  }, [releaseWakeLock])

  useEffect(() => {
    setSupported(isRecognitionSupported())
    const savedAccent = localStorage.getItem(ACCENT_KEY)
    if (savedAccent && ACCENTS.some((a) => a.code === savedAccent)) {
      accentRef.current = savedAccent
      setAccent(savedAccent)
    }
    return teardown
  }, [teardown])

  // Langue de sortie : le dernier choix, sinon la langue de l'interface.
  useEffect(() => {
    const chosen = targetLanguage(localStorage.getItem(LANG_KEY)) ?? targetLanguage(uiLang)
    if (chosen) {
      targetRef.current = chosen.code
      setTarget(chosen.code)
    }
  }, [uiLang])

  // Le verrou d'écran est rendu dès que la page passe en arrière-plan.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible' && activeRef.current) {
        wakeLockRef.current = null
        void acquireWakeLock()
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [acquireWakeLock])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [lines, interim])

  const chooseTarget = (code: string) => {
    const chosen = targetLanguage(code)
    if (!chosen) return
    targetRef.current = chosen.code
    setTarget(chosen.code)
    localStorage.setItem(LANG_KEY, chosen.code)
  }

  const chooseAccent = (code: string) => {
    accentRef.current = code
    setAccent(code)
    localStorage.setItem(ACCENT_KEY, code)
  }

  const selectClass = 'w-full rounded-lg border border-parchment-200 bg-white px-3 py-2.5 text-sm text-primary-900 focus:border-primary-500 focus:outline-none disabled:opacity-60 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-50'
  const notice = micNotice || netNotice
  const lastId = lines[lines.length - 1]?.id

  return (
    <>
      <Header />
      <main className="mx-auto flex max-w-3xl flex-col px-4 py-6 sm:px-6">
        <div className="mb-4 text-center">
          <p className="font-arabic text-2xl text-gold-600 dark:text-gold-300">تَرْجَمَةُ الْخُطْبَة</p>
          <h1 className="mt-1 text-2xl font-bold text-primary-900 dark:text-parchment-50 sm:text-3xl">Khoutba en direct</h1>
          <p className="mt-1 text-sm text-primary-600 dark:text-parchment-200">
            La traduction du prêche s&apos;affiche pendant que l&apos;imam parle.
          </p>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-primary-600 dark:text-parchment-300">Traduire en</span>
            <select value={target} onChange={(e) => chooseTarget(e.target.value)} className={selectClass}>
              {TARGET_LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-primary-600 dark:text-parchment-300">Arabe de l&apos;imam</span>
            {/* Le réglage du micro ne peut pas changer en cours d'écoute. */}
            <select value={accent} onChange={(e) => chooseAccent(e.target.value)} disabled={listening} className={selectClass}>
              {ACCENTS.map((a) => <option key={a.code} value={a.code}>{a.label}</option>)}
            </select>
          </label>
        </div>

        <section className="overflow-hidden rounded-2xl border border-parchment-200 bg-white/80 shadow-sm dark:border-primary-800 dark:bg-primary-900/70">
          <div className="flex items-center justify-between border-b border-parchment-200 px-4 py-2 dark:border-primary-800">
            <span className="text-xs font-semibold uppercase tracking-widest text-primary-600 dark:text-parchment-300">Sous-titres</span>
            <span className={cn(
              'flex items-center gap-2 text-xs font-bold uppercase tracking-widest',
              listening ? 'text-red-600 dark:text-red-400' : 'text-primary-400 dark:text-parchment-400'
            )}>
              <span className={cn('h-2 w-2 rounded-full', listening ? 'animate-pulse bg-red-500' : 'bg-primary-300 dark:bg-primary-600')} />
              {listening ? 'En direct' : 'En pause'}
            </span>
          </div>

          <div ref={scrollRef} aria-live="polite" className="h-[44vh] min-h-[240px] space-y-3 overflow-y-auto px-4 py-4 sm:px-6">
            {lines.length === 0 && !interim && (
              <p className="pt-10 text-center text-sm text-primary-500 dark:text-parchment-300">
                {listening
                  ? 'En écoute… la traduction apparaît dès les premières paroles.'
                  : 'Appuie sur Démarrer, puis approche le téléphone de la voix de l\'imam.'}
              </p>
            )}
            {lines.map((line) => (
              <p
                key={line.id}
                dir="auto"
                className={cn(
                  'text-xl leading-relaxed transition-colors sm:text-2xl',
                  line.id === lastId
                    ? 'font-medium text-primary-900 dark:text-parchment-50'
                    : 'text-primary-600 dark:text-parchment-300'
                )}
              >
                {line.pending ? (
                  <span className="inline-flex gap-1.5 py-2" aria-label="Traduction en cours">
                    {[0, 150, 300].map((delay) => (
                      <span key={delay} className="h-2 w-2 animate-bounce rounded-full bg-gold-500" style={{ animationDelay: `${delay}ms` }} />
                    ))}
                  </span>
                ) : line.text}
              </p>
            ))}
            {interim && (
              <p dir="rtl" className="font-arabic text-lg leading-loose text-primary-400 dark:text-parchment-400">{interim}</p>
            )}
          </div>
        </section>

        {notice && (
          <p role="status" className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-900/30 dark:text-amber-100">
            {notice}
          </p>
        )}

        <div className="mt-4">
          {supported === false ? (
            <p className="rounded-lg border border-parchment-200 bg-white/80 p-4 text-center text-sm text-primary-700 dark:border-primary-800 dark:bg-primary-900/70 dark:text-parchment-200">
              Ce navigateur ne propose pas la reconnaissance vocale. Ouvre cette page dans Chrome (Android ou ordinateur) ou dans un Safari récent (iPhone).
            </p>
          ) : (
            <button
              onClick={listening ? stop : start}
              disabled={supported === null}
              className={cn(
                'flex w-full items-center justify-center gap-3 rounded-full px-6 py-4 text-lg font-bold shadow-lg transition active:scale-[0.98] disabled:opacity-50',
                listening
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-primary-700 text-white hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400'
              )}
            >
              {listening ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z" />
                </svg>
              )}
              {listening ? 'Arrêter' : 'Démarrer la traduction'}
            </button>
          )}
        </div>

        <p className="mt-4 text-center text-xs leading-relaxed text-primary-500 dark:text-parchment-400">
          Traduction automatique : elle peut contenir des erreurs. Pour un point important, demande confirmation à l&apos;imam.
          <br />
          La voix est transcrite par le service vocal de ton navigateur, puis le texte est traduit par l&apos;IA.
        </p>
      </main>
    </>
  )
}
