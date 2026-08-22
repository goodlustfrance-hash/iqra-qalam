const audioCache = new Map<string, string>()
const prefetched = new Set<string>()
let currentAudio: HTMLAudioElement | null = null

/** URL de synthese — identique au prechargement, donc meme entree de cache. */
function ttsUrl(text: string): string {
  return `/api/tts-edge?v=hamed1&text=${encodeURIComponent(text)}`
}

// Les blobs préchargés restent en mémoire : on borne pour ne pas accumuler
// indéfiniment sur les pages qui affichent des centaines de mots.
const MAX_CACHE = 60

function cacheSrc(text: string, src: string): void {
  if (audioCache.size >= MAX_CACHE) {
    const oldest = audioCache.keys().next().value
    if (oldest !== undefined) {
      const stale = audioCache.get(oldest)
      if (stale?.startsWith('blob:')) URL.revokeObjectURL(stale)
      audioCache.delete(oldest)
      prefetched.delete(oldest)
    }
  }
  audioCache.set(text, src)
}

/**
 * Précharge la synthèse avant le clic. Appelé au survol ou au premier contact
 * du doigt, le téléchargement se fait pendant que l'utilisateur appuie encore,
 * et la lecture démarre ensuite sans aucun aller-retour réseau.
 */
export function prefetchArabic(text: string): void {
  if (!text || text.length > 200 || prefetched.has(text) || audioCache.has(text)) return
  prefetched.add(text)
  // Le corps doit être entièrement lu : la réponse étant maintenant streamée,
  // fetch() se résout dès les en-têtes, et abandonner le flux là ne mettrait
  // rien en cache — le préchargement n'aurait servi à rien.
  fetch(ttsUrl(text))
    .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
    .then((blob) => { cacheSrc(text, URL.createObjectURL(blob)) })
    .catch(() => { prefetched.delete(text) })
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
    cacheSrc(text, src)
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
