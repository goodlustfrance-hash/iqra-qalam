export type Values = Record<string, number>

// Start after the current item, then revisit any unfinished earlier items.
export function nextUnfinished<T>(items: T[], current: number, unfinished: (item: T, index: number) => boolean) {
  for (let offset = 1; offset < items.length; offset++) {
    const index = (current + offset) % items.length
    if (unfinished(items[index], index)) return index
  }
  return -1
}
export type Change = { seq: number, field: string, value: number, mode: 'set' | 'add' | 'import' }

export function applyChange(values: Values, op: Change) {
  const previous = values[op.field] ?? 0
  if (op.mode === 'import' && op.field in values) return
  // For increments, value is the ceiling for the selected formula.
  values[op.field] = op.mode === 'add' ? Math.min(previous + 1, op.value) : op.value
}

export function localDay(now = new Date()) {
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')].join('-')
}
