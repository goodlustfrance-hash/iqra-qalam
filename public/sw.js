const CACHE = 'iqra-qalam-v2'
const ASSETS = [
  '/',
  '/logo.png',
  '/mosaic-bg.png',
  '/manifest.json',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)

  // Ne pas mettre en cache : API, audio, TTS
  if (
    url.pathname.startsWith('/api/') ||
    url.hostname.includes('quran') ||
    url.hostname.includes('everyayah') ||
    url.hostname.includes('islamic.network')
  ) {
    return
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      return (
        cached ||
        fetch(event.request)
          .then((res) => {
            if (res.status === 200 && event.request.method === 'GET') {
              const clone = res.clone()
              caches.open(CACHE).then((cache) => cache.put(event.request, clone))
            }
            return res
          })
          .catch(() => caches.match('/'))
      )
    })
  )
})