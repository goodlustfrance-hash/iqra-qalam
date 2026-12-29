'use client'

import { useCallback, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { applyChange, localDay, type Change, type Values } from './dailyCounters'

type Snapshot = {
  day: string
  values: Values
  device: string
  seq: number
  revision: number
  changes: Change[]
}
type Status = 'local' | 'waiting' | 'synced' | 'offline'
const temporary = new Map<string, Snapshot>()
const running = new Set<string>()
const eventName = 'iqra-progress'
const empty: Values = {}

function read(key: string): Snapshot {
  const day = localDay()
  let values: Values = {}
  try {
    const saved = temporary.get(key) ?? JSON.parse(localStorage.getItem(key) ?? 'null')
    if ((saved?.day === day || saved?.day === new Date().toDateString()) && saved.values &&
        typeof saved.values === 'object' && Object.values(saved.values).every(n => Number.isSafeInteger(n) && Number(n) >= 0)) {
      if (saved.device && Array.isArray(saved.changes)) return saved
      values = saved.values
    }
  } catch { /* Storage unavailable or invalid data. */ }
  const device = Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('')
  // Bring today's old local counters across only where the account has no value.
  const changes: Change[] = Object.entries(values).map(([field, value], i) => ({ field, value, seq: i + 1, mode: 'import' }))
  return { day, values, device, seq: changes.length, changes, revision: 0 }
}

function save(key: string, snapshot: Snapshot) {
  try {
    localStorage.setItem(key, JSON.stringify(snapshot))
    temporary.delete(key)
  } catch {
    temporary.set(key, snapshot)
  }
}

function notify(key: string, status: Status) {
  window.dispatchEvent(new CustomEvent(eventName, { detail: { key, status } }))
}

// Persist queued taps until acknowledged, even if the reader unmounts during a request.
async function sync(key: string, account: string, scope: string) {
  if (running.has(key)) return
  running.add(key)
  try {
    while (true) {
      const sent = read(key)
      const { day, device } = sent
      const changes = sent.changes.slice(0, 200)
      const response = await fetch('/api/daily-counters', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account, scope, day, device, changes }),
        keepalive: true, signal: AbortSignal.timeout(15000),
      })
      if (!response.ok) throw new Error('Sync unavailable')
      const { values, seq, revision } = await response.json()
      const current = read(key)
      if (current.day !== day || current.device !== device || revision < current.revision) return
      const pending = current.changes.filter(op => op.seq > seq)
      for (const op of pending) applyChange(values, op)
      const next = { ...current, values, changes: pending, revision }
      if (JSON.stringify(current) !== JSON.stringify(next)) save(key, next)
      notify(key, pending.length ? 'waiting' : 'synced')
      if (!pending.length) break
    }
  } catch {
    notify(key, 'offline')
  } finally {
    running.delete(key)
  }
}

export function useDailyProgress(scope: string, periodLinks = false) {
  const { data, status } = useSession()
  const account = data?.user?.id
  const key = status === 'loading' ? '' : `iqra:daily:v1:${account ?? 'guest'}:${scope}`
  const [state, setState] = useState({ key: '', values: empty, syncStatus: 'local' as Status })
  useEffect(() => {
    if (!key) return
    let timer: number
    const display = (syncStatus: Status) => setState({ key, values: read(key).values, syncStatus })
    const refresh = () => {
      window.clearTimeout(timer)
      const snapshot = read(key)
      save(key, snapshot)
      display(account ? 'waiting' : 'local')
      if (account) void sync(key, account, scope)
      const now = new Date()
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      timer = window.setTimeout(refresh, midnight.getTime() - now.getTime())
    }
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === key) display(account ? (read(key).changes.length ? 'waiting' : 'synced') : 'local')
    }
    const onChange = (event: Event) => {
      const { detail } = event as CustomEvent
      if (detail.key === key) display(detail.status)
    }
    const poll = window.setInterval(() => {
      if (account && !document.hidden) void sync(key, account, scope)
    }, 10000)
    window.addEventListener(eventName, onChange)
    window.addEventListener('storage', onStorage)
    window.addEventListener('focus', refresh)
    window.addEventListener('online', refresh)
    window.addEventListener('pageshow', refresh)
    document.addEventListener('visibilitychange', refresh)
    refresh()
    return () => {
      window.clearTimeout(timer)
      window.clearInterval(poll)
      window.removeEventListener(eventName, onChange)
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('focus', refresh)
      window.removeEventListener('online', refresh)
      window.removeEventListener('pageshow', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [key, account, scope])

  const update = useCallback((field: string, value: number, increment = false) => {
    if (!key) return
    const snapshot = read(key)
    const op: Change = { field, value, seq: ++snapshot.seq, mode: increment ? 'add' : 'set' }
    applyChange(snapshot.values, op)
    if (account) snapshot.changes.push(op)
    save(key, snapshot)
    notify(key, account ? 'waiting' : 'local')
    if (account) void sync(key, account, scope)
    return snapshot.values
  }, [key, account, scope])
  const ready = !!key && state.key === key
  useEffect(() => {
    if (!periodLinks || !ready) return
    const hash = window.location.hash
    if (hash === '#matin' || hash === '#soir') {
      update('evening', Number(hash === '#soir'))
      window.history.replaceState(window.history.state, '', location.pathname + location.search)
    }
  }, [periodLinks, ready, update])
  return { values: state.key === key ? state.values : empty, update, ready, syncStatus: state.syncStatus }
}

// Consume the home shortcut once. Later syncs and counter taps must never move the reader.
export function useResumeReading(
  progress: ReturnType<typeof useDailyProgress>,
  targetId: string | undefined,
  passageIndex?: number,
) {
  const { ready, syncStatus, update, values } = progress
  useEffect(() => {
    if (!ready || !targetId) return
    const hash = window.location.hash
    if (hash !== '#reprendre-matin' && hash !== '#reprendre-soir') return
    const evening = hash === '#reprendre-soir'
    if (!!values.evening !== evening) {
      update('evening', Number(evening))
      return
    }
    if (syncStatus === 'waiting') return
    const target = document.getElementById(targetId)
    if (!target) return
    window.history.replaceState(window.history.state, '', location.pathname + location.search)
    const position = evening ? 'eveningIndex' : 'morningIndex'
    if (passageIndex !== undefined && values[position] !== passageIndex) {
      update(position, passageIndex)
    }
    target.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [ready, syncStatus, values, update, targetId, passageIndex])
}
