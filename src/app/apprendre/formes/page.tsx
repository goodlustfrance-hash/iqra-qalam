'use client'
import { useLessonState } from '@/store/LearningProvider'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { AudioButton } from '@/components/AudioButton'
import { ARABIC_ALPHABET, getLetterForms } from '@/lib/arabic-alphabet'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'

export default function FormesPage() {
  const { t } = useT()
  const [selectedIdx, setSelectedIdx] = useLessonState('selectedIdx', 0)
  const selected = ARABIC_ALPHABET[selectedIdx]
  const forms = getLetterForms(selected)

  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <Link href="/apprendre" className="mb-4 inline-block text-sm text-primary-600 hover:text-primary-900 dark:text-parchment-200 dark:hover:text-white">{t('common.back')}</Link>

        <div className="mb-6">
          <h1 className="mb-2 text-3xl font-bold text-primary-900 dark:text-parchment-50">{t('forms.title')}</h1>
          <p className="text-primary-700 dark:text-parchment-200">{t('forms.desc')}</p>
        </div>

        <div className="mb-6 rounded-xl border border-gold-200 bg-gold-50/50 p-4 text-sm text-primary-700 dark:border-gold-600 dark:bg-gold-900/30 dark:text-parchment-100">
          {t('forms.warning')}
        </div>

        {/* Même ordre de lecture que l'alphabet : de droite à gauche. */}
        <div dir="rtl" className="mb-6 flex flex-wrap gap-2">
          {ARABIC_ALPHABET.map((l, i) => (
            <button key={i} onClick={() => setSelectedIdx(i)} className={cn('flex h-10 w-10 items-center justify-center rounded-lg border font-arabic text-xl transition', selectedIdx === i ? 'border-primary-700 bg-primary-700 text-white dark:border-gold-400 dark:bg-gold-500 dark:text-primary-950' : 'border-parchment-200 bg-white text-primary-800 hover:border-gold-300 dark:border-primary-800 dark:bg-primary-900 dark:text-parchment-100')}>{l.char}</button>
          ))}
        </div>

        <section className="rounded-xl border border-parchment-200 bg-white/60 p-6 dark:border-primary-800 dark:bg-primary-900/50">
          <div className="mb-4 flex items-center justify-center gap-4">
            <AudioButton text={selected.arabicName} size="md" />
            <div className="text-center">
              <h2 className="text-2xl font-bold text-primary-900 dark:text-parchment-50">{selected.latinName}</h2>
              <p className="font-arabic text-2xl text-primary-700 dark:text-gold-300">{selected.arabicName}</p>
              {!selected.connectsAfter && <p className="mt-1 text-xs text-gold-700 dark:text-gold-300">{t('forms.noConnect')}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: t('forms.isolated'), form: forms.isolated },
              { label: t('forms.initial'), form: forms.initial },
              { label: t('forms.medial'), form: forms.medial },
              { label: t('forms.final'), form: forms.final },
            ].map((f, i) => (
              <div key={i} className="flex flex-col items-center rounded-lg bg-parchment-50 p-4 text-center dark:bg-primary-950/50">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-primary-600 dark:text-parchment-300">{f.label}</p>
                <p className="font-arabic text-5xl text-primary-900 dark:text-parchment-50">{f.form}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-lg bg-parchment-50 p-4 dark:bg-primary-950/50">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-primary-600 dark:text-parchment-300">{t('forms.exampleWord')}</p>
            <div className="flex items-center gap-3">
              <AudioButton text={selected.example.arabic} size="sm" />
              <p className="font-arabic text-3xl text-primary-900 dark:text-parchment-50">{selected.example.arabic}</p>
              <div className="ml-auto text-right">
                <p className="text-sm italic text-primary-700 dark:text-parchment-200">{selected.example.translit}</p>
                <p className="text-xs text-primary-600 dark:text-parchment-300">« {selected.example.meaning} »</p>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-6 flex justify-between">
          <button onClick={() => setSelectedIdx((i) => Math.max(0, i - 1))} disabled={selectedIdx === 0} className="rounded-lg border border-parchment-300 bg-white px-4 py-2 text-sm text-primary-700 disabled:opacity-30 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100">{t('forms.previous')}</button>
          <button onClick={() => setSelectedIdx((i) => Math.min(ARABIC_ALPHABET.length - 1, i + 1))} disabled={selectedIdx === ARABIC_ALPHABET.length - 1} className="rounded-lg border border-parchment-300 bg-white px-4 py-2 text-sm text-primary-700 disabled:opacity-30 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100">{t('forms.next')}</button>
        </div>
      </main>
    </>
  )
}