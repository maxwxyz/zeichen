// Only cache resources belonging to this Docs release. The build stamps the URLs.
const VERSION = '70e07dd002';
const PREFIX = 'mw-docs-';
const CACHE = PREFIX + VERSION;
const FILES = ["./", "docs.css?v=ce7f3a7f0a", "keys.js?v=4030c6cfdf", "search-data.js?v=1fa9fad6f6", "docs.js?v=0d48257c50", "tools.js?v=39afb6d5a5", "webfonts/inter-latin.woff2"];
const scope = new URL(self.registration.scope);
const assets = new Map(FILES.map(file => {
  const url = new URL(file, scope);
  return [url.pathname, url.href];
}));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => (key.startsWith(PREFIX) && key !== CACHE) || key === 'd23828df9a')
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  const path = url.pathname === scope.pathname + 'index.html' ? scope.pathname : url.pathname;
  const key = assets.get(path);
  if (event.request.method !== 'GET' || url.origin !== scope.origin || !key) return;
  if (url.searchParams.has('v') && url.href !== key) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE).catch(() => null);
    let response;
    try {
      response = await fetch(event.request);
    } catch {
      return await cache?.match(key) || Response.error();
    }
    if (response.status >= 500) return await cache?.match(key) || response;
    if (response.ok && cache) {
      // A full cache must not turn a successful online response into an error.
      await cache.put(key, response.clone()).catch(() => {});
    }
    return response;
  })());
});
