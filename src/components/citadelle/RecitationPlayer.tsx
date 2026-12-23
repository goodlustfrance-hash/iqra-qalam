'use client'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { claimAudio, onAudioClaim, speakArabic, stopAudio } from '@/lib/audio'

type State = 'idle' | 'loading' | 'playing' | 'paused'

/**
 * Lecteur d'une récitation enregistrée : lecture, pause, progression.
 *
 * Certaines récitations durent plusieurs minutes ; un simple bouton « écouter »
 * ne suffit pas, il faut pouvoir s'arrêter et reprendre. Si le fichier est
 * injoignable, la synthèse vocale lit le texte à sa place.
 */
export function RecitationPlayer({
  src, fallbackText, label = 'Écouter la récitation', className,
}: { src: string; fallbackText: string; label?: string; className?: string }) {
  const [state, setState] = useState<State>('idle')
  const [progress, setProgress] = useState(0)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const ownerRef = useRef(Symbol('recitation'))
  const fallbackRef = useRef(false)

  useEffect(() => {
    // Un autre son démarre ailleurs (mot isolé, autre récitation) : on se tait.
    const off = onAudioClaim((owner) => {
      if (owner !== ownerRef.current) audioRef.current?.pause()
    })
    return () => {
      off()
      audioRef.current?.pause()
      audioRef.current = null
    }
  }, [])

  const speakInstead = async () => {
    if (fallbackRef.current) return
    fallbackRef.current = true
    setState('loading')
    const t = setTimeout(() => setState('playing'), 300)
    await speakArabic(fallbackText)
    clearTimeout(t)
    fallbackRef.current = false
    setProgress(0)
    setState('idle')
  }

  const toggle = () => {
    if (fallbackRef.current) { stopAudio(); return }

    let el = audioRef.current
    if (el && !el.paused) { el.pause(); return }

    stopAudio()
    claimAudio(ownerRef.current)

    if (!el) {
      const created = new Audio()
      created.preload = 'none'
      created.onplaying = () => setState('playing')
      created.onwaiting = () => setState('loading')
      created.onpause = () => setState(created.ended ? 'idle' : 'paused')
      created.onended = () => { setState('idle'); setProgress(0) }
      created.ontimeupdate = () => { if (created.duration) setProgress(created.currentTime / created.duration) }
      created.onerror = () => {
        // Fichier injoignable : on écarte cet élément (le prochain appui
        // retentera le vrai fichier) et la synthèse lit le texte à sa place.
        created.onpause = null
        if (audioRef.current === created) audioRef.current = null
        void speakInstead()
      }
      created.src = src
      audioRef.current = created
      el = created
    }
    setState('loading')
    // Un rejet ici est soit une panne (traitée par onerror), soit une pause
    // demandée avant le début (traitée par onpause).
    el.play().catch(() => {})
  }

  const active = state === 'playing' || state === 'loading'

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={active ? 'Mettre en pause' : label}
      className={cn(
        'relative inline-flex items-center gap-2 overflow-hidden rounded-full border px-4 py-2 text-sm font-semibold transition',
        state === 'idle'
          ? 'border-primary-700 bg-primary-700 text-white hover:bg-primary-800 dark:border-gold-500 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400'
          : 'border-gold-500 bg-gold-50 text-primary-900 dark:bg-primary-800 dark:text-parchment-50',
        className
      )}
    >
      {state !== 'idle' && (
        <span aria-hidden="true" className="absolute inset-y-0 left-0 bg-gold-300/60 transition-[width] duration-200 dark:bg-gold-500/30" style={{ width: `${progress * 100}%` }} />
      )}
      <span className="relative flex h-4 w-4 items-center justify-center">
        {state === 'loading' ? (
          <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" strokeOpacity="0.25" />
            <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        ) : state === 'playing' ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1" /><rect x="14" y="4" width="5" height="16" rx="1" /></svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z" /></svg>
        )}
      </span>
      <span className="relative">
        {state === 'playing' ? 'Pause' : state === 'paused' ? 'Reprendre' : state === 'loading' ? 'Chargement…' : label}
      </span>
    </button>
  )
}
