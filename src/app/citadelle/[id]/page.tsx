import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Header } from '@/components/Header'
import { ArabicWords } from '@/components/citadelle/ArabicWords'
import { RecitationPlayer } from '@/components/citadelle/RecitationPlayer'
import { CITADELLE_CHAPTERS } from '@/lib/citadelle-index'
import { getCitadelleChapter } from '@/lib/citadelle'

// Page rendue côté serveur et générée à la construction : le texte du livre
// reste sur le serveur, seul le chapitre affiché part vers le navigateur.
export const dynamicParams = false

export function generateStaticParams() {
  return CITADELLE_CHAPTERS.map((c) => ({ id: String(c.id) }))
}

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  const chapter = CITADELLE_CHAPTERS.find((c) => String(c.id) === params.id)
  return { title: chapter ? `${chapter.fr} — La Citadelle du Musulman` : 'La Citadelle du Musulman' }
}

const repeatLabel = (n: number) => `À dire ${n} fois`

export default function CitadelleChapterPage({ params }: { params: { id: string } }) {
  const chapter = getCitadelleChapter(Number(params.id))
  if (!chapter) notFound()

  const index = CITADELLE_CHAPTERS.findIndex((c) => c.id === chapter.id)
  const previous = CITADELLE_CHAPTERS[index - 1]
  const next = CITADELLE_CHAPTERS[index + 1]

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <Link href="/citadelle" className="mb-4 inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-800 dark:text-parchment-300 dark:hover:text-gold-300">
          ← La Citadelle du Musulman
        </Link>

        <div className="mb-6 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-gold-600 dark:text-gold-400">
            Chapitre {chapter.id} sur {CITADELLE_CHAPTERS.length}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-primary-900 dark:text-parchment-50 sm:text-3xl">{chapter.fr}</h1>
          <p dir="rtl" lang="ar" className="mt-1 font-arabic text-2xl text-gold-700 dark:text-gold-300">{chapter.ar}</p>
          <p className="mt-3 text-xs text-primary-500 dark:text-parchment-300">
            Touche un mot arabe pour l&apos;entendre seul. Le bouton sous chaque invocation la récite en entier.
          </p>
          {chapter.duas.length > 1 && (
            <RecitationPlayer src={chapter.audio} fallbackText={chapter.duas.map((d) => d.ar).join(' ')} label="Écouter tout le chapitre" className="mt-4" />
          )}
        </div>

        <ol className="space-y-5">
          {chapter.duas.map((dua, i) => (
            <li key={dua.id} className="rounded-2xl border border-parchment-200 bg-white/70 p-5 dark:border-primary-800 dark:bg-primary-900/60">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="flex h-7 min-w-[1.75rem] items-center justify-center rounded-full bg-gold-500 px-2 text-xs font-bold text-primary-950">
                  {chapter.duas.length > 1 ? `${i + 1} / ${chapter.duas.length}` : dua.id}
                </span>
                {dua.repeat > 1 && (
                  <span className="rounded-full border border-gold-400 px-3 py-0.5 text-xs font-semibold text-gold-700 dark:border-gold-500 dark:text-gold-300">
                    {repeatLabel(dua.repeat)}
                  </span>
                )}
              </div>

              <ArabicWords text={dua.ar} />

              {dua.ph && (
                <p className="mt-3 text-sm italic leading-relaxed text-primary-600 dark:text-gold-300">{dua.ph}</p>
              )}
              {dua.fr && (
                <p className="mt-3 rounded-lg border border-parchment-200 bg-parchment-50 p-3 text-sm leading-relaxed text-primary-800 dark:border-primary-800 dark:bg-primary-950/50 dark:text-parchment-100">
                  {dua.fr}
                </p>
              )}

              <RecitationPlayer src={dua.audio} fallbackText={dua.ar} className="mt-4" />
            </li>
          ))}
        </ol>

        <nav className="mt-8 flex items-stretch justify-between gap-3 text-sm">
          {previous ? (
            <Link href={`/citadelle/${previous.id}`} className="flex-1 rounded-xl border border-parchment-200 bg-white/70 p-3 text-left transition hover:border-gold-400 dark:border-primary-800 dark:bg-primary-900/60 dark:hover:border-gold-500">
              <span className="block text-xs text-primary-500 dark:text-parchment-400">← Chapitre précédent</span>
              <span className="font-medium text-primary-900 dark:text-parchment-50">{previous.fr}</span>
            </Link>
          ) : <span className="flex-1" />}
          {next ? (
            <Link href={`/citadelle/${next.id}`} className="flex-1 rounded-xl border border-parchment-200 bg-white/70 p-3 text-right transition hover:border-gold-400 dark:border-primary-800 dark:bg-primary-900/60 dark:hover:border-gold-500">
              <span className="block text-xs text-primary-500 dark:text-parchment-400">Chapitre suivant →</span>
              <span className="font-medium text-primary-900 dark:text-parchment-50">{next.fr}</span>
            </Link>
          ) : <span className="flex-1" />}
        </nav>
      </main>
    </>
  )
}
