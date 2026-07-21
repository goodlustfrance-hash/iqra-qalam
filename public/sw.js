const CACHE_VERSION = 'v4'
const CACHE_APP = `iqra-qalam-app-${CACHE_VERSION}`
const CACHE_API = `iqra-qalam-api-${CACHE_VERSION}`

const APP_SHELL = [
  '/',
  '/apprendre',
  '/coran',
  '/tajwid',
  '/qalam',
  '/search',
  '/logo.png',
  '/mosaic-bg.png',
  '/manifest.json',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_APP)
      .then((cache) => cache.addAll(APP_SHELL))
      .catch(() => {})
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => !k.endsWith(CACHE_VERSION)).map((k) => caches.delete(k))
      )
    )
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return

  const url = new URL(req.url)

  // Fichiers audio (récitateurs) : toujours en ligne, trop gros pour cache
  if (
    url.hostname.includes('islamic.network') ||
    url.hostname.includes('everyayah') ||
    url.hostname.includes('qurancdn')
  ) {
    return
  }

  // Nos routes API : network first, cache fallback
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(req).catch(() => caches.match(req).then((c) => c || new Response('', { status: 503 })))
    )
    return
  }

  // API alquran.cloud (données du Coran) : cache first + refresh en arrière-plan
  if (url.hostname === 'api.alquran.cloud') {
    event.respondWith(
      caches.open(CACHE_API).then((cache) =>
        cache.match(req).then((cached) => {
          const fetchPromise = fetch(req)
            .then((res) => { if (res.ok) cache.put(req, res.clone()); return res })
            .catch(() => cached)
          return cached || fetchPromise
        })
      )
    )
    return
  }

  // Pages et assets Next.js : cache first + refresh en arrière-plan
  event.respondWith(
    caches.open(CACHE_APP).then((cache) =>
      cache.match(req).then((cached) => {
        const fetchPromise = fetch(req)
          .then((res) => { if (res.ok && res.status < 400) cache.put(req, res.clone()); return res })
          .catch(() => cached || caches.match('/'))
        return cached || fetchPromise
      })
    )
  )
})