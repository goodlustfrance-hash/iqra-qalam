'use client'

import Link from 'next/link'
import { useDailyProgress } from '@/lib/useDailyProgress'
import type { Lang } from '@/lib/i18n/translations'
import type { Values } from '@/lib/dailyCounters'

const labels = {
  fr: ['Matin', 'Soir', 'Passages', 'Répétitions', 'Sur la journée', 'Synchronisation en attente'],
  en: ['Morning', 'Evening', 'Passages', 'Repetitions', 'Daily', 'Sync pending'],
  es: ['Mañana', 'Tarde', 'Pasajes', 'Repeticiones', 'En el día', 'Sincronización pendiente'],
  id: ['Pagi', 'Petang', 'Bacaan', 'Pengulangan', 'Harian', 'Menunggu sinkronisasi'],
  zh: ['早晨', '傍晚', '段落', '诵读次数', '全天', '等待同步'],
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
  goals: { morning: Goal[], evening: Goal[], day?: Goal[], scope: string }
}) {
  const { values, ready, syncStatus } = useDailyProgress(goals.scope)
  const text = labels[lang]
  const daily = goals.day && totals(goals.day, values)
  return <>
    <div className="grid grid-cols-2 gap-2 text-center text-sm font-semibold">
      {(['morning', 'evening'] as const).map((period, i) => {
        const list = goals[period]
        const { count, total, done } = totals(list, values)
        const summary = ready ? `${text[2]} ${done}/${list.length} · ${text[3]} ${count}/${total}` : '…'
        return (
          <Link key={period} href={reader + (i ? '#reprendre-soir' : '#reprendre-matin')}
            aria-label={name + ' · ' + text[i] + ' · ' + summary}
            className={`rounded-lg px-2 py-2 tabular-nums transition hover:brightness-110 ${i ? 'bg-indigo-950 text-indigo-50 ring-1 ring-inset ring-indigo-400' : 'bg-amber-100 text-amber-950'}`}>
            <span className="flex items-center justify-center gap-1">
              <span aria-hidden className="text-lg">{i ? '☾' : '☀'}</span>{text[i]}{ready && done === list.length && ' ✓'}
            </span>
            <span className="block text-xs">{text[2]} {ready ? `${done}/${list.length}` : '…'}</span>
            <span className={`my-2 block h-1.5 overflow-hidden rounded-full ${i ? 'bg-indigo-800' : 'bg-amber-200'}`} aria-hidden>
              <span className={`block h-full rounded-full ${i ? 'bg-indigo-300' : 'bg-amber-700'}`}
                style={{ width: ready ? (100 * count / total) + '%' : 0 }} />
            </span>
            <span className="block text-xs font-normal">{text[3]} {ready ? `${count}/${total}` : '…'}</span>
          </Link>
        )
      })}
    </div>
    {daily ? <p className="mt-2 text-center text-xs text-parchment-100">
      {text[4]} · {text[3]} {ready ? `${daily.count}/${daily.total}` : '…'}
    </p> : <div aria-hidden className="hidden sm:block sm:h-6" />}
    {syncStatus === 'offline' && <p className="mt-1 text-center text-xs text-gold-200">{text[5]}</p>}
  </>
}
