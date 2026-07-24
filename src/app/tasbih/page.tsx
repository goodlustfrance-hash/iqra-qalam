'use client'
import { useState, useEffect, useCallback } from 'react'
import { Header } from '@/components/Header'
import Link from 'next/link'
import { ROUTINES, type DhikrRoutine } from '@/lib/tasbih-routines'
import { speakArabic } from '@/lib/audio'

function vibrate(pattern: number | number[]) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(pattern)
}

type Mode = 'menu' | 'free' | 'routine'

export default function TasbihPage() {
  const [mode, setMode] = useState<Mode>('menu')
  const [freeCount, setFreeCount] = useState(0)
  const [routine, setRoutine] = useState<DhikrRoutine | null>(null)
  const [stepIdx, setStepIdx] = useState(0)
  const [stepCount, setStepCount] = useState(0)

  useEffect(() => {
    const stored = localStorage.getItem('tasbih-free-count')
    if (stored) setFreeCount(parseInt(stored, 10) || 0)
  }, [])

  useEffect(() => {
    if (mode === 'free') localStorage.setItem('tasbih-free-count', String(freeCount))
  }, [freeCount, mode])

  const startRoutine = (r: DhikrRoutine) => {
    setRoutine(r)
    setStepIdx(0)
    setStepCount(0)
    setMode('routine')
  }

  const currentStep = routine?.steps[stepIdx]

  const tapFree = useCallback(() => {
    setFreeCount((c) => c + 1)
    vibrate(15)
  }, [])

  const tapRoutine = useCallback(() => {
    if (!routine || !currentStep) return
    const next = stepCount + 1
    if (next >= currentStep.target) {
      vibrate([50, 40, 80])
      if (stepIdx + 1 < routine.steps.length) {
        setStepIdx(stepIdx + 1)
        setStepCount(0)
      } else {
        setStepCount(next)
      }
    } else {
      vibrate(15)
      setStepCount(next)
    }
  }, [routine, currentStep, stepCount, stepIdx])

  const routineDone = routine && stepIdx === routine.steps.length - 1 && stepCount >= (currentStep?.target || 0)
  const totalSteps = routine?.steps.length || 0
  const totalCurrent = routine ? routine.steps.slice(0, stepIdx).reduce((a, s) => a + s.target, 0) + stepCount : 0
  const totalTarget = routine ? routine.steps.reduce((a, s) => a + s.target, 0) : 0

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
        {mode === 'menu' && (
          <>
            <div className="mb-8 text-center">
              <h1 className="mb-2 text-3xl font-bold text-primary-900 dark:text-parchment-50">
                Tasbih Numérique
              </h1>
              <p className="font-arabic text-2xl text-gold-600 dark:text-gold-300 mb-2">السُّبْحَة الرَّقْمِيَّة</p>
              <p className="text-sm text-primary-600 dark:text-parchment-200">
                Compteur libre ou routines de dhikr authentiques
              </p>
            </div>

            <button
              onClick={() => setMode('free')}
              className="mb-6 flex w-full items-center gap-4 rounded-2xl border-2 border-gold-400 bg-gradient-to-br from-white to-gold-50 p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-lg dark:from-primary-900 dark:to-primary-950 dark:hover:border-gold-300"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-gold-400 to-gold-600 text-2xl">📿</div>
              <div className="flex-1">
                <p className="text-lg font-bold text-primary-900 dark:text-parchment-50">Compteur libre</p>
                <p className="text-sm text-primary-600 dark:text-parchment-200">Compte n\'importe quel dhikr — {freeCount > 0 && <span className="font-semibold text-gold-600 dark:text-gold-300">Total : {freeCount}</span>}</p>
              </div>
              <span className="text-2xl text-primary-400 dark:text-parchment-400">›</span>
            </button>

            <div className="mb-4 flex items-center gap-3">
              <span className="h-px flex-1 bg-parchment-300 dark:bg-primary-700" />
              <p className="text-xs uppercase tracking-widest text-primary-600 dark:text-parchment-300">Routines guidées</p>
              <span className="h-px flex-1 bg-parchment-300 dark:bg-primary-700" />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {ROUTINES.map((r) => (
                <button
                  key={r.id}
                  onClick={() => startRoutine(r)}
                  className="group flex flex-col rounded-2xl border border-parchment-200 bg-white/70 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-gold-400 hover:shadow-md dark:border-primary-800 dark:bg-primary-900/60 dark:hover:border-gold-500"
                >
                  <div className={`mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br ${r.color} text-xl`}>
                    {r.icon}
                  </div>
                  <p className="font-arabic text-lg text-gold-700 dark:text-gold-300">{r.arabic}</p>
                  <p className="mt-1 font-semibold text-primary-900 dark:text-parchment-50">{r.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-primary-600 dark:text-parchment-300">{r.description}</p>
                  <p className="mt-2 text-[11px] font-medium text-primary-500 dark:text-parchment-400">
                    {r.steps.length} étape{r.steps.length > 1 ? 's' : ''} · {r.steps.reduce((a, s) => a + s.target, 0)} répétitions
                  </p>
                </button>
              ))}
            </div>
          </>
        )}

        {mode === 'free' && (
          <div className="flex flex-col items-center py-4">
            <button onClick={() => setMode('menu')} className="mb-6 self-start inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-800 dark:text-parchment-300 dark:hover:text-gold-300">
              ← Retour
            </button>
            <p className="mb-1 text-xs uppercase tracking-widest text-primary-500 dark:text-parchment-300">Compteur libre</p>
            <p className="mb-8 font-arabic text-3xl text-gold-600 dark:text-gold-300">سُبْحَان اللَّه</p>

            <button
              onClick={tapFree}
              className="relative flex h-72 w-72 items-center justify-center rounded-full bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white shadow-2xl transition-transform active:scale-95 dark:from-gold-500 dark:via-gold-600 dark:to-gold-700 dark:text-primary-950"
              style={{ filter: 'drop-shadow(0 10px 25px rgba(0,0,0,0.35))' }}
            >
              <div className="absolute inset-4 rounded-full border-4 border-white/25" />
              <div className="text-center">
                <p className="text-7xl font-bold tabular-nums">{freeCount}</p>
                <p className="mt-2 text-sm opacity-70">Touche pour compter</p>
              </div>
            </button>

            <div className="mt-8 flex gap-3">
              <button
                onClick={() => { setFreeCount(0); vibrate(30) }}
                className="rounded-lg border border-parchment-300 bg-white px-5 py-2.5 text-sm font-medium text-primary-700 hover:bg-parchment-50 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100 dark:hover:bg-primary-800"
              >
                Remettre à 0
              </button>
              <button
                onClick={() => speakArabic('سُبْحَانَ اللَّه')}
                className="rounded-lg bg-primary-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400"
              >
                🔊 Écouter
              </button>
            </div>
          </div>
        )}

        {mode === 'routine' && routine && currentStep && (
          <div className="flex flex-col">
            <button onClick={() => setMode('menu')} className="mb-4 self-start inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-800 dark:text-parchment-300 dark:hover:text-gold-300">
              ← Retour aux routines
            </button>

            {/* Progress */}
            <div className="mb-4 rounded-xl border border-parchment-200 bg-white/60 p-4 dark:border-primary-800 dark:bg-primary-900/50">
              <div className="mb-2 flex items-center justify-between text-xs">
                <p className="font-semibold text-primary-800 dark:text-parchment-100">{routine.title}</p>
                <p className="text-primary-600 dark:text-parchment-300">Étape {stepIdx + 1} / {totalSteps}</p>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-parchment-200 dark:bg-primary-800">
                <div className="h-full bg-gradient-to-r from-gold-400 to-gold-600 transition-all" style={{ width: `${(totalCurrent / totalTarget) * 100}%` }} />
              </div>
              <p className="mt-1 text-right text-[11px] text-primary-500 dark:text-parchment-400">
                {totalCurrent} / {totalTarget} répétitions
              </p>
            </div>

            {/* Current dhikr */}
            <div className="mb-6 rounded-2xl border-2 border-gold-300 bg-gradient-to-br from-parchment-50 to-white p-5 dark:border-gold-600 dark:from-primary-900 dark:to-primary-950">
              <p dir="rtl" className="mb-3 font-arabic text-2xl leading-loose text-primary-900 dark:text-gold-300 text-right">
                {currentStep.arabic}
              </p>
              <p className="mb-2 text-sm italic text-primary-600 dark:text-parchment-300">{currentStep.transliteration}</p>
              <p className="text-sm text-primary-800 dark:text-parchment-100">{currentStep.translation}</p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={() => speakArabic(currentStep.arabic)}
                  className="rounded-full bg-primary-700 px-3 py-1 text-xs font-medium text-white hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400"
                >
                  🔊 Écouter
                </button>
                <p className="text-[10px] italic text-primary-500 dark:text-parchment-400">{currentStep.source}</p>
              </div>
              {currentStep.benefit && (
                <p className="mt-3 rounded-md border-l-2 border-gold-500 bg-gold-50 px-3 py-2 text-[11px] italic text-primary-800 dark:bg-primary-800/40 dark:text-parchment-200">
                  💡 {currentStep.benefit}
                </p>
              )}
            </div>

            {/* Big counter */}
            {!routineDone && (
              <div className="flex flex-col items-center">
                <button
                  onClick={tapRoutine}
                  className="relative flex h-64 w-64 items-center justify-center rounded-full bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white shadow-2xl transition-transform active:scale-95 dark:from-gold-500 dark:via-gold-600 dark:to-gold-700 dark:text-primary-950"
                  style={{ filter: 'drop-shadow(0 10px 25px rgba(0,0,0,0.35))' }}
                >
                  <div className="absolute inset-3 rounded-full border-4 border-white/25" />
                  <div className="text-center">
                    <p className="text-6xl font-bold tabular-nums">{stepCount}</p>
                    <p className="mt-1 text-sm opacity-80">/ {currentStep.target}</p>
                  </div>
                </button>
                <p className="mt-4 text-xs text-primary-500 dark:text-parchment-300">Touche pour compter</p>

                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => { if (stepIdx > 0) { setStepIdx(stepIdx - 1); setStepCount(0) } }}
                    disabled={stepIdx === 0}
                    className="rounded-lg border border-parchment-300 bg-white px-4 py-2 text-sm text-primary-700 disabled:opacity-40 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100"
                  >
                    ← Précédent
                  </button>
                  <button
                    onClick={() => { setStepCount(0) }}
                    className="rounded-lg border border-parchment-300 bg-white px-4 py-2 text-sm text-primary-700 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100"
                  >
                    Reset étape
                  </button>
                  <button
                    onClick={() => { if (stepIdx + 1 < routine.steps.length) { setStepIdx(stepIdx + 1); setStepCount(0) } }}
                    disabled={stepIdx + 1 >= routine.steps.length}
                    className="rounded-lg border border-parchment-300 bg-white px-4 py-2 text-sm text-primary-700 disabled:opacity-40 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100"
                  >
                    Suivant →
                  </button>
                </div>
              </div>
            )}

            {routineDone && (
              <div className="rounded-2xl border-2 border-green-500 bg-gradient-to-br from-green-50 to-white p-8 text-center dark:border-green-600 dark:from-green-950 dark:to-primary-950">
                <p className="mb-3 text-6xl">✅</p>
                <p className="mb-2 text-xl font-bold text-primary-900 dark:text-parchment-50">Routine terminée !</p>
                <p className="mb-1 font-arabic text-2xl text-gold-600 dark:text-gold-300">تَقَبَّلَ اللَّه</p>
                <p className="mb-6 text-sm italic text-primary-700 dark:text-parchment-200">Qu\'Allah accepte de toi</p>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => { setStepIdx(0); setStepCount(0) }}
                    className="rounded-lg bg-primary-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400"
                  >
                    Recommencer
                  </button>
                  <Link href="/tasbih" onClick={() => setMode('menu')} className="rounded-lg border border-parchment-300 bg-white px-5 py-2.5 text-sm font-medium text-primary-700 hover:bg-parchment-50 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100 dark:hover:bg-primary-800">
                    Autre routine
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </>
  )
}
