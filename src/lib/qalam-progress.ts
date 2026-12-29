type Step = { value: number, at: number }
export type QalamProgress = { stars: string[], steps: Record<string, Step> }
export const blankProgress = (): QalamProgress => ({ stars: [], steps: {} })
export const exerciseId = /^(?:[01]-(?:[0-9]|1[0-9]|2[0-7])|2-[0-9])$/

export function validProgress(input: unknown): input is QalamProgress {
  const data = input as QalamProgress
  if (!Array.isArray(data?.stars) || data.stars.length > 66 ||
      !data.stars.every(id => typeof id === 'string' && exerciseId.test(id)) ||
      !data.steps || typeof data.steps !== 'object' || Array.isArray(data.steps)) return false
  return Object.entries(data.steps).every(([key, step]) => {
    const max = key === 'mode' ? 2 : key === 'letter' ? 27 : key === 'phrase' ? 9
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
  return { stars, steps }
}
