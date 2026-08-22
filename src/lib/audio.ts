const audioCache = new Map<string, string>()
const prefetched = new Set<string>()
let currentAudio: HTMLAudioElement | null = null

/** URL de synthese — identique au prechargement, donc meme entree de cache. */
function ttsUrl(text: string): string {
  return `/api/tts-edge?v=hamed1&text=${encodeURIComponent(text)}`
}

/**
 * Rechauffe le cache HTTP avant le clic. Appele au survol ou au premier
 * contact du doigt, la requete part pendant que l'utilisateur appuie encore,
 * au lieu de commencer seulement une fois le clic termine.
 */
export function prefetchArabic(text: string): void {
  if (!text || text.length > 200 || prefetched.has(text)) return
  prefetched.add(text)
  fetch(ttsUrl(text)).catch(() => { prefetched.delete(text) })
}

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
      src = ttsUrl(text)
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
