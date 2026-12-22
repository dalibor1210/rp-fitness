// RP Analytics PWA Service Worker (v1.2 GitHub Pages)
const CACHE_NAME = 'rp-analytics-cache-v1-2';
const ASSETS = ['./', './index.html', './manifest.json', './icon.svg'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(res => { if (res && res.status === 200) { const cl = res.clone(); caches.open(CACHE_NAME).then(c => c.put(e.request, cl)); } return res; }).catch(() => caches.match(e.request).then(c => c || caches.match('./index.html'))));
});
