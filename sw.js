// Hypertrophy Tracker - Offline PWA Service Worker (v51 GitHub Pages)
const CACHE_NAME = 'rp-hypertrophy-cache-v51-gh';
const SHARE_CACHE = 'rp-shared-file';
const ASSETS = ['./', './index.html', './analytics.html', './i18n.js', './body-chart.js', './recovery.js', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS).then(() =>
      cache.add('https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js').catch(() => {}))).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('rp-') && k !== CACHE_NAME && k !== SHARE_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // Datoteka podijeljena iz druge aplikacije (npr. RENPHO): spremi je i otvori Analytics
  if (event.request.method === 'POST' && new URL(event.request.url).pathname.endsWith('/share-target')) {
    event.respondWith((async () => {
      let state = 'empty';
      try {
        const file = (await event.request.formData()).get('file');
        if (file && typeof file !== 'string') {
          const cache = await caches.open(SHARE_CACHE);
          await cache.put('./shared-file', new Response(await file.arrayBuffer(), { headers: { 'x-name': encodeURIComponent(file.name || '') } }));
          state = '1';
        }
      } catch (e) {}
      return Response.redirect('./analytics.html?shared=' + state, 303);
    })());
    return;
  }
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true }).then((cached) => cached || (event.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
