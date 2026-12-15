/* Search: study material instantly, official docs by title, and their full text in a worker. */
import { D, docsIndex, guides } from "./data.js";
import { $, debounce, each, esc, icon, norm, when } from "./ui.js";

const MAX = 12;
const MAX_DEEP = 40;
let entries = null;

async function buildEntries() {
  const g = await guides();
  const list = [];
  const add = (kind, title, href, text, l = "") => list.push({ kind, title, href, text, l, nt: norm(title), nx: norm(text) });
  for (const s of D.skills.values()) {
    add("Lección", `${s.short}: ${s.name}`, `#/l/${s.d}/${s.i}`, `${s.what} ${s.rule} ${D.study.lessons[s.name].md}`, s.d);
  }
  for (const r of D.study.reference) add("Fundamentos", r.title, `#/ref/${r.id}`, r.md, "F");
  for (const p of g.primera) {
    add("Primera lectura", p.title, `#/primera/${p.id}`, [p.gist, p.why, ...[p.ideas, p.dec, p.terms].flat(2)].join(" "), p.n || "F");
  }
  for (const m of g.modules) add("Curso", m.title, `#/curso/${m.id}`, m.md);
  for (const v of g.trucos.VOC) add("Vocabulario", v[0], "#/trucos", `${v[1]}. ${v[2]}`);
  for (const c of D.study.cards) add("Tarjeta", c[0], "#/tarjetas", c[1]);
  add("Resumen", "Resumen para aprobar", "#/resumen", g.resumen);
  return list;
}
const termsOf = (q) => norm(q).split(/\s+/).filter((t) => t.length > 1);

function snippet(text, terms) {
  const flat = text.replace(/[#*`>|{}]+/g, " ").replace(/\s+/g, " ");
  const at = norm(flat).indexOf(terms[0]);
  const from = Math.max(0, at - 60);
  return `${from ? "…" : ""}${flat.slice(from, from + 190)}${flat.length > from + 190 ? "…" : ""}`;
}
function mark(text, terms) {
  const any = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`)).join("|");
  return text.split(new RegExp(`(${any})`, "gi")).map((part, i) => (i % 2 ? `<mark>${esc(part)}</mark>` : esc(part))).join("");
}
function scoreOf(e, terms) {
  let total = 0;
  for (const t of terms) {
    const s = (e.nt.includes(t) ? 10 : 0) + (e.nx.includes(t) ? 1 : 0);
    if (!s) return 0;
    total += s;
  }
  return total;
}
const rank = (list, terms) =>
  list.map((e) => ({ e, s: scoreOf(e, terms) })).filter((x) => x.s).sort((a, b) => b.s - a.s).map((x) => x.e);

const hit = (terms) => (e) => `<li><a href="${e.href}"><small data-l="${e.l ?? ""}">${esc(e.kind)}</small><b>${mark(e.title, terms)}</b><span>${mark(snippet(e.text, terms), terms)}</span></a></li>`;
const section = (title, list, terms) => when(list.length, `<h2>${title} <small>${list.length}</small></h2><ul class="hits">${each(list.slice(0, MAX), hit(terms))}</ul>`);

// ------------------------------------------------------------------ full text
let worker = null;
let job = 0;

function deepHtml(found, data, terms) {
  const gaps = data.missing ? `. Faltan ${data.missing} bloques por descargar` : "";
  const status = data.done ? `${found.length} páginas${gaps}` : `Buscando… ${Math.round(data.progress * 100)} %`;
  return `<h2>Dentro de la documentación</h2><p class="muted" role="status">${status}</p><ul class="hits">${each(found.slice(0, MAX_DEEP), hit(terms))}</ul>`;
}
/** Scans every downloaded page. Results arrive shard by shard. */
function fullText(terms, nav) {
  worker ??= new Worker("js/search-worker.js");
  job += 1;
  const id = job;
  const found = [];
  $("#deep").innerHTML = `<p class="muted" role="status">Buscando en ${nav.pages.length} páginas…</p>`;
  worker.onmessage = ({ data }) => {
    const box = $("#deep");
    if (data.id !== id || !box) return;
    for (const r of data.hits) {
      const p = nav.byId.get(r.page);
      const inTitle = terms.every((t) => norm(p.t).includes(t));
      found.push({ kind: p.src, title: p.t, href: `#/doc/${p.id}`, text: r.text, n: r.n + (inTitle ? 1000 : 0) });
    }
    found.sort((a, b) => b.n - a.n);
    box.innerHTML = deepHtml(found, data, terms);
  };
  worker.postMessage({ id, terms, shards: nav.shards.map((s) => new URL(s, document.baseURI).href) });
}

async function show(q) {
  const terms = termsOf(q);
  if (!terms.length) { $("#found").innerHTML = ""; return; }
  entries ??= await buildEntries();
  const nav = await docsIndex();
  if ($("#sq")?.value.trim() !== q) return;
  const docs = nav.pages.map((p) => ({ kind: p.src, title: p.t, href: `#/doc/${p.id}`, text: p.d || p.h.join(" · "), nt: norm(p.t), nx: norm(`${p.d} ${p.h.join(" ")}`) }));
  const mine = rank(entries, terms);
  const official = rank(docs, terms);
  const none = mine.length || official.length ? "" : "<p>Sin resultados en títulos ni lecciones.</p>";
  $("#found").innerHTML = `${section("Tu material", mine, terms)}${section("Documentación oficial", official, terms)}${none}
    <div id="deep"><button class="btn" data-act="deep">${icon("search")} Buscar dentro de las ${nav.pages.length} páginas oficiales</button></div>`;
}

const later = debounce((value) => {
  history.replaceState(null, "", `#/buscar?q=${encodeURIComponent(value)}`);
  show(value);
}, 220);

export function search(_, query) {
  const q = query.get("q") ?? "";
  return {
    title: "Buscar", tab: "search",
    html: `<h1 class="sr">Buscar</h1><label class="bigsearch">${icon("search")}<input id="sq" type="search" data-input="type" value="${esc(q)}" placeholder="Lecciones, términos, documentación…" aria-label="Buscar en todo el temario" autocomplete="off" enterkeyhint="search"></label><div id="found"></div>`,
    mount(root) {
      $("#sq", root).focus();
      if (q) show(q);
    },
    actions: {
      type(el) { later(el.value.trim()); },
      async deep() { fullText(termsOf($("#sq").value), await docsIndex()); },
    },
  };
}
