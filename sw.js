// Nieuwe versie uitbrengen: verhoog dit nummer. Zonder wijziging in dit bestand vindt "Zoek update" niets.
const C = 'flip7-v4';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(C)
    // cache:'reload' slaat de HTTP-cache over, anders kan een oude index.html in de nieuwe versie belanden
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting())
));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
// cache-first; ook Google Fonts komen zo in de cache, zodat de app offline zijn lettertypes houdt
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    const copy = res.clone();
    caches.open(C).then(c => c.put(e.request, copy));
    return res;
  })));
});
