/* Material propio: packs JSON con apuntes y preguntas del usuario. Se guarda en
   store.s.material, se fusiona con el banco al arrancar (y tras cada importación)
   y mide cuánta práctica queda anclada: N de 39 estaciones con al menos una
   pregunta propia cuyo `s` sea esa estación. */

import { cleanMaterial } from "./backup.js";
import { D, lessonHref } from "./data.js";
import { save, store } from "./store.js";
import { $, ask, badge, each, esc, icon, plural, when } from "./ui.js";

// ------------------------------------------------------------------ límites
const MAX_PACK_CHARS = 600_000; // por importación: se rechaza el pack entero
const MAX_DOC_TEXT = 150_000;   // por documento
const MAX_TITLE = 200;
const MAX_STEM = 4_000;
const MAX_OPTION = 1_000;
const MAX_WHY = 4_000;
const MAX_DOCS = 200;           // documentos guardados en total
const MAX_QUESTIONS = 1_000;    // preguntas guardadas en total

let status = "";

// ------------------------------------------------------------------ ids
/** Siguiente id libre `mine-<n>` / `doc-<n>`: el mayor sufijo numérico + 1. */
function nextId(prefix, list) {
  let n = 0;
  for (const x of list) {
    const m = new RegExp(`^${prefix}(\\d+)$`).exec(x?.id ?? "");
    if (m) n = Math.max(n, Number(m[1]) + 1);
  }
  return `${prefix}${n}`;
}
/** Honra el id que trae el pack solo si es razonable y está libre: los ids del
    banco (D.byId) y los ya guardados no se pueden pisar. */
const safeId = (raw, taken, prefix, list) => {
  const clean = typeof raw === "string" && /^[\w.-]{1,64}$/.test(raw) ? raw : "";
  return clean && !taken.has(clean) && !D.byId.has(clean) ? clean : nextId(prefix, list);
};
const isArr = (v) => Array.isArray(v);
const str = (v) => (typeof v === "string" ? v.trim() : "");

// ------------------------------------------------------------------ normalizar
/** Acepta las dos formas: Metro `{ id?, d, s, t?, lv?, q, o, a, e, w? }` y la de
    la app de bolsillo `{ d, s, stem, options, a, why }` (q=stem, o=options, e=why).
    Devuelve null cuando la entrada no cumple la validación: no se lanza, se cuenta. */
function normQuestion(r, taken) {
  if (!r || typeof r !== "object" || isArr(r)) return null;
  const stem = str(r.q) || str(r.stem);
  if (!stem) return null;
  const options = (isArr(r.o) ? r.o : isArr(r.options) ? r.options : []).map((o) => str(o));
  if (options.length < 2 || options.length > 6 || options.some((o) => !o)) return null;
  const a = isArr(r.a) ? r.a : [];
  if (!a.length || a.some((k) => !Number.isInteger(k) || k < 0 || k >= options.length)
    || new Set(a).size !== a.length) return null;
  const why = str(r.e) || str(r.why);
  if (!why) return null;
  const d = r.d;
  if (!Number.isInteger(d) || d < 1 || d > 7) return null;
  const s = str(r.s);
  // La estación tiene que existir y pertenecer a la línea que dice el ítem.
  if (!s || !D.skills.has(s) || D.skills.get(s).d !== d) return null;
  const w = isArr(r.w) && r.w.length === options.length && r.w.every((x) => typeof x === "string")
    ? r.w.map((x) => x.slice(0, MAX_OPTION)) : undefined;
  return {
    id: safeId(r.id, taken, "mine-", store.s.material.questions),
    d, s, t: a.length > 1 ? "multi" : "single",
    lv: Number.isFinite(r.lv) ? Math.min(3, Math.max(1, Math.round(r.lv))) : 2,
    q: stem.slice(0, MAX_STEM),
    o: options.map((o) => o.slice(0, MAX_OPTION)),
    a, e: why.slice(0, MAX_WHY), ...(w ? { w } : {}),
  };
}

function normDoc(r, taken, i) {
  if (!r || typeof r !== "object" || isArr(r)) return null;
  const text = typeof r.text === "string" ? r.text.trim() : "";
  if (!text) return null;
  return {
    id: nextId("doc-", [...taken]),
    title: str(r.title).slice(0, MAX_TITLE) || `Documento ${i + 1}`,
    text: text.slice(0, MAX_DOC_TEXT),
  };
}

/** Tamaño del pack en caracteres, antes de normalizar: para el tope por importación. */
function packChars(pack) {
  let n = 0;
  for (const d of isArr(pack.docs) ? pack.docs : []) n += typeof d?.text === "string" ? d.text.length : 0;
  for (const q of isArr(pack.questions) ? pack.questions : []) {
    for (const k of ["q", "stem", "e", "why"]) n += typeof q?.[k] === "string" ? q[k].length : 0;
    const options = isArr(q?.o) ? q.o : isArr(q?.options) ? q.options : [];
    for (const o of options) n += typeof o === "string" ? o.length : 0;
  }
  return n;
}

// ------------------------------------------------------------------ importar
/** Importa un pack y lo AÑADE a lo guardado: nunca borra lo que ya hay.
    Lanza con un mensaje claro cuando el JSON no sirve; las entradas sueltas que
    no validan se cuentan y se devuelven en `skipped`. */
export function importPack(raw) {
  let pack;
  try { pack = JSON.parse(raw); } catch (e) { throw new Error(`JSON inválido: ${e.message}`); }
  if (!pack || typeof pack !== "object" || isArr(pack)) {
    throw new Error('El pack debe ser un objeto JSON con "docs" y/o "questions".');
  }
  if (!isArr(pack.docs) && !isArr(pack.questions)) {
    throw new Error('El pack necesita listas "docs" y/o "questions": puedes omitir la que no uses.');
  }
  const chars = packChars(pack);
  if (chars > MAX_PACK_CHARS) {
    throw new Error(`El pack ocupa ${chars.toLocaleString("es")} caracteres y el máximo por importación es ${MAX_PACK_CHARS.toLocaleString("es")}. Divídelo en packs más pequeños.`);
  }
  const mat = store.s.material;
  const docTaken = new Set(mat.docs.map((d) => d.id));
  const qTaken = new Set(mat.questions.map((q) => q.id));
  let nd = 0, nq = 0, skipped = 0;
  for (const entry of pack.docs ?? []) {
    if (mat.docs.length + nd >= MAX_DOCS) { skipped += 1; continue; }
    const doc = normDoc(entry, docTaken, mat.docs.length + nd);
    if (!doc) { skipped += 1; continue; }
    docTaken.add(doc.id);
    mat.docs.push(doc);
    nd += 1;
  }
  for (const entry of pack.questions ?? []) {
    if (mat.questions.length + nq >= MAX_QUESTIONS) { skipped += 1; continue; }
    const q = normQuestion(entry, qTaken);
    if (!q) { skipped += 1; continue; }
    qTaken.add(q.id);
    mat.questions.push(q);
    nq += 1;
  }
  if (nd + nq) {
    save();
    mergeMaterial(); // entran en el banco al momento, sin recargar
  }
  const parts = [];
  if (nd) parts.push(plural(nd, "documento nuevo", "documentos nuevos"));
  if (nq) parts.push(plural(nq, "pregunta nueva", "preguntas nuevas"));
  const added = parts.length ? `Añadidos: ${parts.join(" · ")}.` : "No ha entrado nada válido.";
  status = skipped ? `${added} ${plural(skipped, "entrada ignorada", "entradas ignoradas")}.` : added;
  return { docs: nd, questions: nq, skipped };
}

// ------------------------------------------------------------------ fusión con el banco
const validQuestion = (q) => q && typeof q === "object" && typeof q.id === "string"
  && Number.isInteger(q.d) && q.d >= 1 && q.d <= 7
  && typeof q.s === "string" && Array.isArray(q.o) && q.o.length >= 2 && q.o.length <= 6
  && Array.isArray(q.a) && q.a.length && q.a.every((k) => Number.isInteger(k) && k >= 0 && k < q.o.length)
  && typeof q.q === "string" && Boolean(q.q) && typeof q.e === "string" && Boolean(q.e);

/** Los ítems guardados entran en D.bank y D.byId si siguen siendo válidos y su
    estación existe. generator.js y exam.js los leen igual que el resto: usan
    D.byId, q.s en D.skills, q.d y q.a, y el reparto ponderado no cambia. */
export function mergeMaterial() {
  for (const q of store.s.material.questions) {
    if (D.byId.has(q.id) || !validQuestion(q) || !D.skills.has(q.s)) continue;
    D.bank.push(q);
    D.byId.set(q.id, q);
  }
}

// ------------------------------------------------------------------ cobertura anclada
/** Las preguntas guardadas cuya estación sigue existiendo en el blueprint. */
export const importedQuestions = () => store.s.material.questions.filter((q) => D.skills.has(q.s));

/** N de 39: estaciones con al menos una pregunta propia que las ancla. */
export function anchored() {
  const set = new Set(importedQuestions().map((q) => q.s));
  return [set.size, D.skills.size];
}

/** Estaciones sin material propio, por peso de dominio: lo más pesado primero. */
export function missingSkills() {
  const set = new Set(importedQuestions().map((q) => q.s));
  return [...D.skills.values()].filter((s) => !set.has(s.name))
    .sort((a, b) => b.domain.w - a.domain.w || a.d - b.d || a.i - b.i);
}

// ------------------------------------------------------------------ vista #/material
const actions = {
  import() {
    const raw = $("#matpack").value.trim();
    if (!raw) {
      status = "Pega un pack JSON o abre un fichero primero.";
      $("#matmsg").textContent = status;
      return null;
    }
    try {
      importPack(raw);
      return "refresh"; // el estado del módulo pinta el mensaje en el render
    } catch (e) {
      status = e.message;
      $("#matmsg").textContent = status;
      return null;
    }
  },
  async packfile(el) {
    const [file] = el.files;
    if (!file) return null;
    $("#matpack").value = await file.text();
    status = `${file.name} cargado: revisa el contenido y pulsa «Importar pack».`;
    $("#matmsg").textContent = status;
    return null;
  },
  async "del-doc"(el) {
    const doc = store.s.material.docs.find((d) => d.id === el.dataset.id);
    if (!doc) return null;
    if (!await ask({ title: "¿Borrar este documento?", text: `«${doc.title}» sale de tu material.`, ok: "Borrar" })) return null;
    store.s.material.docs = store.s.material.docs.filter((d) => d.id !== el.dataset.id);
    save();
    status = "Documento borrado.";
    return "refresh";
  },
  async "del-q"(el) {
    const q = store.s.material.questions.find((x) => x.id === el.dataset.id);
    if (!q) return null;
    if (!await ask({ title: "¿Borrar esta pregunta?", text: "Deja de entrar en los exámenes y el contador se recalcula.", ok: "Borrar" })) return null;
    store.s.material.questions = store.s.material.questions.filter((x) => x.id !== el.dataset.id);
    save();
    status = "Pregunta borrada.";
    return "refresh";
  },
};

export function material() {
  const [n, total] = anchored();
  const docs = store.s.material.docs;
  const qs = store.s.material.questions;
  const missing = missingSkills();
  const docRow = (d) => `<li><div><span>${esc(d.title)}</span><small>${d.text.length.toLocaleString("es")} caracteres</small></div>
    <button class="btn sq" data-act="del-doc" data-id="${esc(d.id)}" aria-label="Borrar documento ${esc(d.id)}">${icon("cross")}</button></li>`;
  const qRow = (q) => `<li><div><span>${esc(q.q.length > 120 ? `${q.q.slice(0, 120)}…` : q.q)}</span><small>D${q.d} · ${esc(D.skills.get(q.s)?.short ?? q.s)}</small></div>
    <button class="btn sq" data-act="del-q" data-id="${esc(q.id)}" aria-label="Borrar pregunta ${esc(q.id)}">${icon("cross")}</button></li>`;
  const missRow = (s) => `<li><a href="${lessonHref(s.name)}">${badge(s.d)} ${esc(s.short)}</a></li>`;
  return {
    title: "Material propio", tab: "library", actions,
    html: `<header class="head"><h1>Material propio</h1><p class="lede">Tus apuntes y preguntas viven solo en este dispositivo y entran en los exámenes como cualquier otra pregunta.</p></header>
      <div class="sets">
      <section class="wide"><h2>Práctica anclada</h2><p class="anchored"><b id="anchored">${n}/${total}</b> estaciones con práctica en tu material.</p>
        <p class="muted">Anclar una estación es tener al menos una pregunta propia sobre ella. La lista de abajo, ordenada por peso de dominio, es lo que te falta por traer.</p></section>
      <section class="wide"><h2>Importar pack</h2><p>Un pack es un JSON con <code>{"docs":[…],"questions":[…]}</code>. Cada pregunta admite la forma de Metro (<code>q, o, a, e</code>) y la de la app de bolsillo (<code>stem, options, why</code>). Se añade a lo que ya hay: nunca borra nada.</p>
        <label class="field" for="matpack">Pack JSON</label>
        <textarea id="matpack" spellcheck="false" placeholder="Pega aquí el pack JSON…"></textarea>
        <div class="row"><button class="btn pri" data-act="import">${icon("check")} Importar pack</button>
          <label class="btn">Abrir fichero .json<input class="sr" type="file" accept="application/json,.json" data-change="packfile"></label></div>
        <p id="matmsg" role="status">${esc(status)}</p></section>
      <section class="wide"><h2>Documentos (${docs.length})</h2>${when(docs.length, `<ul class="mati">${each(docs, docRow)}</ul>`)}${when(!docs.length, `<p class="muted">Todavía no hay documentos.</p>`)}</section>
      <section class="wide"><h2>Preguntas (${qs.length})</h2>${when(qs.length, `<ul class="mati">${each(qs, qRow)}</ul>`)}${when(!qs.length, `<p class="muted">Todavía no hay preguntas propias.</p>`)}</section>
      <section class="wide"><h2>Estaciones sin material (${missing.length})</h2>${when(missing.length, `<ul class="links">${each(missing, missRow)}</ul>`)}${when(!missing.length, `<p>Todas las estaciones tienen práctica anclada.</p>`)}</section>
      </div>`,
  };
}
