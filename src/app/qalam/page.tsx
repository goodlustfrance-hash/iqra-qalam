'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { CalligraphyCanvas } from '@/components/CalligraphyCanvas'
import { ARABIC_LETTERS } from '@/lib/arabic-letters'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'

export default function QalamPage() {
  const { t } = useT()
  const [selected, setSelected] = useState(0)
  const letter = ARABIC_LETTERS[selected]

  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-primary-900 dark:text-parchment-50">{t('qalam.title')}</h1>
            <p className="mt-1 text-sm text-primary-600 dark:text-parchment-200">{t('qalam.subtitle')}</p>
          </div>
          <p className="font-arabic text-6xl text-primary-800 dark:text-gold-300">قلم</p>
        </div>

        <div className="mb-6">
          <p className="mb-3 text-sm font-semibold text-primary-800 dark:text-parchment-100">{t('qalam.letter')} — {letter.name}</p>
          <div className="flex flex-wrap gap-2">
            {ARABIC_LETTERS.map((l, i) => (
              <button key={i} onClick={() => setSelected(i)} className={cn('flex h-12 w-12 items-center justify-center rounded-lg border font-arabic text-2xl transition', selected === i ? 'border-primary-700 bg-primary-700 text-white dark:border-gold-500 dark:bg-gold-500 dark:text-primary-950' : 'border-parchment-200 bg-white text-primary-800 hover:border-gold-300 hover:bg-parchment-50 dark:border-primary-800 dark:bg-primary-900 dark:text-parchment-100 dark:hover:border-gold-500 dark:hover:bg-primary-800')}>{l.char}</button>
            ))}
          </div>
        </div>

        <CalligraphyCanvas guideLetter={letter.char} />

        <div className="mt-4 flex items-center justify-between">
          <button onClick={() => setSelected((s) => (s === 0 ? ARABIC_LETTERS.length - 1 : s - 1))} className="rounded-lg border border-parchment-300 bg-white px-4 py-2 text-sm text-primary-700 transition hover:bg-parchment-50 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100 dark:hover:bg-primary-800">{t('qalam.prev')}</button>
          <p className="text-sm text-primary-600 dark:text-parchment-200">{selected + 1} / {ARABIC_LETTERS.length}</p>
          <button onClick={() => setSelected((s) => (s === ARABIC_LETTERS.length - 1 ? 0 : s + 1))} className="rounded-lg border border-parchment-300 bg-white px-4 py-2 text-sm text-primary-700 transition hover:bg-parchment-50 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100 dark:hover:bg-primary-800">{t('qalam.next')}</button>
        </div>

        <div className="mt-6 rounded-lg border border-gold-200 bg-gold-50/50 p-4 text-sm text-primary-700 dark:border-gold-600 dark:bg-gold-900/30 dark:text-parchment-100">
          <strong>{t('common.tip')} :</strong> {t('qalam.tip')}
        </div>
      </main>
    </>
  )
}