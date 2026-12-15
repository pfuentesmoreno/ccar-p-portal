/* Ticket machine, exam runner, results and history. */
import { D, domain, lessonHref } from "./data.js";
import { FORMATS, LEVELS, SECS_PER_ITEM, SOURCES, available, defaults, generate } from "./generator.js";
import { accuracy, dueQuestions, ofDomain, wrongQuestions } from "./progress.js";
import { recordAnswer, save, saveExam, stamp, store } from "./store.js";
import { $, $$, ask, badge, buzz, clock, each, esc, icon, pct, plural, shuffle, when } from "./ui.js";

const L = "ABCDE";
const MAX_HISTORY = 60;
const config = { ...defaults(), ...store.s.set.exam };
const shortOf = (q) => D.skills.get(q.s)?.short ?? q.s;

// ------------------------------------------------------------------ start
function start(title, questions, { now = true, limit = 0, mode = "practice" } = {}) {
  const ord = Object.fromEntries(questions.map((q) => [q.id, shuffle(q.o.map((_, i) => i))]));
  saveExam({ title, mode, now, limit, ids: questions.map((q) => q.id), ord, i: 0, ans: {}, flag: {}, chk: {}, t: {}, secs: 0, done: false });
  location.hash = "#/examen/curso";
}
/** Starts an exam, asking first when another one is half done. */
export async function launch(title, questions, opt) {
  if (!questions.length) return;
  const x = store.exam;
  const busy = x && !x.done;
  const text = busy ? `Si empiezas otro, se pierde "${x.title}" (pregunta ${x.i + 1} de ${x.ids.length}).` : "";
  if (busy && !await ask({ title: "Tienes un examen a medias", text, ok: "Empezar otro", cancel: "Volver" })) return;
  start(title, questions, opt);
}
export const startMock = () => launch("Simulacro completo", generate({ ...defaults(), n: 70 }), { now: false, limit: 7200, mode: "mock" });
export const practiceSkill = (name) => launch(D.skills.get(name).short, shuffle(D.bank.filter((q) => q.s === name)));
export const practiceDomain = (n) => launch(`Línea D${n}`, generate({ ...defaults(), n: 20, dom: [n] }));
export const practiceDue = () => launch("Repaso de fallos", shuffle(dueQuestions()).slice(0, 30), { mode: "review" });

// ------------------------------------------------------------------ ticket machine
function seg(name, options, label) {
  const button = ([v, [text]]) => `<button data-act="set" data-k="${name}" data-v="${v}" aria-pressed="${String(config[name]) === v}">${text}</button>`;
  return `<div class="fld"><span>${label}</span><div class="seg" role="group" aria-label="${label}">${each(Object.entries(options), button)}</div></div>`;
}
const FEEDBACK = { now: ["Al responder"], end: ["Al final"] };

function summary() {
  const n = Math.min(config.n, available(config).length);
  if (!n) return { n, text: "No hay preguntas con esos filtros" };
  const time = config.time ? `${Math.round((n * SECS_PER_ITEM) / 60)} min` : "sin límite";
  return { n, text: `${plural(n, "pregunta", "preguntas")} · ${time}` };
}
function machine() {
  const s = summary();
  const line = (d) => `<button class="lnbtn" data-act="dom" data-l="${d.n}" data-d="${d.n}" aria-pressed="${config.dom.includes(d.n)}" aria-label="D${d.n}, ${esc(d.name)}">D${d.n}<small>${d.w} %</small></button>`;
  const size = (n) => `<button data-act="set" data-k="n" data-v="${n}" aria-pressed="${config.n === n}">${n}</button>`;
  return `<section class="machine" aria-labelledby="mach"><header><h2 id="mach">Máquina de billetes</h2><p>Monta tu propio examen</p></header>
    <div class="fld"><span>Líneas</span><div class="lnbtns">${each(D.study.domains, line)}</div></div>
    <div class="fld"><label for="qn">Preguntas <output id="qnv">${config.n}</output></label><input id="qn" type="range" min="5" max="100" step="5" value="${config.n}" data-input="count">
      <div class="seg">${each([10, 20, 35, 70], size)}</div></div>
    <div class="two">${seg("src", SOURCES, "Origen")}${seg("lv", LEVELS, "Dificultad")}${seg("fmt", FORMATS, "Formato")}${seg("fb", FEEDBACK, "Corrección")}</div>
    <div class="checks"><label><input type="checkbox" data-change="flag" data-k="time"${when(config.time, " checked")}> Con tiempo, al ritmo del examen real</label>
      <label><input type="checkbox" data-change="flag" data-k="weight"${when(config.weight, " checked")}> Reparto según el peso oficial</label></div>
    <div class="print"><p id="sum" aria-live="polite">${s.text}</p><button class="btn sig" data-act="print"${when(!s.n, " disabled")}>${icon("ticket")} Sacar billete</button></div></section>`;
}
function presets() {
  const wrong = wrongQuestions().length;
  const items = [
    ["mock", "Simulacro completo", "70 preguntas, 120 min y corrección al final.", false],
    ["diag", "Diagnóstico", "20 preguntas de las siete líneas, corregidas al momento.", false],
    ["wrong", "Falladas", wrong ? `${plural(wrong, "pregunta", "preguntas")} que fallaste la última vez.` : "Ninguna por ahora.", !wrong],
    ["off", "Muestras oficiales", "Las 3 preguntas publicadas en la guía v1.1.", false],
  ];
  return `<div class="presets">${each(items, ([k, t, d, off]) => `<button class="preset" data-act="preset" data-v="${k}"${when(off, " disabled")}><b>${t}</b><span>${d}</span></button>`)}</div>`;
}
const PRESETS = {
  mock: startMock,
  diag: () => launch("Diagnóstico", generate(defaults())),
  wrong: () => launch("Preguntas falladas", shuffle(wrongQuestions()).slice(0, 40), { mode: "review" }),
  off: () => launch("Muestras oficiales", D.bank.filter((q) => q.off)),
};
function storeConfig() {
  store.s.set.exam = { ...config };
  save();
  return "refresh";
}
function toggleLine(d) {
  const next = config.dom.includes(d) ? config.dom.filter((n) => n !== d) : [...config.dom, d].sort((a, b) => a - b);
  config.dom = next.length ? next : [d];
}
const setupActions = {
  preset(el) { PRESETS[el.dataset.v](); },
  set(el) {
    const { k, v } = el.dataset;
    config[k] = typeof config[k] === "number" ? Number(v) : v;
    return storeConfig();
  },
  dom(el) { toggleLine(Number(el.dataset.d)); return storeConfig(); },
  count(el) {
    config.n = Number(el.value);
    $("#qnv").textContent = config.n;
    $("#sum").textContent = summary().text;
    storeConfig();
  },
  flag(el) { config[el.dataset.k] = el.checked; return storeConfig(); },
  print() {
    const questions = generate(config);
    const limit = config.time ? Math.round(questions.length * SECS_PER_ITEM) : 0;
    launch("Examen a medida", questions, { now: config.fb === "now", limit, mode: "custom" });
  },
  repeat: repeatExam,
};

export function setup() {
  const x = store.exam;
  const resume = x && !x.done
    ? `<a class="resume" href="#/examen/curso">${icon("play")}<span><b>Sigue con: ${esc(x.title)}</b>Pregunta ${x.i + 1} de ${x.ids.length}. El reloj está parado.</span></a>` : "";
  return {
    title: "Exámenes", tab: "exam", actions: setupActions,
    html: `<header class="head"><h1>Exámenes</h1><p class="lede">${D.bank.length} preguntas con explicación de cada opción. Las opciones se barajan cada vez, para que no memorices la letra.</p></header>
      ${resume}${presets()}<div class="exgrid">${machine()}${historyList(6)}</div>`,
  };
}

// ------------------------------------------------------------------ runner
const isOk = (q, sel = []) => sel.length === q.a.length && q.a.every((k) => sel.includes(k));
const current = () => { const x = store.exam; return { x, q: D.byId.get(x.ids[x.i]) }; };
const answered = (x) => x.ids.filter((id) => x.ans[id]?.length).length;

function optionHtml(q, x, orig, pos, show) {
  const on = (x.ans[q.id] ?? []).includes(orig);
  const good = q.a.includes(orig);
  const state = `${when(show && good, " good")}${when(show && on && !good, " bad")}`;
  const mark = show && (good || on) ? icon(good ? "check" : "cross") : L[pos];
  const text = `${esc(q.o[orig])}${when(show, `<small>${esc(q.w?.[orig])}</small>`)}`;
  // Native Spanish for the pilot items: the translator dialog takes it from data-es
  // (unitsIn reads it) instead of sending this text to the Bergamot engine.
  const es = q.es ? `${esc(q.es.o?.[orig] ?? q.o[orig])}${when(show, `<small>${esc(q.es.w?.[orig] ?? q.w?.[orig])}</small>`)}` : "";
  return `<button class="opt${state}" data-act="pick" data-o="${orig}" aria-pressed="${on}"${when(show, ' aria-disabled="true"')}><i>${mark}</i><span${es ? ` data-es="${esc(es)}"` : ""}>${text}</span></button>`;
}
function explain(q, x) {
  const ok = isOk(q, x.ans[q.id]);
  const letters = q.a.map((k) => L[x.ord[q.id].indexOf(k)]).sort((a, b) => a.localeCompare(b)).join(" y ");
  const verdict = ok ? "Correcta" : `Incorrecta. Era la ${letters}`;
  return `<div class="fb ${ok ? "ok" : "ko"}" role="status"><b>${verdict}</b><p lang="en"${q.es ? ` data-es="${esc(q.es.e ?? q.e)}"` : ""}>${esc(q.e)}</p>
    ${when(q.trap, `<p lang="en"><b lang="es">Trampa:</b> ${esc(q.trap)}</p>`)}<p><a href="${lessonHref(q.s)}">Ir a la lección: ${esc(shortOf(q))}</a></p></div>`;
}
function questionHtml(q, x, show) {
  const rule = q.a.length > 1 ? `Elige ${q.a.length}. Solo puntúa si aciertas todas.` : "Elige una.";
  const esStem = q.es ? ` data-es="${esc(q.es.q ?? q.q)}"` : "";
  const esArt = q.es?.art ? ` data-es="${esc(q.es.art)}"` : "";
  return `<p class="stem" lang="en"${esStem}>${esc(q.q)}</p>${when(q.art, `<pre lang="en"${esArt}>${esc(q.art)}</pre>`)}<p class="muted">${rule}</p>
    <div class="opts" lang="en">${each(x.ord[q.id], (orig, pos) => optionHtml(q, x, orig, pos, show))}</div>${show ? explain(q, x) : ""}`;
}
function jumpClass(x, id, i) {
  const names = [];
  if (i === x.i) names.push("cur");
  if (x.ans[id]?.length) names.push("ans");
  if (x.flag[id]) names.push("flag");
  if (x.chk[id]) names.push(isOk(D.byId.get(id), x.ans[id]) ? "ok" : "ko");
  return names.join(" ");
}
function track(x) {
  const item = (id, i) => `<button data-act="jump" data-i="${i}" class="${jumpClass(x, id, i)}" aria-label="Pregunta ${i + 1}">${i + 1}</button>`;
  return `<details class="jump"><summary>${answered(x)} de ${x.ids.length} respondidas</summary><div>${each(x.ids, item)}</div></details>`;
}
function mainButton(q, x, show) {
  if (x.now && !show) return `<button class="btn pri" data-act="check"${when((x.ans[q.id] ?? []).length !== q.a.length, " disabled")}>Comprobar</button>`;
  if (x.i === x.ids.length - 1) return `<button class="btn pri" data-act="end">Terminar</button>`;
  return `<button class="btn pri" data-act="go" data-v="1">Siguiente ${icon("next")}</button>`;
}
function controls(q, x, show) {
  const canSkip = x.now && !show && x.i < x.ids.length - 1;
  return `<div class="ctrl"><button class="btn sq" data-act="go" data-v="-1" aria-label="Anterior"${when(!x.i, " disabled")}>${icon("back")}</button>
    <button class="btn sq" data-act="flag" aria-label="Marcar para revisar" aria-pressed="${Boolean(x.flag[q.id])}">${icon("flag")}</button>
    ${when(canSkip, `<button class="btn" data-act="go" data-v="1">Saltar</button>`)}${mainButton(q, x, show)}</div>`;
}

function finish() {
  const { x } = current();
  const dom = {};
  let ok = 0;
  for (const id of x.ids) {
    const q = D.byId.get(id);
    const hit = isOk(q, x.ans[id]);
    dom[q.d] ??= [0, 0];
    dom[q.d][1] += 1;
    if (hit) { ok += 1; dom[q.d][0] += 1; }
    if (x.ans[id]?.length && !x.chk[id]) recordAnswer(id, hit);
  }
  x.done = true;
  x.res = { ok, n: x.ids.length, pct: pct(ok, x.ids.length), dom, secs: Math.round(x.secs) };
  store.s.hist.push({ ts: Date.now(), title: x.title, mode: x.mode, ids: x.ids, limit: x.limit, now: x.now, ...x.res });
  store.s.hist = store.s.hist.slice(-MAX_HISTORY);
  if (!x.now) stamp(answered(x));
  save();
  saveExam(x);
  location.hash = "#/examen/resultado";
}

/** Runs only while the question is on screen: leaving the exam pauses it. */
function runTimer(root) {
  const { x } = current();
  const el = $("#tm", root);
  const paint = () => {
    const left = x.limit - x.secs;
    el.textContent = clock(x.limit ? left : x.secs);
    el.classList.toggle("low", x.limit > 0 && left < 600);
  };
  let before = performance.now();
  const advance = () => {
    const now = performance.now();
    const step = document.hidden ? 0 : Math.min((now - before) / 1000, 2); // longer gaps mean the device slept
    before = now;
    const id = x.ids[x.i];
    x.secs += step;
    x.t[id] = (x.t[id] ?? 0) + step;
  };
  const timer = setInterval(() => {
    advance();
    paint();
    if (x.limit && x.secs >= x.limit) { clearInterval(timer); finish(); }
  }, 1000);
  paint();
  return () => {
    clearInterval(timer);
    if (!x.done) advance();
    if (store.exam === x) saveExam(x);
  };
}

function move(i) {
  const { x } = current();
  if (i < 0 || i >= x.ids.length) return null;
  x.i = i;
  saveExam(x);
  return "top";
}
function pick(el) {
  const { x, q } = current();
  if (x.chk[q.id]) return null;
  const k = Number(el.dataset.o);
  const sel = x.ans[q.id] ?? [];
  if (q.a.length === 1) x.ans[q.id] = [k];
  else if (sel.includes(k)) x.ans[q.id] = sel.filter((v) => v !== k);
  else if (sel.length < q.a.length) x.ans[q.id] = [...sel, k];
  saveExam(x);
  return "refresh";
}
function check() {
  const { x, q } = current();
  if ((x.ans[q.id] ?? []).length !== q.a.length || x.chk[q.id]) return null;
  const ok = isOk(q, x.ans[q.id]);
  x.chk[q.id] = 1;
  recordAnswer(q.id, ok);
  stamp();
  save();
  saveExam(x);
  buzz(ok ? 15 : [30, 60, 30]);
  return "refresh";
}
async function end() {
  const { x } = current();
  const left = x.ids.length - answered(x);
  const text = `${left === 1 ? "Queda 1 pregunta" : `Quedan ${left} preguntas`} sin responder. Cuentan como fallo.`;
  if (!left || await ask({ title: "¿Terminar ya?", text, ok: "Terminar" })) finish();
}
async function quit() {
  const text = "Se borra este intento. Si solo quieres parar, ve a otra pantalla: se guarda y el reloj se detiene.";
  if (!await ask({ title: "¿Abandonar el examen?", text, ok: "Abandonar" })) return;
  saveExam(null);
  location.hash = "#/examen";
}
const runActions = {
  pick, check, end, quit,
  go: (el) => move(current().x.i + Number(el.dataset.v)),
  jump: (el) => move(Number(el.dataset.i)),
  flag() {
    const { x, q } = current();
    x.flag[q.id] = !x.flag[q.id];
    saveExam(x);
    return "refresh";
  },
};
const KEYS = { ArrowRight: '[data-act="go"][data-v="1"]', ArrowLeft: '[data-act="go"][data-v="-1"]' };
function runKeys(e) {
  if (e.ctrlKey || e.metaKey || e.altKey || $("dialog[open]")) return;
  const pos = /^[1-5]$/.test(e.key) ? Number(e.key) - 1 : "abcde".indexOf(e.key.toLowerCase());
  if (pos >= 0 && e.key.length === 1) $$(".opts .opt")[pos]?.click();
  else if (KEYS[e.key]) $(KEYS[e.key])?.click();
  else if (e.key === "Enter" && !e.target.closest("button,a,summary")) $(".ctrl .pri")?.click();
}
async function keepAwake() {
  try { return await navigator.wakeLock?.request("screen"); } catch { return null; }
}

export function run() {
  const x = store.exam;
  if (!x) return setup();
  if (x.done) return results();
  const { q } = current();
  const show = Boolean(x.now && x.chk[q.id]);
  return {
    title: x.title, tab: "exam", line: q.d, focus: true, actions: runActions,
    html: `<div class="runner" data-l="${q.d}"><header class="runh"><div><b>${esc(x.title)}</b><span>Pregunta ${x.i + 1} de ${x.ids.length}</span></div><time id="tm" aria-label="Tiempo"></time>
        <button class="btn sq" data-act="quit" aria-label="Abandonar">${icon("cross")}</button></header>
      <div class="rail" aria-hidden="true"><i style="width:${pct(x.i + 1, x.ids.length)}%"></i></div>
      <p class="crumb">${badge(q.d)} <span lang="en">${esc(domain(q.d).name)}</span>${when(q.off, " · muestra oficial")}</p>
      ${questionHtml(q, x, show)}${controls(q, x, show)}${track(x)}</div>`,
    mount(root) {
      const stop = runTimer(root);
      const lock = keepAwake();
      document.addEventListener("keydown", runKeys);
      return () => {
        stop();
        lock.then((l) => l?.release());
        document.removeEventListener("keydown", runKeys);
      };
    },
  };
}

// ------------------------------------------------------------------ results
const VERDICTS = [
  [90, "Vía libre", "Nivel de examen. Mantén el ritmo y repasa los fallos."],
  [75, "Precaución", "Vas bien, pero sin margen. Relee las lecciones que fallaste."],
  [0, "Servicio interrumpido", "Aún no. Vuelve a las líneas más flojas y practica por estación."],
];
const levelOf = (p) => VERDICTS.findIndex(([min]) => p >= min);
const barRow = (d, ok, n) => `<li data-l="${d}"><b>D${d}</b><span class="bar"><i style="width:${pct(ok, n)}%"></i></span><small>${n ? `${ok}/${n}` : "–"}</small></li>`;
let filter = "bad";

function ticketHtml(x) {
  const r = x.res;
  const level = levelOf(r.pct);
  const [, word, advice] = VERDICTS[level];
  // Estimate on the real scale: the official formula is not public, so this linear
  // reference (100 + 9 per percentage point) is labelled "estimado", never a score.
  const scaled = Math.round(100 + 9 * r.pct);
  return `<section class="ticket" data-v="${level}"><div class="tk1"><p>${esc(x.title)}</p><strong>${r.pct}<small>%</small></strong><p>estimado ≈ <b>${scaled}</b><small> / 1.000</small> · corte 720</p><p>${r.ok} de ${r.n} bien · ${clock(r.secs)} · ${Math.round(r.secs / r.n)} s por pregunta</p><em>${word}</em></div>
    <div class="tk2"><ul class="bars">${each(Object.entries(r.dom), ([d, [ok, n]]) => barRow(d, ok, n))}</ul></div></section><p class="lede">${advice}</p>
    <p class="muted">El examen real puntúa de 100 a 1.000 y se aprueba con 720, con una fórmula que no es pública: la cifra «estimado» es solo una referencia lineal (100 + 9 × tu porcentaje), no una nota oficial. Como referencia, busca un 90 % estable en los simulacros.</p>`;
}
const FILTERS = {
  bad: ["Fallos", (x, q) => !isOk(q, x.ans[q.id])],
  all: ["Todas", () => true],
  flag: ["Marcadas", (x, q) => x.flag[q.id]],
};
function reviewList(x) {
  const list = x.ids.map((id, i) => ({ q: D.byId.get(id), i })).filter(({ q }) => FILTERS[filter][1](x, q));
  const item = ({ q, i }) => {
    const ok = isOk(q, x.ans[q.id]);
    return `<details class="rev"><summary>${badge(q.d)}<span>${i + 1}. ${esc(shortOf(q))}${when(!x.ans[q.id]?.length, " · sin responder")}</span><i class="${ok ? "ok" : "ko"}">${icon(ok ? "check" : "cross")}</i></summary>${questionHtml(q, x, true)}</details>`;
  };
  return each(list, item) || `<p class="muted">No hay preguntas con este filtro.</p>`;
}
export function results() {
  const x = store.exam;
  if (!x?.done) return setup();
  const bad = x.ids.map((id) => D.byId.get(id)).filter((q) => !isOk(q, x.ans[q.id]));
  const skills = [...new Set(bad.map((q) => q.s))];
  const skillLink = (s) => `<li><a href="${lessonHref(s)}">${esc(D.skills.get(s)?.short ?? s)}</a></li>`;
  return {
    title: "Resultado", tab: "exam",
    html: `<h1 class="sr">Resultado</h1>${ticketHtml(x)}
      <div class="row"><button class="btn pri" data-act="retry"${when(!bad.length, " disabled")}>${bad.length ? `Repetir ${plural(bad.length, "fallo", "fallos")}` : "Sin fallos"}</button><a class="btn" href="#/examen">Otro examen</a></div>
      ${when(skills.length, `<h2>Estaciones que repasar</h2><ul class="links">${each(skills, skillLink)}</ul>`)}
      <h2>Revisión</h2><div class="seg">${each(Object.entries(FILTERS), ([k, [t]]) => `<button data-act="filter" data-v="${k}" aria-pressed="${filter === k}">${t}</button>`)}</div>${reviewList(x)}`,
    actions: {
      retry() { start("Fallos del examen", shuffle(bad), { mode: "review" }); },
      filter(el) { filter = el.dataset.v; return "refresh"; },
      pick: () => null,
    },
  };
}

// ------------------------------------------------------------------ history
function repeatExam(el) {
  const h = store.s.hist[Number(el.dataset.i)];
  launch(h.title, shuffle(h.ids.map((id) => D.byId.get(id)).filter(Boolean)), { now: h.now, limit: h.limit, mode: h.mode });
}
function historyList(max) {
  const list = store.s.hist.map((h, i) => ({ h, i })).slice(-max).reverse();
  if (!list.length) return `<section><h2>Últimos viajes</h2><p class="muted">Todavía no has terminado ningún examen. El diagnóstico es buen punto de partida.</p></section>`;
  const date = (ts) => new Date(ts).toLocaleString("es", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const row = ({ h, i }) => `<li><b class="sc" data-v="${levelOf(h.pct)}">${h.pct}%</b><span>${esc(h.title)}<small>${date(h.ts)} · ${h.ok}/${h.n} · ${clock(h.secs)}</small></span><button class="btn" data-act="repeat" data-i="${i}">Repetir</button></li>`;
  return `<section><h2>Últimos viajes</h2><ul class="hist">${each(list, row)}</ul><p><a href="#/examen/historial">Evolución y resultados por línea</a></p></section>`;
}
function chart() {
  const pts = store.s.hist.filter((h) => h.n >= 10).slice(-20);
  if (pts.length < 2) return "";
  const x = (i) => 46 + (i * 600) / (pts.length - 1);
  const y = (p) => 190 - p * 1.7;
  const grid = (p) => `<path class="gl" d="M46 ${y(p)}H650"/><text x="36" y="${y(p) + 5}" text-anchor="end">${p}</text>`;
  const dot = (h, i) => `<circle cx="${x(i)}" cy="${y(h.pct)}" r="${h.mode === "mock" ? 9 : 6}"><title>${esc(h.title)}: ${h.pct}%</title></circle>`;
  return `<figure class="chart"><svg viewBox="0 0 670 210" role="img" aria-label="Evolución de tus resultados, en porcentaje">${each([0, 50, 75, 90], grid)}
    <polyline points="${pts.map((h, i) => `${x(i)},${y(h.pct)}`).join(" ")}"/>${each(pts, dot)}</svg>
    <figcaption>Exámenes de 10 preguntas o más, en %. Los puntos grandes son simulacros completos.</figcaption></figure>`;
}
export function history() {
  const row = (d) => { const a = accuracy(ofDomain(d.n)); return barRow(d.n, a.k, a.n); };
  return {
    title: "Historial", tab: "exam", actions: { repeat: repeatExam },
    html: `<header class="head"><h1>Historial</h1><p class="lede">Aciertos en tu último intento de cada pregunta, por línea.</p></header><ul class="bars">${each(D.study.domains, row)}</ul>${chart()}${historyList(MAX_HISTORY)}`,
  };
}
