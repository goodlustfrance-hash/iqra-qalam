'use client'

import { memo, useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

interface Pair {
  ar: string
  ph: string
  before?: string
  after?: string
}

interface Props {
  words: Pair[]
  active: number | null
  loading?: number | null
  onWord: (index: number) => void
}

/** Un seul bouton par paire pour que les deux lignes restent inséparables. */
export const ArabicWords = memo(function ArabicWords({ words, active, loading, onWord }: Props) {
  const highlighted = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const button = highlighted.current
    if (!button) return
    const rect = button.getBoundingClientRect()
    if (rect.bottom > window.innerHeight - 90 || rect.top < 70) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      button.scrollIntoView({ block: 'center', behavior: reduced ? 'instant' : 'smooth' })
    }
  }, [active])

  return (
    <div dir="rtl" lang="ar" className="my-5 flex flex-wrap items-start justify-center gap-x-1 gap-y-3">
      {words.map(({ ar, ph, before, after }, i) => (
        <span key={i} className="inline-flex max-w-full items-start">
          {before && <span aria-hidden className="mt-3 text-xl text-gold-600">{before}</span>}
          <button
            type="button"
            ref={active === i ? highlighted : null}
            onClick={() => onWord(i)}
            aria-current={active === i}
            aria-busy={loading === i}
            className={cn(
              'flex min-w-0 flex-col items-center rounded-xl px-1.5 pb-1.5',
              loading === i && 'ring-1 ring-gold-500',
              active === i && 'bg-gold-300 text-primary-950 ring-2 ring-gold-500',
              active === null && 'hover:bg-gold-200 hover:text-primary-950'
            )}
          >
            <span className="font-arabic text-3xl leading-[1.85] sm:text-4xl sm:leading-[1.85]">{ar}</span>
            <span lang="ar-Latn" dir="ltr" className="whitespace-nowrap text-sm font-medium leading-5 sm:text-base">{ph}</span>
          </button>
          {after && <span aria-hidden className="mt-3 text-xl text-gold-600">{after}</span>}
        </span>
      ))}
    </div>
  )
})
