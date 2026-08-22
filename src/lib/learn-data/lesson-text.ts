/**
 * Types et utilitaires partagés par les textes support de la progression.
 *
 * Ce module ne contient AUCUNE donnée de sourate : les fichiers de sourate
 * l'importent, et le registre est assemblé dans paliers.ts. Sans cette
 * séparation, sourate → registre → sourate formerait un cycle d'imports.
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

/** Clé canonique d'un verset, utilisée partout comme identifiant. */
export function ayahKey(surah: number, ayah: number): string {
  return `${surah}:${ayah}`
}

/** Récitation mot à mot (même schéma que celui déjà utilisé par ArabicText). */
export function wordAudioUrl(surah: number, ayah: number, position: number): string {
  return `https://audio.qurancdn.com/wbw/${pad3(surah)}_${pad3(ayah)}_${pad3(position)}.mp3`
}

/** Récitation du verset entier — le CDN islamic.network indexe par numéro global. */
export function ayahAudioUrl(globalNumber: number, reciter = 'ar.alafasy'): string {
  const cdn = process.env.NEXT_PUBLIC_QURAN_AUDIO_CDN || 'https://cdn.islamic.network/quran/audio'
  return `${cdn}/128/${reciter}/${globalNumber}.mp3`
}
