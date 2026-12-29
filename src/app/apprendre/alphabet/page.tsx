'use client'
import { useLessonState } from '@/store/LearningProvider'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { AudioButton } from '@/components/AudioButton'
import { ARABIC_ALPHABET } from '@/lib/arabic-alphabet'
import { useLearningStore } from '@/store/learning-store'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'

export default function AlphabetPage() {
  const { t } = useT()
  const [selectedIdx, setSelectedIdx] = useLessonState<number | null>('selectedIdx', null)
  const learnedLetters = useLearningStore((s) => s.learnedLetters)
  const markLearned = useLearningStore((s) => s.markLetterLearned)
  const unmark = useLearningStore((s) => s.unmarkLetter)
  const selected = selectedIdx !== null ? ARABIC_ALPHABET[selectedIdx] : null

  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <Link href="/apprendre" className="mb-4 inline-block text-sm text-primary-600 hover:text-primary-900 dark:text-parchment-200 dark:hover:text-white">{t('common.back')}</Link>

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-primary-900 dark:text-parchment-50">{t('alphabet.title')}</h1>
            <p className="text-sm text-primary-600 dark:text-parchment-200">{t('alphabet.subtitle')}</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-primary-800 dark:text-gold-300">{learnedLetters.size}/28</p>
            <p className="text-xs text-primary-600 dark:text-parchment-300">{t('apprendre.learned')}</p>
          </div>
        </div>

        {/* dir=rtl : l'alphabet arabe se lit de droite à gauche — ا doit être
            en haut à DROITE, pas en haut à gauche. */}
        <div dir="rtl" className="grid grid-cols-4 gap-2 sm:grid-cols-7">
          {ARABIC_ALPHABET.map((letter, i) => {
            const isLearned = learnedLetters.has(i)
            const isSelected = selectedIdx === i
            return (
              <button key={i} onClick={() => setSelectedIdx(i)} className={cn('relative flex aspect-square flex-col items-center justify-center rounded-lg border-2 p-2 transition', isSelected ? 'border-primary-700 bg-primary-100 dark:border-gold-400 dark:bg-primary-800' : isLearned ? 'border-primary-400 bg-primary-50 dark:border-primary-600 dark:bg-primary-900/60' : 'border-parchment-200 bg-white hover:border-gold-300 dark:border-primary-800 dark:bg-primary-900 dark:hover:border-gold-500')}>
                <span className="font-arabic text-3xl text-primary-900 dark:text-parchment-50">{letter.char}</span>
                <span dir="ltr" className="text-xs text-primary-600 dark:text-parchment-300">{letter.latinName}</span>
                {isLearned && <span className="absolute right-1 top-1 text-xs">✓</span>}
              </button>
            )
          })}
        </div>

        {selected && selectedIdx !== null && (
          <section className="mt-8 rounded-xl border border-gold-300 bg-white/80 p-6 dark:border-gold-600 dark:bg-primary-900/60">
            <div className="mb-4 flex items-start gap-6">
              <div className="flex flex-col items-center gap-3">
                <p className="font-arabic text-9xl leading-none text-primary-900 dark:text-parchment-50">{selected.char}</p>
                <AudioButton text={selected.arabicName} size="md" />
              </div>
              <div className="flex-1">
                <p className="mb-1 font-arabic text-3xl text-primary-800 dark:text-gold-300">{selected.arabicName}</p>
                <h2 className="mb-2 text-2xl font-bold text-primary-900 dark:text-parchment-50">{selected.latinName}</h2>
                <p className="mb-1 text-sm text-primary-700 dark:text-parchment-200"><strong>{t('alphabet.sound')} :</strong> {selected.sound}</p>
                <p className="text-sm italic text-primary-600 dark:text-parchment-300">{selected.frenchHint}</p>
              </div>
            </div>
            <div className="mb-4 rounded-lg bg-parchment-50 p-4 dark:bg-primary-950/50">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-primary-600 dark:text-parchment-300">{t('common.example')}</p>
              <div className="flex items-center gap-3">
                <AudioButton text={selected.example.arabic} size="sm" />
                <p className="font-arabic text-3xl text-primary-900 dark:text-parchment-50">{selected.example.arabic}</p>
                <div className="ml-auto text-right">
                  <p className="text-sm italic text-primary-700 dark:text-parchment-200">{selected.example.translit}</p>
                  <p className="text-xs text-primary-600 dark:text-parchment-300">« {selected.example.meaning} »</p>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => { if (learnedLetters.has(selectedIdx)) unmark(selectedIdx); else markLearned(selectedIdx) }} className={cn('flex-1 rounded-lg px-4 py-3 text-sm font-medium transition', learnedLetters.has(selectedIdx) ? 'bg-primary-600 text-white hover:bg-primary-700' : 'bg-parchment-200 text-primary-800 hover:bg-parchment-300 dark:bg-primary-800 dark:text-parchment-100 dark:hover:bg-primary-700')}>
                {learnedLetters.has(selectedIdx) ? t('alphabet.alreadyLearned') : t('alphabet.markLearned')}
              </button>
              <button onClick={() => { if (selectedIdx < ARABIC_ALPHABET.length - 1) setSelectedIdx(selectedIdx + 1) }} disabled={selectedIdx >= ARABIC_ALPHABET.length - 1} className="rounded-lg border border-parchment-300 bg-white px-4 py-3 text-sm font-medium text-primary-700 transition hover:bg-parchment-50 disabled:opacity-50 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100 dark:hover:bg-primary-800">{t('alphabet.next')}</button>
            </div>
          </section>
        )}
      </main>
    </>
  )
}