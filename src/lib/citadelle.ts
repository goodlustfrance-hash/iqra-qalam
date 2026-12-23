import duas from '@/data/citadelle/duas.json'
import { CITADELLE_CHAPTERS, type CitadelleChapterInfo } from './citadelle-index'

/**
 * Texte complet de la Citadelle du Musulman. À n'importer que depuis une page
 * serveur (voir citadelle-index.ts).
 *
 * Le texte arabe et les récitations viennent de hisnmuslim.com ; la traduction
 * et la phonétique ont été rédigées pour l'application à partir de l'arabe.
 */
export interface CitadelleDua {
  id: number
  ar: string
  /** Phonétique en lettres latines. */
  ph: string
  fr: string
  /** Nombre de répétitions recommandé. */
  repeat: number
  /** Récitation de l'invocation. */
  audio: string
}

export interface CitadelleChapter extends CitadelleChapterInfo {
  duas: CitadelleDua[]
}

const DUAS = duas as Record<string, CitadelleDua[]>

export function getCitadelleChapter(id: number): CitadelleChapter | null {
  const info = CITADELLE_CHAPTERS.find((c) => c.id === id)
  const list = DUAS[String(id)]
  return info && list ? { ...info, duas: list } : null
}
