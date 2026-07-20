import { create } from 'zustand'

export type MemStatus = 'learning' | 'mastered'

interface MemorizationItem {
  surahNumber: number
  ayahNumber: number
  status: MemStatus
}

interface MemorizationState {
  items: Map<string, MemStatus>
  hiddenAyahs: Set<string>
  setItems: (items: MemorizationItem[]) => void
  setStatus: (surahNumber: number, ayahNumber: number, status: MemStatus) => void
  remove: (surahNumber: number, ayahNumber: number) => void
  toggleHidden: (surahNumber: number, ayahNumber: number) => void
  clear: () => void
}

const key = (s: number, a: number) => `${s}:${a}`

export const useMemorizationStore = create<MemorizationState>((set) => ({
  items: new Map(),
  hiddenAyahs: new Set(),
  setItems: (items) =>
    set({
      items: new Map(
        items.map((i) => [key(i.surahNumber, i.ayahNumber), i.status])
      ),
    }),
  setStatus: (s, a, status) =>
    set((state) => {
      const next = new Map(state.items)
      next.set(key(s, a), status)
      return { items: next }
    }),
  remove: (s, a) =>
    set((state) => {
      const next = new Map(state.items)
      next.delete(key(s, a))
      const nextHidden = new Set(state.hiddenAyahs)
      nextHidden.delete(key(s, a))
      return { items: next, hiddenAyahs: nextHidden }
    }),
  toggleHidden: (s, a) =>
    set((state) => {
      const k = key(s, a)
      const next = new Set(state.hiddenAyahs)
      if (next.has(k)) next.delete(k)
      else next.add(k)
      return { hiddenAyahs: next }
    }),
  clear: () => set({ items: new Map(), hiddenAyahs: new Set() }),
}))