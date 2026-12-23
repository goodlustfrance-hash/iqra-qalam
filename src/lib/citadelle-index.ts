import chapters from '@/data/citadelle/chapters.json'

/**
 * Sommaire de la Citadelle du Musulman (Hisn al-Muslim) : les 132 chapitres.
 *
 * Ce module ne charge que les titres. Le texte des invocations est dans
 * `citadelle.ts`, réservé aux pages rendues côté serveur : l'importer depuis
 * un composant client enverrait tout le livre dans le navigateur.
 */
export interface CitadelleChapterInfo {
  id: number
  ar: string
  fr: string
  /** Nombre d'invocations du chapitre. */
  count: number
  /** Récitation du chapitre entier. */
  audio: string
}

export const CITADELLE_CHAPTERS = chapters as CitadelleChapterInfo[]

export const CITADELLE_TOTAL = CITADELLE_CHAPTERS.reduce((n, c) => n + c.count, 0)
