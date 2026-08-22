'use client'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { PALIERS, surahProgress, acquiredGlyphs } from '@/lib/learn-data/paliers'
import { usePaliersStore, unlockedPalier, highestCompleted } from '@/store/paliers-store'
import { SURAH_IKHLAS } from '@/lib/learn-data/surah-ikhlas'
import { GatedAyah } from '@/components/GatedAyah'
import { cn } from '@/lib/utils'

export default function PaliersPage() {
  const completed = usePaliersStore((s) => s.completed)
  const done = highestCompleted(completed)
  const unlocked = unlockedPalier(completed)
  const acquired = acquiredGlyphs(done)
  const pct = done === 0 ? 0 : surahProgress(done)
  const allDone = done >= PALIERS.length

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <div className="mb-8 text-center">
          <p className="mb-2 font-arabic text-3xl text-gold-600 dark:text-gold-400">مِنَ الْحَرْفِ إِلَى الْآيَة</p>
          <h1 className="mb-3 text-3xl font-bold text-primary-900 dark:text-parchment-50">
            Du Alif au Verset
          </h1>
          <p className="mx-auto max-w-xl text-primary-700 dark:text-parchment-200">
            Les lettres ne sont pas dans l&apos;ordre de l&apos;alphabet, mais dans celui qui
            déverrouille le plus vite un texte réel. En quatre paliers, tu lis la
            sourate Al-Ikhlâṣ en entier — avec 14 signes sur 28.
          </p>
        </div>

        {/* Progression sur le texte lui-même, pas une barre abstraite */}
        <div className="mb-8 rounded-xl border border-parchment-200 bg-white/60 p-5 dark:border-primary-800 dark:bg-primary-900/50">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-semibold text-primary-900 dark:text-parchment-50">
              Sourate Al-Ikhlâṣ
            </h2>
            <span className="text-sm font-semibold text-gold-600 dark:text-gold-400">
              {pct}% déchiffrable
            </span>
          </div>
          <div className="mb-4 h-2 overflow-hidden rounded-full bg-parchment-200 dark:bg-primary-800">
            <div
              className="h-full bg-gold-500 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex flex-col gap-3">
            {SURAH_IKHLAS.map((a) => (
              <GatedAyah key={a.ayah} ayah={a} acquired={acquired} />
            ))}
          </div>
          {done === 0 && (
            <p className="mt-4 text-center text-sm text-primary-600 dark:text-parchment-300">
              Tout est estompé pour l&apos;instant. Commence le palier 1 : quatre lettres
              suffisent pour que <span className="font-arabic text-lg">اللَّهُ</span> s&apos;allume.
            </p>
          )}
        </div>

        <h2 className="mb-4 text-lg font-semibold text-primary-900 dark:text-parchment-50">
          Les paliers
        </h2>

        <ol className="flex flex-col gap-3">
          {PALIERS.map((p) => {
            const isDone = completed.has(p.id)
            const isOpen = p.id <= unlocked
            const cardPct = surahProgress(p.id)

            const inner = (
              <>
                <div className="mb-2 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gold-600 dark:text-gold-400">
                      Palier {p.id}
                    </p>
                    <h3 className="font-semibold text-primary-900 dark:text-parchment-50">
                      {p.title}
                    </h3>
                    <p className="text-sm text-primary-600 dark:text-parchment-300">{p.subtitle}</p>
                  </div>
                  <span className="flex-shrink-0 text-2xl" aria-hidden="true">
                    {isDone ? '✓' : isOpen ? '›' : '🔒'}
                  </span>
                </div>

                <div dir="rtl" className="mb-2 flex flex-wrap gap-1.5">
                  {p.glyphs.map((g) => (
                    <span
                      key={g}
                      className="rounded border border-parchment-300 bg-parchment-50 px-2.5 py-1 font-arabic text-xl text-primary-800 dark:border-primary-700 dark:bg-primary-950 dark:text-gold-300"
                    >
                      {g}
                    </span>
                  ))}
                </div>

                <p className="text-xs text-primary-500 dark:text-parchment-300">
                  {isDone
                    ? `Validé — ${cardPct}% de la sourate déchiffrable`
                    : isOpen
                      ? `Mène à ${cardPct}% de la sourate`
                      : `Termine le palier ${p.id - 1} pour ouvrir celui-ci`}
                </p>
              </>
            )

            const base =
              'block rounded-xl border p-5 text-left transition-all'

            return (
              <li key={p.id}>
                {isOpen ? (
                  <Link
                    href={`/apprendre/paliers/${p.id}`}
                    className={cn(
                      base,
                      'hover:-translate-y-0.5 hover:shadow-md',
                      isDone
                        ? 'border-gold-400 bg-gold-50/50 hover:border-gold-500 dark:border-gold-600 dark:bg-gold-900/10'
                        : 'border-parchment-200 bg-white/60 hover:border-gold-400 dark:border-primary-800 dark:bg-primary-900/50 dark:hover:border-gold-500'
                    )}
                  >
                    {inner}
                  </Link>
                ) : (
                  <div
                    className={cn(base, 'cursor-not-allowed border-dashed border-parchment-200 bg-transparent opacity-60 dark:border-primary-800')}
                    aria-disabled="true"
                  >
                    {inner}
                  </div>
                )}
              </li>
            )
          })}
        </ol>

        {allDone && (
          <div className="mt-8 rounded-xl border border-gold-400 bg-gold-50/60 p-6 text-center dark:border-gold-500 dark:bg-gold-900/15">
            <p className="mb-2 text-3xl">🕋</p>
            <h2 className="mb-2 text-xl font-bold text-primary-900 dark:text-parchment-50">
              Tu lis Al-Ikhlâṣ en entier
            </h2>
            <p className="text-sm text-primary-700 dark:text-parchment-200">
              Quatre versets, quinze mots, 14 signes sur 28. Les quatorze lettres
              restantes sont les plus rares du Coran — elles viendront avec les
              prochaines sourates.
            </p>
          </div>
        )}
      </main>
    </>
  )
}
