'use client'

import Link from 'next/link'
import { useDailyProgress } from '@/lib/useDailyProgress'
import type { Lang } from '@/lib/i18n/translations'
import type { Values } from '@/lib/dailyCounters'

const labels = {
  fr: ['Passages', 'Répétitions', 'Synchronisation en attente'],
  en: ['Passages', 'Repetitions', 'Sync pending'],
  es: ['Pasajes', 'Repeticiones', 'Sincronización pendiente'],
  id: ['Bacaan', 'Pengulangan', 'Menunggu sinkronisasi'],
  zh: ['段落', '诵读次数', '等待同步'],
}

export type Goal = { key: string, targets: number[] }

function totals(goals: Goal[], values: Values) {
  let done = 0, count = 0, total = 0
  for (const { key, targets } of goals) {
    let complete = true
    for (const [index, target] of targets.entries()) {
      const limit = values[key + '-short'] === 1 ? 1 : target
      const field = key.includes('-') ? `${key}-${index}-${limit}` : key
      const current = Math.min(values[field] ?? 0, limit)
      if (current < limit) complete = false
      count += current
      total += limit
    }
    if (complete) done++
  }
  return { done, count, total }
}

export function HomeProgress({ lang, name, reader, goals }: {
  lang: Lang
  name: string
  reader: string
  goals: { items: Goal[], scope: string }
}) {
  const { values, ready, syncStatus } = useDailyProgress(goals.scope)
  const text = labels[lang]
  const { count, total, done } = totals(goals.items, values)
  return <>
    <Link href={reader} aria-label={name + ' · ' + text[0] + ' ' + done + '/' + goals.items.length}
      className="block rounded-lg bg-amber-100 px-3 py-3 text-sm font-semibold tabular-nums text-amber-950 hover:brightness-105">
      <span className="flex items-center justify-between gap-1">
        <span>{text[0]} {ready ? done + '/' + goals.items.length : '…'}</span>
        <span aria-hidden>→</span>
      </span>
      <span className="my-2 block h-1.5 overflow-hidden rounded-full bg-amber-200" aria-hidden>
        <span className="block h-full rounded-full bg-amber-700" style={{ width: ready && total ? (100 * count / total) + '%' : 0 }} />
      </span>
      <span className="block text-xs font-normal">{text[1]} {ready ? count + '/' + total : '…'}</span>
    </Link>
    {syncStatus === 'offline' && <p className="mt-1 text-center text-xs text-gold-200">{text[2]}</p>}
  </>
}
