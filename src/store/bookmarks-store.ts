import { create } from 'zustand'

interface BookmarksState {
  bookmarkedAyahs: Set<string>
  setBookmarks: (bookmarks: Array<{ surahNumber: number; ayahNumber: number }>) => void
  addBookmark: (surahNumber: number, ayahNumber: number) => void
  removeBookmark: (surahNumber: number, ayahNumber: number) => void
  clear: () => void
}

const key = (s: number, a: number) => `${s}:${a}`

export const useBookmarksStore = create<BookmarksState>((set) => ({
  bookmarkedAyahs: new Set(),
  setBookmarks: (bookmarks) =>
    set({
      bookmarkedAyahs: new Set(
        bookmarks.map((b) => key(b.surahNumber, b.ayahNumber))
      ),
    }),
  addBookmark: (s, a) =>
    set((state) => {
      const next = new Set(state.bookmarkedAyahs)
      next.add(key(s, a))
      return { bookmarkedAyahs: next }
    }),
  removeBookmark: (s, a) =>
    set((state) => {
      const next = new Set(state.bookmarkedAyahs)
      next.delete(key(s, a))
      return { bookmarkedAyahs: next }
    }),
  clear: () => set({ bookmarkedAyahs: new Set() }),
}))