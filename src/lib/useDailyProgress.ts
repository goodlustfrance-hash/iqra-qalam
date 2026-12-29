'use client'

import { useCallback, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { applyChange, unifiedCounts, localDay, type Change, type Values } from './dailyCounters'

type Snapshot = {
  day: string
  generation?: number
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
type Book = 'citadelle' | 'mathourat'
const markers = new Map<string, number>()
function markerKey(key: string, day: string) {
  return key.replace(/:citadelle:\d+$/, ':citadelle') + ':reset:' + day
}
function generationFor(key: string, day: string) {
  const marker = markerKey(key, day)
  let generation = markers.get(marker) ?? 0
  try { generation = Math.max(generation, Number(localStorage.getItem(marker)) || 0) } catch {}
  return generation
}
function setGeneration(key: string, day: string, generation: number) {
  if (generation <= generationFor(key, day)) return
  const marker = markerKey(key, day)
  markers.set(marker, generation)
  try { localStorage.setItem(marker, String(generation)) } catch {}
  notify(marker, 'local')
}

export async function resetBook(book: Book, account?: string) {
  const day = localDay()
  const key = `iqra:daily:v1:${account ?? 'guest'}:${book}`
  let generation = generationFor(key,day) + 1
  if (account) {
    const response = await fetch('/api/daily-counters', {
      method:'POST', headers:{ 'Content-Type':'application/json' },
      body:JSON.stringify({account, day, scope:book, reset:true}),
      signal:AbortSignal.timeout(15000),
    })
    if (!response.ok) throw Error('Reset unavailable')
    generation = (await response.json()).generation
    if (!Number.isSafeInteger(generation) || generation < 1) throw Error('Invalid generation')
  }
  setGeneration(key,day,generation)
}

function read(key: string): Snapshot {
  const day = localDay()
  const generation = generationFor(key,day)
  let values: Values = {}
  try {
    const saved = temporary.get(key) ?? JSON.parse(localStorage.getItem(key) ?? 'null')
    if ((saved?.day === day || saved?.day === new Date().toDateString()) && (saved.generation ?? 0) === generation && saved.values &&
        typeof saved.values === 'object' && Object.values(saved.values).every(n => Number.isSafeInteger(n) && Number(n) >= 0)) {
      if (saved.device && Array.isArray(saved.changes)) return saved
      values = saved.values
    }
  } catch { /* Storage unavailable or invalid data. */ }
  const device = Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('')
  // Bring today's old local counters across only where the account has no value.
  const changes: Change[] = Object.entries(values).map(([field, value], i) => ({ field, value, seq: i + 1, mode: 'import' }))
  return { day, generation, values, device, seq: changes.length, changes, revision: 0 }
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
        body: JSON.stringify({ account, scope, day, device, changes, generation: sent.generation ?? 0 }),
        keepalive: true, signal: AbortSignal.timeout(15000),
      })
      if (!response.ok) throw new Error('Sync unavailable')
      const { values, seq, revision, generation = 0 } = await response.json()
      if (localDay() !== day) return
      if (generation > generationFor(key,day)) {
        setGeneration(key,day,generation)
        const fresh = read(key)
        save(key, { ...fresh, values, revision })
        notify(key,'synced')
        break
      }
      const current = read(key)
      if (generation < (current.generation ?? 0)) continue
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

export function useDailyProgress(scope: string) {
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
      if (event.key === markerKey(key,localDay())) refresh()
      if (!event.key || event.key === key) display(account ? (read(key).changes.length ? 'waiting' : 'synced') : 'local')
    }
    const onChange = (event: Event) => {
      const { detail } = event as CustomEvent
      if (detail.key === markerKey(key,localDay())) refresh()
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
    return unifiedCounts(snapshot.values)
  }, [key, account, scope])
  const ready = !!key && state.key === key
  return { values: ready ? unifiedCounts(state.values) : empty, update, ready, syncStatus: state.syncStatus }
}
