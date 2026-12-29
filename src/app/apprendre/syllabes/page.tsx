'use client'
import { useLessonState } from '@/store/LearningProvider'
import { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { AudioButton } from '@/components/AudioButton'
import { ARABIC_ALPHABET } from '@/lib/arabic-alphabet'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'

const VOWELS = [
  { symbol: 'َ', suffix: 'a' },
  { symbol: 'ِ', suffix: 'i' },
  { symbol: 'ُ', suffix: 'ou' },
]

const PRACTICE_LETTERS = ['ب', 'ت', 'ج', 'د', 'ر', 'س', 'ك', 'ل', 'م', 'ن']

interface Syllable { arabic: string; translit: string }

function generateSyllables(): Syllable[] {
  const list: Syllable[] = []
  for (const letter of PRACTICE_LETTERS) {
    const f = ARABIC_ALPHABET.find((l) => l.char === letter)
    if (!f) continue
    const base = f.latinName[0].toLowerCase()
    for (const v of VOWELS) list.push({ arabic: `${letter}${v.symbol}`, translit: `${base}${v.suffix}` })
  }
  return list
}

export default function SyllablesPage() {
  const { t } = useT()
  const [mode, setMode] = useLessonState<'discover' | 'quiz'>('mode', 'discover')
  const syllables = generateSyllables()

  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <Link href="/apprendre" className="mb-4 inline-block text-sm text-primary-600 hover:text-primary-900 dark:text-parchment-200 dark:hover:text-white">{t('common.back')}</Link>

        <div className="mb-6">
          <h1 className="mb-2 text-3xl font-bold text-primary-900 dark:text-parchment-50">{t('syllables.title')}</h1>
          <p className="text-primary-700 dark:text-parchment-200">{t('syllables.subtitle')}</p>
        </div>

        <div className="mb-6 inline-flex rounded-lg border border-parchment-200 bg-white/60 p-1 dark:border-primary-800 dark:bg-primary-900/50">
          <button onClick={() => setMode('discover')} className={cn('rounded-md px-4 py-2 text-sm font-medium transition', mode === 'discover' ? 'bg-primary-700 text-white dark:bg-gold-500 dark:text-primary-950' : 'text-primary-700 hover:bg-parchment-50 dark:text-parchment-100 dark:hover:bg-primary-800')}>{t('syllables.discover')}</button>
          <button onClick={() => setMode('quiz')} className={cn('rounded-md px-4 py-2 text-sm font-medium transition', mode === 'quiz' ? 'bg-primary-700 text-white dark:bg-gold-500 dark:text-primary-950' : 'text-primary-700 hover:bg-parchment-50 dark:text-parchment-100 dark:hover:bg-primary-800')}>{t('syllables.quiz')}</button>
        </div>

        {mode === 'discover' ? <DiscoverMode syllables={syllables} /> : <QuizMode syllables={syllables} />}
      </main>
    </>
  )
}

function DiscoverMode({ syllables }: { syllables: Syllable[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
      {syllables.map((s, i) => (
        <div key={i} className="flex flex-col items-center justify-center gap-2 rounded-lg border border-parchment-200 bg-white/60 p-4 dark:border-primary-800 dark:bg-primary-900/50">
          <p className="font-arabic text-4xl text-primary-900 dark:text-parchment-50">{s.arabic}</p>
          <p className="text-sm italic text-primary-600 dark:text-gold-300">{s.translit}</p>
          <AudioButton text={s.arabic} size="sm" />
        </div>
      ))}
    </div>
  )
}

function QuizMode({ syllables }: { syllables: Syllable[] }) {
  const { t } = useT()
  const [current, setCurrent] = useLessonState('current', () => Math.floor(Math.random() * syllables.length))
  const [selected, setSelected] = useState<number | null>(null)
  const [score, setScore] = useLessonState('score', { correct: 0, total: 0 })
  const q = syllables[current]

  useEffect(() => { setCurrent(current) }, [])
  const options = useMemo(() => {
    const set = new Set<number>([current])
    while (set.size < 4) set.add(Math.floor(Math.random() * syllables.length))
    return Array.from(set).sort(() => Math.random() - 0.5)
  }, [current, syllables.length])

  const handleSelect = (idx: number) => {
    if (selected !== null) return
    setSelected(idx)
    const ok = idx === current
    setScore((s) => ({ correct: s.correct + (ok ? 1 : 0), total: s.total + 1 }))
    setTimeout(() => { setCurrent(Math.floor(Math.random() * syllables.length)); setSelected(null) }, 1100)
  }

  return (
    <div>
      <p className="mb-4 text-right text-sm text-primary-600 dark:text-parchment-200">{t('quiz.score')} : {score.correct} / {score.total}</p>
      <div className="mb-6 flex flex-col items-center gap-4 rounded-xl border border-parchment-200 bg-white/60 py-8 dark:border-primary-800 dark:bg-primary-900/50">
        <p className="font-arabic text-8xl text-primary-900 dark:text-parchment-50">{q.arabic}</p>
        <AudioButton text={q.arabic} size="md" />
      </div>
      <p className="mb-4 text-center text-sm font-semibold text-primary-800 dark:text-parchment-100">{t('syllables.howPronounced')}</p>
      <div className="grid grid-cols-2 gap-3">
        {options.map((idx) => {
          const s = syllables[idx]
          const isSel = selected === idx
          const isCorrect = idx === current
          const fb = selected !== null
          return (
            <button key={idx} onClick={() => handleSelect(idx)} disabled={selected !== null} className={cn('rounded-lg border-2 p-4 text-lg font-medium transition',
              !fb && 'border-parchment-300 bg-white text-primary-800 hover:border-primary-500 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100 dark:hover:border-gold-500',
              fb && isSel && isCorrect && 'border-green-500 bg-green-50 text-green-800 dark:bg-green-900/40 dark:text-green-200',
              fb && isSel && !isCorrect && 'border-red-500 bg-red-50 text-red-800 dark:bg-red-900/40 dark:text-red-200',
              fb && !isSel && isCorrect && 'border-green-500 bg-green-50 text-green-800 dark:bg-green-900/40 dark:text-green-200',
              fb && !isSel && !isCorrect && 'opacity-40'
            )}>
              {s.translit}
            </button>
          )
        })}
      </div>
    </div>
  )
}