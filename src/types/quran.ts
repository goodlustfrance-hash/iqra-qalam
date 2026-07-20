export interface Surah {
  number: number
  name: string
  englishName: string
  englishNameTranslation: string
  numberOfAyahs: number
  revelationType: 'Meccan' | 'Medinan'
}

export interface Ayah {
  number: number
  text: string
  numberInSurah: number
  juz: number
  page: number
  hizbQuarter: number
  sajda: boolean | { id: number; recommended: boolean; obligatory: boolean }
}

export interface SurahDetail extends Surah {
  ayahs: Ayah[]
}

export interface AyahWithTranslation {
  numberInSurah: number
  arabic: string
  translation: string
  phonetic?: string
  audioUrl?: string
}

export interface ApiResponse<T> {
  code: number
  status: string
  data: T
}

export interface SearchMatch {
  number: number
  text: string
  edition: {
    identifier: string
    language: string
    name: string
  }
  surah: Surah
  numberInSurah: number
}

export interface SearchResults {
  count: number
  matches: SearchMatch[]
}