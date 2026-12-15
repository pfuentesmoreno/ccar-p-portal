/* Split-flap departures board. */
import { $$, calm, each, esc } from "./ui.js";

const GLYPHS = "ABCDEFGHIJKLMNOPRSTUV0123456789·";
const clean = (s) => String(s).toUpperCase();

function flaps(text, width) {
  const chars = [...clean(text).slice(0, width).padEnd(width)];
  return `<span class="flaps" aria-hidden="true">${each(chars, (c) => `<i data-c="${esc(c)}">${esc(c)}</i>`)}</span>`;
}

/** rows: {href, line, to, info, note} */
export function board(title, rows) {
  const row = (r) => `<a class="dep" href="${r.href}" aria-label="${esc(`${r.to}. ${r.info}. ${r.note ?? ""}`)}">
    <span class="bdg" data-l="${r.line}">${r.tag}</span>${flaps(r.to, 18)}<span class="inf" aria-hidden="true">${flaps(r.info, 8)}</span>
    <small aria-hidden="true">${esc(r.note ?? "")}</small></a>`;
  return `<section class="board" aria-label="${esc(title)}"><header><h2>${esc(title)}</h2><time id="now"></time></header>${each(rows, row)}</section>`;
}

/** Spins every flap a few times before it settles on its letter. */
export function spin(root) {
  if (calm()) return () => {};
  const cells = $$(".flaps i", root).map((el, i) => ({ el, left: 3 + (i % 18) / 2 + Math.random() * 5 }));
  const timer = setInterval(() => {
    let alive = 0;
    for (const c of cells) {
      if (c.left <= 0) continue;
      c.left -= 1;
      alive += 1;
      const done = c.left <= 0;
      c.el.textContent = done ? c.el.dataset.c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      c.el.classList.toggle("go", !done);
    }
    if (!alive) clearInterval(timer);
  }, 48);
  return () => clearInterval(timer);
}
export function startClock(el) {
  const tick = () => { el.textContent = new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }); };
  tick();
  const timer = setInterval(tick, 5000);
  return () => clearInterval(timer);
}
