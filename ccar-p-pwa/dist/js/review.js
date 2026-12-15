/* Review: spaced repetition cards, missed questions and the two reading drills. */
import { D, guides } from "./data.js";
import { practiceDue } from "./exam.js";
import { dueCards, dueQuestions } from "./progress.js";
import { save, schedule, stamp, store } from "./store.js";
import { $, buzz, each, esc, icon, plural, shuffle, when } from "./ui.js";

const DRILLS = {
  trap: { title: "Caza la trampa", text: "Lees una opción tal como saldría en el examen. ¿Gana, o qué trampa es?" },
  rule: { title: "La frase que manda", text: "Toca la frase del enunciado que decide la respuesta. Lo demás es contexto o cebo." },
};
const score = (id) => `${store.s.drill[id].ok} de ${store.s.drill[id].n}`;

export function review() {
  const cards = dueCards().length;
  const fresh = D.study.cards.filter((c) => !store.s.cards[c[0]]).length;
  const wrong = dueQuestions().length;
  const drill = ([id, d]) => `<a class="tile" href="#/entreno/${id}"><h2>${d.title}</h2><p>${d.text}</p><small>Aciertos: ${score(id)}</small></a>`;
  return {
    title: "Repaso", tab: "review", actions: { due: practiceDue },
    html: `<header class="head"><h1>Repaso</h1><p class="lede">Lo que fallas vuelve hoy, y luego a los 1, 3, 7 y 14 días, hasta que se queda.</p></header>
      <div class="tiles"><div class="tile hot"><b class="num">${wrong}</b><h2>Preguntas falladas</h2><p>${wrong ? "Tocan hoy. Salen del repaso cuando las aciertas varias veces seguidas." : "Ninguna pendiente hoy."}</p><button class="btn pri" data-act="due"${when(!wrong, " disabled")}>Repasar fallos</button></div>
      <div class="tile hot"><b class="num">${cards + fresh}</b><h2>Tarjetas</h2><p>${cards} de repaso y ${fresh} nuevas, de ${D.study.cards.length}.</p><a class="btn pri" href="#/tarjetas">Abrir tarjetas</a></div>
      ${each(Object.entries(DRILLS), drill)}</div>`,
  };
}

// ------------------------------------------------------------------ flashcards
let deck = null;
function buildDeck() {
  const fresh = D.study.cards.filter((c) => !store.s.cards[c[0]]);
  const list = [...shuffle(dueCards()), ...fresh];
  return { list: (list.length ? list : shuffle(D.study.cards)).slice(0, 20), i: 0, open: false, known: 0, ahead: !list.length };
}
function answerCard(ok) {
  const [front] = deck.list[deck.i];
  if (!deck.open) return null;
  store.s.cards[front] = schedule(store.s.cards[front], ok);
  stamp();
  save();
  deck.known += ok ? 1 : 0;
  deck.i += 1;
  deck.open = false;
  return "refresh";
}
function cardKeys(e) {
  if ($("dialog[open]")) return;
  if (e.key === " " && !e.target.closest("button")) { e.preventDefault(); $(".flip")?.click(); }
  if (e.key === "1") $('[data-act="no"]')?.click();
  if (e.key === "2") $('[data-act="yes"]')?.click();
}
export function cards() {
  if (!deck || deck.i >= deck.list.length + 1) deck = buildDeck();
  const base = { title: "Tarjetas", tab: "review" };
  if (deck.i === deck.list.length) {
    const { known, list } = deck;
    return {
      ...base, actions: { more() { deck = null; return "refresh"; } },
      html: `<section class="done"><h1>Tanda terminada</h1><p class="lede">Sabías ${known} de ${list.length}. Las demás vuelven hoy mismo.</p><div class="row"><button class="btn pri" data-act="more">Otra tanda</button><a class="btn" href="#/repaso">Volver al repaso</a></div></section>`,
    };
  }
  const [front, back] = deck.list[deck.i];
  return {
    ...base,
    html: `<header class="cardh"><h1>Tarjetas</h1><span>${deck.i + 1} de ${deck.list.length}${when(deck.ahead, " · adelantando")}</span></header>
      <button class="flip${when(deck.open, " open")}" data-act="flip" lang="en" aria-live="polite"><span class="q">${esc(front)}</span>${deck.open ? `<span class="a">${esc(back)}</span>` : `<span class="hint" lang="es">Toca para ver la respuesta</span>`}</button>
      <div class="ctrl two-b"><button class="btn" data-act="no"${when(!deck.open, " disabled")}>${icon("cross")} No la sabía</button><button class="btn pri" data-act="yes"${when(!deck.open, " disabled")}>${icon("check")} La sabía</button></div>`,
    actions: {
      flip() { deck.open = !deck.open; return "refresh"; },
      no: () => answerCard(false),
      yes: () => answerCard(true),
    },
    mount() {
      document.addEventListener("keydown", cardKeys);
      return () => document.removeEventListener("keydown", cardKeys);
    },
  };
}

// ------------------------------------------------------------------ drills
const rounds = {};
const questionsOf = (g, id) => (id === "trap" ? g.trucos.QA : g.trucos.QB);

function trapHtml(g, [context, option, answer, why], picked) {
  const names = g.trucos.TR;
  const button = (k) => {
    const state = picked && (k === answer ? " good" : when(k === picked, " bad"));
    return `<button class="btn${state ?? ""}" data-act="pick" data-v="${k}"${when(picked, " disabled")}>${esc(names[k][0])}</button>`;
  };
  return { answer, why, name: names[answer][0], html: `<p class="muted" lang="en">${esc(context)}</p><p class="say" lang="en">${esc(option)}</p><div class="cats">${each(Object.keys(names), button)}</div>` };
}
function ruleHtml(_, [sentences, answer, why], picked) {
  const button = (s, i) => {
    const state = picked && (i === answer ? " good" : when(String(i) === picked, " bad"));
    return `<button class="btn sent${state ?? ""}" data-act="pick" data-v="${i}"${when(picked, " disabled")}>${esc(s)}</button>`;
  };
  return { answer: String(answer), why, name: "la marcada en verde", html: `<div class="sents" lang="en">${each(sentences, button)}</div>` };
}
export async function drill([id]) {
  const meta = DRILLS[id];
  if (!meta) return review();
  const g = await guides();
  const all = questionsOf(g, id);
  rounds[id] ??= { order: shuffle(all.map((_, i) => i)), i: 0, pick: null };
  const r = rounds[id];
  const tally = store.s.drill[id];
  const base = { title: meta.title, tab: "review" };
  if (r.i >= r.order.length) {
    return {
      ...base, actions: { again() { delete rounds[id]; return "refresh"; } },
      html: `<section class="done"><h1>Ronda terminada</h1><p class="lede">Llevas ${score(id)} en total. Repite hasta verlo en menos de diez segundos.</p><div class="row"><button class="btn pri" data-act="again">Otra ronda</button><a class="btn" href="#/repaso">Volver</a></div></section>`,
    };
  }
  const q = (id === "trap" ? trapHtml : ruleHtml)(g, all[r.order[r.i]], r.pick);
  const ok = r.pick === q.answer;
  const feedback = r.pick ? `<div class="fb ${ok ? "ok" : "ko"}" role="status"><b>${ok ? "Correcto" : `No. Es ${esc(q.name)}`}</b><p>${esc(q.why)}</p></div><button class="btn pri" data-act="next">Siguiente ${icon("next")}</button>` : "";
  return {
    ...base,
    html: `<header class="cardh"><h1>${meta.title}</h1><span>${r.i + 1} de ${r.order.length} · ${plural(tally.ok, "acierto", "aciertos")}</span></header><p>${meta.text}</p><section class="drill">${q.html}${feedback}</section>`,
    actions: {
      pick(el) {
        r.pick = el.dataset.v;
        const hit = r.pick === q.answer;
        tally.n += 1;
        tally.ok += hit ? 1 : 0;
        stamp();
        save();
        buzz(hit ? 15 : [30, 60, 30]);
        return "refresh";
      },
      next() { r.i += 1; r.pick = null; return "top"; },
    },
  };
}
