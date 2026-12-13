// Computador de bordo do Voyage: abre mesmo sem internet. Só guarda os arquivos do próprio app (o mapa vem da internet).
const APP = 'voyage-bordo-v1';
const FILES = ['./', 'index.html', 'manifest.json', 'leaflet.js', 'leaflet.css', 'icon-192.png', 'icon-512.png',
  'barlow-condensed-latin-500-normal.woff2', 'barlow-condensed-latin-700-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(APP).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('voyage-') && k !== APP).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r && r.ok) { const c = r.clone(); caches.open(APP).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
