'use client'
import { useLessonState } from '@/store/LearningProvider'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { AudioButton } from '@/components/AudioButton'
import { ROOTS } from '@/lib/arabic-vocabulary'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'

export default function RacinesPage() {
  const { t } = useT()
  const [selectedIdx, setSelectedIdx] = useLessonState('selectedIdx', 0)
  const selected = ROOTS[selectedIdx] ?? ROOTS[0]

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <Link href="/apprendre" className="mb-4 inline-block text-sm text-primary-600 hover:text-primary-900 dark:text-parchment-200 dark:hover:text-white">{t('common.back')}</Link>

        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="mb-2 text-3xl font-bold text-primary-900 dark:text-parchment-50">{t('roots.title')}</h1>
            <p className="font-arabic text-2xl text-primary-800 dark:text-gold-300">الجُذُور الثُّلَاثِيَّة</p>
          </div>
          <p className="text-4xl">🌳</p>
        </div>

        <section className="mb-8 space-y-3 rounded-xl border border-parchment-200 bg-white/60 p-6 dark:border-primary-800 dark:bg-primary-900/50">
          <p className="text-primary-700 dark:text-parchment-200">{t('roots.desc1')}</p>
          <p className="text-primary-700 dark:text-parchment-200">{t('roots.desc2')}</p>
          <p className="text-primary-700 dark:text-parchment-200">{t('roots.desc3')}</p>
        </section>

        <div className="mb-6 flex flex-wrap gap-2">
          {ROOTS.map((r, i) => (
            <button key={i} onClick={() => setSelectedIdx(i)} className={cn('rounded-lg border px-4 py-2 font-arabic text-lg transition', selectedIdx === i ? 'border-primary-700 bg-primary-700 text-white dark:border-gold-400 dark:bg-gold-500 dark:text-primary-950' : 'border-parchment-300 bg-white text-primary-800 hover:border-gold-300 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100')}>{r.root}</button>
          ))}
        </div>

        <section className="rounded-xl border border-gold-300 bg-gold-50/60 p-6 dark:border-gold-600 dark:bg-gold-900/30">
          <div className="mb-6 text-center">
            <p className="mb-2 font-arabic text-6xl text-primary-900 dark:text-parchment-50">{selected.root}</p>
            <p className="text-lg font-medium text-primary-700 dark:text-parchment-200">{t('roots.meaning')} : <span className="italic">{selected.meaning}</span></p>
          </div>

          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-primary-600 dark:text-parchment-300">{t('roots.derivedWords')}</p>

          <div className="space-y-2">
            {selected.words.map((w, i) => (
              <div key={i} className="flex items-center gap-3 rounded-lg bg-white p-4 dark:bg-primary-950/50">
                <AudioButton text={w.arabic} size="sm" />
                <p className="font-arabic text-2xl text-primary-900 dark:text-parchment-50">{w.arabic}</p>
                <div className="flex-1 px-4 text-center">
                  <p className="text-sm italic text-primary-600 dark:text-gold-300">{w.translit}</p>
                </div>
                <p className="text-sm font-medium text-primary-700 dark:text-parchment-200">{w.meaning}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-6 rounded-lg border border-parchment-200 bg-white/60 p-4 text-sm text-primary-700 dark:border-primary-800 dark:bg-primary-900/50 dark:text-parchment-100">
          {t('roots.tip')}
        </div>
      </main>
    </>
  )
}