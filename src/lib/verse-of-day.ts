const TOTAL_AYAHS = 6236

export function getVerseOfDayNumber(date = new Date()): number {
  const dayIndex = Math.floor(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86400000
  )
  const hash = (dayIndex * 7919 + 1493) % TOTAL_AYAHS
  return hash + 1
}