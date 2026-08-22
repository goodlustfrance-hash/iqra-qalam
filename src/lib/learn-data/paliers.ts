import { ARABIC_ALPHABET, type Letter } from '@/lib/arabic-alphabet'
import { ayahKey, type LessonAyah } from '@/lib/learn-data/lesson-text'
import { SURAH_IKHLAS } from '@/lib/learn-data/surah-ikhlas'
import { SURAH_FATIHA } from '@/lib/learn-data/surah-fatiha'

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

export type Haraka = 'fatha' | 'kasra' | 'damma' | 'sukun' | 'shadda' | 'tanwin' | 'alifSuscrit'

export interface Palier {
  id: number
  slug: string
  title: string
  subtitle: string
  /** Signes INTRODUITS à ce palier. Les précédents restent acquis. */
  glyphs: string[]
  harakat: Haraka[]
  /** Sourate travaillée à ce palier. */
  surah: number
  surahLabel: string
  /** Clés « sourate:verset » à afficher. Ce qui est réellement lisible est
   *  CALCULÉ à partir des signes acquis, jamais déclaré ici. */
  ayahs: string[]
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
  'إ': {
    arabicName: 'هَمْزَة',
    latinName: 'Hamza sous alif',
    sound: 'coup de glotte + i',
    frenchHint: 'même arrêt de gorge, mais suivi du son « i »',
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
    surah: 112,
    surahLabel: 'Al-Ikhlâṣ',
    ayahs: ['112:1'],
    takeaway: "Avec quatre lettres seulement, tu déchiffres déjà اللَّه. La shadda double la lettre qu'elle surmonte.",
  },
  {
    id: 2,
    slug: 'premier-verset',
    title: 'Premier verset complet',
    subtitle: 'Huit signes suffisent',
    glyphs: ['ق', 'ح', 'د', 'أ'],
    harakat: ['tanwin'],
    surah: 112,
    surahLabel: 'Al-Ikhlâṣ',
    ayahs: ['112:1'],
    takeaway: 'Tu viens de lire un verset du Coran en entier. Le tanwīn ٌ ajoute un son « -oun » à la fin du mot.',
  },
  {
    id: 3,
    slug: 'article-solaire',
    title: "L'article et les lettres solaires",
    subtitle: 'Pourquoi on écrit al- mais on dit aṣ-',
    glyphs: ['ص', 'م'],
    harakat: [],
    surah: 112,
    surahLabel: 'Al-Ikhlâṣ',
    ayahs: ['112:1', '112:2'],
    takeaway: "Devant une lettre solaire comme ص, le ل de l'article الـ s'écrit mais ne se prononce pas : الصَّمَدُ se lit aṣ-ṣamadu.",
  },
  {
    id: 4,
    slug: 'sourate-complete',
    title: 'La sourate entière',
    subtitle: '14 signes sur 28',
    glyphs: ['ي', 'ك', 'ف', 'ن'],
    // La kasra apparaît ici pour la première fois, dans يَلِدْ.
    harakat: ['kasra'],
    surah: 112,
    surahLabel: 'Al-Ikhlâṣ',
    ayahs: ['112:1', '112:2', '112:3', '112:4'],
    takeaway: "Tu lis Al-Ikhlâṣ intégralement avec la moitié de l'alphabet. La kasra ِ se place SOUS la lettre et donne le son « i ».",
  },
  {
    id: 5,
    slug: 'basmala',
    title: 'La Basmala',
    subtitle: "Trois lettres, et trois versets d'Al-Fâtiḥa",
    glyphs: ['ب', 'س', 'ر'],
    harakat: ['alifSuscrit'],
    surah: 1,
    surahLabel: 'Al-Fâtiḥa',
    ayahs: ['1:1', '1:2', '1:3', '1:4'],
    takeaway: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ — quatre kasras de suite en fin de mot : la préposition بِ, puis l'annexion, imposent ce cas à toute la chaîne.",
  },
  {
    id: 6,
    slug: 'louange-adoration',
    title: "La louange et l'adoration",
    subtitle: "Le ʿayn ouvre la moitié de la sourate",
    glyphs: ['ع', 'ت', 'إ'],
    harakat: [],
    surah: 1,
    surahLabel: 'Al-Fâtiḥa',
    ayahs: ['1:1', '1:2', '1:3', '1:4', '1:5'],
    takeaway: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ. Le ع est le son le plus difficile pour un francophone : il vient du fond de la gorge, il ne s'écrit avec aucune lettre française.",
  },
  {
    id: 7,
    slug: 'fatiha-complete',
    title: 'Al-Fâtiḥa en entier',
    subtitle: '22 lettres sur 28',
    glyphs: ['ط', 'ذ', 'غ', 'ض'],
    harakat: [],
    surah: 1,
    surahLabel: 'Al-Fâtiḥa',
    ayahs: ['1:1', '1:2', '1:3', '1:4', '1:5', '1:6', '1:7'],
    takeaway: "Tu lis la sourate que tu récites à chaque prière. Il ne reste que six lettres à découvrir : ث ج خ ز ش ظ — les plus rares du Coran.",
  },
]

/** Tous les versets support, indexés par clé « sourate:verset ». */
const AYAH_REGISTRY: Record<string, LessonAyah> = Object.fromEntries(
  [...SURAH_IKHLAS, ...SURAH_FATIHA].map((a) => [ayahKey(a.surah, a.ayah), a])
)

export function getAyahByKey(key: string): LessonAyah | undefined {
  return AYAH_REGISTRY[key]
}

/** Les sourates travaillées, dans l'ordre où les paliers les abordent. */
export const LESSON_SURAHS: { surah: number; label: string; ayahs: LessonAyah[] }[] = [
  { surah: 112, label: 'Al-Ikhlâṣ', ayahs: SURAH_IKHLAS },
  { surah: 1, label: 'Al-Fâtiḥa', ayahs: SURAH_FATIHA },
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

export function readabilityAt(palierId: number, surah: number): AyahReadability[] {
  const acquired = acquiredGlyphs(palierId)
  const entry = LESSON_SURAHS.find((s) => s.surah === surah)
  if (!entry) return []
  return entry.ayahs.map((ayah) => {
    const readable = ayah.words.filter((w) => isWordReadable(w.arabic, acquired)).length
    return {
      ayah,
      readableWords: readable,
      totalWords: ayah.words.length,
      fullyReadable: readable === ayah.words.length,
    }
  })
}

/** Part d'une sourate lisible à la fin d'un palier, en pourcentage de mots. */
export function surahProgress(palierId: number, surah: number): number {
  const rows = readabilityAt(palierId, surah)
  if (rows.length === 0) return 0
  const readable = rows.reduce((n, r) => n + r.readableWords, 0)
  const total = rows.reduce((n, r) => n + r.totalWords, 0)
  return Math.round((readable / total) * 100)
}

/**
 * Dernier palier consacré à une sourate. Sert à savoir, sur la page de liste,
 * si une sourate est encore à venir ou déjà terminée.
 */
export function lastPalierOf(surah: number): number {
  return PALIERS.filter((p) => p.surah === surah).reduce((m, p) => Math.max(m, p.id), 0)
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
  alifSuscrit: { sign: 'ٰ', name: 'alif suscrit', hint: 'un alif écrit en petit : il allonge en « ā », comme dans الرَّحْمَٰن' },
}
