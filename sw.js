// Only cache resources belonging to this Zeichen release. The build stamps the URLs.
// The cache holds one complete release: the page is stored only at install, together
// with the scripts it names, so offline always starts a page whose scripts are there.
const VERSION = '14d82969f5';
const PREFIX = 'mw-zeichen-';
const CACHE = PREFIX + VERSION;
const FILES = ["./", "zeichen.css?v=dc4b7d7fab", "keys.js?v=4030c6cfdf", "search-data.js?v=3a126ae6c9", "zeichen.js?v=fc0a1a1a50", "tools.js?v=d4038ce766", "webfonts/inter-latin.woff2"];
const scope = new URL(self.registration.scope);
const assets = new Map(FILES.map(file => {
  const url = new URL(file, scope);
  return [url.pathname, url.href];
}));

self.addEventListener('install', event => {
  // No skipWaiting: open tabs keep the release they started with (their scripts load
  // the search data later); the new release takes over once they are closed.
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' })))));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => (key.startsWith(PREFIX) && key !== CACHE) || key.startsWith('mw-docs-') || key === 'd23828df9a')
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  const path = url.pathname === scope.pathname + 'index.html' ? scope.pathname : url.pathname;
  const key = assets.get(path);
  if (event.request.method !== 'GET' || url.origin !== scope.origin || !key) return;
  if (url.searchParams.has('v') && url.href !== key) {
    // A script of another release (a tab opened with newer HTML): any complete cache may have it.
    event.respondWith(fetch(event.request).catch(async () => await caches.match(event.request) || Response.error()));
    return;
  }
  const page = key === new URL('./', scope).href;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE).catch(() => null);
    let response;
    try {
      response = await fetch(event.request);
    } catch {
      return await cache?.match(key) || Response.error();
    }
    if (response.status >= 500) return await cache?.match(key) || response;
    // The page online may already belong to a newer release; caching it here would pair it
    // with this release's scripts. Versioned files and the font match this release.
    if (response.ok && cache && !page) {
      // A full cache must not turn a successful online response into an error.
      await cache.put(key, response.clone()).catch(() => {});
    }
    return response;
  })());
});
