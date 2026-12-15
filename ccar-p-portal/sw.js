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
const FONTS = 'ccarp-fonts-v1';
const PRECACHE = [
  './', 'index.html', 'app.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png',
  'data/content.js', 'data/master.js',
  'data/l-d1.js', 'data/l-d2.js', 'data/l-d3a.js', 'data/l-d3b.js', 'data/l-d4.js', 'data/l-d5.js', 'data/l-d6d7.js', 'data/l-ref.js',
  'data/q-d1.js', 'data/q-d2.js', 'data/q-d3.js', 'data/q-d3b.js', 'data/q-d4.js', 'data/q-d5.js', 'data/q-d6.js', 'data/q-d7.js'
];

// Saves the fonts on install, so the first visit is enough to have them offline. Optional: the app
// falls back to system fonts, so a failure here must not block the install.
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Source+Serif+4:opsz,wght@8..60,600;8..60,700&display=swap';
async function saveFonts() {
  try {
    const cache = await caches.open(FONTS);
    if (await cache.match(FONT_CSS)) return;
    const css = await fetch(FONT_CSS);
    const latin = [...(await css.clone().text()).matchAll(/\/\* latin \*\/[^}]*?url\(([^)]+)\)/g)].map(m => m[1]);
    await cache.addAll([...new Set(latin)]);
    await cache.put(FONT_CSS, css);
  } catch (err) { console.warn('Fonts not saved:', err.message); }
}

self.addEventListener('install', e => {
  // cache:'reload' skips the browser HTTP cache so the whole precache comes from one deploy.
  e.waitUntil(
    caches.open(VERSION)
      .then(c => c.addAll(PRECACHE.map(u => new Request(u, { cache: 'reload' }))))
      .then(saveFonts)
    // No skipWaiting(): a new release waits until every open window of the app is closed,
    // so a page that is still loading can never receive files from two different releases.
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      // GitHub Pages projects of the same user share one origin, so never touch caches
      // that are not ours.
      .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== VERSION && k !== FONTS).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Google Fonts: cache on first use so the typography also works offline.
  // (Loaded by a no-cors <link>, so the responses are opaque and their status is unknown.)
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      const r = await fetch(req);
      if (r.ok || r.type === 'opaque') await c.put(req, r.clone());
      return r;
    }));
    return;
  }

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
