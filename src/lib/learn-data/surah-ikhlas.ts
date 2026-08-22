/**
 * Sourate 112 — Al-Ikhlâṣ, découpée mot à mot.
 *
 * Embarquée en local plutôt que récupérée par l'API : c'est le texte support de
 * toute la progression par paliers, il doit s'afficher instantanément et hors
 * ligne. Quinze mots, le coût est nul.
 *
 * La glose est la traduction du mot SEUL, pas de la phrase — c'est ce qui permet
 * à l'apprenant de relier chaque bloc arabe à un sens avant de lire l'ensemble.
 */

export interface LessonWord {
  position: number
  arabic: string
  translit: string
  /** Sens du mot isolé, hors contexte. */
  gloss: string
}

export interface LessonAyah {
  surah: number
  ayah: number
  /** Numéro global dans le Coran (1–6236) — requis par le CDN de récitation. */
  globalNumber: number
  arabic: string
  translit: string
  /** Traduction fluide du verset entier. */
  translation: string
  words: LessonWord[]
}

const pad3 = (n: number) => String(n).padStart(3, '0')

/** Récitation mot à mot (même schéma que celui déjà utilisé par ArabicText). */
export function wordAudioUrl(surah: number, ayah: number, position: number): string {
  return `https://audio.qurancdn.com/wbw/${pad3(surah)}_${pad3(ayah)}_${pad3(position)}.mp3`
}

/** Récitation du verset entier — le CDN islamic.network indexe par numéro global. */
export function ayahAudioUrl(globalNumber: number, reciter = 'ar.alafasy'): string {
  const cdn = process.env.NEXT_PUBLIC_QURAN_AUDIO_CDN || 'https://cdn.islamic.network/quran/audio'
  return `${cdn}/128/${reciter}/${globalNumber}.mp3`
}

export const SURAH_IKHLAS: LessonAyah[] = [
  {
    surah: 112,
    ayah: 1,
    globalNumber: 6222,
    arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ',
    translit: 'qul huwa llāhu aḥad',
    translation: 'Dis : « Il est Allah, Unique. »',
    words: [
      { position: 1, arabic: 'قُلْ', translit: 'qul', gloss: 'Dis' },
      { position: 2, arabic: 'هُوَ', translit: 'huwa', gloss: 'Il / Lui' },
      { position: 3, arabic: 'اللَّهُ', translit: 'llāhu', gloss: 'Allah' },
      { position: 4, arabic: 'أَحَدٌ', translit: 'aḥadun', gloss: 'Unique' },
    ],
  },
  {
    surah: 112,
    ayah: 2,
    globalNumber: 6223,
    arabic: 'اللَّهُ الصَّمَدُ',
    translit: 'allāhu ṣ-ṣamad',
    translation: 'Allah, Celui vers qui l\'on se tourne.',
    words: [
      { position: 1, arabic: 'اللَّهُ', translit: 'allāhu', gloss: 'Allah' },
      { position: 2, arabic: 'الصَّمَدُ', translit: 'aṣ-ṣamadu', gloss: 'Celui vers qui l\'on se tourne' },
    ],
  },
  {
    surah: 112,
    ayah: 3,
    globalNumber: 6224,
    arabic: 'لَمْ يَلِدْ وَلَمْ يُولَدْ',
    translit: 'lam yalid wa-lam yūlad',
    translation: 'Il n\'a pas engendré et n\'a pas été engendré.',
    words: [
      { position: 1, arabic: 'لَمْ', translit: 'lam', gloss: 'ne… pas (passé)' },
      { position: 2, arabic: 'يَلِدْ', translit: 'yalid', gloss: 'Il engendre' },
      { position: 3, arabic: 'وَلَمْ', translit: 'wa-lam', gloss: 'et ne… pas' },
      { position: 4, arabic: 'يُولَدْ', translit: 'yūlad', gloss: 'Il est engendré' },
    ],
  },
  {
    surah: 112,
    ayah: 4,
    globalNumber: 6225,
    arabic: 'وَلَمْ يَكُن لَهُ كُفُوًا أَحَدٌ',
    translit: 'wa-lam yakun lahu kufuwan aḥad',
    translation: 'Et nul n\'est égal à Lui.',
    words: [
      { position: 1, arabic: 'وَلَمْ', translit: 'wa-lam', gloss: 'et ne… pas' },
      { position: 2, arabic: 'يَكُن', translit: 'yakun', gloss: 'il est' },
      { position: 3, arabic: 'لَهُ', translit: 'lahu', gloss: 'à Lui' },
      { position: 4, arabic: 'كُفُوًا', translit: 'kufuwan', gloss: 'égal, équivalent' },
      { position: 5, arabic: 'أَحَدٌ', translit: 'aḥadun', gloss: 'quiconque' },
    ],
  },
]

export function getAyah(ayah: number): LessonAyah | undefined {
  return SURAH_IKHLAS.find((a) => a.ayah === ayah)
}
