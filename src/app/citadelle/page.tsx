'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { CITADELLE_CHAPTERS, CITADELLE_TOTAL } from '@/lib/citadelle-index'

// Recherche tolérante : sans accents en français, sans vocalisation en arabe.
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const bareArabic = (s: string) => s.replace(/[\u064B-\u0652\u0670\u0640]/g, '')

export default function CitadellePage() {
  const [query, setQuery] = useState('')

  const chapters = useMemo(() => {
    const q = query.trim()
    if (!q) return CITADELLE_CHAPTERS
    const fr = plain(q)
    const ar = bareArabic(q)
    return CITADELLE_CHAPTERS.filter((c) =>
      plain(c.fr).includes(fr) || bareArabic(c.ar).includes(ar) || String(c.id) === q
    )
  }, [query])

  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="mb-6 text-center">
          <p className="mb-1 font-arabic text-4xl text-primary-800 dark:text-gold-300">حِصْنُ الْمُسْلِم</p>
          <h1 className="text-3xl font-bold text-primary-900 dark:text-parchment-50">La Citadelle du Musulman</h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-primary-600 dark:text-parchment-200">
            Retrouve les {CITADELLE_TOTAL} invocations du Coran et de la Sunna réunies par Sa&apos;îd al-Qahtânî en {CITADELLE_CHAPTERS.length} chapitres.
            Découvre le bienfait de chaque invocation, suis la récitation avec la phonétique ou touche un mot pour le réécouter.
          </p>
        </div>

        <div className="mb-5 grid gap-2 sm:grid-cols-2">
          <Link href="/citadelle/27#matin" className="rounded-xl bg-amber-50 px-4 py-3 text-center font-semibold text-amber-950 ring-1 ring-amber-400">☀ Invocations du matin</Link>
          <Link href="/citadelle/27#soir" className="rounded-xl bg-indigo-950 px-4 py-3 text-center font-semibold text-indigo-50 ring-1 ring-indigo-400">☾ Invocations du soir</Link>
        </div>
        <label className="mb-5 block">
          <span className="sr-only">Chercher un chapitre</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Chercher : dormir, voyage, pluie, مسجد…"
            className="w-full rounded-xl border border-parchment-200 bg-white px-4 py-3 text-primary-900 placeholder:text-primary-400 focus:border-primary-500 focus:outline-none dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-50 dark:placeholder:text-parchment-400"
          />
        </label>

        {chapters.length === 0 ? (
          <p className="py-10 text-center text-sm text-primary-600 dark:text-parchment-300">
            Aucun chapitre ne correspond à « {query} ».
          </p>
        ) : (
          <ol className="grid gap-3 sm:grid-cols-2">
            {chapters.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/citadelle/${c.id}`}
                  className="flex h-full items-center gap-3 rounded-xl border border-parchment-200 bg-white/70 p-4 transition hover:-translate-y-0.5 hover:border-gold-400 hover:shadow-md dark:border-primary-800 dark:bg-primary-900/60 dark:hover:border-gold-500"
                >
                  <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gold-500 text-sm font-bold text-primary-950">
                    {c.id}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-snug text-primary-900 dark:text-parchment-50">{c.fr}</span>
                    <span dir="rtl" lang="ar" className="mt-0.5 block text-right font-arabic text-lg leading-snug text-gold-700 dark:text-gold-300">{c.ar}</span>
                  </span>
                  <span className="flex-shrink-0 text-xs text-primary-500 dark:text-parchment-400">
                    {c.count} {c.count > 1 ? 'invocations' : 'invocation'}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}

        <p className="mt-8 text-center text-xs leading-relaxed text-primary-500 dark:text-parchment-400">
          Texte arabe et récitations : hisnmuslim.com. Traduction et phonétique rédigées pour Iqra &amp; Qalam à partir du texte arabe ;
          elles n&apos;ont pas la valeur d&apos;une édition imprimée. Signale-nous toute erreur.
        </p>
      </main>
    </>
  )
}
