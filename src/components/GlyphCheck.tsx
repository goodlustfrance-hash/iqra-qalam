'use client'
import { useLessonState } from '@/store/LearningProvider'
import { useState } from 'react'
import { ARABIC_ALPHABET } from '@/lib/arabic-alphabet'
import { glyphInfo } from '@/lib/learn-data/paliers'
import { PlayButton } from '@/components/PlayButton'
import { cn } from '@/lib/utils'

/**
 * Vérification de reconnaissance sur les lettres du palier.
 *
 * Sans elle, « Valider » ne veut rien dire : on ferme une page et on en ouvre
 * une autre. Ici la validation atteste quelque chose de vrai — l'apprenant a
 * reconnu chaque lettre nouvelle hors de son contexte.
 *
 * Volontairement impossible à bloquer : la bonne réponse s'affiche après une
 * erreur, et on recommence autant de fois qu'on veut. Le but est de fixer,
 * pas de trier.
 */

/** Mélange déterministe : un ordre aléatoire diffèrerait entre le rendu
 *  serveur et le rendu client, et React signalerait une incohérence. */
function seededOrder(seed: number, n: number): number[] {
  const idx = Array.from({ length: n }, (_, i) => i)
  let s = seed
  for (let i = n - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) & 0x7fffffff
    const j = s % (i + 1)
    ;[idx[i], idx[j]] = [idx[j], idx[i]]
  }
  return idx
}

interface Question {
  glyph: string
  options: { latinName: string; frenchHint: string }[]
  answer: number
}

function buildQuestions(glyphs: string[]): Question[] {
  return glyphs.map((glyph) => {
    const info = glyphInfo(glyph)
    const seed = glyph.codePointAt(0) ?? 1

    // Deux leurres pris ailleurs dans l'alphabet, écartés du bon son pour
    // que l'erreur vienne d'une confusion de forme, pas d'une ambiguïté.
    const pool = ARABIC_ALPHABET.filter(
      (l) => l.char !== glyph && l.latinName !== info.latinName
    )
    const order = seededOrder(seed, pool.length)
    const leurres = [pool[order[0]], pool[order[1]]]

    const options = [
      { latinName: info.latinName, frenchHint: info.frenchHint },
      ...leurres.map((l) => ({ latinName: l.latinName, frenchHint: l.frenchHint })),
    ]
    const place = seededOrder(seed + 7, 3)
    const melange = place.map((i) => options[i])
    return { glyph, options: melange, answer: place.indexOf(0) }
  })
}

export function GlyphCheck({
  glyphs,
  passed,
  onPass,
}: {
  glyphs: string[]
  passed: boolean
  onPass: () => void
}) {
  const [questions] = useState(() => buildQuestions(glyphs))
  const [i, setI] = useLessonState('glyph', 0)
  const [chosen, setChosen] = useState<number | null>(null)
  const [redo, setRedo] = useLessonState('redo', false)

  const fini = i >= questions.length

  if (passed && !redo && !fini) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold-400 bg-gold-50/60 p-4 dark:border-gold-600 dark:bg-gold-900/15">
        <p className="text-sm font-medium text-primary-800 dark:text-parchment-100">
          ✓ Tu as déjà reconnu ces {glyphs.length} lettres.
        </p>
        <button
          type="button"
          onClick={() => { setRedo(true); setI(0); setChosen(null) }}
          className="text-sm font-medium text-gold-700 underline underline-offset-2 dark:text-gold-400"
        >
          Refaire la vérification
        </button>
      </div>
    )
  }

  if (fini) {
    return (
      <div className="rounded-xl border border-gold-400 bg-gold-50/60 p-4 text-center dark:border-gold-600 dark:bg-gold-900/15">
        <p className="mb-1 text-2xl">✓</p>
        <p className="text-sm font-medium text-primary-800 dark:text-parchment-100">
          Les {glyphs.length} lettres sont reconnues. Tu peux valider le palier.
        </p>
      </div>
    )
  }

  const q = questions[i]
  const juste = chosen !== null && chosen === q.answer

  const repondre = (k: number) => {
    if (chosen !== null) return
    setChosen(k)
    if (k === q.answer) {
      // Court délai : l'apprenant doit voir sa réponse devenir verte avant
      // que la question suivante ne la remplace.
      setTimeout(() => {
        setChosen(null)
        setI(i+1)
        if (i+1 >= questions.length) onPass()
      }, 700)
    }
  }

  return (
    <div className="rounded-xl border border-parchment-200 bg-white/60 p-5 dark:border-primary-800 dark:bg-primary-900/50">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-primary-600 dark:text-parchment-300">
          Question {i + 1} sur {questions.length}
        </p>
        <div className="flex gap-1.5">
          {questions.map((_, k) => (
            <span
              key={k}
              className={cn(
                'h-1.5 w-6 rounded-full',
                k < i ? 'bg-gold-500' : 'bg-parchment-200 dark:bg-primary-800'
              )}
            />
          ))}
        </div>
      </div>

      <div className="mb-4 flex flex-col items-center">
        <p className="mb-1 text-sm text-primary-600 dark:text-parchment-300">
          Quelle est cette lettre&nbsp;?
        </p>
        <div className="flex items-center gap-3">
          <p className="font-arabic text-6xl leading-none text-primary-900 dark:text-gold-300">
            {q.glyph}
          </p>
          <PlayButton text={glyphInfo(q.glyph).example?.arabic || q.glyph} size="md" />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {q.options.map((o, k) => {
          const estBonne = k === q.answer
          const choisie = chosen === k
          return (
            <button
              key={o.latinName}
              type="button"
              onClick={() => repondre(k)}
              disabled={chosen !== null}
              className={cn(
                'rounded-lg border px-4 py-3 text-left transition',
                chosen === null &&
                  'border-parchment-300 hover:border-gold-400 hover:bg-gold-50/50 dark:border-primary-700 dark:hover:border-gold-500 dark:hover:bg-gold-900/10',
                chosen !== null && estBonne && 'border-gold-500 bg-gold-100/70 dark:border-gold-500 dark:bg-gold-900/25',
                chosen !== null && choisie && !estBonne && 'border-red-400 bg-red-50 dark:border-red-500/60 dark:bg-red-900/20',
                chosen !== null && !estBonne && !choisie && 'border-parchment-200 opacity-50 dark:border-primary-800'
              )}
            >
              <span className="font-semibold text-primary-900 dark:text-parchment-50">
                {o.latinName}
              </span>
              <span className="block text-xs text-primary-600 dark:text-parchment-300">
                {o.frenchHint}
              </span>
            </button>
          )
        })}
      </div>

      {chosen !== null && !juste && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-parchment-100 px-4 py-3 dark:bg-primary-950">
          <p className="text-sm text-primary-700 dark:text-parchment-200">
            C&apos;était <span className="font-semibold">{q.options[q.answer].latinName}</span>.
            Regarde bien sa forme, puis réessaie.
          </p>
          <button
            type="button"
            onClick={() => setChosen(null)}
            className="rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white dark:bg-gold-500 dark:text-primary-950"
          >
            Réessayer
          </button>
        </div>
      )}
    </div>
  )
}
