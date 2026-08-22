// Service worker minimal — PWA installable, sans cache offline.
//
// Le handler « fetch » ci-dessous n'est PAS décoratif : Samsung Internet (et
// plusieurs navigateurs Android) exigent un service worker qui écoute « fetch »
// pour installer le site en WebAPK. Sans lui, le navigateur retombe sur un APK
// « raccourci » hérité, dont le targetSdk est ancien — et Google Play Protect
// le bloque avec « Cette application a été conçue pour une version plus ancienne
// d'Android ». C'est ce qui empêchait l'installation.
const CACHE_VERSION = 'v6-navigation-passthrough'

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  // On ne prend en charge QUE la navigation. Laisser passer le reste est
  // délibéré : intercepter l'audio casserait les requêtes Range utilisées par
  // les récitations, et le cache offline avait déjà été retiré volontairement.
  if (event.request.mode !== 'navigate') return
  event.respondWith(fetch(event.request))
})
