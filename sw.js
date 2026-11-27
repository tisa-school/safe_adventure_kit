const CACHE = 'safe-adventure-kit-v1';
const assets = [
  './', './index.html', './style.css', './app.js', './manifest.webmanifest',
  './assets/alpine.webp', './assets/nunito.woff2', './assets/app-icon.png', './assets/app-icon-large.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(assets)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('safe-adventure-kit-') && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (request.mode === 'navigate') {
      try {
        return await fetch(request);
      } catch {
        return cache.match('./index.html');
      }
    }
    return (await cache.match(request)) || fetch(request);
  })());
});
