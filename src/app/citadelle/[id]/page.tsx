import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Header } from '@/components/Header'
import { ChapterPicker } from '@/components/citadelle/ChapterPicker'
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

        <ChapterPicker id={chapter.id} />
        <div className="mb-6 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-gold-600 dark:text-gold-400">
            Chapitre {chapter.id} sur {CITADELLE_CHAPTERS.length}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-primary-900 dark:text-parchment-50 sm:text-3xl">{chapter.fr}</h1>
          <p dir="rtl" lang="ar" className="mt-1 font-arabic text-2xl text-gold-700 dark:text-gold-300">{chapter.ar}</p>
          <p className="mt-3 text-xs text-primary-500 dark:text-parchment-300">
            Touche un mot ou sa phonétique pour l’écouter. Le surlignage suit la récitation.
          </p>
        </div>

        <details className="mb-5 rounded-xl border border-parchment-200 bg-white/70 px-4 py-3 text-sm leading-relaxed dark:border-primary-800 dark:bg-primary-900/60">
          <summary className="cursor-pointer font-semibold">Comment lire les degrés des récits ?</summary>
          <p className="mt-2">
            <strong>Authentique (sahîh)</strong> et <strong>bon (hasan)</strong> désignent deux degrés de récits acceptés.
            Un récit <strong>faible (da‘îf)</strong> ne remplit pas toutes les conditions requises pour ces degrés.
            Plusieurs transmissions peuvent se renforcer mutuellement. On parle alors de corroboration.
          </p>
          <p className="mt-2">
            Chaque avis porte sur la version citée. Pour un passage du Coran, il concerne la pratique rapportée autour de sa lecture.
            Une chaîne bonne ou authentique peut aussi transmettre les paroles d’un compagnon.
          </p>
          <p className="mt-2">
            Les fiches indiquent le recueil ou le spécialiste retenu. Les avis peuvent varier selon les chaînes et les éditions.
            Ouvre « Avis des savants » sur les fiches qui proposent le détail des évaluations.
          </p>
        </details>

        <RecitationPlayer key={chapter.id} duas={chapter.duas} />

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
