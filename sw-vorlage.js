// Vorlage für dist/sw.js – wird beim Build von vite.config.js befüllt. Nicht direkt verwenden.
const CACHE = 'eggstra-__VERSION__'
const DATEIEN = __DATEIEN__
const SCHRIFTEN = 'eggstra-schriften'

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== SCHRIFTEN).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)

  // Seitenaufrufe: erst Netz (aktuell), sonst gespeicherte Startseite (offline)
  if (req.mode === 'navigate' && url.origin === self.location.origin) {
    if (url.pathname.endsWith('.html')) return // Impressum/Datenschutz normal laden
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && !res.redirected) caches.open(CACHE).then((c) => c.put('/', res.clone()))
          return res
        })
        .catch(() => caches.match('/'))
    )
    return
  }

  // Eigene Dateien: aus dem Speicher, sonst Netz
  if (url.origin === self.location.origin) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req)))
    return
  }

  // Google Fonts: gespeichert ausliefern, im Hintergrund auffrischen
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(
      caches.open(SCHRIFTEN).then((c) =>
        c.match(req).then((hit) => {
          const netz = fetch(req)
            .then((res) => {
              c.put(req, res.clone())
              return res
            })
            .catch(() => hit)
          return hit || netz
        })
      )
    )
  }
  // alles andere (Newsletter-Widget, Shop) normal übers Netz
})
