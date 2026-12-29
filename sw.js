// CHANGE THIS NUMBER EVERY TIME YOU PUBLISH A CHANGE.
// Phones only notice an update when it changes, e.g. '1.0.0' to '1.0.1'.
const VERSION = '1.1.0';

// Every file the app needs offline. Add new files here too.
const FILES = [
  './index.html',
  './styles.css',
  './app.js',
  './logic.js',
  './db.js',
  './data.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
];

// This only stores the app's own files. Your meals and lists are kept
// separately, in IndexedDB (see db.js), and nothing here touches them.
const PREFIX = 'meal-planner-files-';
const CACHE = PREFIX + VERSION;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    // Fetch everything first, so a dropped connection can't leave half an update.
    const responses = await Promise.all(FILES.map(async (file) => {
      const response = await fetch(`${file}?v=${VERSION}`, { cache: 'reload' });
      if (!response.ok) throw new Error(`${file}: ${response.status}`);
      return [file, response];
    }));
    const cache = await caches.open(CACHE);
    await Promise.all(responses.map(([file, response]) => cache.put(file, response)));
    // No skipWaiting here: the app asks before switching to the new version.
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'UPDATE') self.skipWaiting();
  if (event.data?.type === 'VERSION') event.ports[0]?.postMessage(VERSION);
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  const home = new URL('./', self.registration.scope).pathname;
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(home)) return;
  const isHome = request.mode === 'navigate' && (url.pathname === home || url.pathname === `${home}index.html`);
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(isHome ? './index.html' : request, { ignoreSearch: true });
    return saved || fetch(request);
  })());
});
