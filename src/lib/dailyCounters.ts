export type Values = Record<string, number>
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
