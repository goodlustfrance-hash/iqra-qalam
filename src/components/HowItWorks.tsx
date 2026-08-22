'use client'
import { useState } from 'react'
import { acquiredGlyphs, gateText, isWordReadable, getAyahByKey } from '@/lib/learn-data/paliers'
import { cn } from '@/lib/utils'

/**
 * Montre la méthode au lieu de la décrire.
 *
 * Le même verset est affiché avant et après le palier 2 : deux mots pâles
 * deviennent lisibles parce que quatre lettres ont été apprises entre les
 * deux. C'est exactement ce que l'apprenant vivra dans dix minutes, et le
 * comprendre ne demande de lire ni l'arabe ni le français.
 *
 * Les deux états sont calculés par les mêmes fonctions que le reste de
 * l'application : la démonstration ne peut pas mentir sur ce qui se passera.
 */
export function HowItWorks({ defaultOpen = true }: { defaultOpen?: boolean }) {
  // Replie par defaut pour qui a deja commence : l'explication est precieuse
  // la premiere fois, encombrante ensuite.
  const [open, setOpen] = useState(defaultOpen)
  const ayah = getAyahByKey('112:1')
  if (!ayah) return null

  const etapes = [
    { palier: 1, acquired: acquiredGlyphs(1), legende: 'Après le palier 1', lettres: 'ا ل ه و' },
    { palier: 2, acquired: acquiredGlyphs(2), legende: 'Après le palier 2', lettres: '+ ق ح د أ' },
  ]

  return (
    <section className="mb-8 rounded-xl border border-gold-300 bg-gold-50/50 p-5 dark:border-gold-700 dark:bg-gold-900/10">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold text-primary-900 dark:text-parchment-50">
          Comment ça marche
        </h2>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="text-sm font-medium text-gold-700 underline underline-offset-2 hover:text-gold-800 dark:text-gold-400 dark:hover:text-gold-300"
        >
          {open ? 'Masquer' : 'Voir'}
        </button>
      </div>

      {!open ? null : (
      <>
      <p className="mb-4 mt-1 text-sm text-primary-700 dark:text-parchment-200">
        Tu n&apos;apprends pas les 28 lettres avant de lire. Tu apprends quelques
        lettres, et un verset devient lisible tout de suite. Voici le premier
        verset d&apos;Al-Ikhlâṣ à deux moments&nbsp;:
      </p>

      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        {etapes.map((e) => {
          const lisibles = ayah.words.filter((w) => isWordReadable(w.arabic, e.acquired)).length
          return (
            <div
              key={e.palier}
              className="rounded-lg border border-parchment-200 bg-white/70 p-3 dark:border-primary-800 dark:bg-primary-950/50"
            >
              <div className="mb-1.5 flex items-baseline justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-primary-500 dark:text-parchment-400">
                  {e.legende}
                </span>
                <span className="font-arabic text-sm text-gold-700 dark:text-gold-400">{e.lettres}</span>
              </div>
              <p dir="rtl" className="mb-1.5 font-arabic text-3xl leading-loose">
                {gateText(ayah.arabic, e.acquired).map((seg, i) => (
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
              <p
                className={cn(
                  'text-xs font-semibold',
                  lisibles === ayah.words.length
                    ? 'text-gold-700 dark:text-gold-300'
                    : 'text-primary-500 dark:text-parchment-400'
                )}
              >
                {lisibles === ayah.words.length
                  ? '✓ verset entier'
                  : `${lisibles} mot${lisibles > 1 ? 's' : ''} sur ${ayah.words.length} déchiffrable${lisibles > 1 ? 's' : ''}`}
              </p>
            </div>
          )
        })}
      </div>

      <p className="mb-2 text-sm font-semibold text-primary-900 dark:text-parchment-50">
        Ce que tu fais dans un palier
      </p>
      <ol className="flex flex-col gap-2 text-sm text-primary-700 dark:text-parchment-200">
          {[
            ['Tu découvres 2 à 4 lettres', 'avec leur son, un exemple, et le bouton pour les écouter.'],
            ['Tu vois le verset s\u2019éclaircir', "les mots que ces lettres rendent lisibles passent du pâle au foncé, sous tes yeux."],
            ['Tu vérifies', 'une question par lettre nouvelle, pour être sûr de les reconnaître. Autant d\u2019essais que nécessaire.'],
            ['Tu valides', 'le palier suivant s\u2019ouvre, et ces lettres restent acquises pour toujours.'],
          ].map(([titre, detail], i) => (
            <li key={titre} className="flex gap-3">
              <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-gold-500 text-xs font-bold text-primary-950">
                {i + 1}
              </span>
              <span>
                <span className="font-semibold text-primary-900 dark:text-parchment-50">{titre}</span>
                {' — '}
                {detail}
              </span>
            </li>
        ))}
      </ol>
      </>
      )}
    </section>
  )
}
