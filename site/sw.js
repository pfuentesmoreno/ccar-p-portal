/* Clean-up worker. Metro CCAR-P was first published at the root of this site and now lives in metro/.
   Devices that opened it there still have its worker controlling every path below the root, portal/ included.
   This file replaces it: it drops the old caches, unregisters itself and reloads the open pages.
   Progress is in localStorage, which is shared by the whole origin, so it is kept. */
const ROOT = new URL("./", self.location.href).href;
const APPS = ["metro/", "portal/"].map((dir) => ROOT + dir);
const isOldCopy = (url) => url.startsWith(ROOT) && !APPS.some((app) => url.startsWith(app));

/** Metro uses the same cache names in both places, so only the entries saved from the root are deleted. */
async function cleanCache(name) {
  const cache = await caches.open(name);
  const requests = await cache.keys();
  const old = requests.filter((r) => isOldCopy(r.url));
  await Promise.all(old.map((r) => cache.delete(r)));
  if (old.length === requests.length) await caches.delete(name);
}
async function retire() {
  const names = (await caches.keys()).filter((n) => n === "luggage" || n.startsWith("core-"));
  await Promise.all(names.map(cleanCache));
  await self.clients.claim();
  const pages = await self.clients.matchAll({ type: "window" });
  await self.registration.unregister();
  await Promise.all(pages.map((page) => page.navigate(page.url)));
}

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(retire()));
