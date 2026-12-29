'use client'
import { useLessonState } from '@/store/LearningProvider'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { ARABIC_ALPHABET } from '@/lib/arabic-alphabet'
import { useLearningStore } from '@/store/learning-store'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'

function shuffle<T>(arr: T[]): T[] { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a }

interface Question { correct: number; options: number[] }

function generateQuestions(n = 10): Question[] {
  const questions: Question[] = []; const used = new Set<number>()
  for (let i = 0; i < n; i++) {
    let c: number; do { c = Math.floor(Math.random() * ARABIC_ALPHABET.length) } while (used.has(c)); used.add(c)
    const w: number[] = []; while (w.length < 3) { const x = Math.floor(Math.random() * ARABIC_ALPHABET.length); if (x !== c && !w.includes(x)) w.push(x) }
    questions.push({ correct: c, options: shuffle([c, ...w]) })
  }
  return questions
}

export default function QuizPage() {
  const { t } = useT()
  const setBestQuizScore = useLearningStore((s) => s.setBestQuizScore)
  const bestQuizScore = useLearningStore((s) => s.bestQuizScore)
  const [questions, setQuestions] = useLessonState<Question[]>('questions', [])
  const [next, setCurrent] = useLessonState('current', 0)
  const [selected, setSelected] = useState<number | null>(null)
  const [score, setScore] = useLessonState('score', 0)
  const [done, setDone] = useLessonState('done', false)

  useEffect(() => { if (!questions.length) setQuestions(generateQuestions(10)) }, [])

  const current = selected === null ? next : done ? next : Math.max(0,next-1)
  const q = questions[current]
  const total = questions.length

  const handleSelect = (idx: number) => {
    if (selected !== null) return
    setSelected(idx)
    const ok = idx === q.correct
    if (ok) setScore((s) => s + 1)
    if (current >= total - 1) { setBestQuizScore(score + (ok ? 1 : 0)); setDone(true) }
    else setCurrent(current + 1)
    setTimeout(() => setSelected(null), 1100)
  }

  const restart = () => { setQuestions(generateQuestions(10)); setCurrent(0); setSelected(null); setScore(0); setDone(false) }

  if (!q) return <><Header /><main className="mx-auto max-w-2xl px-6 py-16 text-center"><p className="text-primary-600 dark:text-parchment-200">{t('common.loading')}</p></main></>

  if (done && selected === null) {
    const pct = Math.round((score / total) * 100)
    const emoji = pct >= 90 ? '🌟' : pct >= 70 ? '👏' : pct >= 50 ? '👍' : '📚'
    const msg = pct >= 90 ? t('quiz.excellent') : pct >= 70 ? t('quiz.great') : pct >= 50 ? t('quiz.good') : t('quiz.keepGoing')
    return (
      <>
        <Header />
        <main className="mx-auto max-w-2xl px-6 py-16 text-center">
          <p className="mb-4 text-7xl">{emoji}</p>
          <h1 className="mb-2 text-4xl font-bold text-primary-900 dark:text-parchment-50">{score} / {total}</h1>
          <p className="mb-2 text-primary-700 dark:text-parchment-200">{msg}</p>
          {score > bestQuizScore && <p className="mb-6 text-sm font-semibold text-gold-600 dark:text-gold-300">{t('quiz.newRecord')}</p>}
          <div className="flex justify-center gap-3">
            <button onClick={restart} className="rounded-lg bg-primary-700 px-6 py-3 text-sm font-medium text-white transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400">{t('common.restart')}</button>
            <Link href="/apprendre" className="rounded-lg border border-parchment-300 bg-white px-6 py-3 text-sm font-medium text-primary-700 transition hover:bg-parchment-50 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100 dark:hover:bg-primary-800">{t('common.back').replace('← ', '')}</Link>
          </div>
        </main>
      </>
    )
  }

  const correctLetter = ARABIC_ALPHABET[q.correct]

  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-6 py-10">
        <Link href="/apprendre" className="mb-4 inline-block text-sm text-primary-600 hover:text-primary-900 dark:text-parchment-200 dark:hover:text-white">{t('common.back')}</Link>

        <div className="mb-6">
          <div className="mb-2 flex justify-between text-sm text-primary-700 dark:text-parchment-200">
            <span>{t('quiz.question')} {current + 1} / {total}</span>
            <span>{t('quiz.score')} : {score}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-parchment-200 dark:bg-primary-800">
            <div className="h-full bg-primary-600 transition-all dark:bg-gold-500" style={{ width: `${((current + 1) / total) * 100}%` }} />
          </div>
        </div>

        <h2 className="mb-6 text-center text-lg font-semibold text-primary-800 dark:text-parchment-100">{t('quiz.whichLetter')}</h2>

        <div className="mb-8 flex items-center justify-center rounded-xl border border-parchment-200 bg-white/60 py-12 dark:border-primary-800 dark:bg-primary-900/50">
          <p className="font-arabic text-9xl text-primary-900 dark:text-parchment-50">{correctLetter.char}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {q.options.map((idx) => {
            const letter = ARABIC_ALPHABET[idx]
            const isSel = selected === idx
            const isCorrect = idx === q.correct
            const feedback = selected !== null
            return (
              <button key={idx} onClick={() => handleSelect(idx)} disabled={selected !== null} className={cn('rounded-lg border-2 p-4 text-lg font-medium transition',
                !feedback && 'border-parchment-300 bg-white text-primary-800 hover:border-primary-500 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100 dark:hover:border-gold-500',
                feedback && isSel && isCorrect && 'border-green-500 bg-green-50 text-green-800 dark:bg-green-900/40 dark:text-green-200',
                feedback && isSel && !isCorrect && 'border-red-500 bg-red-50 text-red-800 dark:bg-red-900/40 dark:text-red-200',
                feedback && !isSel && isCorrect && 'border-green-500 bg-green-50 text-green-800 dark:bg-green-900/40 dark:text-green-200',
                feedback && !isSel && !isCorrect && 'opacity-40'
              )}>
                {letter.latinName}
              </button>
            )
          })}
        </div>

        {selected !== null && (
          <p className="mt-4 text-center text-sm font-medium">
            {selected === q.correct ? <span className="text-green-600 dark:text-green-300">{t('quiz.correct')}</span> : <span className="text-red-600 dark:text-red-300">{t('quiz.wrong')} <strong>{correctLetter.latinName}</strong></span>}
          </p>
        )}
      </main>
    </>
  )
}