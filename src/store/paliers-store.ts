import { useLearning } from './LearningProvider'
import { PALIERS } from '@/lib/learn-data/paliers'

export function usePaliersStore<T>(select:(state:{completed:Set<number>,complete:(id:number)=>void})=>T) {
  const {data,change}=useLearning()
  return select({
    completed:new Set(data.completed),
    complete:id=>change(d=>{if (!d.completed.includes(id)) d.completed=[...d.completed,id]})
  })
}

/**
 * Palier le plus haut débloqué : le suivant du dernier validé.
 * Les paliers se suivent — on ne saute pas une étape, sinon le texte affiché
 * contiendrait des lettres jamais introduites.
 */
export function unlockedPalier(completed: Set<number>): number {
  let n = 1
  while (completed.has(n) && n < PALIERS.length) n++
  return n
}

/** Signes acquis d'après ce qui est RÉELLEMENT validé, pas d'après le palier courant. */
export function highestCompleted(completed: Set<number>): number {
  let n = 0
  while (completed.has(n + 1)) n++
  return n
}
