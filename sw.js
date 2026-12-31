/* Borsello: service worker cache-first.
   A ogni nuova pubblicazione cambia VERSION: i telefoni scaricano la nuova copia e propongono "Aggiorna". */
const VERSION = '2.0.0';
const PREFIX = 'borsello-app-';
const CACHE = PREFIX + VERSION;
const FILES = ['./index.html', './manifest.json', './icon.svg', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', event => {
  /* cache: 'reload' evita di salvare una copia vecchia presa dalla cache HTTP */
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

/* La nuova versione prende il controllo solo quando la persona tocca "Aggiorna" */
self.addEventListener('message', event => {
  if (event.data === 'attiva') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(request.mode === 'navigate' ? './index.html' : request, { ignoreSearch: true });
    return hit || fetch(request);
  })());
});
