import { create } from 'zustand'
import type { AyahWithTranslation } from '@/types/quran'

interface AudioState {
  ayahs: AyahWithTranslation[]
  currentIndex: number | null
  isPlaying: boolean
  rate: number
  currentWordIndex: number
  wordProgress: number
  setAyahs: (ayahs: AyahWithTranslation[]) => void
  play: (index: number) => void
  toggle: () => void
  next: () => void
  prev: () => void
  stop: () => void
  setRate: (rate: number) => void
  setWordProgress: (index: number, progress: number) => void
}

export const useAudioStore = create<AudioState>((set) => ({
  ayahs: [],
  currentIndex: null,
  isPlaying: false,
  rate: 1,
  currentWordIndex: 0,
  wordProgress: 0,
  setAyahs: (ayahs) => set({ ayahs, currentIndex: null, isPlaying: false, currentWordIndex: 0 }),
  play: (index) => set({ currentIndex: index, isPlaying: true, currentWordIndex: 0, wordProgress: 0 }),
  toggle: () => set((s) => ({ isPlaying: !s.isPlaying })),
  next: () =>
    set((s) => {
      if (s.currentIndex === null || s.currentIndex >= s.ayahs.length - 1) {
        return { isPlaying: false }
      }
      return { currentIndex: s.currentIndex + 1, isPlaying: true, currentWordIndex: 0, wordProgress: 0 }
    }),
  prev: () =>
    set((s) => {
      if (s.currentIndex === null || s.currentIndex <= 0) return {}
      return { currentIndex: s.currentIndex - 1, isPlaying: true, currentWordIndex: 0, wordProgress: 0 }
    }),
  stop: () => set({ currentIndex: null, isPlaying: false, currentWordIndex: 0 }),
  setRate: (rate) => set({ rate }),
  setWordProgress: (index, progress) => set({ currentWordIndex: index, wordProgress: progress }),
}))