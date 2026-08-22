'use client'
import { useState } from 'react'
import { speakArabic, prefetchArabic, playRecitation, prefetchRecitation } from '@/lib/audio'

interface Props {
  text: string
  /**
   * Récitation enregistrée à jouer en priorité. Le texte sert alors de repli
   * si le fichier est absent du CDN.
   */
  src?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

/**
 * Bouton audio unifié — 3 états : idle (🔊) → loading (spinner) → playing (🔊 pulse doré).
 * Le spinner tourne dès le clic et jusqu'à ce que le son sorte réellement.
 */
export function PlayButton({ text, src, size = 'md', className = '' }: Props) {
  const [state, setState] = useState<'idle' | 'loading' | 'playing'>('idle')

  const onClick = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (state !== 'idle') return
    setState('loading')
    const t = setTimeout(() => setState('playing'), 300)
    await (src ? playRecitation(src, text) : speakArabic(text))
    clearTimeout(t)
    setState('idle')
  }

  const prefetch = () => (src ? prefetchRecitation(src) : prefetchArabic(text))

  const sizes = {
    sm: { icon: 16, text: 'text-sm' },
    md: { icon: 20, text: 'text-lg' },
    lg: { icon: 24, text: 'text-2xl' },
  }[size]

  return (
    <button
      type="button"
      onClick={onClick}
      // Prechargement des l'intention : le survol (bureau) ou le premier
      // contact du doigt (mobile) lance la synthese avant le clic.
      onPointerEnter={() => prefetch()}
      onTouchStart={() => prefetch()}
      onFocus={() => prefetch()}
      disabled={state !== 'idle'}
      aria-label="Écouter"
      className={`inline-flex items-center justify-center transition disabled:cursor-wait ${
        state === 'playing' ? 'scale-110 text-gold-500 animate-pulse' :
        state === 'loading' ? 'text-gold-500' :
        'text-primary-500 hover:text-gold-500 dark:text-parchment-300 dark:hover:text-gold-300'
      } ${sizes.text} ${className}`}
    >
      {state === 'loading' ? (
        <svg className="animate-spin" width={sizes.icon} height={sizes.icon} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" strokeOpacity="0.25" />
          <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      ) : '🔊'}
    </button>
  )
}
