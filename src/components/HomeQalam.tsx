'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useQalamProgress } from '@/app/qalam/useQalamProgress'
import { phrases } from '@/app/qalam/models'
import { ARABIC_ALPHABET as letters } from '@/lib/arabic-alphabet'
import type { Lang } from '@/lib/i18n/translations'

const labels = {
  fr: ['Lettres', 'Mots', 'Phrases', 'Création libre', 'Commencer', 'Reprendre', 'Progression locale'],
  en: ['Letters', 'Words', 'Sentences', 'Free writing', 'Start', 'Resume', 'Local progress'],
  es: ['Letras', 'Palabras', 'Frases', 'Escritura libre', 'Empezar', 'Continuar', 'Progreso local'],
  id: ['Huruf', 'Kata', 'Kalimat', 'Menulis bebas', 'Mulai', 'Lanjutkan', 'Progres lokal'],
  zh: ['字母', '单词', '句子', '自由书写', '开始', '继续', '本地进度'],
}

export function HomeQalam({ lang }: { lang: Lang }) {
  const { data, status } = useSession()
  const account = data?.user?.id
  if (status === 'loading') return <div className="mb-6 min-h-32" aria-hidden />
  return <Card key={account ?? 'guest'} account={account} lang={lang} />
}

function Card({ account, lang }: { account?: string, lang: Lang }) {
  const { stars, steps, pages, status } = useQalamProgress(account, true)
  const text = labels[lang]
  const mode = steps.mode?.value ?? 0
  const letter = letters[steps.letter?.value ?? 0]
  const model = [letter.char, letter.example.arabic, phrases[steps.phrase?.value ?? 0][0], ''][mode]
  const counts = [letters.length, letters.length, phrases.length]
  const total = counts.reduce((a,b) => a+b, 0)
  const ready = status !== 'loading'
  const started = stars.length || Object.keys(steps).length || pages
  return (
    <Link href="/qalam" className="group mb-6 block w-full max-w-2xl rounded-2xl border border-gold-400 bg-white/80 p-5 text-left text-primary-900 shadow-sm transition hover:shadow-md focus-visible:ring-2 focus-visible:ring-gold-500 dark:bg-primary-900 dark:text-parchment-50">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-bold">Qalam <span lang="ar" className="ml-1 font-arabic text-2xl text-gold-700 dark:text-gold-300">قلم</span></h2>
        <span className="rounded-full bg-gold-100 px-3 py-1 text-sm font-bold tabular-nums text-primary-950">★ {ready ? stars.length : '…'} / {total}</span>
      </div>
      <div className="my-3 grid grid-cols-3 gap-3">
        {counts.map((count,i) => {
          const done = stars.filter(id => id.startsWith(i + '-')).length
          return <div key={i} className="text-xs font-semibold">
            <div className="flex flex-wrap justify-between gap-x-1"><span>{text[i]}</span><span>{ready ? done : '…'}/{count}</span></div>
            <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-full bg-parchment-200 dark:bg-primary-700">
              <div className="h-full bg-emerald-700 dark:bg-gold-400" style={{width: (ready ? 100*done/count : 0)+'%'}} />
            </div>
          </div>
        })}
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-gold-400/40 pt-3 text-sm">
        <span>{ready && text[mode]} <bdi lang="ar" className="ml-1 font-arabic text-xl">{ready && model}</bdi></span>
        <span className="shrink-0 font-bold group-hover:underline">{ready ? text[started ? 5 : 4] : '…'} →</span>
      </div>
      {status === 'offline' && <p className="text-xs">{text[6]}</p>}
    </Link>
  )
}
