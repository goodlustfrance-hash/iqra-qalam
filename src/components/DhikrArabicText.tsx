'use client'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { speakArabic, prefetchArabic } from '@/lib/audio'

export function DhikrArabicText({ arabic }: { arabic: string }) {
  const [state, setState] = useState<{ idx: number; kind: 'loading' | 'playing' } | null>(null)
  const words = arabic.split(/\s+/).filter(Boolean)

  const playWord = async (i: number) => {
    if (state) return
    setState({ idx: i, kind: 'loading' })
    const t = setTimeout(() => setState({ idx: i, kind: 'playing' }), 300)
    await speakArabic(words[i])
    clearTimeout(t)
    setState(null)
  }

  return (
    <div dir="rtl" className="font-arabic text-3xl leading-loose">
      {words.map((word, i) => {
        const mine = state?.idx === i ? state.kind : null
        return (
          <button
            key={i}
            onClick={() => playWord(i)}
            onPointerEnter={() => prefetchArabic(words[i])}
            onTouchStart={() => prefetchArabic(words[i])}
            disabled={!!state}
            className={cn(
              'mx-1 rounded px-1.5 py-0.5 transition text-primary-900 dark:text-parchment-50 disabled:cursor-wait',
              mine === 'playing' && 'bg-gold-300 ring-2 ring-gold-500 animate-pulse dark:bg-gold-700 dark:ring-gold-400',
              mine === 'loading' && 'bg-gold-100 ring-2 ring-gold-400 dark:bg-gold-900/50 dark:ring-gold-500',
              !mine && 'hover:bg-gold-100 dark:hover:bg-gold-900/40 cursor-pointer'
            )}
            title={`Écouter le mot ${i + 1}`}
          >
            {word}
          </button>
        )
      })}
    </div>
  )
}
