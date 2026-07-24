'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { searchQuran } from '@/lib/quran-api'
import type { SearchMatch } from '@/types/quran'
import { cn } from '@/lib/utils'
import { useT } from '@/lib/i18n/context'

const EDITIONS = [
  { value: 'fr.hamidullah', label: 'Français (Hamidullah)' },
  { value: 'en.sahih', label: 'English (Sahih Intl)' },
  { value: 'en.pickthall', label: 'English (Pickthall)' },
  { value: 'en.yusufali', label: 'English (Yusuf Ali)' },
  { value: 'quran-simple', label: 'العربية' },
]

export default function SearchPage() {
  const { t } = useT()
  const [query, setQuery] = useState('')
  const [edition, setEdition] = useState('fr.hamidullah')
  const [results, setResults] = useState<SearchMatch[]>([])
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)

  const isArabic = edition === 'quran-simple' || edition.startsWith('ar')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true); setError(''); setResults([]); setSearched(true)
    try {
      const data = await searchQuran(query.trim(), edition)
      setResults(data.matches || []); setCount(data.count || 0)
    } catch { setError(t('search.error')) } finally { setLoading(false) }
  }

  function highlight(text: string, term: string) {
    if (!term.trim()) return text
    const parts = text.split(new RegExp(`(${term})`, 'gi'))
    return parts.map((p, i) => p.toLowerCase() === term.toLowerCase() ? (
      <mark key={i} className="rounded bg-gold-200 px-0.5 text-primary-900 dark:bg-gold-500 dark:text-primary-950">{p}</mark>
    ) : <span key={i}>{p}</span>)
  }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="mb-2 text-4xl font-bold text-primary-900 dark:text-parchment-50">{t('search.title')}</h1>
        <p className="mb-6 text-sm text-primary-600 dark:text-parchment-200">{t('search.subtitle')}</p>

        <form onSubmit={handleSubmit} className="mb-8 space-y-3">
          <div className="flex items-center gap-2">
            <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('search.placeholder')} className="min-w-0 flex-1 rounded-lg border border-parchment-200 bg-white px-4 py-3 text-primary-900 placeholder:text-primary-400 focus:border-primary-500 focus:outline-none dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-50 dark:placeholder:text-parchment-400" autoFocus dir={isArabic ? 'rtl' : 'ltr'} />
            <button type="submit" disabled={loading || !query.trim()} aria-label={t('search.searchBtn')} className="flex flex-shrink-0 items-center justify-center rounded-lg bg-primary-700 px-3 py-3 font-medium text-white transition hover:bg-primary-800 disabled:opacity-50 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400 sm:px-6">
              <span className="hidden sm:inline">{loading ? t('search.searching') : t('search.searchBtn')}</span>
              <svg className="sm:hidden" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="11" cy="11" r="7" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>
          </div>
          <select value={edition} onChange={(e) => setEdition(e.target.value)} className="rounded-lg border border-parchment-200 bg-white px-3 py-2 text-sm text-primary-700 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100">
            {EDITIONS.map((ed) => <option key={ed.value} value={ed.value}>{ed.label}</option>)}
          </select>
        </form>

        {error && <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-900/40 dark:text-red-200">{error}</p>}

        {searched && !loading && !error && (
          <p className="mb-4 text-sm text-primary-600 dark:text-parchment-200">
            {count > 0 ? `${count} ${t('search.results')}` : t('search.noResults')}
          </p>
        )}

        <div className="space-y-3">
          {results.map((m, i) => (
            <Link key={`${m.surah.number}-${m.numberInSurah}-${i}`} href={`/coran/${m.surah.number}#ayah-${m.numberInSurah - 1}`} className="block rounded-xl border border-parchment-200 bg-white/60 p-4 transition hover:border-gold-300 hover:bg-white hover:shadow-sm dark:border-primary-800 dark:bg-primary-900/50 dark:hover:border-gold-500 dark:hover:bg-primary-900">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-primary-700 dark:text-parchment-100">{m.surah.englishName} · {t('search.verse')} {m.numberInSurah}</span>
                <span className="font-arabic text-lg text-primary-800 dark:text-gold-300">{m.surah.name}</span>
              </div>
              <p className={cn(isArabic ? 'font-arabic text-xl leading-loose text-primary-900 dark:text-parchment-50' : 'text-primary-800 dark:text-parchment-100')} dir={isArabic ? 'rtl' : 'ltr'}>
                {highlight(m.text, query)}
              </p>
            </Link>
          ))}
        </div>
      </main>
    </>
  )
}