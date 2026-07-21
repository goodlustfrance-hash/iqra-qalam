// Service worker minimal — PWA installable sans cache offline
const CACHE_VERSION = 'v5-minimal'

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
  )
  self.clients.claim()
})

// Pas de handler fetch = comportement navigateur par défaut (network only)