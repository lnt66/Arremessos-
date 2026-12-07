// Deixa o app instalável e abrindo sem internet. Só guarda os arquivos do próprio app (não mexe na biblioteca do corpo).
const APP = 'arremessos-app-v4';
self.addEventListener('install', e => { e.waitUntil(caches.open(APP).then(c => c.addAll(['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== APP).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // internet fraca na quadra: espera a versão nova no máximo 2,5 s; depois abre a guardada no celular (a nova continua baixando e fica para a próxima vez)
  const net = fetch(e.request).then(r => { if (r && r.ok) { const c = r.clone(); caches.open(APP).then(x => x.put(e.request, c)); } return r; });
  const old = () => caches.match(e.request).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : undefined));
  e.respondWith(new Promise(res => {
    let done = false; const give = r => { if (!done && r) { done = true; res(r); } };
    const t = setTimeout(() => old().then(give), 2500);
    net.then(r => { clearTimeout(t); give(r); }).catch(() => { clearTimeout(t); old().then(r => r ? give(r) : give(Response.error())); });
  }));
});
