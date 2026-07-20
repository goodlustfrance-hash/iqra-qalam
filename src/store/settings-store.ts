import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface SettingsState {
  tajwidEnabled: boolean
  wbwEnabled: boolean
  toggleTajwid: () => void
  toggleWbw: () => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      tajwidEnabled: false,
      wbwEnabled: false,
      toggleTajwid: () => set((s) => ({ tajwidEnabled: !s.tajwidEnabled })),
      toggleWbw: () => set((s) => ({ wbwEnabled: !s.wbwEnabled })),
    }),
    { name: 'iqra-settings' }
  )
)