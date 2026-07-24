export const AZURE_VOICES = [
  { id: 'ar-SA-HamedNeural', label: '🇸🇦 Hamed — Arabie S. (Homme)' },
  { id: 'ar-SA-ZariyahNeural', label: '🇸🇦 Zariyah — Arabie S. (Femme)' },
  { id: 'ar-EG-ShakirNeural', label: '🇪🇬 Shakir — Égypte (Homme)' },
  { id: 'ar-EG-SalmaNeural', label: '🇪🇬 Salma — Égypte (Femme)' },
  { id: 'ar-JO-TaimNeural', label: '🇯🇴 Taim — Jordanie (Homme)' },
  { id: 'ar-LB-LaylaNeural', label: '🇱🇧 Layla — Liban (Femme)' },
  { id: 'ar-MA-JamalNeural', label: '🇲🇦 Jamal — Maroc (Homme)' },
  { id: 'ar-MA-MounaNeural', label: '🇲🇦 Mouna — Maroc (Femme)' },
]

const STORAGE_KEY = 'iqra-tts-voice'
const DEFAULT_VOICE = 'ar-SA-HamedNeural'

export function getStoredVoice(): string {
  if (typeof window === 'undefined') return DEFAULT_VOICE
  return localStorage.getItem(STORAGE_KEY) || DEFAULT_VOICE
}

export function setStoredVoice(voice: string) {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, voice)
}

const audioCache = new Map<string, string>()
let currentAudio: HTMLAudioElement | null = null

export async function speakArabic(text: string, voiceOverride?: string): Promise<void> {
  if (!text) return
  const voice = voiceOverride || getStoredVoice()
  const key = `${voice}::${text}`
  try {
    if (currentAudio) {
      currentAudio.pause()
      currentAudio.currentTime = 0
    }
    const src = audioCache.get(key) || `/api/tts-edge?text=${encodeURIComponent(text)}&voice=${encodeURIComponent(voice)}`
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
