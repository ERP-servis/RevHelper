'use strict';
/* Service worker: síť má přednost, při výpadku se použije cache.
   Při každé změně souborů zvyš CACHE a verzi v patičce Nastavení (app.js). */
const CACHE = 'reviznik-v73';
const FILES = ['index.html', 'style.css', 'app.js', 'draw.js', 'schema.js', 'sw.js', 'manifest.webmanifest', 'apple-touch-icon-v2.png', 'icon-192-v2.png', 'icon-512-v2.png', 'logo-light.png', 'logo-dark.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then(hit => hit || caches.match('index.html')))
  );
});
