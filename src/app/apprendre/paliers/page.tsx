'use client'
import Link from 'next/link'
import { Header } from '@/components/Header'
import {
  PALIERS, LESSON_SURAHS, surahProgress, acquiredGlyphs, lastPalierOf,
} from '@/lib/learn-data/paliers'
import { usePaliersStore, unlockedPalier, highestCompleted } from '@/store/paliers-store'
import { GatedAyah } from '@/components/GatedAyah'
import { HowItWorks } from '@/components/HowItWorks'
import { ReadingLegend } from '@/components/ReadingLegend'
import { cn } from '@/lib/utils'

export default function PaliersPage() {
  const completed = usePaliersStore((s) => s.completed)
  const done = highestCompleted(completed)
  const unlocked = unlockedPalier(completed)
  const acquired = acquiredGlyphs(done)
  const allDone = done >= PALIERS.length
  const enCours = PALIERS.find((p) => p.id === unlocked)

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
            Sept étapes courtes. À chacune tu apprends deux à quatre lettres, et
            de nouveaux versets deviennent lisibles. À la fin, tu lis Al-Ikhlâṣ
            et Al-Fâtiḥa en entier — sans avoir appris les 28 lettres.
          </p>
        </div>

        <HowItWorks defaultOpen={done === 0} />

        {/* Une seule action évidente : la suite immédiate du parcours. */}
        {!allDone && enCours && (
          <Link
            href={`/apprendre/paliers/${enCours.id}`}
            className="mb-8 flex items-center justify-between gap-4 rounded-xl bg-primary-700 px-6 py-4 text-white transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400"
          >
            <span>
              <span className="block text-xs font-semibold uppercase tracking-wider opacity-80">
                {done === 0 ? 'Commence ici' : `Palier ${enCours.id} sur ${PALIERS.length}`}
              </span>
              <span className="text-lg font-bold">
                {done === 0 ? 'Commencer le palier 1' : enCours.title}
              </span>
            </span>
            <span className="flex-shrink-0 text-2xl" aria-hidden="true">→</span>
          </Link>
        )}

        <h2 className="mb-1 text-lg font-semibold text-primary-900 dark:text-parchment-50">
          Les sept paliers
        </h2>
        <p className="mb-4 text-sm text-primary-600 dark:text-parchment-300">
          Ils se suivent&nbsp;: chacun s&apos;appuie sur les lettres du précédent.
        </p>

        <ol className="mb-10 flex flex-col gap-3">
          {PALIERS.map((p) => {
            const isDone = completed.has(p.id)
            const isOpen = p.id <= unlocked
            const cardPct = surahProgress(p.id, p.surah)

            const inner = (
              <>
                <div className="mb-2 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gold-600 dark:text-gold-400">
                      Palier {p.id} · {p.surahLabel}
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

                <div className="mb-2 flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-xs text-primary-500 dark:text-parchment-400">
                    Lettres à apprendre&nbsp;:
                  </span>
                  <span dir="rtl" className="flex flex-wrap gap-1.5">
                    {p.glyphs.map((g) => (
                      <span
                        key={g}
                        className="rounded border border-parchment-300 bg-parchment-50 px-2.5 py-1 font-arabic text-xl text-primary-800 dark:border-primary-700 dark:bg-primary-950 dark:text-gold-300"
                      >
                        {g}
                      </span>
                    ))}
                  </span>
                </div>

                <p className="text-xs text-primary-500 dark:text-parchment-300">
                  {isDone
                    ? `Validé — tu déchiffres ${cardPct}% de ${p.surahLabel}`
                    : isOpen
                      ? `Te mènera à ${cardPct}% de ${p.surahLabel}`
                      : `S’ouvre quand le palier ${p.id - 1} est validé`}
                </p>
              </>
            )

            const base = 'block rounded-xl border p-5 text-left transition-all'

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

        <h2 className="mb-1 text-lg font-semibold text-primary-900 dark:text-parchment-50">
          {done === 0 ? 'Ce que tu vas apprendre à lire' : 'Où tu en es dans les textes'}
        </h2>
        <p className="mb-3 text-sm text-primary-600 dark:text-parchment-300">
          {done === 0
            ? "Tout est encore pâle : c’est normal, tu n’as pas commencé. Les lettres se colorent à mesure que tu les apprends."
            : 'Les lettres foncées sont celles que tu sais déjà déchiffrer.'}
        </p>
        <ReadingLegend className="mb-5" />

        {LESSON_SURAHS.map((s) => {
          const pct = done === 0 ? 0 : surahProgress(done, s.surah)
          const finalPalier = lastPalierOf(s.surah)
          const started = PALIERS.some((p) => p.surah === s.surah && p.id <= unlocked)

          return (
            <section
              key={s.surah}
              className={cn(
                'mb-6 rounded-xl border p-5',
                started
                  ? 'border-parchment-200 bg-white/60 dark:border-primary-800 dark:bg-primary-900/50'
                  : 'border-dashed border-parchment-200 bg-transparent opacity-70 dark:border-primary-800'
              )}
            >
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <h3 className="font-semibold text-primary-900 dark:text-parchment-50">
                  Sourate {s.label}
                  <span className="ml-2 text-xs font-normal text-primary-500 dark:text-parchment-400">
                    {s.ayahs.length} versets
                  </span>
                </h3>
                <span className="text-sm font-semibold tabular-nums text-gold-600 dark:text-gold-400">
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
                {s.ayahs.map((a) => (
                  <GatedAyah key={a.ayah} ayah={a} acquired={acquired} />
                ))}
              </div>

              {!started && (
                <p className="mt-4 text-center text-sm text-primary-600 dark:text-parchment-300">
                  Cette sourate s&apos;ouvre au palier {PALIERS.find((p) => p.surah === s.surah)?.id}.
                </p>
              )}
              {pct === 100 && (
                <p className="mt-4 text-center text-sm font-medium text-gold-700 dark:text-gold-300">
                  ✓ Sourate lisible en entier — palier {finalPalier} validé
                </p>
              )}
            </section>
          )
        })}

        {allDone && (
          <div className="mt-8 rounded-xl border border-gold-400 bg-gold-50/60 p-6 text-center dark:border-gold-500 dark:bg-gold-900/15">
            <p className="mb-2 text-3xl">🕋</p>
            <h2 className="mb-2 text-xl font-bold text-primary-900 dark:text-parchment-50">
              Tu lis Al-Ikhlâṣ et Al-Fâtiḥa en entier
            </h2>
            <p className="text-sm text-primary-700 dark:text-parchment-200">
              Onze versets, avec 22 lettres sur 28. Il ne reste que ث ج خ ز ش ظ —
              les six plus rares du Coran.
            </p>
          </div>
        )}
      </main>
    </>
  )
}
