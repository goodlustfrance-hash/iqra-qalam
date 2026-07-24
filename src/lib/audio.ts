export const ARABIC_VOICES = [
  { id: 'ar-SA-HamedNeural', label: 'Hamed — Arabie Saoudite (Homme)' },
  { id: 'ar-SA-ZariyahNeural', label: 'Zariyah — Arabie Saoudite (Femme)' },
  { id: 'ar-EG-ShakirNeural', label: 'Shakir — Égypte (Homme)' },
  { id: 'ar-EG-SalmaNeural', label: 'Salma — Égypte (Femme)' },
  { id: 'ar-JO-TaimNeural', label: 'Taim — Jordanie (Homme)' },
]

const STORAGE_KEY = 'iqra-tts-voice'

export function getStoredVoice(): string {
  if (typeof window === 'undefined') return 'ar-SA-HamedNeural'
  return localStorage.getItem(STORAGE_KEY) || 'ar-SA-HamedNeural'
}

export function setStoredVoice(voice: string) {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, voice)
}

const audioCache = new Map<string, string>()
let currentAudio: HTMLAudioElement | null = null

export async function speakArabic(text: string, voice?: string): Promise<void> {
  if (!text) return
  const v = voice || getStoredVoice()
  const key = `${v}::${text}`

  try {
    if (currentAudio) {
      currentAudio.pause()
      currentAudio.currentTime = 0
    }
    const src = audioCache.get(key) || `/api/tts-edge?text=${encodeURIComponent(text)}&voice=${encodeURIComponent(v)}`
    audioCache.set(key, src)
    const audio = new Audio(src)
    currentAudio = audio
    await audio.play()
  } catch {
    /* silent */
  }
}

export function stopAudio() {
  if (currentAudio) {
    currentAudio.pause()
    currentAudio.currentTime = 0
    currentAudio = null
  }
}
