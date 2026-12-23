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
const VOICE_KEY = 'iqra-khoutba-voice'

// La voix sort par où le téléphone l'envoie (écouteurs branchés ou
// haut-parleur) : une page web ne choisit pas. Ce réglage dit seulement à
// l'application si le micro risque d'entendre sa propre voix.
type VoiceMode = 'off' | 'earphones' | 'speaker'
const VOICE_MODES: { code: VoiceMode; label: string }[] = [
  { code: 'off', label: 'Sans voix' },
  { code: 'earphones', label: 'Écouteurs' },
  { code: 'speaker', label: 'Haut-parleur' },
]

// Au-delà de ce retard la voix saute aux phrases récentes : un interprète qui
// récite un passage vieux d'une minute n'est plus en direct.
const MAX_SPEECH_BACKLOG = 5
const KEEP_AFTER_SKIP = 2
// Après la fin d'une phrase lue, le micro en capte encore l'écho un instant.
const ECHO_TAIL_MS = 700

// Après une phrase reconnue, on attend un court instant une éventuelle suite
// avant d'envoyer : deux bouts de phrase partent alors en un seul appel.
const FLUSH_DELAY_MS = 350
const FLUSH_CHARS = 180
// Sous les plafonds du serveur (700 / 400).
const SEGMENT_MAX = 600
const CONTEXT_MAX = 400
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

/** Un dixième de seconde de silence, pour déverrouiller la lecture audio. */
function silentWav(): Blob {
  const samples = 800
  const buffer = new ArrayBuffer(44 + samples)
  const view = new DataView(buffer)
  const ascii = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i))
  }
  ascii(0, 'RIFF'); view.setUint32(4, 36 + samples, true); ascii(8, 'WAVE')
  ascii(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true)
  view.setUint32(24, 8000, true); view.setUint32(28, 8000, true); view.setUint16(32, 1, true); view.setUint16(34, 8, true)
  ascii(36, 'data'); view.setUint32(40, samples, true)
  new Uint8Array(buffer, 44).fill(128)
  return new Blob([buffer], { type: 'audio/wav' })
}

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

/**
 * Regroupe les sous-titres en paragraphes pour le fichier téléchargé. À
 * l'écran un segment par ligne se lit bien ; dans un document, des centaines
 * de bouts de phrase isolés seraient illisibles. On coupe à une fin de phrase
 * dès que le paragraphe est assez long, et d'office s'il n'en vient aucune.
 */
function paragraphs(texts: string[]): string[] {
  const out: string[] = []
  let current = ''
  for (const text of texts) {
    current = current ? `${current} ${text}` : text
    const endsSentence = /[.!?»”…。؟۔]$/.test(text)
    if ((current.length >= 400 && endsSentence) || current.length >= 900) {
      out.push(current)
      current = ''
    }
  }
  if (current) out.push(current)
  return out
}

const svgProps = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const

const ExpandIcon = () => (
  <svg {...svgProps}><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" /></svg>
)
const CompressIcon = () => (
  <svg {...svgProps}><path d="M3 8h5V3M21 8h-5V3M3 16h5v5M21 16h-5v5" /></svg>
)
const DownloadIcon = () => (
  <svg {...svgProps}><path d="M12 3v12M7 10l5 5 5-5M4 21h16" /></svg>
)
const SpeakerIcon = () => (
  <svg {...svgProps}><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /></svg>
)
const SpeakerOffIcon = () => (
  <svg {...svgProps}><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="m22 9-6 6M16 9l6 6" /></svg>
)
const ArrowDownIcon = () => (
  <svg {...svgProps} width={16} height={16}><path d="M12 5v14M6 13l6 6 6-6" /></svg>
)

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
  const [full, setFull] = useState(false)
  // Faux dès que le lecteur remonte dans le texte pour relire.
  const [pinned, setPinned] = useState(true)
  // Dernière phrase déjà traduite au moment où le lecteur a quitté le direct.
  const [leftAtId, setLeftAtId] = useState<number | null>(null)
  // Vrai un court instant après l'arrêt : la dernière phrase est encore en route.
  const [settling, setSettling] = useState(false)
  const [voice, setVoice] = useState<VoiceMode>('off')
  const [speaking, setSpeaking] = useState(false)
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null)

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
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLElement>(null)
  const pinnedRef = useRef(true)
  const lastTopRef = useRef(0)
  const voiceRef = useRef<VoiceMode>('off')
  const lastVoiceRef = useRef<VoiceMode>('earphones')
  const audioElRef = useRef<HTMLAudioElement | null>(null)
  const unlockedRef = useRef(false)
  const speechQueueRef = useRef<Promise<Blob | null>[]>([])
  const speakLoopRef = useRef(false)
  const speakingRef = useRef(false)
  const quietUntilRef = useRef(0)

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

  // ── Voix ────────────────────────────────────────────────────────────────
  // Les navigateurs refusent toute lecture audio qui ne part pas d'un geste de
  // l'utilisateur. On joue donc un silence au moment où il appuie : l'élément
  // audio est alors autorisé pour les phrases qui suivront.
  const unlockAudio = () => {
    if (unlockedRef.current) return
    unlockedRef.current = true
    const el = audioElRef.current ?? new Audio()
    audioElRef.current = el
    const url = URL.createObjectURL(silentWav())
    el.src = url
    el.play().catch(() => { unlockedRef.current = false }).finally(() => URL.revokeObjectURL(url))
  }

  const silence = useCallback(() => {
    speechQueueRef.current = []
    audioElRef.current?.pause()
  }, [])

  // En haut-parleur le micro entend la voix de l'application. Ce qu'il capte
  // pendant qu'elle parle n'est pas l'imam : le traduire ferait tourner
  // l'application sur ses propres paroles.
  const hearingItself = () =>
    voiceRef.current === 'speaker' && (speakingRef.current || Date.now() < quietUntilRef.current)

  // Une phrase à la fois, dans l'ordre. La synthèse de la suivante est lancée
  // dès que sa traduction arrive, pendant que la précédente est encore lue.
  const speakLoop = async () => {
    if (speakLoopRef.current) return
    speakLoopRef.current = true
    try {
      while (speechQueueRef.current.length > 0) {
        const queue = speechQueueRef.current
        if (queue.length > MAX_SPEECH_BACKLOG) queue.splice(0, queue.length - KEEP_AFTER_SKIP)
        const clip = await queue.shift()
        const el = audioElRef.current
        if (!clip || !el || voiceRef.current === 'off') continue

        // Un peu de retard se rattrape en parlant légèrement plus vite.
        const backlog = speechQueueRef.current.length
        const rate = backlog >= 3 ? 1.25 : backlog >= 1 ? 1.1 : 1
        const url = URL.createObjectURL(clip)
        el.src = url
        // Changer de source remet la vitesse par défaut : on règle les deux.
        el.defaultPlaybackRate = rate
        el.playbackRate = rate
        speakingRef.current = true
        setSpeaking(true)
        await new Promise<void>((resolve) => {
          el.onended = () => resolve()
          el.onerror = () => resolve()
          el.onpause = () => resolve()
          el.play().catch(() => resolve())
        })
        URL.revokeObjectURL(url)
        speakingRef.current = false
        quietUntilRef.current = Date.now() + ECHO_TAIL_MS
      }
    } finally {
      speakLoopRef.current = false
      speakingRef.current = false
      setSpeaking(false)
    }
  }

  const speak = (text: string) => {
    if (voiceRef.current === 'off') return
    const clip = fetch('/api/khoutba-speak', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang: targetRef.current }),
    })
      .then(async (res) => {
        if (res.ok) return res.blob()
        const data = await res.json().catch(() => null)
        // Service absent ou clé refusée : inutile d'insister à chaque phrase.
        if (res.status === 503 || data?.code === 'bad_key') {
          voiceRef.current = 'off'
          setVoice('off')
          silence()
          setVoiceNotice('La voix n\'est pas disponible pour le moment. La traduction écrite continue.')
        }
        return null
      })
      .catch(() => null)
    speechQueueRef.current.push(clip)
    void speakLoop()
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
        setLines((l) => [...l, { id, text: '', pending: true }])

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
          if (text) {
            setLines((l) => l.map((x) => (x.id === id ? { id, text, pending: false } : x)))
            speak(text)
          } else {
            drop()
          }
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
    if (fresh.length < 2 || hearingItself()) return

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
      setInterim(hearingItself() ? '' : live.trim())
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
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current)
    setSettling(false)
    setVoiceNotice(null)
    setListening(true)
    // Voix choisie lors d'une visite précédente : ce clic est le geste qui l'autorise.
    if (voiceRef.current !== 'off') unlockAudio()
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
    // Le navigateur rend la dernière phrase un instant après l'arrêt : le
    // téléchargement attend qu'elle soit arrivée pour ne pas la manquer.
    setSettling(true)
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current)
    settleTimerRef.current = setTimeout(() => setSettling(false), 1200)
  }

  // ── Cycle de vie ────────────────────────────────────────────────────────
  const teardown = useCallback(() => {
    activeRef.current = false
    bufferRef.current = []
    if (restartTimerRef.current) clearTimeout(restartTimerRef.current)
    if (flushTimerRef.current) clearTimeout(flushTimerRef.current)
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current)
    recRef.current?.abort()
    silence()
    releaseWakeLock()
  }, [releaseWakeLock, silence])

  useEffect(() => {
    setSupported(isRecognitionSupported())
    const savedAccent = localStorage.getItem(ACCENT_KEY)
    if (savedAccent && ACCENTS.some((a) => a.code === savedAccent)) {
      accentRef.current = savedAccent
      setAccent(savedAccent)
    }
    const savedVoice = VOICE_MODES.find((m) => m.code === localStorage.getItem(VOICE_KEY))?.code
    if (savedVoice && savedVoice !== 'off') {
      voiceRef.current = savedVoice
      lastVoiceRef.current = savedVoice
      setVoice(savedVoice)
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

  // ── Lecture ─────────────────────────────────────────────────────────────
  // Remonter ne met rien en pause : le micro et la traduction continuent, les
  // phrases s'ajoutent en bas. On retient seulement où le lecteur s'est
  // arrêté, pour lui dire combien de phrases sont arrivées depuis.
  const pin = (value: boolean) => {
    if (pinnedRef.current === value) return
    pinnedRef.current = value
    setPinned(value)
    setLeftAtId(value ? null : [...lines].reverse().find((l) => !l.pending)?.id ?? 0)
  }

  // Le texte ne suit le direct que si le lecteur est resté en bas. Seul un
  // défilement VERS LE HAUT le détache : l'arrivée d'une ligne et le suivi
  // automatique ne font jamais reculer la position, donc ils ne peuvent pas
  // être pris pour un geste du lecteur. Le seuil du bas est volontairement
  // mince : plus large, un doigt qui remonte doucement resterait « en bas »
  // et serait ramené à chaque nouvelle ligne.
  const onScroll = () => {
    const el = scrollRef.current
    if (!el) return
    const fromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    if (fromBottom <= 8) pin(true)
    else if (el.scrollTop < lastTopRef.current - 2) pin(false)
    lastTopRef.current = el.scrollTop
  }

  const backToLive = () => {
    pin(true)
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }

  // Suivi immédiat, sans animation : le texte en direct change plusieurs fois
  // par seconde, et une animation encore en cours ramènerait en bas le
  // lecteur qui vient de remonter.
  useEffect(() => {
    if (pinnedRef.current) scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
  }, [lines, interim])

  // ── Plein écran ─────────────────────────────────────────────────────────
  // Le panneau est agrandi en CSS, ce qui marche partout — iPhone compris, qui
  // n'a pas d'API plein écran. Là où l'API existe on la demande en plus : elle
  // masque aussi les barres du navigateur.
  const enterFull = () => {
    setFull(true)
    try {
      panelRef.current?.requestFullscreen?.()?.catch(() => {})
    } catch { /* API absente ou refusée : l'agrandissement CSS suffit */ }
  }

  const exitFull = () => {
    setFull(false)
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
  }

  useEffect(() => {
    // La hauteur du panneau vient de changer : on recale la lecture en bas.
    if (pinnedRef.current) scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
    if (!full) return

    // Sortie par le geste retour ou la touche Échap du navigateur.
    const onChange = () => { if (!document.fullscreenElement) setFull(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setFull(false) }
    document.addEventListener('fullscreenchange', onChange)
    document.addEventListener('keydown', onKey)
    // La page derrière ne doit pas défiler pendant qu'on lit. Le verrou va sur
    // <html> : globals.css lui donne overflow-x: hidden, c'est donc lui — et
    // non <body> — qui porte le défilement de la page.
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('fullscreenchange', onChange)
      document.removeEventListener('keydown', onKey)
      root.style.overflow = previous
    }
  }, [full])

  // ── Téléchargement ──────────────────────────────────────────────────────
  const translated = lines.filter((l) => !l.pending && l.text)
  const finishing = settling || lines.some((l) => l.pending)
  const canDownload = !listening && translated.length > 0

  const download = () => {
    if (translated.length === 0) return
    const now = new Date()
    const two = (n: number) => String(n).padStart(2, '0')
    const stamp = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`
    const text = [
      `Khoutba · ${targetLanguage(target)?.label ?? target}`,
      now.toLocaleDateString(target, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
      '',
      paragraphs(translated.map((l) => l.text)).join('\r\n\r\n'),
      '',
      '—',
      'IqraQalam · traduction automatique, peut contenir des erreurs / automatic translation, may contain errors',
      '',
    ].join('\r\n')
    // Marque d'ordre d'octets : sans elle, certains lecteurs Windows affichent
    // les accents et l'ourdou de travers.
    const url = URL.createObjectURL(new Blob(['\uFEFF' + text], { type: 'text/plain;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `khoutba-${stamp}-${target}.txt`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }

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

  const chooseVoice = (mode: VoiceMode) => {
    voiceRef.current = mode
    setVoice(mode)
    setVoiceNotice(null)
    localStorage.setItem(VOICE_KEY, mode)
    if (mode === 'off') {
      silence()
    } else {
      lastVoiceRef.current = mode
      unlockAudio()
    }
  }

  const selectClass = 'w-full rounded-lg border border-parchment-200 bg-white px-3 py-2.5 text-sm text-primary-900 focus:border-primary-500 focus:outline-none disabled:opacity-60 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-50'
  const notice = micNotice || netNotice || voiceNotice
  const lastId = lines[lines.length - 1]?.id
  const missed = leftAtId === null ? 0 : lines.filter((l) => l.id > leftAtId && !l.pending).length

  return (
    <>
      <Header />
      {/* globals.css donne à chaque enfant de body son propre plan d'empilement :
          sans ce z-index, l'en-tête (z-40) passerait devant le panneau plein écran. */}
      <main className={cn('mx-auto flex max-w-3xl flex-col px-4 py-6 sm:px-6', full && 'z-[70]')}>
        <div className="mb-4 text-center">
          <p className="font-arabic text-2xl text-gold-600 dark:text-gold-300">تَرْجَمَةُ الْخُطْبَة</p>
          <h1 className="mt-1 text-2xl font-bold text-primary-900 dark:text-parchment-50 sm:text-3xl">Khoutba en direct</h1>
          <p className="mt-1 hidden text-sm text-primary-600 dark:text-parchment-200 sm:block">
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

        <div className="mb-4">
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-primary-600 dark:text-parchment-300">Écouter la traduction</span>
          <div role="radiogroup" aria-label="Écouter la traduction" className="grid grid-cols-3 gap-1 rounded-lg border border-parchment-200 bg-white p-1 dark:border-primary-700 dark:bg-primary-900">
            {VOICE_MODES.map((m) => (
              <button
                key={m.code}
                role="radio"
                aria-checked={voice === m.code}
                onClick={() => chooseVoice(m.code)}
                className={cn(
                  'rounded-md px-2 py-2 text-sm font-medium transition',
                  voice === m.code
                    ? 'bg-primary-700 text-white dark:bg-gold-500 dark:text-primary-950'
                    : 'text-primary-700 hover:bg-parchment-100 dark:text-parchment-200 dark:hover:bg-primary-800'
                )}
              >
                {m.label}
              </button>
            ))}
          </div>
          {voice === 'speaker' && (
            <p className="mt-1.5 text-xs leading-relaxed text-primary-600 dark:text-parchment-300">
              Le micro entend aussi la voix : ce que l&apos;imam dit pendant qu&apos;elle parle n&apos;est pas traduit. Avec des écouteurs, rien n&apos;est perdu.
            </p>
          )}
        </div>

        <section
          ref={panelRef}
          className={cn(
            'flex flex-col overflow-hidden',
            full
              ? 'fixed inset-0 z-[70] bg-parchment-50 dark:bg-primary-950'
              : 'rounded-2xl border border-parchment-200 bg-white/80 shadow-sm dark:border-primary-800 dark:bg-primary-900/70'
          )}
          style={full ? { paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' } : undefined}
        >
          <div className="flex items-center justify-between gap-2 border-b border-parchment-200 py-1 pl-4 pr-1 dark:border-primary-800">
            <span className={cn(
              'flex items-center gap-2 text-xs font-bold uppercase tracking-widest',
              listening ? 'text-red-600 dark:text-red-400' : 'text-primary-500 dark:text-parchment-300'
            )}>
              <span className={cn('h-2 w-2 rounded-full', listening ? 'animate-pulse bg-red-500' : 'bg-primary-300 dark:bg-primary-600')} />
              {listening ? 'En direct' : 'En pause'}
            </span>
            <div className="flex items-center gap-1">
              {/* En plein écran le reste de la page est masqué : on garde ici la voix, l'arrêt et le téléchargement. */}
              {full && (
                <button
                  onClick={() => chooseVoice(voice === 'off' ? lastVoiceRef.current : 'off')}
                  aria-label={voice === 'off' ? 'Activer la voix' : 'Couper la voix'}
                  title={voice === 'off' ? 'Activer la voix' : 'Couper la voix'}
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-parchment-200 dark:hover:bg-primary-800',
                    speaking ? 'animate-pulse text-gold-600 dark:text-gold-300' : 'text-primary-700 dark:text-parchment-100'
                  )}
                >
                  {voice === 'off' ? <SpeakerOffIcon /> : <SpeakerIcon />}
                </button>
              )}
              {full && canDownload && (
                <button onClick={download} disabled={finishing} aria-label="Télécharger la khoutba" title="Télécharger la khoutba" className={cn('flex h-10 w-10 items-center justify-center rounded-full text-primary-700 transition hover:bg-parchment-200 dark:text-parchment-100 dark:hover:bg-primary-800', 'disabled:opacity-50')}>
                  <DownloadIcon />
                </button>
              )}
              {full && supported && (
                <button
                  onClick={listening ? stop : start}
                  className={cn(
                    'rounded-full px-4 py-2 text-sm font-bold transition',
                    listening
                      ? 'bg-red-600 text-white hover:bg-red-700'
                      : 'bg-primary-700 text-white hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400'
                  )}
                >
                  {listening ? 'Arrêter' : 'Démarrer'}
                </button>
              )}
              <button
                onClick={full ? exitFull : enterFull}
                aria-label={full ? 'Quitter le plein écran' : 'Plein écran'}
                title={full ? 'Quitter le plein écran' : 'Plein écran'}
                className="flex h-10 w-10 items-center justify-center rounded-full text-primary-700 transition hover:bg-parchment-200 dark:text-parchment-100 dark:hover:bg-primary-800"
              >
                {full ? <CompressIcon /> : <ExpandIcon />}
              </button>
            </div>
          </div>

          <div className={cn('relative', full && 'min-h-0 flex-1')}>
            <div
              ref={scrollRef}
              onScroll={onScroll}
              aria-live="polite"
              className={cn(
                'space-y-3 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6',
                full ? 'h-full' : 'h-[33vh] min-h-[200px] sm:h-[44vh]'
              )}
            >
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
                    'leading-relaxed transition-colors',
                    full ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl',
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

            {!pinned && (
              <button
                onClick={backToLive}
                aria-label={listening ? 'Revenir au direct' : 'Aller à la fin'}
                className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-primary-700 px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400"
              >
                <ArrowDownIcon />
                {missed > 0
                  ? `${missed} ${missed > 1 ? 'nouvelles phrases' : 'nouvelle phrase'}`
                  : listening ? 'Revenir au direct' : 'Aller à la fin'}
              </button>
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
          {canDownload && (
            <button
              onClick={download}
              disabled={finishing}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-gold-500 px-6 py-3 text-base font-semibold text-primary-800 transition hover:bg-gold-50 disabled:opacity-60 dark:text-gold-300 dark:hover:bg-primary-800"
            >
              <DownloadIcon />
              {finishing ? 'Traduction des dernières phrases…' : 'Télécharger la khoutba'}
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
