'use client'
import { useLessonState } from '@/store/LearningProvider'
import { useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { AudioButton } from '@/components/AudioButton'
import { SOLAR_LETTERS, LUNAR_LETTERS, SOLAR_LUNAR_EXAMPLES } from '@/lib/arabic-vocabulary'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'

export default function LettresSolairesPage() {
  const { t } = useT()
  const [quiz, setQuiz] = useLessonState<{ letter: string; correct: 'solar' | 'lunar' } | null>('quiz', null)
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null)
  const [score, setScore] = useLessonState('score', { correct: 0, total: 0 })

  const startQuiz = () => {
    const all = [...SOLAR_LETTERS, ...LUNAR_LETTERS]
    const letter = all[Math.floor(Math.random() * all.length)]
    setQuiz({ letter, correct: SOLAR_LETTERS.includes(letter) ? 'solar' : 'lunar' })
    setFeedback(null)
  }

  const answer = (choice: 'solar' | 'lunar') => {
    if (!quiz || feedback) return
    const ok = choice === quiz.correct
    setFeedback(ok ? 'correct' : 'wrong')
    setScore((s) => ({ correct: s.correct + (ok ? 1 : 0), total: s.total + 1 }))
    setTimeout(startQuiz, 1200)
  }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <Link href="/apprendre" className="mb-4 inline-block text-sm text-primary-600 hover:text-primary-900 dark:text-parchment-200 dark:hover:text-white">{t('common.back')}</Link>

        <div className="mb-6">
          <h1 className="mb-2 text-3xl font-bold text-primary-900 dark:text-parchment-50">{t('solar.title')}</h1>
          <p className="text-primary-700 dark:text-parchment-200">{t('solar.subtitle')}</p>
        </div>

        <section className="mb-8 space-y-4 rounded-xl border border-parchment-200 bg-white/60 p-6 dark:border-primary-800 dark:bg-primary-900/50">
          <div>
            <h2 className="mb-2 text-lg font-bold text-primary-900 dark:text-parchment-50">{t('solar.lunarTitle')}</h2>
            <p className="mb-3 text-sm text-primary-700 dark:text-parchment-200">{t('solar.lunarDesc')}</p>
            <div className="flex flex-wrap gap-1.5">
              {LUNAR_LETTERS.map((l) => (
                <span key={l} className="flex h-9 w-9 items-center justify-center rounded-md bg-blue-100 font-arabic text-lg text-blue-800 dark:bg-blue-900/40 dark:text-blue-200">{l}</span>
              ))}
            </div>
          </div>
          <div className="border-t border-parchment-200 pt-4 dark:border-primary-800">
            <h2 className="mb-2 text-lg font-bold text-primary-900 dark:text-parchment-50">{t('solar.solarTitle')}</h2>
            <p className="mb-3 text-sm text-primary-700 dark:text-parchment-200">{t('solar.solarDesc')}</p>
            <div className="flex flex-wrap gap-1.5">
              {SOLAR_LETTERS.map((l) => (
                <span key={l} className="flex h-9 w-9 items-center justify-center rounded-md bg-amber-100 font-arabic text-lg text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">{l}</span>
              ))}
            </div>
          </div>
        </section>

        <h2 className="mb-3 text-lg font-bold text-primary-900 dark:text-parchment-50">{t('solar.examplesTitle')}</h2>
        <div className="mb-8 grid gap-3 sm:grid-cols-2">
          {SOLAR_LUNAR_EXAMPLES.map((ex, i) => (
            <div key={i} className={cn('rounded-xl border p-4', ex.type === 'solar' ? 'border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-900/30' : 'border-blue-300 bg-blue-50 dark:border-blue-700 dark:bg-blue-900/30')}>
              <div className="mb-2 flex items-center gap-3">
                <AudioButton text={ex.arabic} size="sm" />
                <p className="font-arabic text-2xl text-primary-900 dark:text-parchment-50">{ex.arabic}</p>
                <span className="ml-auto text-xl">{ex.type === 'solar' ? '☀' : '🌙'}</span>
              </div>
              <p className="text-sm italic text-primary-700 dark:text-parchment-200">{ex.translit}</p>
              <p className="text-xs text-primary-600 dark:text-parchment-300">« {ex.meaning} »</p>
            </div>
          ))}
        </div>

        <section className="rounded-xl border border-gold-300 bg-gold-50/60 p-6 dark:border-gold-600 dark:bg-gold-900/30">
          <h2 className="mb-3 text-lg font-bold text-primary-900 dark:text-parchment-50">{t('solar.quizTitle')}</h2>
          {!quiz ? (
            <button onClick={startQuiz} className="rounded-lg bg-primary-700 px-6 py-3 text-sm font-medium text-white transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400">{t('common.start')}</button>
          ) : (
            <div>
              <p className="mb-2 text-right text-xs text-primary-600 dark:text-parchment-300">{t('quiz.score')} : {score.correct} / {score.total}</p>
              <div className="mb-4 flex flex-col items-center gap-3 rounded-lg bg-white py-8 dark:bg-primary-950/50">
                <p className="font-arabic text-8xl text-primary-900 dark:text-parchment-50">{quiz.letter}</p>
                <AudioButton text={quiz.letter} size="sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => answer('solar')} disabled={!!feedback} className={cn('rounded-lg border-2 p-4 text-sm font-medium transition', feedback === 'correct' && quiz.correct === 'solar' ? 'border-green-500 bg-green-100 dark:bg-green-900/50' : feedback === 'wrong' && quiz.correct !== 'solar' ? 'border-red-500 bg-red-100 dark:bg-red-900/50' : 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-900/30 dark:text-amber-200')}>{t('solar.solar')}</button>
                <button onClick={() => answer('lunar')} disabled={!!feedback} className={cn('rounded-lg border-2 p-4 text-sm font-medium transition', feedback === 'correct' && quiz.correct === 'lunar' ? 'border-green-500 bg-green-100 dark:bg-green-900/50' : feedback === 'wrong' && quiz.correct !== 'lunar' ? 'border-red-500 bg-red-100 dark:bg-red-900/50' : 'border-blue-300 bg-blue-50 text-blue-800 hover:bg-blue-100 dark:border-blue-700 dark:bg-blue-900/30 dark:text-blue-200')}>{t('solar.lunar')}</button>
              </div>
            </div>
          )}
        </section>
      </main>
    </>
  )
}