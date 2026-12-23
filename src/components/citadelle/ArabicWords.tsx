'use client'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { speakArabic, prefetchArabic } from '@/lib/audio'

// Lettres arabes proprement dites : ni vocalisation, ni ponctuation.
const LETTER = /[\u0621-\u063A\u0641-\u064A\u0671-\u06D3]/
// Tout ce qui n'est ni lettre ni signe de vocalisation (parenthèses,
// guillemets, virgules arabes, marques coraniques, trait d'allongement).
const NOT_SPOKEN = /[^\u0621-\u063A\u0641-\u0652\u0670\u0671-\u06D3]/g

/**
 * Texte arabe dont chaque mot se touche pour être entendu seul.
 *
 * Le mot est prononcé sans la ponctuation qui lui est collée, et les signes
 * isolés (tirets, astérisques de fin de verset) ne sont pas des boutons.
 */
export function ArabicWords({ text, className }: { text: string; className?: string }) {
  const [state, setState] = useState<{ idx: number; kind: 'loading' | 'playing' } | null>(null)
  const tokens = text.split(/\s+/).filter(Boolean)

  const play = async (i: number, spoken: string) => {
    if (state) return
    setState({ idx: i, kind: 'loading' })
    const t = setTimeout(() => setState({ idx: i, kind: 'playing' }), 300)
    await speakArabic(spoken)
    clearTimeout(t)
    setState(null)
  }

  return (
    <p dir="rtl" lang="ar" className={cn('font-arabic text-2xl leading-loose text-primary-900 dark:text-parchment-50 sm:text-3xl', className)}>
      {tokens.map((token, i) => {
        if (!LETTER.test(token)) return <span key={i} className="mx-0.5 text-gold-600 dark:text-gold-400">{token} </span>
        const spoken = token.replace(NOT_SPOKEN, '')
        const mine = state?.idx === i ? state.kind : null
        return (
          <span key={i}>
            <button
              type="button"
              onClick={() => play(i, spoken)}
              onPointerEnter={() => prefetchArabic(spoken)}
              onTouchStart={() => prefetchArabic(spoken)}
              disabled={!!state}
              className={cn(
                'rounded px-1 py-0.5 transition disabled:cursor-wait',
                mine === 'playing' && 'bg-gold-300 ring-2 ring-gold-500 animate-pulse dark:bg-gold-700 dark:ring-gold-400',
                mine === 'loading' && 'bg-gold-100 ring-2 ring-gold-400 dark:bg-gold-900/50 dark:ring-gold-500',
                !mine && 'cursor-pointer hover:bg-gold-100 dark:hover:bg-gold-900/40'
              )}
            >
              {token}
            </button>{' '}
          </span>
        )
      })}
    </p>
  )
}
