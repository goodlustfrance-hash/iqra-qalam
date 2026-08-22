'use client'
import { gateText, isWordReadable } from '@/lib/learn-data/paliers'
import { wordAudioUrl, ayahAudioUrl, type LessonAyah } from '@/lib/learn-data/surah-ikhlas'
import { PlayButton } from '@/components/PlayButton'
import { cn } from '@/lib/utils'

/**
 * Affiche un verset en distinguant ce que l'apprenant sait déjà déchiffrer.
 * C'est la pièce centrale de la méthode : le texte s'allume palier après
 * palier, et la progression devient visible sur le texte lui-même plutôt que
 * dans une barre de pourcentage abstraite.
 */
export function GatedAyah({
  ayah,
  acquired,
  showWords = false,
}: {
  ayah: LessonAyah
  acquired: Set<string>
  showWords?: boolean
}) {
  const readable = ayah.words.filter((w) => isWordReadable(w.arabic, acquired)).length
  const complete = readable === ayah.words.length

  return (
    <div
      className={cn(
        'rounded-xl border p-5 transition-colors',
        complete
          ? 'border-gold-400 bg-gold-50/60 dark:border-gold-500 dark:bg-gold-900/15'
          : 'border-parchment-200 bg-white/60 dark:border-primary-800 dark:bg-primary-900/50'
      )}
    >
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-primary-500 dark:text-parchment-300">
          Verset {ayah.ayah}
        </span>
        <span
          className={cn(
            'rounded-full px-2.5 py-0.5 text-xs font-semibold',
            complete
              ? 'bg-gold-500 text-primary-950'
              : 'bg-parchment-200 text-primary-600 dark:bg-primary-800 dark:text-parchment-300'
          )}
        >
          {complete ? '✓ Lisible en entier' : `${readable}/${ayah.words.length} mots`}
        </span>
      </div>

      {/* Verset entier, lettres non acquises estompées */}
      <p dir="rtl" className="mb-3 font-arabic text-4xl leading-loose">
        {gateText(ayah.arabic, acquired).map((seg, i) => (
          <span
            key={i}
            className={cn(
              seg.status === 'acquired' && 'text-primary-900 dark:text-parchment-50',
              seg.status === 'unknown' && 'text-primary-300 dark:text-primary-700',
              seg.status === 'neutral' && 'text-primary-400 dark:text-primary-600'
            )}
          >
            {seg.text}
          </span>
        ))}
      </p>

      {complete && (
        <div className="mb-3 flex items-center gap-2">
          <PlayButton
            text={ayah.arabic}
            src={ayahAudioUrl(ayah.globalNumber)}
            size="md"
          />
          <p className="text-sm italic text-primary-600 dark:text-parchment-300">
            {ayah.translit}
          </p>
        </div>
      )}

      <p className="text-sm text-primary-700 dark:text-parchment-200">{ayah.translation}</p>

      {showWords && (
        <div dir="rtl" className="mt-4 flex flex-wrap gap-2 border-t border-parchment-200 pt-4 dark:border-primary-800">
          {ayah.words.map((w) => {
            const ok = isWordReadable(w.arabic, acquired)
            return (
              <div
                key={w.position}
                className={cn(
                  'flex min-w-[104px] flex-1 flex-col items-center rounded-lg border p-2.5 text-center',
                  ok
                    ? 'border-parchment-300 bg-white/80 dark:border-primary-700 dark:bg-primary-900'
                    : 'border-dashed border-parchment-200 bg-transparent opacity-50 dark:border-primary-800'
                )}
              >
                <p className="font-arabic text-2xl text-primary-900 dark:text-parchment-50">{w.arabic}</p>
                <p className="mt-0.5 text-[11px] italic text-primary-500 dark:text-parchment-300" dir="ltr">
                  {w.translit}
                </p>
                <p className="mt-1 text-xs text-primary-700 dark:text-parchment-200" dir="ltr">
                  {w.gloss}
                </p>
                {ok && (
                  <PlayButton
                    text={w.arabic}
                    src={wordAudioUrl(ayah.surah, ayah.ayah, w.position)}
                    size="sm"
                    className="mt-1.5"
                  />
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
