'use client'

import { useEffect, useRef, useState } from 'react'
import { blankProgress, exerciseId, mergeProgress, validProgress, type QalamProgress } from '@/lib/qalam-progress'

const legacy = 'iqra:qalam:practice:v1'
const guest = 'iqra:qalam:v2:guest'
type Status = 'loading' | 'local' | 'pending' | 'synced' | 'offline'

function read(key: string) {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (validProgress(data)) return data
  } catch {}
  return blankProgress()
}

function save(key: string, progress: QalamProgress) {
  try {
    localStorage.setItem(key, JSON.stringify(progress))
    return true
  } catch { return false }
}

export function useQalamProgress(account?: string, preview = false) {
  const key = account ? 'iqra:qalam:v2:user:' + account : guest
  const [progress, setProgress] = useState(blankProgress)
  const [status, setStatus] = useState<Status>('loading')
  const current = useRef(progress)
  const send = useRef(() => {})

  useEffect(() => {
    let active = true
    let running = false
    let queued = false
    let initial = read(key)
    try {
      const old = JSON.parse(localStorage.getItem(legacy) ?? '[]')
      if (Array.isArray(old)) {
        initial = mergeProgress(initial, {
          stars: old.filter(id => typeof id === 'string' && exerciseId.test(id)), steps: {},
        })
      }
    } catch {}
    // Import the unclaimed device progress just once, before removing its old keys.
    if (account) initial = mergeProgress(initial, read(guest))
    if (!preview && save(key, initial)) {
      try {
        localStorage.removeItem(legacy)
        if (account) localStorage.removeItem(guest)
      } catch {}
    }
    current.current = initial
    setProgress(initial)
    if (!account) setStatus('local')

    const confirmed: NonNullable<QalamProgress['pages']> = {}
    function upload() {
      const pages = Object.fromEntries(Object.entries(current.current.pages ?? {}).filter(([id, page]) => {
        const old = confirmed[id]
        return old?.at !== page.at || old.text !== page.text || old.ink !== page.ink
      }))
      const known = Object.fromEntries(Object.entries(confirmed).map(([id, page]) => [id, page.at]))
      const body = JSON.stringify(preview ? { account, preview } : { account, progress: { ...current.current, pages }, known })
      return fetch('/api/qalam-progress', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body, keepalive: new Blob([body]).size < 60000, signal: AbortSignal.timeout(12000),
      })
    }
    function flush() {
      if (queued && account) void upload().catch(() => {})
    }
    async function sync() {
      if (!account || !active) return
      if (running) { queued = true; return }
      running = true
      try {
        do {
          queued = false
          const res = await upload()
          if (!res.ok) throw new Error('Sync failed')
          const remote = await res.json()
          if (!active) return
          if (!validProgress(remote)) throw new Error('Invalid progress')
          Object.assign(confirmed, remote.pages)
          const merged = mergeProgress(mergeProgress(current.current, read(key)), remote)
          if (JSON.stringify(merged) !== JSON.stringify(current.current)) {
            current.current = merged
            if (!preview) save(key, merged)
            setProgress(merged)
          }
        } while (queued && active)
        if (active) setStatus('synced')
      } catch {
        if (active) setStatus('offline')
      } finally {
        running = false
      }
    }
    send.current = sync
    function refresh() { if (!document.hidden) void sync() }
    function storage(e: StorageEvent) {
      if (e.key !== key || !e.newValue) return
      current.current = mergeProgress(current.current, read(key))
      setProgress(current.current)
    }
    void sync()
    const timer = account ? window.setInterval(refresh, 10000) : undefined
    window.addEventListener('storage', storage)
    window.addEventListener('online', refresh)
    window.addEventListener('focus', refresh)
    window.addEventListener('pageshow', refresh)
    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      flush()
      active = false
      window.clearInterval(timer)
      window.removeEventListener('storage', storage)
      window.removeEventListener('online', refresh)
      window.removeEventListener('focus', refresh)
      window.removeEventListener('pageshow', refresh)
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [account, key, preview])

  function update(changes: Record<string, number>, star?: string,
    edits: Record<string, { text: string, ink?: string }> = {}) {
    const next = mergeProgress(current.current, read(key))
    if (star && !next.stars.includes(star)) next.stars.push(star)
    for (const [id, { text, ink = '' }] of Object.entries(edits)) {
      next.pages ??= {}
      next.pages[id] = { text, ink, at: Math.max(Date.now(), (next.pages[id]?.at ?? 0) + 1) }
    }
    for (const [field, value] of Object.entries(changes)) {
      next.steps[field] = { value, at: Math.max(Date.now(), (next.steps[field]?.at ?? 0) + 1) }
    }
    current.current = next
    save(key, next)
    setProgress(next)
    if (account) {
      setStatus('pending')
      send.current()
    }
  }
  return { ...progress, update, status }
}
