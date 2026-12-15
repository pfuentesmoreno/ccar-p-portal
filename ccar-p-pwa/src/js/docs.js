/* Official documentation reader. Some API pages weigh several MB, so pages are rendered in pieces. */
import { docMarkdown, docsIndex } from "./data.js";
import { decorate, richHtml } from "./md.js";
import { save, stamp, store } from "./store.js";
import { $, $$, each, esc, icon, norm, slug, when } from "./ui.js";

const CHUNK = 40_000;
const HUGE_ITEM = 24_000;
const SRC = { platform: "Platform", code: "Claude Code", mcp: "MCP", articles: "Engineering" };
const tagCount = (line, rx) => (line.match(rx) ?? []).length;

// ------------------------------------------------------------------ splitting
/** Groups lines into blocks that start at column 0, keeping fenced code and HTML containers whole. */
function blocksOf(md) {
  const out = [];
  let cur = [];
  let fence = "";
  let depth = 0;
  for (const line of md.split("\n")) {
    const open = !fence && depth === 0;
    const starts = open && /^\S/.test(line) && (cur.at(-1) === "" || /^([-*] |#)/.test(line));
    if (starts && cur.length) {
      out.push(cur.join("\n"));
      cur = [];
    }
    cur.push(line);
    const mark = /^\s*(`{3,}|~{3,})/.exec(line)?.[1] ?? "";
    if (mark && !fence) fence = mark;
    else if (mark && line.trim().startsWith(fence)) fence = "";
    if (!fence) depth = Math.max(0, depth + tagCount(line, /<(div|details|table)\b/g) - tagCount(line, /<\/(div|details|table)>/g));
  }
  if (cur.length) out.push(cur.join("\n"));
  return out;
}
/** Pieces of about CHUNK characters. A list item too big for one piece becomes a lazy fold. */
export function pieces(md) {
  if (md.length <= CHUNK * 1.5) return [{ md }];
  const out = [];
  let buf = "";
  const flush = () => {
    if (buf.trim()) out.push({ md: buf });
    buf = "";
  };
  for (const block of blocksOf(md)) {
    if (/^[-*] /.test(block) && block.length > HUGE_ITEM) {
      flush();
      const [head, ...rest] = block.split("\n");
      out.push({ head: head.slice(2), inner: rest.map((l) => l.replace(/^ {2}/, "")).join("\n") });
      continue;
    }
    if (buf.length + block.length > CHUNK) flush();
    buf += `${block}\n`;
  }
  flush();
  return out;
}

// ------------------------------------------------------------------ progressive rendering
function renderPiece(piece, used) {
  if (!piece.head) {
    const div = document.createElement("div");
    div.innerHTML = richHtml(piece.md);
    return div;
  }
  const fold = document.createElement("details");
  fold.className = "fold";
  fold.innerHTML = `<summary>${richHtml(piece.head)}</summary><div></div>`;
  fold.addEventListener("toggle", () => progressive(fold.lastElementChild, pieces(piece.inner), used), { once: true });
  return fold;
}
/** Renders pieces as the reader approaches them. Returns helpers to force more. */
function progressive(box, list, used) {
  const end = document.createElement("p");
  end.className = "muted more";
  box.append(end);
  let i = 0;
  const more = () => {
    if (i >= list.length) return false;
    const el = renderPiece(list[i], used);
    end.before(el);
    decorate(el, used);
    i += 1;
    end.textContent = i < list.length ? `Cargando… ${i} de ${list.length}` : "";
    return true;
  };
  const eye = new IntersectionObserver((seen) => {
    if (!seen.some((s) => s.isIntersecting)) return;
    eye.unobserve(end);
    if (more()) eye.observe(end); // observing again reports the new position at once
  }, { rootMargin: "1200px" });
  more();
  eye.observe(end);
  return { more, stop: () => eye.disconnect() };
}

// ------------------------------------------------------------------ anchors
/* Upstream docs sometimes link to an older heading slug, so a prefix match is accepted too. */
function findAnchor(root, anchor) {
  const want = slug(anchor);
  const heads = $$("h1,h2,h3,h4", root);
  return heads.find((h) => h.id === want) ?? heads.find((h) => h.id.startsWith(want));
}
function goTo(root, flow, anchor) {
  let target = findAnchor(root, anchor);
  while (!target && flow.more()) target = findAnchor(root, anchor);
  target?.scrollIntoView();
}
function tocHtml(md) {
  const prose = md.replace(/^(```|~~~)[\s\S]*?^\1/gm, "");
  const heads = [...prose.matchAll(/^(#{2,3}) (.+)$/gm)].slice(0, 80).map(([, level, raw]) => ({
    level: level.length, text: raw.replace(/[`*]/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1"),
  }));
  if (heads.length < 3) return "";
  return `<details class="toc"><summary>En esta página</summary><nav lang="en">${each(heads, (h) => `<a class="h${h.level}" href="#" data-act="anchor" data-id="${esc(slug(h.text))}">${esc(h.text)}</a>`)}</nav></details>`;
}

// ------------------------------------------------------------------ views
const NOT_FOUND = { title: "No encontrada", tab: "library", html: `<section class="done"><h1>Esta página no está en la copia</h1><p><a href="#/biblioteca">Volver a la biblioteca</a></p></section>` };
const missing = (page) => ({
  title: page.t, tab: "library",
  html: `<section class="done"><h1>Esta página no está en la maleta</h1><p class="lede">"${esc(page.t)}" aún no se ha descargado y ahora no hay conexión.</p><div class="row"><a class="btn pri" href="#/ajustes">Ver descargas</a><a class="btn" href="#/biblioteca">Biblioteca</a></div></section>`,
});
const readLabel = (on) => `${icon("check")} ${on ? "Leída" : "Marcar como leída"}`;
function pager(siblings, page) {
  const at = siblings.indexOf(page);
  const prev = siblings[at - 1];
  const next = siblings[at + 1];
  const back = prev ? `<a class="btn" href="#/doc/${esc(prev.id)}">${icon("back")} ${esc(prev.t)}</a>` : "<span></span>";
  const on = next ? `<a class="btn pri" href="#/doc/${esc(next.id)}">${esc(next.t)} ${icon("next")}</a>` : "";
  return `<nav class="pn" aria-label="Página anterior y siguiente">${back}${on}</nav>`;
}
function toggleDoc(id, el) {
  const on = !store.s.docs[id];
  if (on) { store.s.docs[id] = 1; stamp(3); } else delete store.s.docs[id];
  save();
  el.classList.toggle("ok", on);
  el.setAttribute("aria-pressed", String(on));
  el.innerHTML = readLabel(on);
}

export async function doc(parts, query) {
  const nav = await docsIndex();
  const page = nav.byId.get(parts.join("/"));
  if (!page) return NOT_FOUND;
  let md;
  try { md = await docMarkdown(page, nav); } catch { return missing(page); }
  const on = Boolean(store.s.docs[page.id]);
  // The mirror repeats the page title as the first heading.
  md = md.replace(/^\s*# [^\n]+\n/, "");
  let flow = null;
  return {
    title: page.t, tab: "library", reading: true,
    html: `<article class="read doc" lang="en"><p class="crumb" lang="es"><a href="#/fuente/${page.src}">${SRC[page.src]}</a> ${esc(page.g.join(" · "))}</p><h1>${esc(page.t)}</h1>${when(page.d, `<p class="obj">${esc(page.d)}</p>`)}
      <div class="row" lang="es"><button class="btn${when(on, " ok")}" data-act="read" aria-pressed="${on}">${readLabel(on)}</button><a class="btn" href="${esc(page.u)}" target="_blank" rel="noopener">${icon("out")} Original</a></div>
      <div lang="es">${tocHtml(md)}</div><div class="prose" id="prose"></div>${pager(nav.pages.filter((p) => p.src === page.src), page)}</article>`,
    mount(root) {
      const box = $("#prose", root);
      flow = progressive(box, pieces(md), new Set());
      if (query.get("a")) goTo(box, flow, query.get("a"));
      return () => flow.stop();
    },
    actions: {
      anchor(el) { goTo($("#prose"), flow, el.dataset.id); },
      read(el) { toggleDoc(page.id, el); },
    },
  };
}

function treeOf(pages) {
  const root = { kids: new Map(), pages: [] };
  for (const p of pages) {
    let node = root;
    for (const g of p.g) {
      if (!node.kids.has(g)) node.kids.set(g, { kids: new Map(), pages: [] });
      node = node.kids.get(g);
    }
    node.pages.push(p);
  }
  return root;
}
const size = (n) => n.pages.length + [...n.kids.values()].reduce((a, k) => a + size(k), 0);
const pageLink = (p) => `<li class="${when(store.s.docs[p.id], "done")}"><a href="#/doc/${esc(p.id)}">${esc(p.t)}</a></li>`;
const linkList = (pages) => `<ul class="links">${each(pages, pageLink)}</ul>`;
function treeHtml(node, open) {
  const branch = ([name, kid]) => `<details class="branch"${when(open, " open")}><summary>${esc(name)} <small>${size(kid)}</small></summary>${treeHtml(kid, false)}</details>`;
  return `${node.pages.length ? linkList(node.pages) : ""}${each([...node.kids], branch)}`;
}
export async function source([src]) {
  const nav = await docsIndex();
  const meta = nav.sources.find((s) => s.key === src);
  if (!meta) return NOT_FOUND;
  const pages = nav.pages.filter((p) => p.src === src);
  const root = treeOf(pages);
  const whole = treeHtml(root, root.kids.size < 3);
  return {
    title: meta.title, tab: "library",
    html: `<header class="head"><h1>${esc(meta.title)}</h1><p class="lede">${pages.length} páginas · ${pages.filter((p) => store.s.docs[p.id]).length} leídas</p><label class="field">Filtrar por título <input type="search" data-input="filter" autocomplete="off"></label></header>
      <div id="tree" lang="en">${whole}</div>`,
    actions: {
      filter(el) {
        const q = norm(el.value.trim());
        const hits = pages.filter((p) => norm(p.t).includes(q)).slice(0, 150);
        const found = hits.length ? linkList(hits) : `<p lang="es">Ningún título coincide.</p>`;
        $("#tree").innerHTML = q ? found : whole;
      },
    },
  };
}
export async function pdfs() {
  const nav = await docsIndex();
  const item = (p) => `<li><a href="${esc(p.file)}" target="_blank" rel="noopener" lang="en">${esc(p.title)}</a></li>`;
  return {
    title: "PDF oficiales", tab: "library",
    html: `<header class="head"><h1>PDF oficiales</h1><p class="lede">Se abren en el visor de tu dispositivo.</p></header><ul class="links">${each(nav.pdfs, item)}</ul>`,
  };
}
