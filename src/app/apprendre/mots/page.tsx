'use client'
import { useLessonState } from '@/store/LearningProvider'
import { useMemo } from 'react'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { AudioButton } from '@/components/AudioButton'
import { COMMON_WORDS } from '@/lib/arabic-vocabulary'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'

export default function MotsPage() {
  const { t } = useT()
  const categories = useMemo(() => {
    const set = new Set<string>()
    COMMON_WORDS.forEach((w) => w.category && set.add(w.category))
    return [t('common.all'), ...Array.from(set)]
  }, [t])

  const [category, setCategory] = useLessonState('category', t('common.all'))
  const [revealed, setRevealed] = useLessonState<Set<number>>('revealed', new Set())

  const filtered = COMMON_WORDS.map((w, i) => ({ ...w, originalIdx: i })).filter((w) => category === t('common.all') || w.category === category)

  const toggleReveal = (i: number) => setRevealed((prev) => { const n = new Set(prev); if (n.has(i)) n.delete(i); else n.add(i); return n })

  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <Link href="/apprendre" className="mb-4 inline-block text-sm text-primary-600 hover:text-primary-900 dark:text-parchment-200 dark:hover:text-white">{t('common.back')}</Link>

        <div className="mb-6">
          <h1 className="mb-2 text-3xl font-bold text-primary-900 dark:text-parchment-50">{t('wordsPage.title')}</h1>
          <p className="text-primary-700 dark:text-parchment-200">{t('wordsPage.subtitle')}</p>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button key={c} onClick={() => setCategory(c)} className={cn('rounded-full border px-4 py-1.5 text-sm font-medium transition', category === c ? 'border-primary-700 bg-primary-700 text-white dark:border-gold-400 dark:bg-gold-500 dark:text-primary-950' : 'border-parchment-300 bg-white text-primary-700 hover:border-gold-300 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100')}>{c}</button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((word) => {
            const isRevealed = revealed.has(word.originalIdx)
            return (
              <div key={word.originalIdx} className="rounded-xl border border-parchment-200 bg-white/60 p-4 dark:border-primary-800 dark:bg-primary-900/50">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <p className="font-arabic text-3xl text-primary-900 dark:text-parchment-50">{word.arabic}</p>
                  <AudioButton text={word.arabic} size="sm" />
                </div>
                <p className="mb-2 text-sm italic text-primary-600 dark:text-gold-300">{word.translit}</p>
                <button onClick={() => toggleReveal(word.originalIdx)} className={cn('w-full rounded-md bg-parchment-50 p-2 text-left text-sm font-medium text-primary-800 transition dark:bg-primary-950/50 dark:text-parchment-100', !isRevealed && 'select-none blur-sm hover:blur-none')}>{word.meaning}</button>
              </div>
            )
          })}
        </div>
      </main>
    </>
  )
}