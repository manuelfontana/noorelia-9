/* Service worker: la pagina si apre anche senza rete dopo la prima visita.
   Strategia: risposta dalla cache se c'è, intanto si aggiorna dalla rete (stale-while-revalidate). */
'use strict';
const CACHE = 'covo-v2-1';
const ASSETS = [
  './', 'index.html', 'data/valute.js', 'js/engine.js', 'js/app.js',
  'i18n/it.js', 'i18n/en.js', 'i18n/es.js', 'i18n/fr.js', 'i18n/ar.js', 'i18n/zh.js',
  'fonts/b612mono-regular.woff2', 'fonts/b612mono-bold.woff2'
];
self.addEventListener('install', e => {
  // un file mancante non deve impedire l'installazione: si mette in cache ciò che c'è
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(ASSETS.map(a => c.add(a).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then(r => { if (r && r.ok) c.put(req, r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    const r = await net;
    return r || (req.mode === 'navigate' ? c.match('index.html') : Response.error());
  }));
});
