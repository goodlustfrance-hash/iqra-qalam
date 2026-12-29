type Step = { value: number, at: number }
export type Sheet = { at: number, text: string, ink: string }
export type QalamProgress = { stars: string[], steps: Record<string, Step>, pages?: Record<string, Sheet> }
export const maxInk = 16000
const freeId = /^f-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/
export function validPhrase(text: string) {
  return text.length <= 72 && /^[ء-غف-يً-ْٰٱـ ،؟!.]+$/.test(text) && /[ء-غف-ي]/.test(text) &&
    text.replace(/[ً-ْٰـ]/g, '').length <= 32
}

function validSheet(key: string, page: Sheet) {
  if (!page || !Number.isSafeInteger(page.at) || page.at <= 0 || page.at >= Date.now() + 86400000 ||
      typeof page.text !== 'string' || typeof page.ink !== 'string' || page.text.length > 72 ||
      page.ink.length > maxInk) return false
  if (key === 'draft') return !page.ink && /^[ء-غف-يً-ْٰٱـ ،؟!.]*$/.test(page.text)
  if (key === 'selected') return !page.ink && (!page.text || freeId.test(page.text))
  if (exerciseId.test(key) ? page.text !== '' : !freeId.test(key) || !(validPhrase(page.text) || (!page.text && !page.ink))) return false
  return !page.ink || page.ink.split('.').every(s =>
    s.length >= 7 && (s.length-3)%4 === 0 && /^[0-3](?:0[4-9]|[1-3]\d|40)[a-z0-9]+$/.test(s))
}
export const blankProgress = (): QalamProgress => ({ stars: [], steps: {} })
export const exerciseId = /^(?:[01]-(?:[0-9]|1[0-9]|2[0-7])|2-[0-9])$/

export function validProgress(input: unknown): input is QalamProgress {
  const data = input as QalamProgress
  if (!Array.isArray(data?.stars) || data.stars.length > 66 ||
      !data.stars.every(id => typeof id === 'string' && exerciseId.test(id)) ||
      !data.steps || typeof data.steps !== 'object' || Array.isArray(data.steps)) return false
  if (data.pages !== undefined && (!data.pages || typeof data.pages !== 'object' || Array.isArray(data.pages) ||
      !Object.entries(data.pages).every(([key,page]) => validSheet(key,page)))) return false
  return Object.entries(data.steps).every(([key, step]) => {
    const max = key === 'mode' ? 3 : key === 'letter' ? 27 : key === 'phrase' ? 9
      : exerciseId.test(key) && !key.startsWith('0-') ? 32 : -1
    return step && Number.isSafeInteger(step.value) && step.value >= 0 && step.value <= max &&
      Number.isSafeInteger(step.at) && step.at > 0 && step.at < Date.now() + 86400000
  })
}

// Stars are permanent. Each exercise can be resumed or replayed independently.
export function mergeProgress(a: QalamProgress, b: QalamProgress): QalamProgress {
  const stars = [...new Set([...a.stars, ...b.stars])].sort()
  const steps = { ...a.steps }
  for (const [key, step] of Object.entries(b.steps)) {
    const old = steps[key]
    if (!old || old.at < step.at || (old.at === step.at && old.value < step.value)) {
      steps[key] = { value: step.value, at: step.at }
    }
  }
  const pages = { ...a.pages }
  for (const [key, page] of Object.entries(b.pages ?? {})) {
    const old = pages[key]
    if (!old || old.at < page.at || (old.at === page.at &&
        (page.text < old.text || (page.text === old.text && page.ink < old.ink)))) {
      pages[key] = { at: page.at, text: page.text, ink: page.ink }
    }
  }
  return Object.keys(pages).length ? { stars, steps, pages } : { stars, steps }
}
