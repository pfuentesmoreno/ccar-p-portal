/* Library: guides, summaries and reference tables that are not lessons. */
import { D, docsIndex, guides } from "./data.js";
import { listenBtn } from "./learn.js";
import { courseHtml, decorate, lessonHtml, richHtml } from "./md.js";
import { anchored } from "./material.js";
import { save, stamp, store } from "./store.js";
import { $, $$, badge, each, esc, icon, norm, when } from "./ui.js";

const tile = ([href, title, text, small]) => `<a class="tile" href="${href}"><h2>${title}</h2><p>${text}</p>${when(small, `<small>${small}</small>`)}</a>`;

export async function library() {
  const [g, nav] = await Promise.all([guides(), docsIndex()]);
  const [anch, matTotal] = anchored();
  const count = (src) => nav.pages.filter((p) => p.src === src).length;
  const read = (src) => Object.keys(store.s.docs).filter((id) => id.startsWith(`${src}/`)).length;
  const es = [
    ["#/primera", "Primera lectura", "Ocho páginas cortas para entender de qué va cada bloque.", `${g.primera.filter((p) => store.s.read[`first:${p.id}`]).length} de 8 leídas`],
    ["#/resumen", "Resumen para aprobar", "La sábana: reglas, trampas y números de los siete dominios."],
    ["#/trucos", "Guía de trucos", "Cómo leer una pregunta, señales del enunciado, las 9 trampas y vocabulario."],
    ...g.modules.filter((m) => m.id.startsWith("M")).map((m) => [`#/curso/${m.id}`, esc(m.title.replace(/^Módulo (\d) · /, "Curso M$1: ")), "Apuntes del curso de preparación.", store.s.read[`course:${m.id}`] ? "Leído" : ""]),
    ["#/curso/00", "Índice y cobertura del curso", "Qué pantallas cubre cada módulo."],
    ["#/curso/01", "Cruce con el examen", "Cada skill del blueprint con su parte del curso."],
    ["#/material", "Material propio", "Importa apuntes y preguntas tuyas y ve cuánta práctica queda anclada en ellos.", `${anch}/${matTotal} estaciones ancladas`],
  ];
  const en = [
    ["#/maestro", "Mapa maestro", "Las 15 leyes, la esencia de cada dominio y el resumen maestro."],
    ["#/chuleta", "Chuleta de decisión", "Las tablas que resuelven la mayoría de escenarios y el catálogo de trampas."],
    ["#/consejos", "Consejos y datos del examen", "Formato, precio, reglas y recursos."],
    ["#/ref", "Fundamentos y plataforma", "16 módulos con lo que el examen da por sabido."],
  ];
  const official = nav.sources.map((s) => [`#/fuente/${s.key}`, esc(s.title), `${count(s.key)} páginas originales de Anthropic.`, `${read(s.key)} leídas`]);
  return {
    title: "Biblioteca", tab: "library",
    html: `<header class="head"><h1>Biblioteca</h1><p class="lede">Guías propias, resúmenes y la documentación oficial completa, del ${new Date(nav.built).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" })}.</p></header>
      <h2>En español</h2><div class="tiles">${each(es, tile)}</div><h2>En inglés, como el examen</h2><div class="tiles">${each(en, tile)}</div>
      <h2>Documentación oficial</h2><div class="tiles">${each(official, tile)}${tile(["#/pdf", "PDF oficiales", "Guías de examen y normas de certificación.", `${nav.pdfs.length} documentos`])}</div>`,
  };
}

// ------------------------------------------------------------------ long documents with an index
function tocHtml(root) {
  const heads = $$("h2,h3", root);
  if (heads.length < 3) return "";
  return `<details class="toc"><summary>En esta página</summary><nav>${each(heads, (h) => `<a href="#${esc(h.id)}" data-act="jumpto" data-id="${esc(h.id)}" class="${h.tagName.toLowerCase()}">${esc(h.textContent)}</a>`)}</nav></details>`;
}
/** Rendered Markdown with index, read toggle and text to speech. */
function longRead({ title, key, html, crumb, lang, tab = "library" }) {
  const on = Boolean(store.s.read[key]);
  return {
    title, tab, reading: true,
    html: `<article class="read" lang="${lang}"><p class="crumb" lang="es">${crumb}</p><div class="row" lang="es">${listenBtn(lang === "es" ? "es-ES" : "en-US")}</div><div id="toc" lang="es"></div><div class="prose" id="prose">${html}</div>
      ${when(key, `<button class="btn big ${on ? "ok" : "pri"}" lang="es" data-act="read" data-key="${key}" aria-pressed="${on}">${icon("check")} ${on ? "Leído" : "Marcar como leído"}</button>`)}</article>`,
    mount(root) {
      decorate($("#prose", root));
      $("#toc", root).innerHTML = tocHtml($("#prose", root));
    },
    actions: {
      read(el) {
        store.s.read[el.dataset.key] = !store.s.read[el.dataset.key];
        if (store.s.read[el.dataset.key]) stamp(5);
        save();
        return "refresh";
      },
    },
  };
}
export const summary = async () => longRead({ title: "Resumen para aprobar", key: "guide:resumen", html: richHtml((await guides()).resumen), crumb: "Biblioteca · en español", lang: "es" });
export async function course([id]) {
  const m = (await guides()).modules.find((x) => x.id === id);
  if (!m) return library();
  const view = longRead({ title: m.title, key: `course:${m.id}`, html: courseHtml(m.md), crumb: "Apuntes del curso", lang: "es" });
  const { mount } = view;
  // The notes link to each other as .md files.
  view.mount = (root) => {
    mount(root);
    for (const a of $$('a[href$=".md"]', root)) {
      const target = /(\d\d|M\d)-[^/]*\.md$/.exec(a.getAttribute("href"));
      if (target) a.href = `#/curso/${target[1]}`;
    }
  };
  return view;
}

// ------------------------------------------------------------------ first reading (Spanish)
export async function first([id]) {
  const { primera } = await guides();
  const i = primera.findIndex((p) => p.id === id);
  if (i < 0) return firstList(primera);
  const p = primera[i];
  const line = p.n || "F";
  const key = `first:${p.id}`;
  const on = Boolean(store.s.read[key]);
  const next = primera[i + 1];
  return {
    title: p.title, tab: "library", line, reading: true,
    html: `<article class="read" data-l="${line}"><p class="crumb">${badge(line)} Primera lectura · ${i + 1} de ${primera.length}</p><h1>${esc(p.title)}</h1><p class="obj">${esc(p.gist)}</p><div class="row">${listenBtn("es-ES")}</div>
      <div class="prose" id="prose"><p>${esc(p.why)}</p><ol class="flow">${each(p.flow, (f) => `<li>${esc(f)}</li>`)}</ol><p class="muted">${esc(p.flowCap)}</p>
      <h2>Lo esencial</h2>${each(p.ideas, ([t, d]) => `<h3>${esc(t)}</h3><p>${esc(d)}</p>`)}
      <h2>Lo que el examen quiere que decidas</h2><table><thead><tr><th>Si el escenario dice…</th><th>La respuesta va hacia…</th></tr></thead><tbody>${each(p.dec, ([a, b]) => `<tr><td>${esc(a)}</td><td><b>${esc(b)}</b></td></tr>`)}</tbody></table>
      <h2>Vocabulario</h2><dl>${each(p.terms, ([a, b]) => `<dt lang="en">${esc(a)}</dt><dd>${esc(b)}</dd>`)}</dl>
      <h2>Comprueba que lo has entendido</h2>${each(p.check, ([a, b]) => `<details class="minute"><summary>${esc(a)}</summary><p>${esc(b)}</p></details>`)}</div>
      <button class="btn big ${on ? "ok" : "pri"}" data-act="read" data-key="${key}" aria-pressed="${on}">${icon("check")} ${on ? "Leída" : "Marcar como leída"}</button>
      <nav class="pn"><a class="btn" href="${p.n ? `#/linea/${p.n}` : "#/ref"}">Lecciones completas</a>${next ? `<a class="btn pri" href="#/primera/${next.id}">${esc(next.title)} ${icon("next")}</a>` : ""}</nav></article>`,
    mount: (root) => { decorate($("#prose", root)); },
    actions: {
      read() {
        store.s.read[key] = !on;
        if (!on) stamp(3);
        save();
        return "refresh";
      },
    },
  };
}
function firstList(primera) {
  const row = (p) => `<a class="linecard" data-l="${p.n || "F"}" href="#/primera/${p.id}">${badge(p.n || "F")}<div><h2>${esc(p.title)}</h2><p>${esc(p.gist)}</p>${when(store.s.read[`first:${p.id}`], "<small>Leída</small>")}</div></a>`;
  return { title: "Primera lectura", tab: "library", html: `<header class="head"><h1>Primera lectura</h1><p class="lede">Entre 10 y 15 minutos por página. Léelas en orden antes de entrar en las lecciones.</p></header><div class="linelist">${each(primera, row)}</div>` };
}

// ------------------------------------------------------------------ tables
const tableHtml = (head, rows) => `<div class="scroll"><table><thead><tr>${each(head, (h) => `<th>${esc(h)}</th>`)}</tr></thead><tbody>${each(rows, (r) => `<tr>${each(r, (c, i) => `<td>${c}</td>`)}</tr>`)}</tbody></table></div>`;
const plain = (rows) => rows.map((r) => r.map((c, i) => (i ? esc(c) : `<b>${esc(c)}</b>`)));

const STEPS = [
  ["Lee la última frase primero", "Ahí está lo que te piden: best, first, most likely root cause, choose 2."],
  ["Subraya la restricción que manda", "La frase que no se puede incumplir. Elimina la mitad de las opciones."],
  ["Pon nombre a la estación", "Permisos, recuperación, caché, evaluación… La estación te da la regla."],
  ["Tacha por trampa", "Prompt como garantía, confianza del modelo, ZDR para residencia, modelo mayor sin diagnóstico."],
  ["Elige el mecanismo, no el síntoma", "La determinista, preventiva, acotada y medida. Y la que admite su coste."],
];
export async function tricks() {
  const { TR, SIG, VOC, D: stations } = (await guides()).trucos;
  const skillOf = (name) => [...D.skills.values()].find((s) => s.short === name);
  const stationRow = (d) => d.s.map(([name, , idea, signs, trap]) => {
    const s = skillOf(name);
    return [`<a href="${s ? `#/l/${s.d}/${s.i}` : `#/linea/${d.n}`}">${esc(name)}</a>`, esc(idea), `<span lang="en">${esc(signs.join(" · "))}</span>`, esc(trap)];
  });
  return {
    title: "Guía de trucos", tab: "library",
    html: `<header class="head"><h1>Guía de trucos</h1><p class="lede">Leer la pregunta bien vale más que saberse otra página. Entrena con <a href="#/entreno/trap">Caza la trampa</a> y <a href="#/entreno/rule">La frase que manda</a>.</p></header>
      <h2>Cómo leer una pregunta</h2><ol class="steps">${each(STEPS, ([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`)}</ol>
      <h2>Señales en el enunciado</h2>${tableHtml(["Si lees…", "Piensa", "Suele ganar"], plain(SIG))}
      <h2>Las 9 trampas</h2><div class="tiles">${each(Object.entries(TR).filter(([k]) => k !== "W"), ([, [t, ex, d]]) => `<div class="tile"><h3>${esc(t)}</h3><p class="rule" lang="en">${esc(ex)}</p><p>${esc(d)}</p></div>`)}</div>
      <h2>Las 39 estaciones en una frase</h2>${each(stations, (d) => `<h3 class="dh">${badge(d.n)} ${esc(d.name)}</h3>${tableHtml(["Estación", "Idea", "Se delata por", "Trampa típica"], stationRow(d))}`)}
      <h2 id="vocab">Vocabulario</h2><label class="field">Buscar término <input type="search" data-input="vocab" autocomplete="off"></label><div id="voc">${tableHtml(["Término", "En castellano", "Lo que importa en el examen"], plain(VOC))}</div>`,
    actions: {
      vocab(el) {
        const q = norm(el.value.trim());
        for (const tr of $$("#voc tbody tr")) tr.hidden = !norm(tr.textContent).includes(q);
      },
    },
  };
}

export function master() {
  const M = D.study.master;
  const law = ([t, d], i) => `<li><b>${i + 1}. ${esc(t)}</b><span>${esc(d)}</span></li>`;
  const dom = (d) => `<a class="linecard" data-l="${d.n}" href="#/linea/${d.n}">${badge(d.n)}<div><h3>${esc(M.essence[d.n])}</h3><ul class="mini">${each(d.skills, (s) => `<li><b>${esc(s.short)}.</b> ${esc(s.rule)}</li>`)}</ul></div></a>`;
  const byWeight = [...D.study.domains].sort((a, b) => b.w - a.w);
  return {
    title: "Mapa maestro", tab: "library",
    html: `<div lang="en"><header class="head"><h1 lang="es">Mapa maestro</h1><p class="lede">Satisfy the binding constraint at the lowest cost and risk, enforce what matters in code, and be honest about the trade-off.</p></header>
      <h2 lang="es">Las 15 leyes</h2><ol class="laws">${each(M.laws, law)}</ol><h2 lang="es">Los dominios por peso</h2><div class="linelist">${each(byWeight, dom)}</div>
      <h2 lang="es">Resumen maestro</h2><div class="prose read" id="prose">${lessonHtml(M.md)}</div></div>`,
    mount: (root) => { decorate($("#prose", root)); },
  };
}
export function cheatsheet() {
  return {
    title: "Chuleta", tab: "library",
    html: `<header class="head"><h1>Chuleta de decisión</h1><p class="lede">Localiza la restricción que manda en el enunciado y busca su fila.</p></header><div lang="en" class="sheets">
      ${each(D.study.cheat, (t) => `<section><h2>${esc(t.t)}</h2>${tableHtml(t.h, plain(t.r))}</section>`)}
      <section class="wide"><h2>Trap catalog</h2>${tableHtml(["Trap", "How it shows up", "What wins"], plain(D.study.traps))}</section></div>`,
  };
}
export function tips() {
  const resource = ([kind, title, href]) => [esc(kind), `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(title)}</a>`];
  return {
    title: "Consejos", tab: "library",
    html: `<header class="head"><h1>Consejos y datos del examen</h1></header><div lang="en"><ol class="steps">${each(D.study.tips, ([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`)}</ol>
      <h2>The exam at a glance</h2>${tableHtml(["Item", "Detail"], plain(D.study.exam))}<h2>Resources</h2><p lang="es" class="muted">Estos enlaces necesitan conexión.</p>${tableHtml(["Type", "Resource"], D.study.resources.map(resource))}</div>`,
  };
}
