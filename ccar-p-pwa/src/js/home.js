/* Home ("Andén"), study plan and exam date. */
import { board, spin, startClock } from "./board.js";
import { D } from "./data.js";
import { mapLegend, networkMap } from "./map.js";
import { anchored } from "./material.js";
import {
  accuracy, allSkills, daysToExam, dueCards, dueQuestions, nextLesson, nextPlanDay, readCount, weakestDomain,
} from "./progress.js";
import { lastDays, save, stamp, store, streak } from "./store.js";
import { $, each, esc, plural, when } from "./ui.js";

function planRow() {
  const p = nextPlanDay();
  if (!p.day) return { href: "#/plan", line: "F", tag: "P", to: "Plan completado", info: "28/28", note: "Sigue con repasos y simulacros hasta el examen." };
  return { href: "#/plan", line: "F", tag: "P", to: `Plan día ${p.n} de ${p.total}`, info: p.day.hours ? `${p.day.hours} h` : "libre", note: p.day.text };
}
function lessonRow(next) {
  if (!next) return { href: "#/lineas", line: "F", tag: "✓", to: "Fin de trayecto", info: "39/39", note: "Has estudiado las 39 lecciones." };
  return { href: `#/l/${next.d}/${next.i}`, line: next.d, tag: `D${next.d}`, to: next.short, info: "lección", note: next.name };
}
function reviewRow() {
  const n = dueQuestions().length + dueCards().length;
  return { href: "#/repaso", line: 4, tag: "R", to: n ? `Repaso ${n} hoy` : "Repaso al día", info: n ? "ahora" : "ok", note: n ? "Fallos y tarjetas que tocan hoy." : "Nada pendiente. Puedes adelantar tarjetas." };
}
function examRow() {
  const x = store.exam;
  if (x && !x.done) return { href: "#/examen/curso", line: 3, tag: "E", to: "Examen a medias", info: `${x.i + 1}/${x.ids.length}`, note: `${x.title}: el tiempo está parado, puedes seguir.` };
  return { href: "#/examen", line: 3, tag: "E", to: "Simulacro 70", info: "120 min", note: "Como el examen real: 70 preguntas ponderadas por dominio." };
}
function dateRow() {
  const days = daysToExam();
  const base = { href: "#/plan", line: 5, tag: "★" };
  if (days === null) return { ...base, to: "Día del examen", info: "elegir", note: "Pon la fecha y el plan se ajusta hacia atrás." };
  if (days < 0) return { ...base, to: "Examen hecho", info: "fin", note: "Cambia la fecha si vas a repetir." };
  return { ...base, to: days ? `Examen en ${days} d` : "Examen hoy", info: "fecha", note: new Date(`${store.s.date}T12:00`).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" }) };
}

function pass() {
  const days = lastDays(28);
  const n = streak();
  const level = (c) => Math.min(3, Math.ceil(c / 8));
  return `<section class="pass" aria-label="Abono de 28 días"><header><h2>Abono de 28 días</h2><b>${n ? `Racha: ${plural(n, "día", "días")}` : "Sin racha todavía"}</b></header>
    <div class="punch" role="img" aria-label="${days.filter((d) => d.count).length} de 28 días con estudio">${each(days, (d) => `<i data-v="${level(d.count)}"></i>`)}</div>
    <p>Cada lección, pregunta o tarjeta pica el día de hoy.</p></section>`;
}
function figures() {
  const all = accuracy(D.bank);
  const weak = weakestDomain();
  const items = [
    ["#/lineas", `${readCount()}<small>/${allSkills().length}</small>`, "lecciones estudiadas"],
    ["#/examen", `${all.n}<small>/${D.bank.length}</small>`, "preguntas vistas"],
    ["#/examen/historial", all.pct === null ? "–" : `${all.pct}<small>%</small>`, "aciertos en el último intento"],
    [weak ? `#/linea/${weak.n}` : "#/examen", weak ? `D${weak.n}` : "–", weak ? "tu línea más floja" : "línea floja: haz un diagnóstico"],
  ];
  return `<div class="figs">${each(items, ([href, big, small]) => `<a href="${href}"><b>${big}</b><span>${small}</span></a>`)}</div>`;
}

export function home() {
  const next = nextLesson();
  const [anch, matTotal] = anchored();
  return {
    title: "Andén", tab: "home",
    html: `<div class="home"><div class="homeb">
      ${board("Salidas", [planRow(), lessonRow(next), reviewRow(), examRow(), dateRow()])}
      <div class="paving" aria-hidden="true"></div></div><section class="homer" aria-label="Plano de la red"><h1>Plano de la red</h1><p class="lede">Todo el examen en siete líneas. Toca una estación para abrir su lección.</p>
      ${networkMap(next)}${mapLegend}</section>
      <div class="homes">${figures()}${pass()}<p class="muted matline"><a href="#/material">Material propio: <b>${anch}/${matTotal}</b> estaciones con práctica anclada</a></p></div></div>`,
    mount(root) {
      const stops = [spin(root), startClock($("#now", root))];
      return () => stops.forEach((stop) => stop());
    },
  };
}

// ------------------------------------------------------------------ plan
function planDates(total) {
  if (!store.s.date) return (n) => `Día ${n}`;
  const [y, m, d] = store.s.date.split("-").map(Number);
  return (n) => new Date(y, m - 1, d - total + n).toLocaleDateString("es", { weekday: "short", day: "numeric", month: "short" });
}
export function plan() {
  const p = nextPlanDay();
  const label = planDates(p.total);
  let n = 0;
  const day = (wi) => ([text, hours], di) => {
    n += 1;
    const id = `${wi}-${di}`;
    const on = store.s.plan[id];
    return `<li class="${on ? "on" : ""}${when(p.day?.key === id, " nx")}"><label><input type="checkbox" data-change="day" data-id="${id}"${when(on, " checked")}><span class="dt">${esc(label(n))}</span><span>${esc(text)}</span></label><small>${hours ? `${hours} h` : ""}</small></li>`;
  };
  return {
    title: "Plan de estudio", tab: "home",
    html: `<header class="head"><h1>Horario: 28 días</h1><p class="lede">Cuatro semanas por peso de dominio, con tres simulacros antes del examen. Llevas ${p.done} de ${p.total}.</p>
      <div class="row"><label class="field">Fecha del examen <input type="date" data-change="date" value="${esc(store.s.date)}"></label></div></header>
      <div class="sched">${each(D.study.plan, (w, wi) => `<section><h2>${esc(w.w)}: ${esc(w.t)}</h2><ol class="days">${each(w.days, day(wi))}</ol></section>`)}</div>`,
    actions: {
      day(el) {
        store.s.plan[el.dataset.id] = el.checked;
        if (el.checked) stamp();
        save();
        return "refresh";
      },
      date(el) { store.s.date = el.value; save(); return "refresh"; },
    },
  };
}
