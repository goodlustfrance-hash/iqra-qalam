const audioCache = new Map<string, string>()
let currentAudio: HTMLAudioElement | null = null

export async function speakArabic(text: string): Promise<void> {
  if (!text) return
  try {
    if (currentAudio) {
      currentAudio.pause()
      currentAudio.currentTime = 0
    }

    let src = audioCache.get(text)
    if (!src) {
      // Textes courts (<= 200 chars): GET (cacheable côté CDN)
      // Textes longs (Ayat al-Kursi, etc.): POST (URL trop longue sinon)
      if (text.length <= 200) {
        src = `/api/tts-edge?v=hamed1&text=${encodeURIComponent(text)}`
      } else {
        const res = await fetch('/api/tts-edge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
        })
        if (!res.ok) return
        const blob = await res.blob()
        src = URL.createObjectURL(blob)
      }
      audioCache.set(text, src)
    }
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
