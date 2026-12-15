/* The network map: seven lines (domains), 39 stations (skills), one interchange. */
import { D } from "./data.js";
import { stationState } from "./progress.js";
import { each, esc, when } from "./ui.js";

const STEP = 62;
/* Each line: column x, y of the station nearest the hub, direction, and the track from hub to column. */
const LINES = {
  1: { x: 38, y: 540, up: true, track: "M270 690H62Q38 690 38 666V540" },
  3: { x: 245, y: 540, up: true, track: "M341 658V650L245 554V540" },
  4: { x: 500, y: 540, up: true, track: "M500 658V540" },
  5: { x: 744, y: 540, up: true, track: "M648 658V650L744 554V540" },
  2: { x: 38, y: 846, up: false, track: "M270 714H62Q38 714 38 738V846" },
  7: { x: 330, y: 872, up: false, track: "M372 742V750L330 792V872" },
  6: { x: 690, y: 872, up: false, track: "M650 742V752L690 792V872" },
};
const RIVER = "M-40 1216H470Q500 1216 521 1195L576 1140Q597 1119 627 1119H1060";

function stationAt(line, i) {
  return { x: line.x, y: line.y + (line.up ? -1 : 1) * i * STEP };
}
function station(d, skill, i, nextName) {
  const { x, y } = stationAt(LINES[d.n], i);
  const state = stationState(skill.name);
  const label = { todo: "por estudiar", read: "estudiada", done: "dominada" }[state];
  return `<a href="#/l/${d.n}/${i + 1}" class="st ${state}${when(skill.name === nextName, " nx")}" aria-label="${esc(`Línea ${d.n}, ${skill.short}: ${skill.name}, ${label}`)}">
    <rect class="hit" x="${x - 24}" y="${y - 30}" width="228" height="60" rx="12"/>
    ${when(skill.name === nextName, `<circle class="pulse" cx="${x}" cy="${y}" r="16"/>`)}
    <circle class="dot" cx="${x}" cy="${y}" r="14"/>
    ${when(state === "done", `<path class="tick" d="M${x - 6} ${y}l4.5 5 8-10"/>`)}
    <text x="${x + 27}" y="${y + 8}">${esc(skill.short)}</text></a>`;
}
function lineSvg(d, order, nextName) {
  const line = LINES[d.n];
  const end = stationAt(line, d.skills.length - 1);
  const top = end.y + (line.up ? -58 : 58);
  return `<g data-l="${d.n}" style="--o:${order}">
    <path class="track" id="trk-${d.n}" pathLength="1" d="${line.track}V${top}"/>
    <a href="#/linea/${d.n}" aria-label="${esc(`Línea ${d.n}: ${d.name}, ${d.w}% del examen`)}">
      <rect class="term" x="${line.x - 26}" y="${top - 24}" width="116" height="48" rx="9"/>
      <text class="termt" x="${line.x + 32}" y="${top + 9}">D${d.n} · ${d.w}%</text></a>
    ${each(d.skills, (s, i) => station(d, s, i, nextName))}</g>`;
}

/** `next` is the suggested lesson: its station pulses and a train runs towards it. */
export function networkMap(next) {
  const order = [3, 1, 4, 5, 2, 7, 6];
  const lines = order.map((n) => D.study.domains[n - 1]);
  return `<svg class="map" viewBox="0 0 1000 1250" role="group" aria-label="Plano del temario: 7 líneas y ${D.skills.size} estaciones">
    <g aria-hidden="true"><path class="river" d="${RIVER}"/><text class="rivert" x="690" y="1127">Río de Contexto</text></g>
    ${each(lines, (d, i) => lineSvg(d, i, next?.name))}
    <a href="#/ref" data-l="F" aria-label="Lanzadera F: fundamentos y plataforma">
      <path class="track shuttle" d="M500 742V806"/><circle class="dot" cx="500" cy="806" r="12"/>
      <text class="small" x="500" y="846" text-anchor="middle">Fundamentos</text></a>
    ${when(next, `<g class="train" data-l="${next?.d}" aria-hidden="true"><rect x="-19" y="-9" width="38" height="18" rx="6"/><path d="M-11 -3h6M-2 -3h6M7 -3h5"/>
      <animateMotion dur="5s" repeatCount="indefinite" rotate="auto" calcMode="spline" keyTimes="0;1" keySplines=".45 0 .3 1"><mpath href="#trk-${next?.d}"/></animateMotion></g>`)}
    <a href="#/maestro" class="hub" aria-label="Intercambiador: mapa maestro y las 15 leyes">
      <rect x="262" y="652" width="476" height="96" rx="48"/>
      <text x="500" y="694" text-anchor="middle">Restricción vinculante</text>
      <text class="small" x="500" y="724" text-anchor="middle">la frase que decide cada pregunta</text></a>
  </svg>`;
}
export const mapLegend = `<ul class="legend"><li><i class="k todo"></i>Por estudiar</li><li><i class="k read"></i>Estudiada</li><li><i class="k done"></i>Dominada (≥ 80 %)</li></ul>`;
