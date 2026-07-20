'use client'
import { useState, useRef, useEffect } from 'react'
import { useT } from '@/lib/i18n/context'
import { LANGUAGES, type Lang } from '@/lib/i18n/translations'
import { cn } from '@/lib/utils'

export function LanguageSelector() {
  const { lang, setLang } = useT()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex h-9 items-center gap-1 rounded-full px-2 text-primary-700 transition hover:bg-parchment-200 dark:text-parchment-200 dark:hover:bg-primary-800"
        aria-label="Langue"
      >
        <span className="text-lg">{LANGUAGES[lang].flag}</span>
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-40 overflow-hidden rounded-lg border border-parchment-200 bg-white shadow-lg dark:border-primary-800 dark:bg-primary-900">
          {(Object.keys(LANGUAGES) as Lang[]).map((l) => (
            <button
              key={l}
              onClick={() => {
                setLang(l)
                setOpen(false)
              }}
              className={cn(
                'flex w-full items-center gap-2 px-4 py-2 text-left text-sm transition',
                lang === l
                  ? 'bg-gold-100 font-semibold text-primary-900 dark:bg-gold-900/40 dark:text-parchment-50'
                  : 'text-primary-700 hover:bg-parchment-50 dark:text-parchment-200 dark:hover:bg-primary-800'
              )}
            >
              <span className="text-lg">{LANGUAGES[l].flag}</span>
              {LANGUAGES[l].label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}