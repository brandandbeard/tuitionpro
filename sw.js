/* ═══ TuitionPro — Bulletproof Service Worker ═══ */
const APP_CACHE = 'tuitionpro-final-v2';

self.addEventListener('install', e => {
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== APP_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith('http')) return;
  e.respondWith(
    fetch(e.request)
      .then(response => {
        if (response.status === 200) {
          const responseClone = response.clone();
          caches.open(APP_CACHE).then(cache => cache.put(e.request, responseClone));
        }
        return response;
      })
      .catch(() => {
        if (e.request.mode === 'navigate') {
          return caches.match('index.html');
        }
        return new Response('Offline Content', { status: 503 });
      })
  );
});
