// Occhio di Casa - tiene l'app sul telefono per usarla anche senza internet
const CACHE = 'odc-v2';
const FILE = ['./', './index.html'];
const LIBRERIE = [
  'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js',
  'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js'
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(FILE);
    for (const u of LIBRERIE) { try { await c.add(u); } catch {} }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const nostro = url.origin === location.origin || LIBRERIE.includes(req.url);
  if (!nostro) return;
  // prima prova internet (così gli aggiornamenti arrivano), se manca usa la copia salvata
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const r = await fetch(req);
      if (r.ok) c.put(req, r.clone());
      return r;
    } catch {
      return (await c.match(req, { ignoreSearch: true })) ||
             (req.mode === 'navigate' ? await c.match('./index.html') : Response.error());
    }
  })());
});
