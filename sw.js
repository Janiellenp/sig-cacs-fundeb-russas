const CACHE_NAME = 'sig-cacs-fundeb-v28';
const APP_FILES = [
  './',
  './index.html',
  './styles.css',
  './data.js',
  './app.js',
  './ai-document-quality.js',
  './ai.js',
  './ai-extraction.js',
  './reports.js',
  './assets/PAPEL-TIMBRADO-CMER-2026.png',
  './assets/SIOPE-5-BIMESTRE-2026.pdf',
  './manifest.webmanifest',
  './icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});

