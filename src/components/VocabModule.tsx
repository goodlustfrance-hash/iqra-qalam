'use client'
import { useState } from 'react'
import { Header } from '@/components/Header'
import Link from 'next/link'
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

async function speak(text: string) {
  try {
    const audio = new Audio(`/api/tts?text=${encodeURIComponent(text)}&lang=ar`)
    await audio.play()
  } catch { /* silent */ }
}

function Card({ item }: { item: VocabItem }) {
  const [played, setPlayed] = useState(false)
  const onClick = async () => {
    setPlayed(true)
    await speak(item.arabic)
    setTimeout(() => setPlayed(false), 600)
  }
  return (
    <button
      onClick={onClick}
      className="group flex w-full flex-col items-center rounded-xl border border-parchment-200 bg-white/70 p-4 text-center transition-all hover:-translate-y-0.5 hover:border-gold-400 hover:shadow-md dark:border-primary-800 dark:bg-primary-900/60 dark:hover:border-gold-500"
      style={item.color ? { borderColor: item.color } : undefined}
    >
      {item.color && (
        <span className="mb-2 h-8 w-8 rounded-full border border-parchment-300 dark:border-primary-700" style={{ background: item.color }} />
      )}
      <p className="mb-1 font-arabic text-3xl text-primary-900 dark:text-gold-300">{item.arabic}</p>
      <p className="text-xs italic text-primary-600 dark:text-parchment-300">{item.transliteration}</p>
      <p className="mt-1 text-sm font-medium text-primary-800 dark:text-parchment-100">{item.translation}</p>
      {item.extra && <p className="mt-1 text-[11px] text-primary-500 dark:text-parchment-400">{item.extra}</p>}
      <span className={`mt-2 text-lg transition ${played ? 'text-gold-500 scale-110' : 'text-primary-400 group-hover:text-gold-500'}`}>🔊</span>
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
