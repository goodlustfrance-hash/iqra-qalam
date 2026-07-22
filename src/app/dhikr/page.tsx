'use client'
import { useState } from 'react'
import { Header } from '@/components/Header'
import { AudioButton } from '@/components/AudioButton'
import { DhikrArabicText } from '@/components/DhikrArabicText'
import { DHIKR_CATEGORIES } from '@/lib/dhikr-douas'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'

export default function DhikrPage() {
  const { t } = useT()
  const [activeCategory, setActiveCategory] = useState<string>(DHIKR_CATEGORIES[0].id)
  const [revealed, setRevealed] = useState<Set<string>>(new Set())
  const [counters, setCounters] = useState<Record<string, number>>({})

  const current = DHIKR_CATEGORIES.find((c) => c.id === activeCategory) || DHIKR_CATEGORIES[0]

  const toggleReveal = (key: string) => {
    setRevealed((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const increment = (key: string) => setCounters((prev) => ({ ...prev, [key]: (prev[key] || 0) + 1 }))
  const reset = (key: string) => setCounters((prev) => ({ ...prev, [key]: 0 }))

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <div className="mb-8 text-center">
          <p className="mb-2 font-arabic text-4xl text-primary-800 dark:text-gold-300">الأَذْكَار</p>
          <h1 className="mb-2 text-3xl font-bold text-primary-900 dark:text-parchment-50">{t('dhikr.title')}</h1>
          <p className="text-sm text-primary-600 dark:text-parchment-200">{t('dhikr.subtitle')}</p>
          <p className="mt-2 text-xs italic text-primary-500 dark:text-parchment-300">
            💡 Clique sur un mot arabe pour l&apos;écouter isolément
          </p>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {DHIKR_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition',
                activeCategory === cat.id
                  ? 'border-primary-700 bg-primary-700 text-white dark:border-gold-400 dark:bg-gold-500 dark:text-primary-950'
                  : 'border-parchment-300 bg-white text-primary-700 hover:border-gold-300 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100'
              )}
            >
              <span className="text-lg">{cat.icon}</span>
              {t(cat.titleKey)}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {current.items.map((item, i) => {
            const key = `${current.id}-${i}`
            const isRevealed = revealed.has(key)
            const currentCount = counters[key] || 0
            const isComplete = item.count && currentCount >= item.count

            return (
              <div key={key} className="rounded-xl border border-parchment-200 bg-white/60 p-5 dark:border-primary-800 dark:bg-primary-900/50">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="mb-3">
                      <DhikrArabicText arabic={item.arabic} />
                    </div>
                    <p className="text-sm italic text-primary-500 dark:text-gold-300">{item.phonetic}</p>
                  </div>
                  <AudioButton text={item.arabic} size="sm" />
                </div>

                <button
                  onClick={() => toggleReveal(key)}
                  className={cn(
                    'mb-3 w-full rounded-lg border border-parchment-200 bg-parchment-50 p-3 text-left text-sm text-primary-800 transition dark:border-primary-800 dark:bg-primary-950/50 dark:text-parchment-100',
                    !isRevealed && 'select-none blur-sm hover:blur-none'
                  )}
                >
                  {item.translation}
                </button>

                {item.source && (
                  <p className="mb-3 text-xs italic text-primary-500 dark:text-parchment-300">
                    📖 {t('dhikr.source')} : {item.source}
                  </p>
                )}

                {(item.when || item.why) && (
                  <div className="mb-3 space-y-2 rounded-lg border border-primary-200 bg-primary-50/40 p-3 text-xs dark:border-primary-700 dark:bg-primary-900/40">
                    {item.when && (
                      <p className="text-primary-700 dark:text-parchment-200">
                        <strong className="text-primary-900 dark:text-parchment-50">⏰ {t('dhikr.whenLabel')} :</strong> {item.when}
                      </p>
                    )}
                    {item.why && (
                      <p className="text-primary-700 dark:text-parchment-200">
                        <strong className="text-primary-900 dark:text-parchment-50">💡 {t('dhikr.whyLabel')} :</strong> {item.why}
                      </p>
                    )}
                  </div>
                )}

                {item.count && item.count > 1 && (
                  <div className="flex items-center gap-2 rounded-lg border border-gold-300 bg-gold-50 p-2 dark:border-gold-600 dark:bg-gold-900/30">
                    <button
                      onClick={() => increment(key)}
                      disabled={!!isComplete}
                      className={cn(
                        'flex-1 rounded-lg py-3 text-base font-bold transition',
                        isComplete
                          ? 'bg-primary-100 text-primary-500 dark:bg-primary-800 dark:text-parchment-300'
                          : 'bg-primary-700 text-white hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400'
                      )}
                    >
                      {isComplete ? `✓ ${t('dhikr.completed')} (${item.count})` : `${currentCount} / ${item.count}`}
                    </button>
                    <button
                      onClick={() => reset(key)}
                      className="rounded-lg border border-parchment-300 bg-white px-3 py-3 text-xs text-primary-700 transition hover:bg-parchment-50 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100"
                      aria-label="Reset"
                    >
                      ↺
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </main>
    </>
  )
}