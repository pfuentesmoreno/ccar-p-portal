// Service worker for the CCAR-P portal.
// Each deploy stamps VERSION with the commit SHA (see .github/workflows/pages.yml), so
// every release gets its own immutable cache: files are precached once and served from
// there, never refreshed in place. That keeps index.html, app.js and data/ from mixing
// releases. A new deploy => new sw.js => new install => waits until all windows of the app
// are closed => activates, takes over and deletes the old cache (so an update shows up the
// next time the installed app is opened from a cold start).
// All paths are relative so it works under any sub-path (e.g. https://host/ccar-p-portal/).
const PREFIX = 'ccarp-';          // only caches with this prefix belong to this app
const VERSION = 'ccarp-v1';
const PRECACHE = [
  './', 'index.html', 'app.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'icons/star.png',
  'fonts/poppins-500.woff2', 'fonts/poppins-600.woff2', 'fonts/poppins-700.woff2',
  'data/content.js', 'data/master.js',
  'data/l-d1.js', 'data/l-d2.js', 'data/l-d3a.js', 'data/l-d3b.js', 'data/l-d4.js', 'data/l-d5.js', 'data/l-d6d7.js', 'data/l-ref.js',
  'data/q-d1.js', 'data/q-d2.js', 'data/q-d3.js', 'data/q-d3b.js', 'data/q-d4.js', 'data/q-d5.js', 'data/q-d6.js', 'data/q-d7.js'
];

self.addEventListener('install', e => {
  // cache:'reload' skips the browser HTTP cache so the whole precache comes from one deploy.
  e.waitUntil(
    caches.open(VERSION)
      .then(c => c.addAll(PRECACHE.map(u => new Request(u, { cache: 'reload' }))))
    // No skipWaiting(): a new release waits until every open window of the app is closed,
    // so a page that is still loading can never receive files from two different releases.
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      // GitHub Pages projects of the same user share one origin, so never touch caches
      // that are not ours.
      .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Same origin: cache first (precached, immutable per release), network as fallback.
  if (url.origin === location.origin) {
    e.respondWith(caches.open(VERSION).then(async c => {
      const hit = await c.match(req, { ignoreSearch: true });
      if (hit) return hit;
      try { return await fetch(req); }
      catch (err) {
        if (req.mode === 'navigate') { const page = await c.match('index.html'); if (page) return page; }
        throw err;
      }
    }));
  }
});
