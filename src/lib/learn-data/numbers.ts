import type { VocabItem } from '@/components/VocabModule'

export const NUMBERS_0_10: VocabItem[] = [
  { arabic: 'صِفْر', transliteration: 'sifr', translation: '0 — Zéro' },
  { arabic: 'وَاحِد', transliteration: 'wāḥid', translation: '1 — Un' },
  { arabic: 'اِثْنَان', transliteration: 'ithnān', translation: '2 — Deux' },
  { arabic: 'ثَلَاثَة', transliteration: 'thalātha', translation: '3 — Trois' },
  { arabic: 'أَرْبَعَة', transliteration: 'arbaʿa', translation: '4 — Quatre' },
  { arabic: 'خَمْسَة', transliteration: 'khamsa', translation: '5 — Cinq' },
  { arabic: 'سِتَّة', transliteration: 'sitta', translation: '6 — Six' },
  { arabic: 'سَبْعَة', transliteration: 'sabʿa', translation: '7 — Sept' },
  { arabic: 'ثَمَانِيَة', transliteration: 'thamāniya', translation: '8 — Huit' },
  { arabic: 'تِسْعَة', transliteration: 'tisʿa', translation: '9 — Neuf' },
  { arabic: 'عَشَرَة', transliteration: 'ʿashara', translation: '10 — Dix' },
]

export const NUMBERS_11_20: VocabItem[] = [
  { arabic: 'أَحَدَ عَشَر', transliteration: 'aḥada ʿashar', translation: '11 — Onze' },
  { arabic: 'اِثْنَا عَشَر', transliteration: 'ithnā ʿashar', translation: '12 — Douze' },
  { arabic: 'ثَلَاثَةَ عَشَر', transliteration: 'thalāthata ʿashar', translation: '13 — Treize' },
  { arabic: 'أَرْبَعَةَ عَشَر', transliteration: 'arbaʿata ʿashar', translation: '14 — Quatorze' },
  { arabic: 'خَمْسَةَ عَشَر', transliteration: 'khamsata ʿashar', translation: '15 — Quinze' },
  { arabic: 'سِتَّةَ عَشَر', transliteration: 'sittata ʿashar', translation: '16 — Seize' },
  { arabic: 'سَبْعَةَ عَشَر', transliteration: 'sabʿata ʿashar', translation: '17 — Dix-sept' },
  { arabic: 'ثَمَانِيَةَ عَشَر', transliteration: 'thamāniyata ʿashar', translation: '18 — Dix-huit' },
  { arabic: 'تِسْعَةَ عَشَر', transliteration: 'tisʿata ʿashar', translation: '19 — Dix-neuf' },
  { arabic: 'عِشْرُون', transliteration: 'ʿishrūn', translation: '20 — Vingt' },
]

const UNITS_AR = ['وَاحِد', 'اِثْنَان', 'ثَلَاثَة', 'أَرْبَعَة', 'خَمْسَة', 'سِتَّة', 'سَبْعَة', 'ثَمَانِيَة', 'تِسْعَة']
const UNITS_TR = ['wāḥid', 'ithnān', 'thalātha', 'arbaʿa', 'khamsa', 'sitta', 'sabʿa', 'thamāniya', 'tisʿa']

const TENS_DATA = [
  { num: 20, ar: 'عِشْرُون', tr: 'ʿishrūn', fr: 'vingt' },
  { num: 30, ar: 'ثَلَاثُون', tr: 'thalāthūn', fr: 'trente' },
  { num: 40, ar: 'أَرْبَعُون', tr: 'arbaʿūn', fr: 'quarante' },
  { num: 50, ar: 'خَمْسُون', tr: 'khamsūn', fr: 'cinquante' },
  { num: 60, ar: 'سِتُّون', tr: 'sittūn', fr: 'soixante' },
  { num: 70, ar: 'سَبْعُون', tr: 'sabʿūn', fr: 'soixante-dix' },
  { num: 80, ar: 'ثَمَانُون', tr: 'thamānūn', fr: 'quatre-vingt' },
  { num: 90, ar: 'تِسْعُون', tr: 'tisʿūn', fr: 'quatre-vingt-dix' },
]

const TEEN_WORDS = ['dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf']
const UNIT_WORDS = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf']

function frCompound(tenBase: number, u: number): string {
  if (tenBase === 70) return `soixante-${TEEN_WORDS[u]}`
  if (tenBase === 90) return `quatre-vingt-${TEEN_WORDS[u]}`
  if (tenBase === 80) return `quatre-vingt-${UNIT_WORDS[u]}`
  const tensPart = TENS_DATA[(tenBase - 20) / 10].fr
  if (u === 1) return `${tensPart}-et-un`
  return `${tensPart}-${UNIT_WORDS[u]}`
}

function makeDecade(tenIdx: number): VocabItem[] {
  const ten = TENS_DATA[tenIdx]
  const items: VocabItem[] = []
  for (let u = 1; u <= 9; u++) {
    const num = ten.num + u
    items.push({
      arabic: `${UNITS_AR[u - 1]} وَ${ten.ar}`,
      transliteration: `${UNITS_TR[u - 1]} wa-${ten.tr}`,
      translation: `${num} — ${frCompound(ten.num, u)}`,
    })
  }
  const nextTen = TENS_DATA[tenIdx + 1]
  if (nextTen) {
    items.push({
      arabic: nextTen.ar,
      transliteration: nextTen.tr,
      translation: `${nextTen.num} — ${nextTen.fr}`,
    })
  }
  return items
}

export const NUMBERS_21_30 = makeDecade(0)
export const NUMBERS_31_40 = makeDecade(1)
export const NUMBERS_41_50 = makeDecade(2)
export const NUMBERS_51_60 = makeDecade(3)
export const NUMBERS_61_70 = makeDecade(4)
export const NUMBERS_71_80 = makeDecade(5)
export const NUMBERS_81_90 = makeDecade(6)
export const NUMBERS_91_100: VocabItem[] = [
  ...makeDecade(7),
  { arabic: 'مِائَة', transliteration: 'miʾa', translation: '100 — Cent' },
]

export const HUNDREDS: VocabItem[] = [
  { arabic: 'مِائَة', transliteration: 'miʾa', translation: '100 — Cent' },
  { arabic: 'مِائَة وَوَاحِد', transliteration: 'miʾa wa-wāḥid', translation: '101 — Cent un' },
  { arabic: 'مِائَة وَعَشَرَة', transliteration: 'miʾa wa-ʿashara', translation: '110 — Cent dix' },
  { arabic: 'مِائَة وَخَمْسُون', transliteration: 'miʾa wa-khamsūn', translation: '150 — Cent cinquante' },
  { arabic: 'مِائَتَان', transliteration: 'miʾatān', translation: '200 — Deux cents' },
  { arabic: 'مِائَتَان وَوَاحِد', transliteration: 'miʾatān wa-wāḥid', translation: '201 — Deux cent un' },
  { arabic: 'مِائَتَان وَخَمْسُون', transliteration: 'miʾatān wa-khamsūn', translation: '250 — Deux cent cinquante' },
  { arabic: 'ثَلَاثُمِائَة', transliteration: 'thalāthumiʾa', translation: '300 — Trois cents' },
  { arabic: 'أَرْبَعُمِائَة', transliteration: 'arbaʿumiʾa', translation: '400 — Quatre cents' },
  { arabic: 'خَمْسُمِائَة', transliteration: 'khamsumiʾa', translation: '500 — Cinq cents' },
  { arabic: 'سِتُّمِائَة', transliteration: 'sittumiʾa', translation: '600 — Six cents' },
  { arabic: 'سَبْعُمِائَة', transliteration: 'sabʿumiʾa', translation: '700 — Sept cents' },
  { arabic: 'ثَمَانُمِائَة', transliteration: 'thamānumiʾa', translation: '800 — Huit cents' },
  { arabic: 'تِسْعُمِائَة', transliteration: 'tisʿumiʾa', translation: '900 — Neuf cents' },
  { arabic: 'أَلْف', transliteration: 'alf', translation: '1000 — Mille' },
]
