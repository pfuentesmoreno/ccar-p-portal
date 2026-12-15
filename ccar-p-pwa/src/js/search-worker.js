/* Full-text search over the gzip shards of the official docs. */
let job = 0;

async function readShard(url) {
  const response = (await caches.match(url)) ?? (await fetch(url));
  if (!response.ok) throw new Error(url);
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return JSON.parse(new TextDecoder().decode(bytes));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).json();
}
function count(text, term) {
  let n = 0;
  let at = text.indexOf(term);
  while (at >= 0 && n < 50) {
    n += 1;
    at = text.indexOf(term, at + term.length);
  }
  return n;
}
function scan(pages, terms) {
  const hits = [];
  for (const [page, text] of Object.entries(pages)) {
    const low = text.toLowerCase();
    const counts = terms.map((t) => count(low, t));
    if (counts.includes(0)) continue;
    const at = Math.max(0, low.indexOf(terms[0]) - 80);
    hits.push({ page, n: Math.min(...counts), text: text.slice(at, at + 260) });
  }
  return hits;
}

async function search({ id, terms, shards }) {
  let missing = 0;
  for (const [i, url] of shards.entries()) {
    if (id !== job) return; // a newer search replaced this one
    let hits = [];
    try { hits = scan(await readShard(url), terms); } catch { missing += 1; }
    postMessage({ id, hits, progress: (i + 1) / shards.length, done: i === shards.length - 1, missing });
  }
}
globalThis.onmessage = ({ data }) => {
  job = data.id;
  search(data);
};
