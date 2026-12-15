/* Lines, lessons and the platform reference. */
import { D, docsIndex, domain, refsFor } from "./data.js";
import { decorate, lessonHtml } from "./md.js";
import { accuracy, ofDomain, ofSkill, readCount, stationState } from "./progress.js";
import { save, stamp, store } from "./store.js";
import { $, badge, each, esc, icon, pct, plural, when } from "./ui.js";

const CONF = ["Floja", "A medias", "Segura"];

export function lines() {
  const card = (d) => {
    const read = d.skills.filter((s) => store.s.read[s.name]).length;
    const a = accuracy(ofDomain(d.n));
    const score = a.pct === null ? "sin practicar" : `${a.pct} % de aciertos`;
    return `<a class="linecard" data-l="${d.n}" href="#/linea/${d.n}">${badge(d.n)}<div><h2 lang="en">${esc(d.name)}</h2><p lang="en">${esc(d.sum)}</p>
      <div class="dots" aria-hidden="true">${each(d.skills, (s) => `<i class="${stationState(s.name)}"></i>`)}</div>
      <small>${read} de ${d.skills.length} estudiadas · ${score}</small></div><b class="wt">${d.w}<small>%</small></b></a>`;
  };
  return {
    title: "Líneas", tab: "lines",
    html: `<header class="head"><h1>Las siete líneas</h1><p class="lede">Siete dominios y 39 lecciones completas. Llevas ${readCount()}. El número grande es su peso en el examen.</p></header>
      <div class="linelist">${each(D.study.domains, card)}
      <a class="linecard" data-l="F" href="#/ref">${badge("F")}<div><h2>Lanzadera: fundamentos y plataforma</h2><p>Lo que el examen da por sabido: bucle agéntico, MCP, Claude Code, API, caché, Skills, Agent SDK.</p><small>${D.study.reference.length} módulos</small></div></a></div>`,
  };
}

function stopHtml(d, s, i) {
  const qs = ofSkill(s.name);
  const a = accuracy(qs);
  const score = a.pct === null ? "" : `${a.k} de ${a.n} bien`;
  const conf = (c, j) => `<button data-act="conf" data-skill="${esc(s.name)}" data-v="${j + 1}" aria-pressed="${store.s.conf[s.name] === j + 1}">${c}</button>`;
  return `<li class="${stationState(s.name)}"><i class="node" aria-hidden="true"></i><div class="stop">
    <h2><a href="#/l/${d.n}/${i + 1}">${esc(s.short)}</a></h2><p class="en-name" lang="en">${esc(s.name)}</p><p lang="en">${esc(s.what)}</p><p class="rule" lang="en">${esc(s.rule)}</p>
    <div class="row"><a class="btn pri" href="#/l/${d.n}/${i + 1}">Estudiar</a><button class="btn" data-act="practice" data-skill="${esc(s.name)}">Practicar ${qs.length}</button>
    <span class="muted">${score}</span></div>
    <div class="seg" role="group" aria-label="Tu confianza">${each(CONF, conf)}</div></div></li>`;
}
export function line([n]) {
  const d = domain(Number(n));
  if (!d) return lines();
  return {
    title: `Línea ${d.n}`, tab: "lines", line: d.n,
    html: `<header class="head sign" data-l="${d.n}"><div>${badge(d.n)}<h1 lang="en">${esc(d.name)}</h1></div><p>${d.w} % del examen · unas ${d.items} de 70 preguntas · ${plural(d.skills.length, "estación", "estaciones")}</p></header>
      <p class="lede" lang="en">${esc(d.sum)}</p><div class="row"><a class="btn" href="#/l/${d.n}/0">Visión general</a><button class="btn" data-act="domain" data-d="${d.n}">Examen de esta línea</button><a class="btn" href="#/primera/d${d.n}">Primera lectura en español</a></div>
      <ol class="stops" data-l="${d.n}">${each(d.skills, (s, i) => stopHtml(d, s, i))}</ol>`,
    actions: {
      conf(el) {
        const v = Number(el.dataset.v);
        store.s.conf[el.dataset.skill] = store.s.conf[el.dataset.skill] === v ? 0 : v;
        save();
        return "refresh";
      },
    },
  };
}

// ------------------------------------------------------------------ lesson
function strip(d, idx) {
  const item = (label, i, state) => `<a href="#/l/${d.n}/${i}" class="${state}" ${when(i === idx, 'aria-current="page"')}><i></i><span>${esc(label)}</span></a>`;
  return `<nav class="strip" data-l="${d.n}" aria-label="Estaciones de la línea ${d.n}">${item("General", 0, "head")}${each(d.skills, (s, i) => item(s.short, i + 1, stationState(s.name)))}</nav>`;
}
const lessonLabel = ([dn, i]) => (i ? domain(dn).skills[i - 1].short : `Línea D${dn}`);
function before(n, idx) {
  if (idx > 0) return [n, idx - 1];
  return n > 1 ? [n - 1, domain(n - 1).skills.length] : null;
}
function after(n, idx) {
  if (idx < domain(n).skills.length) return [n, idx + 1];
  return n < 7 ? [n + 1, 0] : null;
}
function neighbours(n, idx) {
  const prev = before(n, idx);
  const next = after(n, idx);
  const back = prev ? `<a class="btn" href="#/l/${prev.join("/")}">${icon("back")} ${esc(lessonLabel(prev))}</a>` : "<span></span>";
  const on = next ? `<a class="btn pri" href="#/l/${next.join("/")}">${esc(lessonLabel(next))} ${icon("next")}</a>` : "";
  return `<nav class="pn" lang="es" aria-label="Lección anterior y siguiente">${back}${on}</nav>`;
}
export const listenBtn = (lang) => when("speechSynthesis" in globalThis, `<button class="btn" data-act="listen" data-lang="${lang}">${icon("play")} Escuchar</button>`);

function readButton(key, texts) {
  const on = Boolean(store.s.read[key]);
  return `<button class="btn big ${on ? "ok" : "pri"}" lang="es" data-act="read" data-key="${esc(key)}" aria-pressed="${on}">${icon("check")} ${texts[on ? 1 : 0]}</button>`;
}
function lessonBody(d, idx) {
  if (idx === 0) return `<h1>${esc(d.name)}</h1><div class="row" lang="es">${listenBtn("en-US")}</div><div class="prose" id="prose">${lessonHtml(D.study.overviews[d.n])}</div>`;
  const s = d.skills[idx - 1];
  const full = D.study.lessons[s.name];
  return `<h1>${esc(s.name)}</h1><p class="obj">${esc(full.objective)}</p>
    <div class="row" lang="es">${listenBtn("en-US")}<button class="btn" data-act="practice" data-skill="${esc(s.name)}">${icon("ticket")} Practicar ${ofSkill(s.name).length}</button></div>
    <details class="minute" open><summary lang="es">En un minuto</summary><ul>${each(s.key, (k) => `<li>${esc(k)}</li>`)}</ul><p class="rule">${esc(s.rule)}</p>
      <ul class="traps">${each(s.traps, (t) => `<li>${esc(t)}</li>`)}</ul></details>
    <div class="prose" id="prose">${lessonHtml(full.md)}</div>
    ${readButton(s.name, ["Marcar como estudiada", "Lección estudiada"])}
    <section id="refs" class="refs" lang="es" hidden></section>`;
}
async function mountRefs(root, skill) {
  const box = $("#refs", root);
  const list = refsFor(await docsIndex(), skill);
  if (!box || !list.length) return;
  box.innerHTML = `<h2>Documentación oficial de esta estación</h2><ul class="links">${each(list, (p) => `<li><a href="#/doc/${esc(p.id)}" lang="en">${esc(p.t)}</a></li>`)}</ul>`;
  box.hidden = false;
}
const toggleRead = {
  read(el) {
    const { key } = el.dataset;
    store.s.read[key] = !store.s.read[key];
    if (store.s.read[key]) { store.s.last = key; stamp(5); }
    save();
    return "refresh";
  },
};

export function lesson([n, i]) {
  const d = domain(Number(n));
  const idx = Number(i);
  if (!d || !(idx >= 0 && idx <= d.skills.length)) return lines();
  const skill = d.skills[idx - 1];
  const where = idx ? `Estación ${idx} de ${d.skills.length}` : "Visión general de la línea";
  return {
    title: skill?.short ?? d.name, tab: "lines", line: d.n, reading: true,
    html: `${strip(d, idx)}<article class="read" data-l="${d.n}" lang="en"><p class="crumb" lang="es">${badge(d.n)} ${where}</p>${lessonBody(d, idx)}${neighbours(d.n, idx)}</article>`,
    mount(root) {
      decorate($("#prose", root));
      const here = $(".strip [aria-current]", root);
      here.parentElement.scrollLeft = here.offsetLeft - here.parentElement.clientWidth / 2 + here.clientWidth / 2;
      if (skill) mountRefs(root, skill.name).catch(() => {});
    },
    actions: toggleRead,
  };
}

// ------------------------------------------------------------------ reference modules
export function reference([id]) {
  const all = D.study.reference;
  const i = all.findIndex((r) => r.id === id);
  if (i < 0) return referenceList(all);
  const r = all[i];
  const prev = all[i - 1] ? `<a class="btn" href="#/ref/${all[i - 1].id}">${icon("back")} Anterior</a>` : "<span></span>";
  const next = all[i + 1] ? `<a class="btn pri" href="#/ref/${all[i + 1].id}">Siguiente ${icon("next")}</a>` : "";
  return {
    title: r.title, tab: "lines", line: "F", reading: true,
    html: `<article class="read" data-l="F" lang="en"><p class="crumb" lang="es">${badge("F")} ${esc(r.group)} · ${i + 1} de ${all.length}</p><h1>${esc(r.title)}</h1><div class="row" lang="es">${listenBtn("en-US")}</div>
      <div class="prose" id="prose">${lessonHtml(r.md)}</div>${readButton(`ref:${r.id}`, ["Marcar como estudiado", "Módulo estudiado"])}
      <nav class="pn" lang="es" aria-label="Módulo anterior y siguiente">${prev}${next}</nav></article>`,
    mount: (root) => { decorate($("#prose", root)); },
    actions: toggleRead,
  };
}
function referenceList(all) {
  const isRead = (r) => store.s.read[`ref:${r.id}`];
  const done = all.filter(isRead).length;
  const item = (r) => `<li class="${isRead(r) ? "done" : ""}"><a href="#/ref/${r.id}" lang="en">${esc(r.title)}</a></li>`;
  const group = (g) => `<h2>${esc(g)}</h2><ul class="links">${each(all.filter((r) => r.group === g), item)}</ul>`;
  return {
    title: "Fundamentos", tab: "lines", line: "F",
    html: `<header class="head sign" data-l="F"><div>${badge("F")}<h1>Fundamentos y plataforma</h1></div><p>${done} de ${all.length} módulos · ${pct(done, all.length)} %</p></header>
      <p class="lede">La guía oficial da por sabido el nivel Foundations. Si un término te frena en las preguntas, está aquí.</p>${each([...new Set(all.map((r) => r.group))], group)}`,
  };
}
