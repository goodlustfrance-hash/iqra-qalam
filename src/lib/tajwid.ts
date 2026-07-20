const FATHA = '\u064E'   // َ
const KASRA = '\u0650'   // ِ
const DAMMA = '\u064F'   // ُ
const SUKUN = '\u0652'   // ْ
const SHADDA = '\u0651'  // ّ
const TANWEEN_FATH = '\u064B'  // ً
const TANWEEN_KASR = '\u064D'  // ٍ
const TANWEEN_DAMM = '\u064C'  // ٌ

const ALIF = 'ا'
const ALIF_MAKSURA = 'ى'
const WAW = 'و'
const YAA = 'ي'

const GHUNNAH_LETTERS = ['ن', 'م']
const QALQALAH_LETTERS = ['ق', 'ط', 'ب', 'ج', 'د']

export type TajwidRule = 'ghunnah' | 'qalqalah' | 'madd'

export interface TajwidSegment {
  text: string
  rule?: TajwidRule
}

const DIACRITICS = new Set([
  FATHA, KASRA, DAMMA, SUKUN, SHADDA,
  TANWEEN_FATH, TANWEEN_KASR, TANWEEN_DAMM,
])

function isDiacritic(c: string): boolean {
  return DIACRITICS.has(c)
}

export function annotateTajwid(text: string): TajwidSegment[] {
  const segs: TajwidSegment[] = []
  let i = 0

  while (i < text.length) {
    const c = text[i]
    const next = text[i + 1] || ''
    const prev = text[i - 1] || ''
    const prevPrev = text[i - 2] || ''

    // Skip if diacritic (handled by previous letter)
    if (isDiacritic(c)) {
      appendPlain(segs, c)
      i++
      continue
    }

    // Ghunnah: nun/meem + shadda
    if (GHUNNAH_LETTERS.includes(c) && next === SHADDA) {
      segs.push({ text: c + next, rule: 'ghunnah' })
      i += 2
      continue
    }

    // Qalqalah: letter + sukun (at end of word or middle)
    if (QALQALAH_LETTERS.includes(c) && next === SUKUN) {
      segs.push({ text: c + next, rule: 'qalqalah' })
      i += 2
      continue
    }

    // Madd asli (natural): ا preceded by fatha, و preceded by damma, ي preceded by kasra
    if (c === ALIF && prev === FATHA) {
      segs.push({ text: c, rule: 'madd' })
      i++
      continue
    }
    if (c === WAW && prev === DAMMA) {
      segs.push({ text: c, rule: 'madd' })
      i++
      continue
    }
    if (c === YAA && prev === KASRA) {
      segs.push({ text: c, rule: 'madd' })
      i++
      continue
    }
    if (c === ALIF_MAKSURA && prev === FATHA) {
      segs.push({ text: c, rule: 'madd' })
      i++
      continue
    }

    appendPlain(segs, c)
    i++
  }

  return segs
}

function appendPlain(segs: TajwidSegment[], text: string) {
  const last = segs[segs.length - 1]
  if (last && !last.rule) {
    last.text += text
  } else {
    segs.push({ text })
  }
}

export const TAJWID_COLORS: Record<TajwidRule, { light: string; dark: string; label: string }> = {
  ghunnah: {
    light: 'text-emerald-600',
    dark: 'dark:text-emerald-400',
    label: 'Ghunnah (nasalisation)',
  },
  qalqalah: {
    light: 'text-amber-600',
    dark: 'dark:text-amber-400',
    label: 'Qalqalah (rebond)',
  },
  madd: {
    light: 'text-rose-600',
    dark: 'dark:text-rose-400',
    label: 'Madd (prolongation)',
  },
}