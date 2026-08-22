import { ARABIC_ALPHABET, type Letter } from '@/lib/arabic-alphabet'
import { SURAH_IKHLAS, type LessonAyah } from '@/lib/learn-data/surah-ikhlas'

/**
 * Progression par paliers de déverrouillage.
 *
 * Les lettres ne sont PAS enseignées dans l'ordre alphabétique. Dans cet ordre,
 * l'apprenant ne peut lire aucun mot coranique complet avant la vingtième
 * lettre. Elles sont ordonnées par ce qu'elles permettent de lire : la sourate
 * Al-Ikhlâṣ n'utilise que 13 lettres plus la hamza, soit 14 signes sur 28.
 *
 * Chaque palier se termine sur un fragment coranique lisible INTÉGRALEMENT avec
 * les seuls signes déjà acquis — jamais une syllabe artificielle.
 */

export type Haraka = 'fatha' | 'kasra' | 'damma' | 'sukun' | 'shadda' | 'tanwin'

export interface Palier {
  id: number
  slug: string
  title: string
  subtitle: string
  /** Signes INTRODUITS à ce palier. Les précédents restent acquis. */
  glyphs: string[]
  harakat: Haraka[]
  /** Versets à afficher. Ce qui est réellement lisible est CALCULÉ, pas déclaré. */
  ayahs: number[]
  /** Ce que l'apprenant doit retenir de ce palier. */
  takeaway: string
}

/** Formes de la hamza : absentes de l'alphabet, mais indispensables au texte. */
const HAMZA_FORMS: Record<string, Pick<Letter, 'arabicName' | 'latinName' | 'sound' | 'frenchHint'>> = {
  'أ': {
    arabicName: 'هَمْزَة',
    latinName: 'Hamza sur alif',
    sound: 'coup de glotte',
    frenchHint: "l'arrêt net entre les deux « a » de « là-haut »",
  },
}

export const PALIERS: Palier[] = [
  {
    id: 1,
    slug: 'noyau-divin',
    title: 'Le noyau divin',
    subtitle: 'Quatre lettres, et le Nom se lit',
    glyphs: ['ا', 'ل', 'ه', 'و'],
    harakat: ['fatha', 'damma', 'sukun', 'shadda'],
    ayahs: [1],
    takeaway: "Avec quatre lettres seulement, tu déchiffres déjà اللَّه. La shadda double la lettre qu'elle surmonte.",
  },
  {
    id: 2,
    slug: 'premier-verset',
    title: 'Premier verset complet',
    subtitle: 'Huit signes suffisent',
    glyphs: ['ق', 'ح', 'د', 'أ'],
    harakat: ['tanwin'],
    ayahs: [1],
    takeaway: 'Tu viens de lire un verset du Coran en entier. Le tanwīn ٌ ajoute un son « -oun » à la fin du mot.',
  },
  {
    id: 3,
    slug: 'article-solaire',
    title: "L'article et les lettres solaires",
    subtitle: 'Pourquoi on écrit al- mais on dit aṣ-',
    glyphs: ['ص', 'م'],
    harakat: [],
    ayahs: [1, 2],
    takeaway: "Devant une lettre solaire comme ص, le ل de l'article الـ s'écrit mais ne se prononce pas : الصَّمَدُ se lit aṣ-ṣamadu.",
  },
  {
    id: 4,
    slug: 'sourate-complete',
    title: 'La sourate entière',
    subtitle: '14 signes sur 28',
    glyphs: ['ي', 'ك', 'ف', 'ن'],
    harakat: [],
    ayahs: [1, 2, 3, 4],
    takeaway: 'Tu lis Al-Ikhlâṣ intégralement avec la moitié de l\'alphabet. Les 14 lettres restantes sont les plus rares.',
  },
]

// ── Décodage des signes ──────────────────────────────────────────────────
// Les diacritiques ne sont pas des lettres : ils se rattachent à la lettre qui
// les précède et ne doivent jamais être grisés séparément, sous peine de
// disloquer le mot à l'écran.
// Écrits en échappements explicites : en littéraux arabes ces plages sont
// illisibles à la relecture et le rendu bidi masque les erreurs de bornes.
//   U+064B–U+065F  harakat, tanwīn, shadda, sukūn
//   U+0670         alif suscrit (dagger alif)
//   U+06D6–U+06ED  signes d'annotation coranique
//   U+0640         tatweel (allongement graphique)
const DIACRITIC = /[ً-ٰٟۖ-ۭـ]/
// Espaces, ponctuation arabe et marqueurs de fin de verset : jamais grisés.
const NEUTRAL = /[\s،؛؟۔۝﴾﴿]/

export type GlyphStatus = 'acquired' | 'unknown' | 'neutral'

export interface GlyphSegment {
  text: string
  status: GlyphStatus
}

/** Ensemble des signes décodables à la fin d'un palier donné. */
export function acquiredGlyphs(upToPalier: number): Set<string> {
  return new Set(
    PALIERS.filter((p) => p.id <= upToPalier).flatMap((p) => p.glyphs)
  )
}

/**
 * Découpe un texte arabe en segments acquis / non acquis, pour l'afficher
 * partiellement éclairé. C'est la fonction qui rend la progression visible :
 * le verset s'allume palier après palier.
 */
export function gateText(text: string, acquired: Set<string>): GlyphSegment[] {
  const out: GlyphSegment[] = []

  const push = (char: string, status: GlyphStatus) => {
    const last = out[out.length - 1]
    if (last && last.status === status) last.text += char
    else out.push({ text: char, status })
  }

  for (const char of text) {
    if (DIACRITIC.test(char)) {
      // Rattaché à la lettre précédente : il en hérite le statut.
      const last = out[out.length - 1]
      if (last) last.text += char
      else push(char, 'neutral')
      continue
    }
    if (NEUTRAL.test(char)) { push(char, 'neutral'); continue }
    push(char, acquired.has(char) ? 'acquired' : 'unknown')
  }

  return out
}

/** Un mot est lisible si TOUTES ses lettres sont acquises. */
export function isWordReadable(word: string, acquired: Set<string>): boolean {
  for (const char of word) {
    if (DIACRITIC.test(char) || NEUTRAL.test(char)) continue
    if (!acquired.has(char)) return false
  }
  return true
}

export interface AyahReadability {
  ayah: LessonAyah
  readableWords: number
  totalWords: number
  fullyReadable: boolean
}

export function readabilityAt(palierId: number): AyahReadability[] {
  const acquired = acquiredGlyphs(palierId)
  return SURAH_IKHLAS.map((ayah) => {
    const readable = ayah.words.filter((w) => isWordReadable(w.arabic, acquired)).length
    return {
      ayah,
      readableWords: readable,
      totalWords: ayah.words.length,
      fullyReadable: readable === ayah.words.length,
    }
  })
}

/** Part de la sourate lisible à la fin d'un palier, en pourcentage de mots. */
export function surahProgress(palierId: number): number {
  const rows = readabilityAt(palierId)
  const readable = rows.reduce((n, r) => n + r.readableWords, 0)
  const total = rows.reduce((n, r) => n + r.totalWords, 0)
  return Math.round((readable / total) * 100)
}

export interface GlyphInfo {
  char: string
  arabicName: string
  latinName: string
  sound: string
  frenchHint: string
  example?: Letter['example']
}

/** Fiche d'un signe, qu'il vienne de l'alphabet ou des formes de la hamza. */
export function glyphInfo(char: string): GlyphInfo {
  const letter = ARABIC_ALPHABET.find((l) => l.char === char)
  if (letter) {
    return {
      char,
      arabicName: letter.arabicName,
      latinName: letter.latinName,
      sound: letter.sound,
      frenchHint: letter.frenchHint,
      example: letter.example,
    }
  }
  const hamza = HAMZA_FORMS[char]
  if (hamza) return { char, ...hamza }
  return { char, arabicName: char, latinName: char, sound: '', frenchHint: '' }
}

export function getPalier(id: number): Palier | undefined {
  return PALIERS.find((p) => p.id === id)
}

export const HARAKA_LABELS: Record<Haraka, { sign: string; name: string; hint: string }> = {
  fatha:  { sign: 'َ',  name: 'fatḥa',  hint: 'son « a » bref au-dessus de la lettre' },
  kasra:  { sign: 'ِ',  name: 'kasra',  hint: 'son « i » bref sous la lettre' },
  damma:  { sign: 'ُ',  name: 'ḍamma',  hint: 'son « ou » bref au-dessus de la lettre' },
  sukun:  { sign: 'ْ',  name: 'sukūn',  hint: 'aucune voyelle : on enchaîne directement' },
  shadda: { sign: 'ّ',  name: 'shadda', hint: 'la lettre est doublée' },
  tanwin: { sign: 'ٌ',  name: 'tanwīn', hint: 'ajoute un « -oun » à la fin du mot' },
}
