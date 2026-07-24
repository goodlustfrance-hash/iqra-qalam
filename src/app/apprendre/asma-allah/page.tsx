'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { ASMA_ALLAH } from '@/lib/learn-data/asma-allah'
import { speakArabic as speak } from '@/lib/audio'

export default function AsmaAllahPage() {
  const [expanded, setExpanded] = useState<number | null>(null)
  const [audioState, setAudioState] = useState<{ id: number; state: 'loading' | 'playing' } | null>(null)

  const play = async (id: number, ar: string) => {
    if (audioState) return
    setAudioState({ id, state: 'loading' })
    const t = setTimeout(() => setAudioState({ id, state: 'playing' }), 300)
    await speak(ar)
    clearTimeout(t)
    setAudioState(null)
  }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-6 py-8">
        <Link href="/apprendre" className="mb-4 inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-800 dark:text-parchment-300 dark:hover:text-gold-300">
          ← Retour à Apprendre
        </Link>

        <div className="mb-8 text-center">
          <div className="mb-3 inline-block rounded-full bg-gradient-to-r from-gold-500 to-gold-700 px-4 py-1 text-xs font-bold text-primary-950">
            99 NOMS
          </div>
          <h1 className="mb-2 text-3xl font-bold text-primary-900 dark:text-parchment-50">
            Les 99 Noms d&apos;Allah
          </h1>
          <p className="font-arabic text-3xl text-gold-600 dark:text-gold-300">
            أَسْمَاء اللَّه الْحُسْنَى
          </p>
          <p className="mt-3 mx-auto max-w-2xl text-sm text-primary-600 dark:text-parchment-200">
            &laquo; C&apos;est à Allah qu&apos;appartiennent les plus beaux noms. Invoquez-Le par ces noms. &raquo;
            <span className="block mt-1 text-xs italic">— Coran, sourate Al-A&apos;raf (7:180)</span>
          </p>
          <p className="mt-3 text-xs text-primary-500 dark:text-parchment-300">
            💡 Touche un nom pour l&apos;écouter — appuie sur la carte pour voir sa signification complète
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ASMA_ALLAH.map((n) => {
            const isOpen = expanded === n.id
            const myAudio = audioState?.id === n.id ? audioState.state : null
            return (
              <div
                key={n.id}
                className={`overflow-hidden rounded-xl border transition-all ${
                  isOpen
                    ? 'border-gold-500 bg-white shadow-lg dark:border-gold-400 dark:bg-primary-900'
                    : 'border-parchment-200 bg-white/70 hover:-translate-y-0.5 hover:border-gold-400 hover:shadow-md dark:border-primary-800 dark:bg-primary-900/60 dark:hover:border-gold-500'
                }`}
              >
                <button
                  onClick={() => setExpanded(isOpen ? null : n.id)}
                  className="w-full p-4 text-left"
                >
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-gold-500 text-xs font-bold text-primary-950">
                      {n.id}
                    </span>
                    <button
                      onClick={(e) => { e.stopPropagation(); play(n.id, n.arabic) }}
                      disabled={!!audioState}
                      className={`text-lg transition disabled:opacity-60 ${
                        myAudio === 'playing' ? 'scale-125 text-gold-500 animate-pulse' :
                        myAudio === 'loading' ? 'text-gold-500' :
                        'text-primary-400 hover:text-gold-500'
                      }`}
                      aria-label="Écouter"
                    >
                      {myAudio === 'loading' ? (
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" strokeOpacity="0.25" />
                          <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                        </svg>
                      ) : '🔊'}
                    </button>
                  </div>
                  <p className="mb-1 text-center font-arabic text-3xl text-primary-900 dark:text-gold-300">
                    {n.arabic}
                  </p>
                  <p className="text-center text-xs italic text-primary-600 dark:text-parchment-300">
                    {n.transliteration}
                  </p>
                  <p className="mt-2 text-center text-sm font-semibold text-primary-800 dark:text-parchment-100">
                    {n.translation}
                  </p>
                </button>

                {isOpen && (
                  <div className="border-t border-gold-300 bg-parchment-50 p-4 dark:border-gold-600 dark:bg-primary-950">
                    <p className="text-sm leading-relaxed text-primary-800 dark:text-parchment-100">
                      {n.meaning}
                    </p>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div className="mt-10 rounded-xl border border-gold-300 bg-gradient-to-br from-gold-50 to-parchment-50 p-6 text-center dark:border-gold-600 dark:from-primary-900 dark:to-primary-950">
          <p className="mb-2 font-arabic text-2xl text-gold-700 dark:text-gold-300">
            وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَى فَادْعُوهُ بِهَا
          </p>
          <p className="text-xs italic text-primary-700 dark:text-parchment-200">
            &laquo; Et à Allah appartiennent les plus beaux noms. Invoquez-Le par ceux-ci &raquo; — Coran 7:180
          </p>
        </div>
      </main>
    </>
  )
}
