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

// Existing daily records may contain two counts for a shared passage.
// An explicit unified count (including a reset to zero) always takes priority.
function previousCount(values: Values, field: string) {
  if (field in values) return values[field]
  if (!field.includes('reading')) return 0
  return Math.max(values[field.replace('reading','morning')] ?? 0, values[field.replace('reading','evening')] ?? 0)
}

export function unifiedCounts(values: Values) {
  const result = { ...values }
  for (const field of Object.keys(values)) {
    if (/^(morning|evening)\d+$|^\d+-(morning|evening)-/.test(field)) {
      const key = field.replace(/morning|evening/, 'reading')
      result[key] = previousCount(values,key)
    }
  }
  return result
}

export function applyChange(values: Values, op: Change) {
  const previous = previousCount(values,op.field)
  if (op.mode === 'import' && op.field in values) return
  // For increments, value is the ceiling for the selected formula.
  values[op.field] = op.mode === 'add' ? Math.min(previous + 1, op.value) : op.value
}

export function localDay(now = new Date()) {
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')].join('-')
}
