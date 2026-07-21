export const TRANSLATIONS = [
  // Français
  { id: 'fr.hamidullah', label: 'Français — Hamidullah', lang: 'fr' },
  // English
  { id: 'en.sahih', label: 'English — Sahih International', lang: 'en' },
  { id: 'en.pickthall', label: 'English — Pickthall', lang: 'en' },
  { id: 'en.yusufali', label: 'English — Yusuf Ali', lang: 'en' },
  { id: 'en.asad', label: 'English — Muhammad Asad', lang: 'en' },
  // Español
  { id: 'es.cortes', label: 'Español — Julio Cortés', lang: 'es' },
  // Bahasa Indonesia
  { id: 'id.indonesian', label: 'Bahasa Indonesia', lang: 'id' },
  // 中文
  { id: 'zh.jian', label: '中文 — 马坚 (Ma Jian)', lang: 'zh' },
] as const

type Reciter = {
  id: string
  label: string
  country: string
  cdn: 'islamic-network' | 'everyayah'
  everyayahPath?: string
}

export const RECITERS: readonly Reciter[] = [
  { id: 'ar.alafasy', label: 'Mishary Al-Afasy', country: 'Koweït', cdn: 'islamic-network' },
  { id: 'ar.ghamdi', label: 'Saad Al-Ghamdi', country: 'Arabie Saoudite', cdn: 'everyayah', everyayahPath: 'Ghamadi_40kbps' },
  { id: 'ar.sudais', label: 'Abdul Rahman Al-Sudais', country: 'Arabie Saoudite', cdn: 'everyayah', everyayahPath: 'Abdurrahmaan_As-Sudais_192kbps' },
  { id: 'ar.husary', label: 'Mahmoud Al-Husary', country: 'Égypte', cdn: 'islamic-network' },
  { id: 'ar.minshawi', label: 'Mohamed Al-Minshawi', country: 'Égypte', cdn: 'islamic-network' },
  { id: 'ar.hudhaify', label: 'Ali Al-Hudhaify', country: 'Arabie Saoudite', cdn: 'islamic-network' },
  { id: 'ar.mahermuaiqly', label: 'Maher Al-Muaiqly', country: 'Arabie Saoudite', cdn: 'islamic-network' },
  { id: 'ar.abdulbasit', label: 'Cheikh Abdul Basit Abdus Samad', country: 'Égypte', cdn: 'everyayah', everyayahPath: 'Abdul_Basit_Murattal_192kbps' },
] as const

export const DEFAULT_TRANSLATION = 'fr.hamidullah'
export const DEFAULT_RECITER = 'ar.alafasy'

export const LANG_TO_TRANSLATION: Record<string, string> = {
  fr: 'fr.hamidullah',
  en: 'en.sahih',
  es: 'es.cortes',
  id: 'id.indonesian',
  zh: 'zh.jian',
}

export function getTranslationForLang(lang: string): string {
  return LANG_TO_TRANSLATION[lang] || DEFAULT_TRANSLATION
}

export function buildAudioUrl(
  reciterId: string,
  globalAyahNumber: number,
  surahNumber: number,
  ayahInSurah: number
): string {
  const reciter = RECITERS.find((r) => r.id === reciterId)
  if (!reciter) {
    return `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${globalAyahNumber}.mp3`
  }
  if (reciter.cdn === 'everyayah' && reciter.everyayahPath) {
    const s = String(surahNumber).padStart(3, '0')
    const a = String(ayahInSurah).padStart(3, '0')
    return `https://everyayah.com/data/${reciter.everyayahPath}/${s}${a}.mp3`
  }
  return `https://cdn.islamic.network/quran/audio/128/${reciter.id}/${globalAyahNumber}.mp3`
}