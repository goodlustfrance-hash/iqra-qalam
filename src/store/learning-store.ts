import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface LearningState {
  learnedLetters: Set<number>
  bestQuizScore: number
  markLetterLearned: (index: number) => void
  unmarkLetter: (index: number) => void
  setBestQuizScore: (score: number) => void
  reset: () => void
}

export const useLearningStore = create<LearningState>()(
  persist(
    (set) => ({
      learnedLetters: new Set(),
      bestQuizScore: 0,
      markLetterLearned: (index) =>
        set((s) => {
          const next = new Set(s.learnedLetters)
          next.add(index)
          return { learnedLetters: next }
        }),
      unmarkLetter: (index) =>
        set((s) => {
          const next = new Set(s.learnedLetters)
          next.delete(index)
          return { learnedLetters: next }
        }),
      setBestQuizScore: (score) =>
        set((s) => ({ bestQuizScore: Math.max(s.bestQuizScore, score) })),
      reset: () => set({ learnedLetters: new Set(), bestQuizScore: 0 }),
    }),
    {
      name: 'iqra-learning',
      storage: {
        getItem: (name) => {
          const str = localStorage.getItem(name)
          if (!str) return null
          const parsed = JSON.parse(str)
          if (parsed.state?.learnedLetters) {
            parsed.state.learnedLetters = new Set(parsed.state.learnedLetters)
          }
          return parsed
        },
        setItem: (name, value) => {
          const toStore = {
            ...value,
            state: {
              ...value.state,
              learnedLetters: Array.from(value.state.learnedLetters as Set<number>),
            },
          }
          localStorage.setItem(name, JSON.stringify(toStore))
        },
        removeItem: (name) => localStorage.removeItem(name),
      },
    }
  )
)