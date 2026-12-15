/* Builds the precomputed inverted index behind full-text search in the PWA.
   Source: the official docs markdown (ccar-p-portal/temario-oficial/md), one page per file,
   where the page id is the path relative to md/ minus the .md extension.

   Output (into ../dist):
     core/index.<hash>.bin   gzipped. Layout: u32le length of the JSON header, the header,
                             then the postings. Header: { v, n, avg, ids[], dl[], terms, offs[] }
                             where ids are the page ids sorted, dl the per-page token counts,
                             terms the sorted lexicon joined by "\n" and offs[i] the end offset
                             in the postings of term i's list (start is offs[i-1] or 0).
                             A list is varint pairs (docGap, tf), docGap counted from -1.
     core/search.json        tiny descriptor { v, index, bytes, terms, pages } so the app
                             can find the index file.

   The same tokeniser runs at build and query time: fold accents, lowercase, split on every
   non letter/digit, keep tokens of 3+ characters, no stemming. Every token of the corpus
   gets postings — BM25's idf already keeps common words from dominating the ranking — and
   a query token that is not in the lexicon makes the app fall back to the plain scan.

   Usage: node tools/index-docs.mjs [--portal <path>]   (standalone; build.mjs calls the API)
   Node 20+, no dependencies. */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";

export const MIN_LEN = 3;      // tokens shorter than this never reach the index (nor the query)

/** Accent-free lowercase, the same folding the app's norm() applies. */
const fold = (s) => String(s).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
/** The one tokeniser, used both when building and when asking: same cut on both sides. */
export const tokenise = (text) => fold(text).split(/[^a-z0-9]+/).filter((t) => t.length >= MIN_LEN);

/** Markdown carries bare URLs and image paths that add nothing but noise tokens. */
const wordsOf = (md) => tokenise(md.replace(/https?:\/\/\S+/g, " ").replace(/img\/\S+/g, " "));

function collectDocs(dir) {
  const out = [];
  const walk = (base, rel) => {
    for (const e of fs.readdirSync(base, { withFileTypes: true })) {
      const full = path.join(base, e.name);
      const id = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(full, id);
      else if (id.endsWith(".md")) out.push({ id: id.slice(0, -3), file: full });
    }
  };
  walk(dir, "");
  return out.sort((a, b) => (a.id < b.id ? -1 : 1)).map((d) => ({ id: d.id, text: fs.readFileSync(d.file, "utf8") }));
}

class Bytes {
  constructor(cap = 1 << 22) { this.b = new Uint8Array(cap); this.n = 0; }
  put(byte) {
    if (this.n === this.b.length) {
      const grown = new Uint8Array(this.b.length * 2);
      grown.set(this.b);
      this.b = grown;
    }
    this.b[this.n++] = byte;
  }
  varint(v) { while (v >= 0x80) { this.put((v & 0x7f) | 0x80); v >>>= 7; } this.put(v); }
  done() { return this.b.subarray(0, this.n); }
}

/**
 * Builds the index from a directory of markdown pages. Returns
 * { bin: Buffer (uncompressed), terms, pages, pairs } or null when there is nothing to index.
 */
export function buildIndexBuffer(mdDir) {
  if (!fs.existsSync(mdDir)) return null;
  const docs = collectDocs(mdDir);
  if (!docs.length) return null;
  const n = docs.length;

  const dict = new Map();  // term -> slot
  const docsOf = [];       // per slot: doc indices, in order
  const tfsOf = [];        // per slot: matching term frequency
  for (let i = 0; i < n; i++) {
    const counts = new Map();
    for (const t of wordsOf(docs[i].text)) counts.set(t, (counts.get(t) ?? 0) + 1);
    for (const [t, tf] of counts) {
      let slot = dict.get(t);
      if (slot === undefined) { slot = dict.size; dict.set(t, slot); docsOf.push([]); tfsOf.push([]); }
      docsOf[slot].push(i);
      tfsOf[slot].push(tf);
    }
  }

  const kept = [];
  for (const [t, slot] of dict) kept.push({ t, docs: docsOf[slot], tfs: tfsOf[slot] });
  kept.sort((a, b) => (a.t < b.t ? -1 : a.t > b.t ? 1 : 0));

  const w = new Bytes();
  const offs = [];               // end offset of each term's posting list
  const dl = new Uint32Array(n); // tokens per doc, counted after the stopword cut
  let pairs = 0;
  for (const { docs: list, tfs } of kept) {
    let prev = -1;
    for (let j = 0; j < list.length; j++) {
      w.varint(list[j] - prev);
      w.varint(tfs[j]);
      prev = list[j];
      dl[list[j]] += tfs[j];
      pairs += 1;
    }
    offs.push(w.n);
  }

  let total = 0;
  for (const v of dl) total += v;
  const header = JSON.stringify({
    v: 1, n, avg: Math.round((total / n) * 10) / 10,
    ids: docs.map((d) => d.id), dl: [...dl],
    terms: kept.map((e) => e.t).join("\n"), offs,
  });
  const head = Buffer.from(header, "utf8");
  const len = Buffer.alloc(4);
  len.writeUInt32LE(head.length, 0);
  return { bin: Buffer.concat([len, head, Buffer.from(w.done())]), terms: kept.length, pages: n, pairs };
}

function main() {
  const args = process.argv.slice(2);
  const argOf = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const PORTAL = path.resolve(ROOT, argOf("--portal", "../ccar-p-portal"));
  const mdDir = path.join(PORTAL, "temario-oficial", "md");
  if (!fs.existsSync(mdDir)) {
    console.warn(`Search index: skipped, no markdown source at ${path.relative(ROOT, mdDir)}`);
    return;
  }
  const built = buildIndexBuffer(mdDir);
  if (!built) {
    console.warn("Search index: skipped, no markdown pages to index");
    return;
  }
  const bin = gzipSync(built.bin, { level: 9 });
  const rel = `core/index.${createHash("sha256").update(bin).digest("hex").slice(0, 10)}.bin`;
  const target = path.join(ROOT, "dist", rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, bin);
  const desc = { v: 1, index: rel, bytes: bin.length, terms: built.terms, pages: built.pages };
  fs.writeFileSync(path.join(ROOT, "dist", "core", "search.json"), JSON.stringify(desc));
  console.log(`Search index: ${built.terms} terms over ${built.pages} pages, ${built.pairs} postings pairs, ${(bin.length / 1048576).toFixed(2)} MB gzipped -> ${rel}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) main();

