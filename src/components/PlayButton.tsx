'use client'
import { useState } from 'react'
import { speakArabic } from '@/lib/audio'

interface Props {
  text: string
  className?: string
  labelIdle?: string
  labelLoading?: string
  labelPlaying?: string
}

export function PlayButton({
  text,
  className = '',
  labelIdle = '🔊 Écouter',
  labelLoading = 'Chargement…',
  labelPlaying = 'En lecture',
}: Props) {
  const [state, setState] = useState<'idle' | 'loading' | 'playing'>('idle')
  const onClick = async () => {
    if (state !== 'idle') return
    setState('loading')
    const t = setTimeout(() => setState('playing'), 250)
    await speakArabic(text)
    clearTimeout(t)
    setState('idle')
  }
  return (
    <button
      onClick={onClick}
      disabled={state !== 'idle'}
      className={`inline-flex items-center gap-1.5 transition disabled:opacity-70 ${
        state === 'playing' ? 'animate-pulse' : ''
      } ${className}`}
    >
      {state === 'loading' ? (
        <>
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" strokeOpacity="0.25" />
            <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <span>{labelLoading}</span>
        </>
      ) : state === 'playing' ? (
        <>🔊 <span>{labelPlaying}</span></>
      ) : (
        <span>{labelIdle}</span>
      )}
    </button>
  )
}
