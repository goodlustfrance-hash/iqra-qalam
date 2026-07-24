const audioCache = new Map<string, string>()
let currentAudio: HTMLAudioElement | null = null

/**
 * Joue le texte arabe avec la voix Hamed. La Promise se résout QUAND l'audio se TERMINE.
 * → les composants peuvent await pour gérer un état "loading/playing".
 */
export async function speakArabic(text: string): Promise<void> {
  if (!text) return
  if (currentAudio) {
    currentAudio.pause()
    currentAudio.currentTime = 0
    currentAudio = null
  }

  let src = audioCache.get(text)
  if (!src) {
    if (text.length <= 200) {
      src = `/api/tts-edge?v=hamed1&text=${encodeURIComponent(text)}`
    } else {
      try {
        const res = await fetch('/api/tts-edge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
        })
        if (!res.ok) return
        const blob = await res.blob()
        src = URL.createObjectURL(blob)
      } catch { return }
    }
    audioCache.set(text, src)
  }

  return new Promise<void>((resolve) => {
    const audio = new Audio(src)
    currentAudio = audio
    audio.onended = () => resolve()
    audio.onerror = () => resolve()
    audio.play().catch(() => resolve())
  })
}

export function stopAudio() {
  if (currentAudio) {
    currentAudio.pause()
    currentAudio.currentTime = 0
    currentAudio = null
  }
}
