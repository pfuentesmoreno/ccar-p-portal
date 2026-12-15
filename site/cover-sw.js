/* Service worker of the cover page, so the installed app opens without a connection.
   It is registered with the scope "index.html" on purpose: with "./" it would also control metro/ and portal/
   until their own workers start, and Metro would take that change for an update and reload.
   Each deploy stamps VERSION with the commit SHA (see .github/workflows/pages.yml). */
const PREFIX = "ccar-cover-";
const VERSION = "ccar-cover-v1";
const FILES = ["index.html", "star.png", "portal/fonts/poppins-500.woff2", "portal/fonts/poppins-600.woff2"];

async function precache() {
  const cache = await caches.open(VERSION);
  await cache.addAll(FILES.map((url) => new Request(url, { cache: "reload" })));
}
async function dropOldCovers() {
  const names = await caches.keys();
  await Promise.all(names.filter((n) => n.startsWith(PREFIX) && n !== VERSION).map((n) => caches.delete(n)));
}
async function answer(request) {
  const cache = await caches.open(VERSION);
  return (await cache.match(request, { ignoreSearch: true })) ?? fetch(request);
}

self.addEventListener("install", (event) => event.waitUntil(precache()));
self.addEventListener("activate", (event) => event.waitUntil(dropOldCovers()));
self.addEventListener("fetch", (event) => {
  if (event.request.method === "GET") event.respondWith(answer(event.request));
});
