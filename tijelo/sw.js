// Moje tijelo: radi bez interneta i prima CSV iz popisa za dijeljenje
const CACHE = 'tijelo-v2', SHARED = 'tijelo-shared';
const ASSETS = ['./', './index.html', './body-chart.js', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('tijelo-') && x !== CACHE && x !== SHARED).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method === 'POST' && u.pathname.endsWith('/share-target')) {
    e.respondWith((async () => {
      let ok = 'empty';
      try {
        const f = (await e.request.formData()).get('file');
        if (f && typeof f !== 'string') { await (await caches.open(SHARED)).put('./shared-file', new Response(await f.arrayBuffer())); ok = '1'; }
      } catch (x) {}
      return Response.redirect('./?shared=' + ok, 303);
    })());
    return;
  }
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.status === 200) { const c = r.clone(); caches.open(CACHE).then(x => x.put(u.pathname, c)); }
    return r;
  }).catch(async () => (await caches.match(u.pathname)) || (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())));
});
