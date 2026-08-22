import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { PALIERS } from '@/lib/learn-data/paliers'

interface PaliersState {
  completed: Set<number>
  complete: (id: number) => void
  uncomplete: (id: number) => void
  reset: () => void
}

export const usePaliersStore = create<PaliersState>()(
  persist(
    (set) => ({
      completed: new Set(),
      complete: (id) =>
        set((s) => {
          const next = new Set(s.completed)
          next.add(id)
          return { completed: next }
        }),
      uncomplete: (id) =>
        set((s) => {
          const next = new Set(s.completed)
          next.delete(id)
          return { completed: next }
        }),
      reset: () => set({ completed: new Set() }),
    }),
    {
      name: 'iqra-paliers',
      // Même sérialisation manuelle que learning-store : JSON ne sait pas
      // encoder un Set, il faut passer par un tableau dans les deux sens.
      storage: {
        getItem: (name) => {
          const str = localStorage.getItem(name)
          if (!str) return null
          const parsed = JSON.parse(str)
          if (parsed.state?.completed) {
            parsed.state.completed = new Set(parsed.state.completed)
          }
          return parsed
        },
        setItem: (name, value) => {
          const toStore = {
            ...value,
            state: {
              ...value.state,
              completed: Array.from(value.state.completed as Set<number>),
            },
          }
          localStorage.setItem(name, JSON.stringify(toStore))
        },
        removeItem: (name) => localStorage.removeItem(name),
      },
    }
  )
)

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
