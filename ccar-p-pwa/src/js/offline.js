/* Luggage: downloads docs, images, videos and PDFs so everything works without coverage. */
import { packs } from "./data.js";
import { save, store } from "./store.js";

const CACHE = "luggage";
const WORKERS = 5;
const listeners = new Set();

export const bag = { ready: false, running: false, error: "", groups: [], done: 0, total: 0 };
export const supported = () => "caches" in globalThis && "serviceWorker" in navigator;
export const complete = () => bag.ready && bag.groups.every((g) => !g.left.length);
export function onBag(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
const emit = () => listeners.forEach((fn) => fn(bag));
const urlOf = (path) => new URL(path, document.baseURI).href;
const sizeOf = (files) => files.reduce((a, f) => a + f.size, 0);

function recount() {
  bag.done = bag.groups.reduce((a, g) => a + g.done, 0);
  bag.total = bag.groups.reduce((a, g) => a + g.total, 0);
  emit();
}

/** Compares what is stored with what this version needs, and drops files no longer used. */
export async function inspect() {
  if (!supported()) return;
  const cache = await caches.open(CACHE);
  const stored = new Set((await cache.keys()).map((r) => r.url));
  const wanted = new Set();
  bag.groups = (await packs()).map((g) => {
    const files = g.files.map(([path, size]) => ({ url: urlOf(path), size }));
    files.forEach((f) => wanted.add(f.url));
    const left = files.filter((f) => !stored.has(f.url));
    const total = sizeOf(files);
    return { id: g.id, title: g.title, left, total, done: total - sizeOf(left) };
  });
  await Promise.all([...stored].filter((url) => !wanted.has(url)).map((url) => cache.delete(url)));
  bag.ready = true;
  recount();
}

async function fetchInto(cache, file) {
  if (await cache.match(file.url)) return;
  const response = await fetch(file.url);
  if (response.status !== 200) throw new Error(`HTTP ${response.status}`);
  await cache.put(file.url, response);
}
function reason(e) {
  if (e.name === "QuotaExceededError") return "No queda espacio en el dispositivo.";
  return navigator.onLine ? "La descarga ha fallado. Vuelve a intentarlo." : "Sin conexión: seguirá cuando vuelvas a tenerla.";
}

export async function download() {
  if (bag.running || !supported()) return;
  if (!bag.ready) await inspect();
  bag.running = true;
  bag.error = "";
  emit();
  navigator.storage?.persist?.();
  const cache = await caches.open(CACHE);
  const queue = bag.groups.flatMap((g) => g.left.map((file) => ({ g, file })));
  const work = async () => {
    while (bag.running && queue.length) {
      const { g, file } = queue.shift();
      await fetchInto(cache, file);
      g.left = g.left.filter((f) => f !== file);
      g.done += file.size;
      recount();
    }
  };
  try { await Promise.all(Array.from({ length: WORKERS }, work)); } catch (e) { bag.error = reason(e); }
  bag.running = false;
  emit();
}
function stop() {
  bag.running = false;
  store.s.set.auto = false;
  save();
  emit();
}
export const pause = () => { stop(); };
export async function empty() {
  stop();
  await caches.delete(CACHE);
  await inspect();
}

/** Starts on its own unless the person paused it or the connection is metered. */
export async function autoDownload() {
  await inspect();
  const net = navigator.connection;
  const metered = net?.saveData || net?.type === "cellular";
  if (store.s.set.auto && navigator.onLine && !metered && !complete()) await download();
}
