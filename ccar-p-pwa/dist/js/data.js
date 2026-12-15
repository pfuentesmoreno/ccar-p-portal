/* Loads the study data. JSON parts come from the precached core; docs come from gzip shards. */
import { norm } from "./ui.js";

const memo = new Map();
const once = (key, load) => {
  if (!memo.has(key)) memo.set(key, load().catch((e) => { memo.delete(key); throw e; }));
  return memo.get(key);
};

async function get(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r;
}
/** Inflates a gzip file. Some hosts already do it, so the magic bytes decide. */
export async function inflate(response) {
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return new TextDecoder().decode(bytes);
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).text();
}

export const D = { study: null, bank: [], byId: new Map(), skills: new Map() };

export async function loadCore() {
  const [study, bank] = await Promise.all(["core/study.json", "core/bank.json"].map((u) => get(u).then((r) => r.json())));
  D.study = study;
  D.bank = bank;
  for (const q of bank) D.byId.set(q.id, q);
  for (const d of study.domains) {
    d.skills.forEach((s, i) => D.skills.set(s.name, { ...s, d: d.n, i: i + 1, domain: d }));
  }
}
export const guides = () => once("guides", () => get("core/guides.json").then((r) => r.json()));
export const packs = () => once("packs", () => get("core/packs.json").then((r) => r.json()));

export const docsIndex = () => once("docs", async () => {
  const nav = JSON.parse(await inflate(await get("core/docs.bin")));
  nav.byId = new Map(nav.pages.map((p) => [p.id, p]));
  nav.refs = new Map(nav.blueprint.flatMap((d) => d.skills.map((s) => [key(s.name), s.refs])));
  return nav;
});
const key = (name) => norm(name).replace(/[^a-z]/g, "");
export const refsFor = (nav, skill) => (nav.refs.get(key(skill)) ?? []).map((id) => nav.byId.get(id)).filter(Boolean);

const recent = [];
/** Markdown of one official page. Keeps the last few shards in memory. */
export async function docMarkdown(page, nav) {
  const url = nav.shards[page.k];
  let shard = recent.find((s) => s.url === url);
  if (!shard) {
    shard = { url, pages: JSON.parse(await inflate(await get(url))) };
    recent.unshift(shard);
    recent.length = Math.min(recent.length, 3);
  }
  return shard.pages[page.id];
}

export const domain = (n) => D.study.domains[n - 1];
export const lessonHref = (skill) => {
  const s = D.skills.get(skill);
  return s ? `#/l/${s.d}/${s.i}` : "#/lineas";
};
