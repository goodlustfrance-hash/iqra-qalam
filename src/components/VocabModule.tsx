'use client'
import { useState } from 'react'
import { Header } from '@/components/Header'
import Link from 'next/link'
import { speakArabic } from '@/lib/audio'

export interface VocabItem {
  arabic: string
  transliteration: string
  translation: string
  extra?: string
  color?: string
}

interface Props {
  title: string
  subtitle: string
  categories?: { name: string; arabic?: string; items: VocabItem[] }[]
  items?: VocabItem[]
}

const speak = speakArabic

function Card({ item }: { item: VocabItem }) {
  const [state, setState] = useState<'idle' | 'loading' | 'playing'>('idle')
  const onClick = async () => {
    if (state !== 'idle') return
    setState('loading')
    // switch to "playing" after a short delay for visual continuity
    const t = setTimeout(() => setState('playing'), 250)
    await speak(item.arabic)
    clearTimeout(t)
    setState('idle')
  }
  const highlight = state !== 'idle'
  return (
    <button
      onClick={onClick}
      disabled={state !== 'idle'}
      className={`group flex w-full flex-col items-center rounded-xl border p-4 text-center transition-all hover:-translate-y-0.5 hover:shadow-md ${
        highlight
          ? 'border-gold-500 bg-gold-50 shadow-lg dark:border-gold-400 dark:bg-primary-800'
          : 'border-parchment-200 bg-white/70 hover:border-gold-400 dark:border-primary-800 dark:bg-primary-900/60 dark:hover:border-gold-500'
      }`}
      style={item.color && !highlight ? { borderColor: item.color } : undefined}
    >
      {item.color && (
        <span className="mb-2 h-8 w-8 rounded-full border border-parchment-300 dark:border-primary-700" style={{ background: item.color }} />
      )}
      <p className="mb-1 font-arabic text-3xl text-primary-900 dark:text-gold-300">{item.arabic}</p>
      <p className="text-xs italic text-primary-600 dark:text-parchment-300">{item.transliteration}</p>
      <p className="mt-1 text-sm font-medium text-primary-800 dark:text-parchment-100">{item.translation}</p>
      {item.extra && <p className="mt-1 text-[11px] text-primary-500 dark:text-parchment-400">{item.extra}</p>}
      <span className={`mt-2 flex items-center gap-1.5 text-lg transition ${
        state === 'playing' ? 'text-gold-500 scale-110 animate-pulse' :
        state === 'loading' ? 'text-gold-500' :
        'text-primary-400 group-hover:text-gold-500'
      }`}>
        {state === 'loading' ? (
          <>
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" strokeOpacity="0.25" />
              <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
            <span className="text-xs">Chargement…</span>
          </>
        ) : state === 'playing' ? (
          <>🔊 <span className="text-xs">En lecture</span></>
        ) : (
          '🔊'
        )}
      </span>
    </button>
  )
}

export function VocabModule({ title, subtitle, categories, items }: Props) {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-6 py-8">
        <Link href="/apprendre" className="mb-4 inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-800 dark:text-parchment-300 dark:hover:text-gold-300">
          ← Retour à Apprendre
        </Link>
        <div className="mb-6 text-center">
          <h1 className="mb-2 text-3xl font-bold text-primary-900 dark:text-parchment-50">{title}</h1>
          <p className="text-sm text-primary-600 dark:text-parchment-200">{subtitle}</p>
          <p className="mt-2 text-xs text-primary-500 dark:text-parchment-300">💡 Touche un mot pour l&apos;écouter</p>
        </div>

        {items && (
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {items.map((it, i) => <Card key={i} item={it} />)}
          </div>
        )}

        {categories && categories.map((cat) => (
          <section key={cat.name} className="mb-10">
            <div className="mb-3 flex items-center justify-between border-b-2 border-gold-400 pb-2">
              <h2 className="text-xl font-bold text-primary-900 dark:text-parchment-50">{cat.name}</h2>
              {cat.arabic && <p className="font-arabic text-2xl text-gold-600 dark:text-gold-300">{cat.arabic}</p>}
            </div>
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {cat.items.map((it, i) => <Card key={i} item={it} />)}
            </div>
          </section>
        ))}
      </main>
    </>
  )
}
