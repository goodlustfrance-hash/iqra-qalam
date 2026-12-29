import duas from '@/data/citadelle/duas.json'
import words from '@/data/citadelle/words.json'
import clips from '@/data/citadelle/clips.json'
import timings from '@/data/citadelle/timings.json'
import benefits from '@/data/citadelle/benefits.json'
import references from '@/data/citadelle/references.json'
import gradings from '@/data/citadelle/gradings.json'
import periods from '@/data/citadelle/periods.json'
import { recitationPlan, type RecitationPlan } from './citadelle-repetitions'
import { CITADELLE_CHAPTERS, type CitadelleChapterInfo } from './citadelle-index'

/**
 * Texte complet de la Citadelle du Musulman. À n'importer que depuis une page
 * serveur (voir citadelle-index.ts).
 *
 * Le texte arabe et les récitations viennent de hisnmuslim.com ; la traduction
 * et la phonétique ont été rédigées pour l'application à partir de l'arabe.
 */
export interface CitadelleDua {
  evening?: Pick<CitadelleDua, 'ar' | 'fr' | 'audio' | 'words' | 'cues'>
  id: number
  ar: string
  words: CitadelleWord[]
  benefit: { text: string; source?: string }
  reference: string
  grading: {
    degree: string
    authority?: string
    label: string
    url: string
    scope?: string
    note?: string
    other?: string
    collection?: string
    record?: string
    opinions?: { name: string, grade: string }[]
  }
  /** Début, fin en millisecondes et index dans words. */
  cues: number[][]
  fr: string
  plan: RecitationPlan
  /** Récitation de l'invocation. */
  audio: string
}

export interface CitadelleWord {
  ar: string
  ph: string
  /** Fichier Hamed, début et fin en millisecondes. */
  clip: number[]
  before: string
  after: string
}

export interface CitadelleChapter extends CitadelleChapterInfo {
  duas: CitadelleDua[]
}

const DUAS: Record<string, typeof duas['1']> = duas
const WORDS: Record<string, (string | number)[][]> = words
const CLIPS: Record<string, number[]> = clips
const TIMINGS: Record<string, number[][]> = timings
const BENEFITS: Record<string, CitadelleDua['benefit']> = benefits
// Repères bibliographiques de l’édition https://sunnah.com/hisn, par numéro de notice.
const REFERENCES: Record<string, string> = references
const GRADINGS: Record<string, CitadelleDua['grading']> = gradings
const PERIODS: Partial<Record<string, typeof periods['77-morning']>> = periods

function periodReading(key: string, original: CitadelleWord[]) {
  const { ar, fr, indices, ph, cues } = PERIODS[key]!
  const words = ar.split(' ').map((token, i) => ({
    ar: token.replace(/،$/, ''), ph: ph[i], after: token.endsWith('،') ? '،' : '',
    before: '', clip: original[indices[i]].clip,
  }))
  return { ar, fr, words, cues, audio: '/citadelle/periods/' + key + '.mp3' }
}

function prepareDua({ ph: _, ...dua }: typeof duas['1'][number]): CitadelleDua {
  // Les signes de ponctuation restent visibles sans décaler les repères.
  const parts = dua.ar.split(/([ء-غف-ي][ء-غـ-ْٰٱ]*)/)
  const pairs = WORDS[dua.id]
  if (parts.length !== 2 * pairs.length + 1) throw new Error('Alignement incomplet ' + dua.id)
  const words = pairs.map(([ph, id], i) => {
    if (typeof ph !== 'string' || typeof id !== 'number') throw new Error('Mot invalide ' + dua.id)
    return {
      ar: parts[2 * i + 1],
      ph,
      clip: CLIPS[id],
      before: parts[2 * i].trim().match(/[﴿(«\[]+$/)?.[0] ?? '',
      after: parts[2 * i + 2].trim().replace(/[﴿(«\[]+$/, '').trim(),
    }
  })
  return {
    ...dua, words, cues: TIMINGS[dua.id] ?? [],
    ...(PERIODS[dua.id + '-morning'] && {
      ...periodReading(dua.id + '-morning', words),
      evening: periodReading(dua.id + '-evening', words),
    }),
    ...(PERIODS[dua.id + '-day'] && periodReading(dua.id + '-day', words)),
    plan: recitationPlan(dua.id),
    benefit: BENEFITS[dua.id], reference: REFERENCES[dua.id], grading: GRADINGS[dua.id],
  }
}

export function getCitadelleChapter(id: number): CitadelleChapter | null {
  const info = CITADELLE_CHAPTERS.find((c) => c.id === id)
  const list = DUAS[String(id)]
  return info && list ? { ...info, duas: list.map(prepareDua) } : null
}
