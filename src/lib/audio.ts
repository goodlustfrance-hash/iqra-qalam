const audioCache = new Map<string, string>()
let currentAudio: HTMLAudioElement | null = null

export async function speakArabic(text: string): Promise<void> {
  if (!text) return
  try {
    if (currentAudio) {
      currentAudio.pause()
      currentAudio.currentTime = 0
    }
    const src = audioCache.get(text) || `/api/tts-edge?text=${encodeURIComponent(text)}&voice=Zeina`
    audioCache.set(text, src)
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
