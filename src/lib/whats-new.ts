/**
 * Nouveautés annoncées par la cloche du menu, de la plus récente à la plus
 * ancienne. Pour en annoncer une, ajoute-la EN TÊTE de liste avec un `id`
 * jamais utilisé : c'est lui qui fait réapparaître la pastille chez ceux qui
 * avaient déjà tout lu.
 */
export interface NewsItem {
  id: string
  /** AAAA-MM-JJ */
  date: string
  title: string
  desc: string
  href: string
}

export const NEWS: NewsItem[] = [
  {
    id: 'qalam-atelier',
    date: '2026-12-29',
    title: 'Qalam · Du premier trait à la phrase',
    desc: 'Observe le geste, trace les lettres et assemble des mots. Tu peux aussi composer ta propre phrase et la recopier de mémoire.',
    href: '/qalam',
  },
  {
    id: 'invocation-suivante',
    date: '2026-12-29',
    title: 'Passe à la prochaine invocation',
    desc: 'Quand tu termines les répétitions, la Citadelle et Al Ma’thourât passent à la prochaine invocation inachevée.',
    href: '/citadelle/27',
  },
  {
    id: 'lectures-matin-soir',
    date: '2026-12-29',
    title: 'Choisis ta lecture du matin ou du soir',
    desc: 'Dans la Citadelle et Al Ma’thourât, les formules adaptées changent avec le moment choisi. Suis le texte arabe et sa phonétique au rythme de la voix masculine.',
    href: '/citadelle/27',
  },
  {
    id: 'compteurs-synchronises',
    date: '2026-12-28',
    title: 'Tes compteurs sur tous tes appareils',
    desc: 'Connecte-toi au même compte pour retrouver tes répétitions de la Citadelle et d’Al Ma’thourât. Les compteurs repartent à zéro à minuit, heure locale.',
    href: '/mathourat',
  },
  {
    id: 'citadelle-bienfaits',
    date: '2026-12-28',
    title: 'Les bienfaits de la Citadelle',
    desc: 'Découvre le sens des 267 invocations et les mérites rapportés avec leurs références. Suis chaque mot arabe et sa phonétique en même temps que la voix du récitant.',
    href: '/citadelle',
  },
  {
    id: 'mathourat',
    date: '2026-12-28',
    title: 'Al Ma’thourât du matin et du soir',
    desc: 'Retrouve les bienfaits et les répétitions de chaque passage. Écoute la récitation ou révise mot à mot avec une voix masculine et la phonétique synchronisée.',
    href: '/mathourat',
  },
  {
    id: 'citadelle',
    date: '2026-12-23',
    title: 'La Citadelle du Musulman',
    desc: 'Le livre en entier : 267 invocations avec texte arabe, phonétique, traduction, récitation et audio mot à mot.',
    href: '/citadelle',
  },
  {
    id: 'khoutba-voix',
    date: '2026-12-23',
    title: 'Khoutba : écoute audio',
    desc: 'La traduction du prêche lue par une voix d\'homme naturelle, aux écouteurs ou en haut-parleur.',
    href: '/khoutba',
  },
  {
    id: 'khoutba-direct',
    date: '2026-12-23',
    title: 'Khoutba en direct',
    desc: 'La traduction du prêche du vendredi pendant que l\'imam parle, avec plein écran, relecture et téléchargement.',
    href: '/khoutba',
  },
  {
    id: 'voix-arabe',
    date: '2026-08-24',
    title: 'Nouvelle voix arabe',
    desc: 'Une voix masculine plus naturelle, et des mots isolés prononcés comme à l\'oral.',
    href: '/apprendre',
  },
  {
    id: 'paliers',
    date: '2026-08-22',
    title: 'Du Alif au Verset',
    desc: 'Un parcours par paliers pour lire Al-Ikhlâṣ puis Al-Fâtiḥa, lettre après lettre.',
    href: '/apprendre/paliers',
  },
  {
    id: 'installation',
    date: '2026-08-22',
    title: 'Application installable',
    desc: 'Ajoute Iqra & Qalam à ton écran d\'accueil, sur Android comme sur iPhone.',
    href: '/',
  },
  {
    id: 'irshad-priere-mosquees',
    date: '2026-07-24',
    title: 'IRSHAD IA : prières et mosquées',
    desc: 'Demande l\'heure de la prochaine prière ou les mosquées proches, itinéraire compris.',
    href: '/chat',
  },
  {
    id: 'tasbih',
    date: '2026-07-24',
    title: 'Tasbih numérique',
    desc: 'Un compteur libre et six routines de dhikr guidées.',
    href: '/tasbih',
  },
]

const SEEN_KEY = 'iqra-news-seen'
const SEEN_EVENT = 'iqra-news-seen'

/** Nombre de nouveautés parues depuis la dernière ouverture de la cloche. */
export function unseenCount(): number {
  const seen = localStorage.getItem(SEEN_KEY)
  const index = NEWS.findIndex((n) => n.id === seen)
  return index === -1 ? NEWS.length : index
}

export function markAllSeen(): void {
  if (NEWS.length > 0) localStorage.setItem(SEEN_KEY, NEWS[0].id)
  // L'en-tête affiche deux cloches (bureau et mobile, une seule visible) :
  // l'autre doit éteindre sa pastille en même temps.
  window.dispatchEvent(new Event(SEEN_EVENT))
}

export function onSeen(listener: () => void): () => void {
  window.addEventListener(SEEN_EVENT, listener)
  return () => window.removeEventListener(SEEN_EVENT, listener)
}
