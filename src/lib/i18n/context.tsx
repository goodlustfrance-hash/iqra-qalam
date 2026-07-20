'use client'
import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { translations, type Lang } from './translations'

interface I18nContextValue {
  lang: Lang
  setLang: (lang: Lang) => void
  t: (key: string) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

export function I18nProvider({ children, initialLang = 'fr' }: { children: ReactNode; initialLang?: Lang }) {
  const [lang, setLangState] = useState<Lang>(initialLang)

  useEffect(() => {
    const stored = document.cookie.split('; ').find((c) => c.startsWith('lang='))?.split('=')[1]
    if (stored && stored in translations) setLangState(stored as Lang)
  }, [])

  const setLang = (l: Lang) => {
    setLangState(l)
    document.cookie = `lang=${l}; path=/; max-age=31536000; SameSite=Lax`
  }

  const t = (key: string): string => {
    const parts = key.split('.')
    let value: unknown = translations[lang]
    for (const p of parts) {
      if (value && typeof value === 'object' && p in value) {
        value = (value as Record<string, unknown>)[p]
      } else {
        return key
      }
    }
    return typeof value === 'string' ? value : key
  }

  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>
}

export function useT() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useT must be used within I18nProvider')
  return ctx
}