'use client'
import { useLessonState } from '@/store/LearningProvider'
import { useMemo } from 'react'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { AudioButton } from '@/components/AudioButton'
import { PHRASES } from '@/lib/arabic-phrases'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'

export default function PhrasesPage() {
  const { t } = useT()
  const categories = useMemo(() => {
    const set = new Set<string>()
    PHRASES.forEach((p) => set.add(p.category))
    return [t('common.all'), ...Array.from(set)]
  }, [t])

  const [category, setCategory] = useLessonState('category', t('common.all'))
  const [revealed, setRevealed] = useLessonState<Set<number>>('revealed', new Set())

  const filtered = PHRASES.map((p, i) => ({ ...p, originalIdx: i })).filter((p) => category === t('common.all') || p.category === category)

  const toggleReveal = (i: number) => setRevealed((prev) => { const n = new Set(prev); if (n.has(i)) n.delete(i); else n.add(i); return n })

  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <Link href="/apprendre" className="mb-4 inline-block text-sm text-primary-600 hover:text-primary-900 dark:text-parchment-200 dark:hover:text-white">{t('common.back')}</Link>

        <div className="mb-6">
          <h1 className="mb-2 text-3xl font-bold text-primary-900 dark:text-parchment-50">{t('phrasesPage.title')}</h1>
          <p className="text-primary-700 dark:text-parchment-200">{PHRASES.length} {t('phrasesPage.subtitle')}</p>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button key={c} onClick={() => setCategory(c)} className={cn('rounded-full border px-4 py-1.5 text-sm font-medium transition', category === c ? 'border-primary-700 bg-primary-700 text-white dark:border-gold-400 dark:bg-gold-500 dark:text-primary-950' : 'border-parchment-300 bg-white text-primary-700 hover:border-gold-300 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100')}>{c}</button>
          ))}
        </div>

        <div className="space-y-3">
          {filtered.map((phrase) => {
            const isRevealed = revealed.has(phrase.originalIdx)
            return (
              <div key={phrase.originalIdx} className="rounded-xl border border-parchment-200 bg-white/60 p-5 transition hover:border-gold-300 dark:border-primary-800 dark:bg-primary-900/50 dark:hover:border-gold-500">
                <div className="mb-3 flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <p dir="rtl" className="mb-2 font-arabic text-3xl leading-relaxed text-primary-900 dark:text-parchment-50">{phrase.arabic}</p>
                    <p className="text-sm italic text-primary-600 dark:text-gold-300">{phrase.translit}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <AudioButton text={phrase.arabic} size="md" />
                    <span className="rounded-full bg-parchment-100 px-2 py-0.5 text-xs text-primary-600 dark:bg-primary-800 dark:text-parchment-300">{phrase.category}</span>
                  </div>
                </div>
                <button onClick={() => toggleReveal(phrase.originalIdx)} className={cn('w-full rounded-lg border border-parchment-200 bg-parchment-50 p-3 text-left text-sm font-medium transition dark:border-primary-800 dark:bg-primary-950/50', !isRevealed && 'text-primary-800 dark:text-parchment-100')}>
                  <span className={cn(!isRevealed && 'select-none blur-sm')}>{phrase.meaning}</span>
                </button>
              </div>
            )
          })}
        </div>

        <div className="mt-8 rounded-lg border border-gold-200 bg-gold-50/50 p-4 text-sm text-primary-700 dark:border-gold-600 dark:bg-gold-900/30 dark:text-parchment-100">
          {t('phrasesPage.tip')}
        </div>
      </main>
    </>
  )
}