// Gör att spelet fungerar utan internet. Nätet först, så att uppdateringar kommer fram direkt.
const CACHE = 'kattspelet-v1';
const FILER = ['./', 'manifest.webmanifest', 'ikon-192.png', 'ikon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILER)));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok) { const kopia = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, kopia))); }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
