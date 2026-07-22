import type {
  ApiResponse,
  Surah,
  SurahDetail,
  AyahWithTranslation,
  SearchResults,
} from '@/types/quran'
import { DEFAULT_TRANSLATION, DEFAULT_RECITER, buildAudioUrl } from './constants'

const API_BASE = process.env.NEXT_PUBLIC_QURAN_API || 'https://api.alquran.cloud/v1'

async function fetchApi<T>(endpoint: string): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    next: { revalidate: 3600 },
  })
  if (!res.ok) {
    throw new Error(`Quran API error: ${res.status}`)
  }
  const json: ApiResponse<T> = await res.json()
  return json.data
}

/**
 * Strip the bismillah prefix from verse 1 for surahs 2-8 and 10-114.
 * The alquran.cloud API prefixes it in the quran-uthmani edition.
 * Surah 1 (Al-Fatiha) has bismillah AS verse 1 — keep it.
 * Surah 9 (At-Tawbah) has no bismillah — nothing to strip.
 */
function stripBismillah(text: string, surahNumber: number, ayahInSurah: number): string {
  if (ayahInSurah !== 1 || surahNumber === 1 || surahNumber === 9) return text
  const trimmed = text.trimStart()
  if (!trimmed.startsWith('بِسْمِ')) return text
  for (const marker of ['ٱلرَّحِيمِ', 'الرَّحِيمِ']) {
    const idx = trimmed.indexOf(marker)
    if (idx !== -1 && idx < 60) {
      return trimmed.substring(idx + marker.length).trim()
    }
  }
  return text
}

export async function getAllSurahs(): Promise<Surah[]> {
  return fetchApi<Surah[]>('/surah')
}

export async function getSurahArabic(surahNumber: number): Promise<SurahDetail> {
  return fetchApi<SurahDetail>(`/surah/${surahNumber}/quran-uthmani`)
}

export async function getSurahTranslation(
  surahNumber: number,
  edition: string = DEFAULT_TRANSLATION
): Promise<SurahDetail> {
  return fetchApi<SurahDetail>(`/surah/${surahNumber}/${edition}`)
}

export async function getSurahWithTranslation(
  surahNumber: number,
  translation: string = DEFAULT_TRANSLATION,
  reciter: string = DEFAULT_RECITER
): Promise<{ surah: Surah; ayahs: AyahWithTranslation[] }> {
  const [arabic, trans, phonetic] = await Promise.all([
    getSurahArabic(surahNumber),
    getSurahTranslation(surahNumber, translation),
    getSurahTranslation(surahNumber, 'en.transliteration').catch(() => null),
  ])

  const ayahs: AyahWithTranslation[] = arabic.ayahs.map((a, i) => ({
    numberInSurah: a.numberInSurah,
    arabic: stripBismillah(a.text, surahNumber, a.numberInSurah),
    translation: trans.ayahs[i]?.text || '',
    phonetic: phonetic?.ayahs[i]?.text || '',
    audioUrl: buildAudioUrl(reciter, a.number, surahNumber, a.numberInSurah),
  }))

  const { ayahs: _drop, ...meta } = arabic
  return { surah: meta as Surah, ayahs }
}

export async function searchQuran(
  keyword: string,
  edition: string = DEFAULT_TRANSLATION
): Promise<SearchResults> {
  const encoded = encodeURIComponent(keyword)
  return fetchApi<SearchResults>(`/search/${encoded}/all/${edition}`)
}

export interface AyahDetail {
  arabic: string
  translation: string
  phonetic: string
  audioUrl: string
  surahName: string
  englishName: string
  englishNameTranslation: string
  surahNumber: number
  ayahNumber: number
}

interface RawAyah {
  text: string
  number: number
  numberInSurah: number
  surah: {
    number: number
    name: string
    englishName: string
    englishNameTranslation: string
  }
}

export async function getAyah(
  globalAyahNumber: number,
  translation: string = DEFAULT_TRANSLATION,
  reciter: string = DEFAULT_RECITER
): Promise<AyahDetail> {
  const [arabicData, transData, phonData] = await Promise.all([
    fetchApi<RawAyah>(`/ayah/${globalAyahNumber}/quran-uthmani`),
    fetchApi<RawAyah>(`/ayah/${globalAyahNumber}/${translation}`),
    fetchApi<RawAyah>(`/ayah/${globalAyahNumber}/en.transliteration`).catch(() => null),
  ])

  return {
    arabic: stripBismillah(arabicData.text, arabicData.surah.number, arabicData.numberInSurah),
    translation: transData.text,
    phonetic: phonData?.text || '',
    audioUrl: buildAudioUrl(
      reciter,
      arabicData.number,
      arabicData.surah.number,
      arabicData.numberInSurah
    ),
    surahName: arabicData.surah.name,
    englishName: arabicData.surah.englishName,
    englishNameTranslation: arabicData.surah.englishNameTranslation,
    surahNumber: arabicData.surah.number,
    ayahNumber: arabicData.numberInSurah,
  }
}