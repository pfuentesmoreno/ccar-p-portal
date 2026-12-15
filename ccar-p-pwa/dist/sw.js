/* Service worker. Two caches:
   - core-<version>: app shell, lessons, question bank and guides. Replaced as a unit on update.
   - luggage: docs, images, videos and PDFs. File names are stable or hashed, so they survive updates. */
const VERSION = "328f9ad180";
const CORE = ["./","core/bank.json","core/docs.bin","core/guides.json","core/index.c3f9c13238.bin","core/packs.json","core/search.json","core/study.json","css/app.css","fonts/hammersmith.woff2","fonts/overpass-italic.woff2","fonts/overpass-mono.woff2","fonts/overpass.woff2","icons/apple-touch.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","icons/star.png","js/app.js","js/backup.js","js/board.js","js/data.js","js/docs.js","js/exam.js","js/generator.js","js/glossary.js","js/home.js","js/learn.js","js/library.js","js/map.js","js/material.js","js/md.js","js/offline.js","js/progress.js","js/review.js","js/search-worker.js","js/search.js","js/settings.js","js/speech.js","js/store.js","js/theme.js","js/translate-worker.js","js/translate.js","js/ui.js","vendor/bergamot.js","vendor/marked.min.js","vendor/purify.min.js"];
const CORE_CACHE = `core-${VERSION}`;
const LUGGAGE = "luggage";
const LUGGAGE_PATH = /\/(packs|media|pdf)\//;

self.addEventListener("install", (event) => {
  const fresh = CORE.map((url) => new Request(url, { cache: "reload" }));
  event.waitUntil(caches.open(CORE_CACHE).then((c) => c.addAll(fresh)));
});

async function dropOldCores() {
  const names = await caches.keys();
  await Promise.all(names.filter((n) => n.startsWith("core-") && n !== CORE_CACHE).map((n) => caches.delete(n)));
  await self.clients.claim();
}
self.addEventListener("activate", (event) => event.waitUntil(dropOldCores()));

self.addEventListener("message", (event) => {
  if (event.data === "skip-waiting") self.skipWaiting();
});

/* Safari only plays video when byte ranges are honoured, also from the cache. */
async function partial(response, range) {
  const blob = await response.blob();
  const [, from, to] = /bytes=(\d*)-(\d*)/.exec(range) ?? [];
  const start = from ? Number(from) : Math.max(0, blob.size - Number(to));
  const end = from && to ? Math.min(Number(to), blob.size - 1) : blob.size - 1;
  if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${blob.size}` } });
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": response.headers.get("Content-Type") ?? "application/octet-stream",
      "Content-Range": `bytes ${start}-${end}/${blob.size}`,
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes",
    },
  });
}

async function fromLuggage(request) {
  const cache = await caches.open(LUGGAGE);
  const range = request.headers.get("range");
  const hit = await cache.match(request.url);
  if (hit) return range ? partial(hit, range) : hit;
  const response = await fetch(request);
  if (response.status === 200) await cache.put(request.url, response.clone());
  return response;
}

async function fromCore(request) {
  const cache = await caches.open(CORE_CACHE);
  const key = request.mode === "navigate" ? "./" : request;
  return (await cache.match(key, { ignoreSearch: true })) ?? fetch(request);
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  const isLuggage = LUGGAGE_PATH.test(url.pathname);
  event.respondWith(isLuggage ? fromLuggage(request) : fromCore(request));
});
