'use client'
import { useLessonState } from '@/store/LearningProvider'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { AudioButton } from '@/components/AudioButton'
import { QURANIC_WORDS } from '@/lib/arabic-vocabulary'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'

export default function VocabulairePage() {
  const { t } = useT()
  const [revealed, setRevealed] = useLessonState<Set<number>>('revealed', new Set())
  const [showAll, setShowAll] = useLessonState('showAll', false)

  const toggleReveal = (i: number) => setRevealed((prev) => { const n = new Set(prev); if (n.has(i)) n.delete(i); else n.add(i); return n })

  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <Link href="/apprendre" className="mb-4 inline-block text-sm text-primary-600 hover:text-primary-900 dark:text-parchment-200 dark:hover:text-white">{t('common.back')}</Link>

        <div className="mb-6">
          <h1 className="mb-2 text-3xl font-bold text-primary-900 dark:text-parchment-50">{t('vocab.title')}</h1>
          <p className="text-primary-700 dark:text-parchment-200">{QURANIC_WORDS.length} {t('vocab.subtitle')}</p>
        </div>

        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-primary-700 dark:text-parchment-200">{revealed.size} / {QURANIC_WORDS.length} {t('vocab.revealed')}</p>
          <button onClick={() => { if (showAll) { setRevealed(new Set()); setShowAll(false) } else { setRevealed(new Set(QURANIC_WORDS.map((_, i) => i))); setShowAll(true) } }} className="rounded-lg border border-parchment-300 bg-white px-4 py-2 text-sm font-medium text-primary-700 transition hover:bg-parchment-50 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100 dark:hover:bg-primary-800">{showAll ? t('vocab.hideAll') : t('vocab.revealAll')}</button>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {QURANIC_WORDS.map((w, i) => {
            const isRevealed = revealed.has(i)
            return (
              <div key={i} className="flex items-center gap-3 rounded-lg border border-parchment-200 bg-white/60 p-4 dark:border-primary-800 dark:bg-primary-900/50">
                <AudioButton text={w.arabic} size="sm" />
                <p className="font-arabic text-3xl text-primary-900 dark:text-parchment-50">{w.arabic}</p>
                <button onClick={() => toggleReveal(i)} className="flex-1 text-left">
                  <p className="text-sm italic text-primary-600 dark:text-gold-300">{w.translit}</p>
                  <p className={cn('text-sm font-medium text-primary-800 transition-all dark:text-parchment-100', !isRevealed && 'select-none blur-sm hover:blur-none')}>{w.meaning}</p>
                </button>
              </div>
            )
          })}
        </div>
      </main>
    </>
  )
}