/* "En castellano": shows what is on screen translated on the device, also without connection.
   The dialog holds a copy of the view. Its English texts are replaced as they come into sight. */
import { packs } from "./data.js";
import { protect, spanish } from "./glossary.js";
import { inspect } from "./offline.js";
import { save, store } from "./store.js";
import { $, $$, esc, pct } from "./ui.js";

const DROP = "nav,form,input,script,audio,video,iframe,.strip,.runh,.rail,.ctrl,.jump,.row,.seg,.toc,#toc,#refs,.pn,.btn:not(.sent),.sr";
const BOLD = new Set(["B", "STRONG", "I", "EM"]);
const LITERAL = new Set(["CODE", "KBD", "SAMP"]);
const SKIP = new Set(["IMG", "svg", "PICTURE", "BR", "HR"]);
const BATCH = 160; // words sent at once: small enough to feel live on a phone
const IDLE = 120_000;

// ------------------------------------------------------------------ engine
const engine = { worker: null, ready: null, calls: new Map(), next: 1, idle: 0, onProgress: () => {} };

export function stopEngine() {
  engine.worker?.terminate();
  Object.assign(engine, { worker: null, ready: null });
  engine.calls.forEach(({ reject }) => reject(new Error("stopped")));
  engine.calls.clear();
}
function call(message) {
  const id = engine.next;
  engine.next += 1;
  return new Promise((resolve, reject) => {
    engine.calls.set(id, { resolve, reject });
    engine.worker.postMessage({ id, ...message });
  });
}
function onMessage({ data }) {
  if (data.progress !== undefined) { engine.onProgress(data.progress); return; }
  const pending = engine.calls.get(data.id);
  engine.calls.delete(data.id);
  if (data.error) pending?.reject(new Error(data.error));
  else pending?.resolve(data.out);
}
async function startEngine() {
  const group = (await packs()).find((g) => g.id === "es");
  const files = Object.fromEntries(group.files.map(([path, size]) => [/es-(\w+)\./.exec(path)[1], { url: new URL(path, document.baseURI).href, size }]));
  engine.worker = new Worker("js/translate-worker.js");
  engine.worker.onmessage = onMessage;
  engine.worker.onerror = (e) => { e.preventDefault(); stopEngine(); };
  await call({ files });
  inspect().catch(() => {}); // the files may have just been stored: refresh the download figures
}
function ready() {
  engine.ready ??= startEngine().catch((e) => { stopEngine(); throw e; });
  return engine.ready;
}

// ------------------------------------------------------------------ language
const EN = /\b(?:the|of|and|to|is|are|in|for|with|that|which|on|by|an|or|not|from|it|this|be|as|you|your|can|when|how|what|its)\b/gi;
const ES = /\b(?:el|la|los|las|del?|que|y|en|una?|para|con|por|se|es|al|lo|su|sus|cuando|m[aá]s|o)\b/gi;
const hits = (text, rx) => (text.match(rx) ?? []).length;

/** The views mark their language; the stop words decide where they do not, or where content is mixed. */
function isEnglish(text, lang) {
  if (!/[a-z]{2}/i.test(text)) return false;
  const en = hits(text, EN);
  const es = hits(text, ES);
  return lang === "en" ? es < 2 || en >= es : en >= 2 && en > es;
}

// ------------------------------------------------------------------ copy of the view
/** First element on screen: the copy opens at the same point of the reading. */
function firstOnScreen(root) {
  const top = $(".topbar").getBoundingClientRect().bottom + 8;
  return $$("h1,h2,h3,h4,p,li,td,pre", root).find((el) => {
    const r = el.getBoundingClientRect();
    return r.height && r.top >= top;
  });
}
function copyOf(root) {
  const here = scrollY > 80 ? firstOnScreen(root) : null;
  const twin = root.cloneNode(true);
  const copies = $$("*", twin);
  const gone = [];
  $$("*", root).forEach((el, i) => {
    if (el === here) copies[i].dataset.here = "";
    if (el.checkVisibility && !el.checkVisibility()) gone.push(copies[i]);
  });
  gone.forEach((el) => el.remove());
  $$(DROP, twin).forEach((el) => el.remove());
  for (const button of $$("button", twin)) {
    const box = document.createElement("div");
    box.className = button.className;
    box.append(...button.childNodes);
    button.replaceWith(box);
  }
  for (const el of $$("*", twin)) {
    for (const name of ["id", "href", "data-act", "tabindex", "role", "aria-live"]) el.removeAttribute(name);
  }
  // The page switch's own wrappers do not travel into the copy: a unit it has not painted yet
  // still carries `.wait` (opacity .45), and the dialog only ever removes the class from the
  // wrapper it makes itself, so Original restored that dim wrapper for good. Cut clean text here.
  for (const box of $$(".tu", twin)) box.replaceWith(...box.childNodes);
  twin.lang = root.closest("[lang]").lang;
  twin.classList.remove("still");
  return twin;
}
function viewCopy() {
  // The dialog always starts from the English source: painted units flip to English for
  // the copy and back to Spanish right away, inside this one synchronous task, so the
  // screen is never seen in between. Units not painted yet (`es === undefined`) are
  // already English and paintUnit leaves them alone.
  const main = $("#main");
  const painted = pageUnits.filter((u) => $("#main").contains(u.box));
  try {
    painted.forEach((u) => paintUnit(u, true));
    const text = $("article.read", main) ?? $(".runner", main);
    if (text) return copyOf(text);
    const box = document.createElement("div");
    const twin = copyOf(main);
    box.className = "screen";
    box.lang = twin.lang;
    box.append(...twin.childNodes);
    return box;
  } finally {
    painted.forEach((u) => paintUnit(u, false));
  }
}
function selectionCopy(text) {
  const box = document.createElement("div");
  box.className = "prose";
  box.lang = "en";
  box.innerHTML = text.split(/\n+/).filter((t) => t.trim()).map((t) => `<p>${esc(t)}</p>`).join("");
  return box;
}

// ------------------------------------------------------------------ units of text
const isInline = (node) => node.nodeType === Node.TEXT_NODE
  || (node.nodeType === Node.ELEMENT_NODE && !node.hasAttribute("lang") && !SKIP.has(node.tagName)
    && getComputedStyle(node).display.startsWith("inline") && [...node.children].every(isInline));

function wrap(nodes) {
  const box = document.createElement("span");
  box.className = "tu";
  nodes[0].before(box);
  box.append(...nodes);
  return box;
}
/** Finds each run of inline content. `pre` holds code, except the exhibits of the questions. */
function unitsIn(el, out = []) {
  if (el.tagName === "PRE") {
    if (el.hasAttribute("lang")) out.push({ box: el, exhibit: true, lang: el.lang, es: el.dataset.es });
    return out;
  }
  let run = [];
  const close = () => {
    // `data-es` (set by the exam view on pilot items) carries the native Spanish:
    // the unit is painted with it instead of being sent to the engine.
    if (run.some((n) => n.textContent.trim())) out.push({ box: wrap(run), lang: el.closest("[lang]").lang, es: el.dataset.es });
    run = [];
  };
  for (const node of [...el.childNodes]) {
    if (isInline(node)) run.push(node);
    else {
      close();
      if (node.nodeType === Node.ELEMENT_NODE && !SKIP.has(node.tagName)) unitsIn(node, out);
    }
  }
  close();
  return out;
}

// ------------------------------------------------------------------ text in and out
const PREFIXES = ["K", "QZ"];
const unhyphen = (t) => (/^[a-z]+(?:-[a-z]+){2,}$/.test(t.trim()) ? t.replaceAll("-", " ") : t);

/** Inline content as light HTML, with code and exam terms swapped for placeholders. */
function encode(box, prefix) {
  const held = [];
  const hold = (html) => `${prefix}${held.push(html)}`;
  const walk = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return protect(unhyphen(node.data), hold);
    if (LITERAL.has(node.tagName)) return hold(`<code>${esc(node.textContent)}</code>`);
    const inner = [...node.childNodes].map(walk).join("");
    return BOLD.has(node.tagName) ? `<b>${inner}</b>` : inner;
  };
  return { source: [...box.childNodes].map(walk).join(""), held, prefix };
}
/** Puts the placeholders back, or returns null if the engine lost or repeated any. */
function decode(out, { held, prefix }) {
  const clean = spanish(globalThis.DOMPurify.sanitize(out, { ALLOWED_TAGS: ["b"], ALLOWED_ATTR: [] }));
  const seen = held.map(() => 0);
  const html = clean.replace(new RegExp(`\\b${prefix}(\\d+)`, "g"), (whole, n) => {
    if (held[n - 1] === undefined) return whole;
    seen[n - 1] += 1;
    return held[n - 1];
  });
  return seen.every((n) => n === 1) ? html : null;
}
const hasWords = (source, prefix) => /\p{L}{2}/u.test(source.replace(/<[^>]+>/g, "").replace(new RegExp(`${prefix}\\d+`, "g"), ""));
const edge = (text) => [/^\s*/.exec(text)[0], /\s*$/.exec(text)[0]];
const memory = new Map();

/** Translates a list of boxes of inline content. Each one is retried with other placeholders and then without. */
async function translateBoxes(boxes) {
  const result = boxes.map((b) => memory.get(b.innerHTML) ?? null);
  for (const prefix of PREFIXES) {
    const jobs = boxes.map((b, i) => ({ i, ...encode(b, prefix) })).filter(({ i }) => result[i] === null);
    const live = jobs.filter((j) => hasWords(j.source, prefix));
    for (const j of jobs) if (!live.includes(j)) result[j.i] = decode(j.source, j);
    if (live.length) {
      const out = await call({ texts: live.map((j) => j.source) });
      live.forEach((j, k) => { result[j.i] = decode(out[k], j); });
    }
  }
  const left = boxes.map((_, i) => i).filter((i) => result[i] === null);
  if (left.length) {
    const out = await call({ texts: left.map((i) => esc(boxes[i].textContent)) });
    left.forEach((i, k) => { result[i] = spanish(globalThis.DOMPurify.sanitize(out[k], { ALLOWED_TAGS: [] })); });
  }
  return result.map((html, i) => {
    memory.set(boxes[i].innerHTML, html);
    const [head, tail] = edge(boxes[i].textContent);
    return head + html.trim() + tail;
  });
}

/** Exhibits are plain-text tables and traces: cells are translated and the columns lined up again. */
async function translateExhibit(text) {
  const rows = text.split("\n").map((line) => {
    const indent = /^\s*/.exec(line)[0];
    const parts = line.slice(indent.length).split(/(\s*\|\s*|\s{2,})/);
    return { indent, cells: parts.filter((_, i) => i % 2 === 0), gaps: parts.filter((_, i) => i % 2) };
  });
  const isProse = (cell) => /[a-z]{2}/i.test(cell) && !/[{}<>=;]|^["'[]/.test(cell);
  const cells = rows.flatMap((r) => r.cells.map((cell, i) => ({ r, i, cell }))).filter(({ cell }) => isProse(cell));
  const boxes = cells.map(({ cell }) => {
    const box = document.createElement("span");
    box.textContent = cell;
    return box;
  });
  const out = boxes.length ? await translateBoxes(boxes) : [];
  cells.forEach(({ r, i }, k) => {
    boxes[k].innerHTML = out[k];
    r.cells[i] = boxes[k].textContent;
  });
  const width = {};
  const slot = (r, i) => `${r.cells.length}:${i}`;
  for (const r of rows) r.cells.forEach((c, i) => { width[slot(r, i)] = Math.max(width[slot(r, i)] ?? 0, c.length); });
  const gap = (g) => (g.includes("|") ? " | " : "  ");
  const line = (r) => r.indent + r.cells.map((c, i) => (i < r.gaps.length ? c.padEnd(width[slot(r, i)]) + gap(r.gaps[i]) : c)).join("");
  return esc(rows.map(line).join("\n"));
}

// ------------------------------------------------------------------ dialog
let session = 0;
let original = false;

const dialog = () => $("#tr");
const note = (html) => { $(".trn", dialog()).innerHTML = html; };
const paintUnit = (u, en = original) => {
  if (u.es === undefined) return;
  u.box.innerHTML = en ? u.en : u.es;
  u.box.lang = en ? "en" : "es";
};
const words = (u) => u.box.textContent.split(/\s+/).length;

function takeBatch(queue) {
  const list = [];
  let size = 0;
  while (queue.length && (!list.length || size + words(queue[0]) <= BATCH)) {
    size += words(queue[0]);
    list.push(queue.shift());
  }
  return list;
}
async function translateBatch(list, alive = () => true, en = () => false) {
  // Units with their own Spanish (data-es) skip the engine entirely; the rest keep
  // translating exactly as before. `es === undefined` means "needs a translation".
  const texts = list.filter((u) => !u.exhibit && u.es === undefined);
  const out = texts.length ? await translateBoxes(texts.map((u) => u.box)) : [];
  texts.forEach((u, i) => { u.es = out[i]; });
  for (const u of list.filter((x) => x.exhibit && x.es === undefined)) u.es = await translateExhibit(u.box.textContent);
  // The paint language is explicit: the dialog passes its own toggle, the page keeps
  // the default (always Spanish), so the dialog's `original` can no longer leak into a page repaint.
  for (const u of list) {
    if (alive()) paintUnit(u, en());
    u.box.classList.remove("wait");
  }
}
/** Translates the whole copy in reading order from the moment the dialog opens, not only
    what comes near the viewport; stops as soon as the dialog closes or is replaced. */
function follow(units, mine) {
  const queue = [...units].sort((a, b) => a.n - b.n);
  let alive = true;
  (async () => {
    try {
      while (queue.length && mine === session && alive) await translateBatch(takeBatch(queue), () => mine === session && alive, () => original);
    } catch (e) {
      if (mine === session) failed(e);
    }
  })();
  return () => { alive = false; };
}
function failed(e) {
  console.warn("Translator:", e.message);
  const why = navigator.onLine
    ? "No se ha podido abrir el traductor en este navegador."
    : "El traductor aún no está descargado. Conéctate una vez y se guardará para usarlo sin conexión.";
  note(`<p class="warn">${why}</p><button class="btn" data-act="translate-retry">Reintentar</button>`);
}
/** On mostly Spanish screens only the English texts are shown, one after another. */
function keepOnlyEnglish(body, units) {
  const list = document.createElement("div");
  list.className = "prose";
  for (const u of units) {
    const p = document.createElement("p");
    p.append(u.box);
    list.append(p);
  }
  body.replaceChildren(list);
}

let unfollow = () => {};
async function show(copy) {
  session += 1;
  const mine = session;
  const dlg = dialog();
  const body = $(".trb", dlg);
  unfollow();
  body.replaceChildren(copy);
  note("");
  if (!dlg.open) dlg.showModal();
  const all = unitsIn(copy);
  const units = all.filter((u) => isEnglish(u.box.textContent, u.lang));
  if (!units.length) {
    body.innerHTML = "<p class=\"lede\">Esta pantalla ya está en castellano.</p>";
    return;
  }
  if (copy.classList.contains("screen") && units.length < all.length / 2) keepOnlyEnglish(body, units);
  units.forEach((u, n) => Object.assign(u, { n, en: u.box.innerHTML }));
  units.forEach((u) => u.box.classList.add("wait"));
  const here = $("[data-here]", body);
  body.scrollTop = here ? here.getBoundingClientRect().top - body.getBoundingClientRect().top - 12 : 0;
  engine.onProgress = (p) => {
    if (mine === session) note(`<p role="status">Abriendo el traductor… ${pct(p, 1)} %</p><span class="bar"><i style="width:${pct(p, 1)}%"></i></span>`);
  };
  try { await ready(); } catch (e) {
    if (mine === session) failed(e);
    return;
  }
  if (mine !== session) return;
  note("");
  unfollow = follow(units, mine);
  dlg.units = units;
}

let last = () => {};
/** `selected` is the text the person had marked, if any: then only that is translated. */
export function openTranslation(selected = "") {
  clearTimeout(engine.idle);
  original = false;
  paintToggle();
  const text = selected.trim();
  last = () => show(text ? selectionCopy(text) : viewCopy());
  return last();
}
export const retryTranslation = () => last();

function paintToggle() {
  for (const b of $$(".seg button", dialog())) b.setAttribute("aria-pressed", String((b.dataset.v === "en") === original));
}
export function showOriginal(el) {
  original = el.dataset.v === "en";
  paintToggle();
  // forEach hands the index as the second argument, which paintUnit reads as `en`:
  // paint each unit explicitly so the toggle is all-or-nothing.
  dialog().units?.forEach((u) => paintUnit(u)); // only the copy in the dialog follows: the page keeps its language
}
export function closeTranslation() {
  if (dialog().open) dialog().close();
}
/** Frees the engine (about 200 MB) some time after the last use. */
$("#tr").addEventListener("close", () => {
  session += 1;
  unfollow();
  unfollow = () => {};
  dialog().units = null;
  $(".trb", dialog()).replaceChildren();
  clearTimeout(engine.idle);
  engine.idle = setTimeout(stopEngine, IDLE);
});

// ------------------------------------------------------------------ page switch
/* The top-bar button is a language switch, not a dialog opener: the real view is
   repainted in Spanish (and back) in place, and the choice is kept in the settings.
   It reuses the dialog machinery: unitsIn, isEnglish, ready, translateBatch, paintUnit. */

const setLang = (lang) => {
  if (store.s.set.lang === lang) return;
  store.s.set.lang = lang;
  save();
  document.dispatchEvent(new CustomEvent("langchange")); // the shell repaints its button
};

let pageUnits = [];
let pageTurn = 0;
let pageStop = () => {};

const idleOff = () => {
  clearTimeout(engine.idle);
  engine.idle = setTimeout(stopEngine, IDLE);
};

/** Removes the inline wrappers, leaving the text exactly as it came. */
const unwrap = (root) => { for (const box of $$(".tu", root)) box.replaceWith(...box.childNodes); };

/** English inline runs of the real view; buttons, rails and other controls stay as they are. */
function pageUnitsIn() {
  return unitsIn($("#main")).filter((u) => !u.box.closest(DROP) && isEnglish(u.box.textContent, u.lang));
}

function pageFailed(e) {
  console.warn("Translator:", e.message);
  pageStop();
  pageStop = () => {};
  for (const u of pageUnits) u.box.classList.remove("wait");
  pageUnits = [];
}

/** Translates what is in sight or near it, in reading order, until the language changes. */
function pageFollow(units, mine) {
  const byBox = new Map(units.map((u) => [u.box, u]));
  const queue = [];
  let busy = false;
  const work = async () => {
    if (busy) return;
    busy = true;
    clearTimeout(engine.idle);
    try {
      while (queue.length && mine === pageTurn) await translateBatch(takeBatch(queue), () => mine === pageTurn);
    } catch (e) {
      if (mine === pageTurn) pageFailed(e);
    }
    if (mine === pageTurn) idleOff();
    busy = false;
  };
  const eye = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      eye.unobserve(target);
      queue.push(byBox.get(target));
    }
    queue.sort((a, b) => a.n - b.n);
    work();
  }, { rootMargin: "700px 0px" });
  units.forEach((u) => eye.observe(u.box));
  return () => eye.disconnect();
}

/** Paints the current view in Spanish, in place. Resolves to false when the engine cannot start. */
async function paintPage() {
  if (store.s.set.lang !== "es") return true;
  if (pageUnits.some((u) => $("#main").contains(u.box))) return true; // this view is already painted or being painted
  clearTimeout(engine.idle);
  pageTurn += 1;
  const mine = pageTurn;
  pageStop();
  unwrap($("#main")); // wrappers of a failed attempt go: units are cut from clean text
  const units = pageUnitsIn();
  pageUnits = units;
  units.forEach((u, n) => Object.assign(u, { n, en: u.box.innerHTML }));
  units.forEach((u) => u.box.classList.add("wait"));
  try { await ready(); } catch (e) {
    if (mine === pageTurn) pageFailed(e);
    return false;
  }
  if (mine !== pageTurn) {
    idleOff(); // the view was left before the engine was up: let it go idle
    return false;
  }
  pageStop = pageFollow(units, mine);
  return true;
}

/** Back to English: each painted unit gets its original text and its wrapper goes away. */
function restorePage() {
  pageTurn += 1;
  pageStop();
  pageStop = () => {};
  for (const u of pageUnits) if ($("#main").contains(u.box)) paintUnit(u, true);
  pageUnits = [];
  unwrap($("#main"));
}

/** Paints or restores the real view according to the stored language. */
export async function applyPageLang() {
  if (store.s.set.lang === "es") return paintPage();
  restorePage();
  return true;
}

/** Sets the stored language and repaints the real view accordingly. */
export function setPageLang(lang) {
  setLang(lang);
  return applyPageLang();
}
