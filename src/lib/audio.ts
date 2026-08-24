const audioCache = new Map<string, string>()
const prefetched = new Set<string>()
let currentAudio: HTMLAudioElement | null = null

/**
 * Prépare le texte pour la synthèse vocale, sans toucher à l'affichage.
 *
 * ٱ (U+0671) est l'alif *wasla*, l'alif d'élision de l'orthographe coranique :
 * sa voyelle ne se prononce pas en lecture liée. Le synthétiseur applique
 * correctement cette règle, ce qui est faux pour un mot isolé — ٱللَّه était lu
 * « llāh » (entendu « lallah ») et ٱلْقَمَر « lqamar » (entendu « laqamar »).
 * On le remplace par l'alif simple ا (U+0627) UNIQUEMENT pour l'audio :
 * l'écran garde la graphie coranique, qui est la bonne.
 */
function forSpeech(text: string): string {
  return text.replace(/ٱ/g, 'ا')
}

/**
 * URL de synthese — identique au prechargement, donc meme entree de cache.
 *
 * Le parametre `v` versionne la voix. Les reponses sont mises en cache un an
 * (immutable) : sans changer cette valeur, un navigateur ayant deja entendu la
 * voix feminine de repli la rejouerait indefiniment. `gc1` = passage a la voix
 * masculine Google Cloud. A incrementer a chaque changement de voix.
 */
export function ttsUrl(text: string): string {
  return `/api/tts-edge?v=gc1&text=${encodeURIComponent(forSpeech(text))}`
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
          body: JSON.stringify({ text: forSpeech(text) }),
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

/**
 * Joue une récitation enregistrée, avec repli sur la synthèse vocale si le
 * fichier est absent du CDN. Pour le Coran, la voix d'un récitateur prime
 * toujours sur le TTS — celui-ci n'est qu'un filet de sécurité.
 */
export async function playRecitation(url: string, fallbackText: string): Promise<void> {
  if (currentAudio) {
    currentAudio.pause()
    currentAudio.currentTime = 0
    currentAudio = null
  }

  const ok = await new Promise<boolean>((resolve) => {
    const audio = new Audio(url)
    currentAudio = audio
    audio.onended = () => resolve(true)
    audio.onerror = () => resolve(false)
    audio.play().catch(() => resolve(false))
  })

  if (!ok) await speakArabic(fallbackText)
}

/** Précharge une récitation. Échec silencieux : le repli TTS prendra le relais. */
export function prefetchRecitation(url: string): void {
  if (prefetched.has(url)) return
  prefetched.add(url)
  fetch(url)
    .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
    .catch(() => { prefetched.delete(url) })
}

export function stopAudio() {
  if (currentAudio) {
    currentAudio.pause()
    currentAudio.currentTime = 0
    currentAudio = null
  }
}
