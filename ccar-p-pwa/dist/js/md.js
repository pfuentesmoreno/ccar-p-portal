/* Markdown: a tiny renderer for the portal lessons and marked + DOMPurify for everything else. */
import { $$, each, esc, slug } from "./ui.js";

// ------------------------------------------------------------------ lessons (portal dialect)
const inline = (t) => esc(t).replace(/\{\{(.+?)\}\}/g, "<code>$1</code>").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
const cells = (row) => row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => inline(c.trim()));
const tag = (name) => (html) => `<${name}>${html}</${name}>`;

function table(rows) {
  const [head, ...body] = rows.filter((r) => !/^[\s|:-]+$/.test(r)).map(cells);
  const tr = (r) => `<tr>${each(r, tag("td"))}</tr>`;
  return `<div class="scroll"><table><thead><tr>${each(head, tag("th"))}</tr></thead><tbody>${each(body, tr)}</tbody></table></div>`;
}
const listOf = (name, rx) => (rows) => `<${name}>${each(rows, (r) => `<li>${inline(r.replace(rx, ""))}</li>`)}</${name}>`;

/* Each block: which line starts it and how the run of consecutive lines is rendered. */
const BLOCKS = [
  { rx: /^### /, one: true, html: ([l]) => `<h3>${inline(l.slice(4))}</h3>` },
  { rx: /^## /, one: true, html: ([l]) => `<h2>${inline(l.slice(3))}</h2>` },
  { rx: /^> /, html: (rows) => `<div class="rule">${inline(rows.map((r) => r.slice(2)).join(" "))}</div>` },
  { rx: /^\s*\|/, html: table },
  { rx: /^\s*- /, html: listOf("ul", /^\s*- /) },
  { rx: /^\s*\d+\. /, html: listOf("ol", /^\s*\d+\. /) },
];
const blockOf = (line) => BLOCKS.find((b) => b.rx.test(line));

export function lessonHtml(src) {
  const lines = String(src ?? "").replaceAll("\r", "").split("\n");
  const out = [];
  let i = 0;
  const run = (keep) => {
    const rows = [];
    while (i < lines.length && keep(lines[i])) { rows.push(lines[i]); i += 1; }
    return rows;
  };
  while (i < lines.length) {
    const line = lines[i];
    const block = blockOf(line);
    if (line.startsWith("~~~")) {
      i += 1;
      out.push(`<pre>${esc(run((l) => !l.startsWith("~~~")).join("\n"))}</pre>`);
      i += 1;
    } else if (block?.one) {
      out.push(block.html([line]));
      i += 1;
    } else if (block) {
      out.push(block.html(run((l) => block.rx.test(l))));
    } else if (line.trim()) {
      out.push(`<p>${inline(run((l) => l.trim() && !blockOf(l) && !l.startsWith("~~~")).join(" "))}</p>`);
    } else {
      i += 1;
    }
  }
  return out.join("");
}

// ------------------------------------------------------------------ full Markdown
const SAFE = { ADD_TAGS: ["video", "source"], ADD_ATTR: ["target", "data-tag", "controls", "poster"] };
export const richHtml = (md) => globalThis.DOMPurify.sanitize(globalThis.marked.parse(md, { gfm: true }), SAFE);

/** The course notes mark exam vocabulary as (EN: *term*): shown as a small tag. */
export const courseHtml = (md) => richHtml(md.replace(/\(EN:\s*\*([^*]+)\*\)/g, '<span class="en">$1</span>'));

const CALLOUTS = [[/^TRAMPA/i, "trap"], [/^REGLA/i, "good"], [/^N[ÚU]MEROS/i, "num"]];

/** Adds heading ids, scrollable tables, safe external links and coloured callouts. */
export function decorate(root, used = new Set()) {
  for (const h of $$("h1,h2,h3,h4", root)) {
    if (h.id) continue;
    let id = slug(h.textContent) || "s";
    while (used.has(id)) id += "-";
    used.add(id);
    h.id = id;
  }
  for (const a of $$('a[href^="http"]', root)) { a.target = "_blank"; a.rel = "noopener"; }
  for (const img of $$("img", root)) img.loading = "lazy";
  for (const v of $$("video", root)) { v.controls = true; v.preload = "none"; v.playsInline = true; }
  for (const t of $$("table", root)) {
    if (t.parentElement.classList.contains("scroll")) continue;
    const box = document.createElement("div");
    box.className = "scroll";
    t.replaceWith(box);
    box.append(t);
  }
  for (const q of $$("blockquote", root)) {
    const kind = CALLOUTS.find(([rx]) => rx.test(q.textContent.trim()));
    if (kind) q.classList.add(kind[1]);
  }
}
