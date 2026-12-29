import learningVoices from '@/data/learning-voices.json'

const recordings: Record<string, string> = learningVoices
const audioCache = new Map<string, string>()
const prefetched = new Set<string>()
let currentAudio: HTMLAudioElement | null = null

/**
 * Un seul son à la fois dans toute l'application.
 *
 * Les lecteurs de récitation gèrent leur propre élément audio (pause,
 * progression) et ne passent donc pas par `currentAudio`. Avant de jouer,
 * chaque source prévient les autres : celui qui n'est pas l'annonceur se tait.
 * `null` désigne les sons de ce module (synthèse d'un mot, récitation courte).
 */
const CLAIM_EVENT = 'iqra-audio-claim'

export function claimAudio(owner: symbol | null): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(CLAIM_EVENT, { detail: owner }))
}

export function onAudioClaim(listener: (owner: symbol | null) => void): () => void {
  const handler = (e: Event) => listener((e as CustomEvent<symbol | null>).detail)
  window.addEventListener(CLAIM_EVENT, handler)
  return () => window.removeEventListener(CLAIM_EVENT, handler)
}

/**
 * Met un mot en forme de pause (waqf) : on retire la voyelle casuelle finale.
 *
 * Un texte pleinement vocalisé porte les marques de cas (i'râb) : اللَّهُ se lit
 * « Allāhu », أَحَدٌ « aḥadun ». Le synthétiseur les prononce fidèlement, ce qui
 * fait entendre un « -ou / -oun » à la fin de chaque mot. Or un mot cité isolé
 * se prononce en pause : « Allāh », « aḥad » — la dernière voyelle tombe.
 *
 * Les mots invariables (mabni) sont épargnés : هُوَ deviendrait « huw » au lieu
 * de « huwa », car sa voyelle finale fait partie du mot, ce n'est pas un cas.
 */
const MABNI = new Set(['هو', 'هي', 'انت', 'انتم', 'انتما', 'انتن', 'نحن', 'انا', 'هما', 'هم', 'هن'])
const bare = (w: string) => w.replace(/[ً-ْٰـ]/g, '')

// Lettres finales qui ne recoivent jamais de soukoun : voyelles longues
// (alif, alif maqsura, waw, ya), hamza, alif madda, ta marbuta.
const NO_SUKUN = new Set([...'اىويءةآ'])

function pauseForm(word: string): string {
  if (MABNI.has(bare(word))) return word
  const w = word
    // tanwin fath devant un alif final -> fatha simple, lu « a long »
    .replace(/ً(?=ا$)/, 'َ')
    // tanwin fath final nu (sur ta marbuta par ex.) -> tombe
    .replace(/ً$/, '')
    // voyelle casuelle finale, ou tanwin damma/kasra -> retiree
    .replace(/[ٌٍَُِ]$/, '')

  // Retirer la voyelle ne suffit pas : sur une consonne finale NUE (sans
  // signe), le synthetiseur ajoute une voyelle par defaut. Prouve : لَيْل
  // et لَيْلُ donnent un audio identique (« laylou »). On fige donc la
  // consonne finale par un soukoun, ce qui donne la forme de pause (« layl »).
  // Pas de soukoun sur une voyelle longue finale, ni si la finale porte deja
  // soukoun ou chadda.
  const last = w[w.length - 1]
  if (last && last !== 'ْ' && last !== 'ّ' && !NO_SUKUN.has(last)) {
    return w + 'ْ'
  }
  return w
}

/**
 * Prépare le texte pour la synthèse vocale, sans toucher à l'affichage.
 *
 * 1. ٱ (U+0671), l'alif *wasla* d'élision, est remplacé par l'alif simple ا :
 *    le synthétiseur l'élidait, faisant lire ٱللَّه « llāh » (entendu « lallah »).
 * 2. Le dernier mot passe en forme de pause (voir pauseForm). En multi-mots,
 *    seul le mot final est concerné — les mots internes gardent leur liaison
 *    naturelle, comme dans une vraie lecture ; en mot isolé, c'est le mot lui-même.
 * L'écran garde la graphie coranique, qui est la bonne.
 */
function forSpeech(text: string): string {
  const parts = text.replace(/ٱ/g, 'ا').split(/(\s+)/)
  for (let i = parts.length - 1; i >= 0; i--) {
    if (parts[i].trim()) { parts[i] = pauseForm(parts[i]); break }
  }
  return parts.join('')
}

/**
 * URL de synthese — identique au prechargement, donc meme entree de cache.
 *
 * Le parametre `v` versionne la voix. Les reponses sont mises en cache un an
 * (immutable) : sans changer cette valeur, un navigateur ayant deja entendu la
 * voix feminine de repli la rejouerait indefiniment. `male5` = voix masculine
 * Google Cloud + lecture en pause (sans voyelle casuelle finale). A
 * incrementer a chaque changement affectant le son.
 */
export function ttsUrl(text: string): string {
  if (Object.hasOwn(recordings, text)) return '/apprendre/hamed/' + recordings[text] + '.mp3'
  return `/api/tts-edge?v=male5&text=${encodeURIComponent(forSpeech(text))}`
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
 * Joue le texte arabe avec une voix masculine. La Promise se résout QUAND l'audio se TERMINE.
 * → les composants peuvent await pour gérer un état "loading/playing".
 */
export async function speakArabic(text: string): Promise<void> {
  if (!text) return
  claimAudio(null)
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
    // Interrompu par un autre son : sans cela l'appelant attendrait une fin
    // qui ne vient jamais, et son bouton resterait bloqué en « lecture ».
    audio.onpause = () => resolve()
    audio.play().catch(() => resolve())
  })
}

/**
 * Joue une récitation enregistrée, avec repli sur la synthèse vocale si le
 * fichier est absent du CDN. Pour le Coran, la voix d'un récitateur prime
 * toujours sur le TTS — celui-ci n'est qu'un filet de sécurité.
 */
export async function playRecitation(url: string, fallbackText: string): Promise<void> {
  claimAudio(null)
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
    audio.onpause = () => resolve(true)
    // Un rejet alors qu'un autre son a pris la place est une interruption,
    // pas une panne : le repli sur la synthèse ne doit pas se déclencher.
    audio.play().catch(() => resolve(currentAudio !== audio))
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
