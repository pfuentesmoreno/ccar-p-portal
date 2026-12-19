/* Shell: router, navigation, global actions and service worker updates. */
import { loadCore } from "./data.js";
import { doc, pdfs, source } from "./docs.js";
import { history as examHistory, practiceDomain, practiceSkill, results, run, setup, startMock } from "./exam.js";
import { home, plan } from "./home.js";
import { lesson, line, lines, reference } from "./learn.js";
import { cheatsheet, course, first, library, master, summary, tips, tricks } from "./library.js";
import { material, mergeMaterial } from "./material.js";
import { autoDownload, bag, complete, onBag } from "./offline.js";
import { dueCards, dueQuestions } from "./progress.js";
import { cards, drill, review } from "./review.js";
import { search } from "./search.js";
import { applyLook, install, settings } from "./settings.js";
import { stopSpeech, toggleSpeech } from "./speech.js";
import { store } from "./store.js";
import { $, $$, each, icon, pct, toast } from "./ui.js";

const EXAM = { curso: run, resultado: results, historial: examHistory };
const ROUTES = {
  "": home, plan, lineas: lines, linea: line, l: lesson, ref: reference,
  examen: ([sub]) => (EXAM[sub] ?? setup)(),
  repaso: review, tarjetas: cards, entreno: drill,
  biblioteca: library, primera: first, resumen: summary, trucos: tricks, curso: course,
  maestro: master, chuleta: cheatsheet, consejos: tips, fuente: source, doc, pdf: pdfs,
  buscar: search, ajustes: settings, material,
};
const TABS = [
  ["home", "#/", "platform", "Andén"], ["lines", "#/lineas", "lines", "Líneas"], ["exam", "#/examen", "ticket", "Examen"],
  ["review", "#/repaso", "review", "Repaso"], ["library", "#/biblioteca", "kiosk", "Biblioteca"],
];

const main = $("#main");
let view = {};
let leave = null;
let turn = 0;

// ------------------------------------------------------------------ render
function parseHash() {
  const [path, query = ""] = location.hash.replace(/^#\/?/, "").split("?");
  const [name = "", ...args] = path.split("/").map(decodeURIComponent);
  return { name, args, query: new URLSearchParams(query) };
}
function paintBadge(due) {
  if (due) navigator.setAppBadge?.(due).catch(() => {});
  else navigator.clearAppBadge?.().catch(() => {});
}
function paintNav() {
  const due = dueQuestions().length + dueCards().length;
  const current = (id) => (view.tab === id ? ' aria-current="page"' : "");
  const count = (id) => (id === "review" && due ? `<b>${due}</b>` : "");
  $("#tabs").innerHTML = each(TABS, ([id, href, pic, label]) => `<a href="${href}"${current(id)}>${icon(pic)}<span>${label}</span>${count(id)}</a>`);
  for (const a of $$(".topbar a[data-tab]")) {
    if (a.dataset.tab === view.tab) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  paintBadge(due);
}
const CONTROLS = "[data-act],[data-change]";
const keyOf = (el) => JSON.stringify({ ...el.dataset });
const focusedControl = () => document.activeElement?.closest(CONTROLS);

function paintView(keep) {
  main.innerHTML = view.html;
  main.classList.toggle("still", keep);
  document.title = `${view.title} · Metro CCAR-P`;
  document.body.dataset.l = view.line ?? "";
  document.body.classList.toggle("focus", Boolean(view.focus));
  document.body.classList.toggle("reading", Boolean(view.reading));
}
/** keep: redraw in place after an action, without moving the scroll or the focus. */
async function render(keep = false) {
  turn += 1;
  const mine = turn;
  const { name, args, query } = parseHash();
  const next = await (ROUTES[name] ?? home)(args, query);
  if (mine !== turn) return;
  leave?.();
  if (!keep) stopSpeech();
  const focused = keep && focusedControl() ? keyOf(focusedControl()) : "";
  const y = scrollY;
  view = next;
  paintView(keep);
  paintNav();
  if (!keep) {
    scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
  const stop = view.mount?.(main);
  leave = typeof stop === "function" ? stop : null;
  if (store.s.set.lang === "es") translatePainted();
  if (!keep) return;
  scrollTo(0, y);
  if (focused) $$(CONTROLS, main).find((el) => keyOf(el) === focused)?.focus({ preventScroll: true });
}
function showError(e) {
  console.error(e);
  main.innerHTML = `<section class="done"><h1>No se ha podido abrir</h1><p class="lede">Falta contenido por descargar o no hay conexión. Vuelve a intentarlo en un momento.</p><div class="row"><button class="btn pri" data-act="reload">Reintentar</button><a class="btn" href="#/">Ir al andén</a></div></section>`;
}

// ------------------------------------------------------------------ translation
/* Loaded on first use: it needs a newer browser than the rest of the app. */
const translator = () => import("./translate.js");

/** The top-bar button is a language switch: its label says what the next press does. */
function paintLangButton() {
  const es = store.s.set.lang === "es";
  const b = $("#trbtn");
  b.setAttribute("aria-pressed", String(es));
  // The label is about the page, not about a modal: the next press turns the page.
  b.setAttribute("aria-label", es ? "Página en inglés" : "Página en castellano");
  b.setAttribute("title", es ? "Pasar la página a inglés (T)" : "Pasar la página a castellano (T)");
}
document.addEventListener("langchange", paintLangButton);
paintLangButton();

/** With Spanish on, every view comes out translated as it is painted. */
async function translatePainted() {
  try { await (await translator()).applyPageLang(); } catch (e) { console.warn("Translator:", e.message); }
}

async function translateView() {
  const toEs = store.s.set.lang !== "es";
  try {
    const mod = await translator();
    if (await mod.setPageLang(toEs ? "es" : "en")) return;
    // The engine could not start: undo the switch and say why.
    await mod.setPageLang("en");
    toast(navigator.onLine
      ? "Este navegador no puede usar el traductor."
      : "El traductor aún no está descargado. Conéctate una vez y se guardará para usarlo sin conexión.");
  } catch (e) {
    console.warn("Translator:", e.message);
    toast("Este navegador no puede usar el traductor.");
  }
}

/** The other button opens the translation dialog: the copy the person had marked, or the whole view. */
let marked = "";
function selectedText() {
  const selection = getSelection();
  return selection.rangeCount && main.contains(selection.anchorNode) ? selection.toString() : "";
}
// Read before the click, because pressing a button can clear the selection.
$("#trmodal").addEventListener("pointerdown", () => { marked = selectedText(); });
async function translateModal() {
  const text = marked;
  marked = "";
  try {
    const { openTranslation } = await translator();
    await openTranslation(text);
  } catch (e) {
    console.warn("Translator:", e.message);
    toast("Este navegador no puede usar el traductor.");
  }
}

// ------------------------------------------------------------------ actions
const globalActions = {
  translate: translateView,
  "translate-modal": translateModal,
  async "translate-retry"() { (await translator()).retryTranslation(); },
  async "translate-mode"(el) { (await translator()).showOriginal(el); },
  "translate-close"() { $("#tr").close(); },
  practice(el) { practiceSkill(el.dataset.skill); },
  domain(el) { practiceDomain(Number(el.dataset.d)); },
  listen: toggleSpeech,
  jumpto(el) { document.getElementById(el.dataset.id)?.scrollIntoView(); },
  reload() { location.reload(); },
};
async function act(name, el) {
  const result = await (view.actions?.[name] ?? globalActions[name])?.(el);
  if (result === "refresh" || result === "top") await render(true);
  if (result === "top") scrollTo(0, 0);
}
const perform = (name, el) => act(name, el).catch(showError);

/** Pages mirrored from the docs link to each other as #p=<id>&a=<anchor>. */
function openMirrorLink(a) {
  const to = new URLSearchParams(a.getAttribute("href").slice(1));
  const anchor = to.get("a");
  const query = anchor ? `?a=${encodeURIComponent(anchor)}` : "";
  location.hash = `#/doc/${to.get("p")}${query}`;
}
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act]");
  const link = e.target.closest('a[href^="#p="]');
  if (el && !el.disabled) {
    if (el.tagName === "A") e.preventDefault();
    perform(el.dataset.act, el);
  } else if (link) {
    e.preventDefault();
    openMirrorLink(link);
  }
});
document.addEventListener("change", (e) => { if (e.target.dataset.change) perform(e.target.dataset.change, e.target); });
document.addEventListener("input", (e) => { if (e.target.dataset.input) perform(e.target.dataset.input, e.target); });
document.addEventListener("keydown", (e) => {
  if ($("dialog[open]") || e.ctrlKey || e.metaKey || e.altKey || e.target.matches("input,textarea,select")) return;
  if (e.key.toLowerCase() === "t") {
    translateView();
    return;
  }
  if (e.key !== "/" || view.focus) return;
  e.preventDefault();
  location.hash = "#/buscar";
});
addEventListener("hashchange", () => {
  $("#tr").close();
  // A plain "#id" is an anchor inside the page, not a route.
  if (location.hash && !location.hash.startsWith("#/")) {
    document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
    return;
  }
  render().catch(showError);
});
addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  document.body.style.setProperty("--read", max > 0 ? Math.min(1, scrollY / max) : 0);
}, { passive: true });

// ------------------------------------------------------------------ coverage sign
function signalText() {
  if (!navigator.onLine) return "Sin conexión";
  if (bag.running) return `Descargando ${pct(bag.done, bag.total)} %`;
  return complete() ? "Listo sin conexión" : "En línea";
}
function paintSignal() {
  const el = $("#signal");
  $("span", el).textContent = signalText();
  el.dataset.s = navigator.onLine ? "on" : "off";
  el.style.setProperty("--p", bag.total ? bag.done / bag.total : 0);
}

// ------------------------------------------------------------------ service worker
function offerUpdate(worker) {
  const bar = $("#update");
  bar.hidden = false;
  $("button", bar).onclick = () => worker.postMessage("skip-waiting");
}
async function registerWorker() {
  if (!("serviceWorker" in navigator)) return;
  const { serviceWorker } = navigator;
  const updating = Boolean(serviceWorker.controller);
  serviceWorker.addEventListener("controllerchange", () => { if (updating) location.reload(); });
  const reg = await serviceWorker.register("sw.js");
  if (reg.waiting) offerUpdate(reg.waiting);
  reg.addEventListener("updatefound", () => {
    const worker = reg.installing;
    worker.addEventListener("statechange", () => {
      if (worker.state === "installed" && serviceWorker.controller) offerUpdate(worker);
    });
  });
  await serviceWorker.ready;
  await autoDownload();
}

// ------------------------------------------------------------------ boot
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  install.prompt = e;
  if (view.tab === "settings") render(true);
});
addEventListener("online", () => { paintSignal(); autoDownload(); });
addEventListener("offline", () => { paintSignal(); toast("Has entrado en el túnel. Todo lo descargado sigue funcionando."); });
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyLook);
onBag(paintSignal);
applyLook();
paintSignal();

async function boot() {
  await loadCore();
  mergeMaterial(); // las preguntas propias entran en el banco antes del primer render
  // Shortcut on the app icon: goes straight to a mock exam.
  const direct = new URLSearchParams(location.search).get("ir") === "simulacro";
  if (direct) history.replaceState(null, "", location.pathname);
  await render();
  if (direct) startMock();
}
boot().catch(showError);
registerWorker().catch((e) => console.warn("Service worker:", e.message));
