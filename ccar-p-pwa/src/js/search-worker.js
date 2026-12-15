/* Full-text search over the gzip shards of the official docs.
   When the app passes a precomputed index (core/index.*.bin, built by tools/index-docs.mjs)
   the ranking is BM25 over postings and only the winning page ids travel back. Whenever the
   index is absent, fails to load, or a query token does not exist in its lexicon, it does
   exactly what it always did: substring-count every downloaded page, shard by shard. */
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

// ------------------------------------------------------------------ the index
// CUT: keep in sync with tools/index-docs.mjs: fold accents, lowercase, 3+ characters.
const fold = (s) => String(s).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const tokenise = (q) => fold(q).split(/[^a-z0-9]+/).filter((t) => t.length >= 3);

/** Reads and decodes the index: u32le header length, JSON header, varint postings. */
async function readIndex(url) {
  const response = (await caches.match(url)) ?? (await fetch(url));
  if (!response.ok) throw new Error(url);
  const bytes = new Uint8Array(await response.arrayBuffer());
  let raw = bytes;
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    raw = new Uint8Array(await new Response(stream).arrayBuffer());
  }
  const headLen = new DataView(raw.buffer, raw.byteOffset, raw.byteLength).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(raw.subarray(4, 4 + headLen)));
  const lex = new Map();
  head.terms.split("\n").forEach((t, i) => lex.set(t, i));
  return { head, lex, postings: raw.subarray(4 + headLen) };
}
/** One posting list: doc indices in order plus their term frequency. */
function readList(postings, from, to) {
  const docs = [];
  const tf = new Map();
  let at = from;
  let doc = -1;
  while (at < to) {
    let gap = 0;
    let shift = 0;
    for (;;) { const b = postings[at++]; gap |= (b & 0x7f) << shift; if (!(b & 0x80)) break; shift += 7; }
    let f = 0;
    shift = 0;
    for (;;) { const b = postings[at++]; f |= (b & 0x7f) << shift; if (!(b & 0x80)) break; shift += 7; }
    doc += gap;
    docs.push(doc);
    tf.set(doc, f);
  }
  return { docs, tf };
}
/** BM25 over pages that contain every query token. Null when the lexicon cannot serve the query. */
function bm25(ix, query) {
  const terms = [...new Set(query)];
  if (!terms.length) return null;
  const { n, avg, ids, dl, offs } = ix.head;
  const lists = [];
  for (const t of terms) {
    const i = ix.lex.get(t);
    if (i === undefined) return null;
    lists.push(readList(ix.postings, i ? offs[i - 1] : 0, offs[i]));
  }
  const seen = new Uint16Array(n);
  for (const l of lists) for (const d of l.docs) seen[d] += 1;
  const hits = [];
  for (let d = 0; d < n; d++) {
    if (seen[d] !== lists.length) continue;
    let score = 0;
    for (const l of lists) {
      const df = l.docs.length;
      score += Math.log(1 + (n - df + 0.5) / (df + 0.5)) * ((l.tf.get(d) * 2.2) / (l.tf.get(d) + 1.2 * (0.25 + (0.75 * dl[d]) / (avg || 1))));
    }
    hits.push({ page: ids[d], n: Math.round(score * 100) });
  }
  hits.sort((a, b) => b.n - a.n);
  return hits;
}

let ixPromise = null;
const loadIndex = (url) => (ixPromise ??= readIndex(url).catch((e) => { ixPromise = null; throw e; }));

async function search({ id, terms, shards, index }) {
  if (index) {
    try {
      const hits = bm25(await loadIndex(index), tokenise(terms.join(" ")));
      if (hits) {
        postMessage({ id, hits, progress: 1, done: true, missing: 0, indexed: true });
        return;
      }
    } catch { /* anything wrong with the index: the scan below still answers */ }
  }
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
