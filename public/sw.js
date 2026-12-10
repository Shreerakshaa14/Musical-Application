const CACHE = 'bmc-v1'
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com']

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

const save = (key, response) => {
  if (response && (response.ok || response.type === 'opaque')) {
    const copy = response.clone()
    caches.open(CACHE).then((cache) => cache.put(key, copy))
  }
  return response
}

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)

  // Pages: try the network first so updates show up; use the saved copy when offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => save('/index.html', res))
        .catch(() => caches.match('/index.html'))
    )
    return
  }

  // App files and fonts: use the saved copy when there is one
  if (url.origin === self.location.origin || FONT_HOSTS.includes(url.hostname)) {
    event.respondWith(caches.match(request).then((hit) => hit || fetch(request).then((res) => save(request, res))))
  }
})