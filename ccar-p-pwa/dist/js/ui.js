/* Small view helpers shared by every screen. */
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
export const each = (list, fn) => list.map(fn).join("");
export const when = (cond, html) => (cond ? html : "");
export const $ = (sel, el = document) => el.querySelector(sel);
export const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const norm = (s) => String(s).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export const slug = (s) => norm(s).trim().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");
export const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
export const megas = (bytes) => `${(bytes / 1048576).toLocaleString("es", { maximumFractionDigits: 1 })} MB`;

export function clock(secs) {
  const s = Math.max(0, Math.round(secs));
  const two = (n) => String(n).padStart(2, "0");
  const h = Math.floor(s / 3600);
  const tail = `${two(Math.floor((s % 3600) / 60))}:${two(s % 60)}`;
  return h ? `${h}:${tail}` : tail;
}
export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function debounce(fn, ms) {
  let t = 0;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

// ------------------------------------------------------------------ pictograms (24 px grid)
const PATHS = {
  platform: "M4 20h16M6 20V7a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v13M6 13h12M9.5 16.5h.01M14.5 16.5h.01",
  lines: "M6 3a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM6 8v4.5a4 4 0 0 0 4 4h5.5M18 14a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
  ticket: "M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2.5a1.5 1.5 0 0 0 0 3V16a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2.5a1.5 1.5 0 0 0 0-3zM14 6v2M14 11v2M14 16v2",
  review: "M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5",
  kiosk: "M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10M9 8h5",
  search: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 20 20",
  cog: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  bag: "M5 9h14v10a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1zM9 9V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v3M9 13v3M15 13v3",
  play: "M8 5v14l11-7z",
  stop: "M7 7h10v10H7z",
  flag: "M6 21V4h11l-2 4 2 4H6",
  next: "M5 12h14M13 6l6 6-6 6",
  back: "M19 12H5M11 6l-6 6 6 6",
  check: "M5 13l4.5 4.5L19 7",
  cross: "M6 6l12 12M18 6L6 18",
  out: "M9 5H5v14h14v-4M13 5h6v6M19 5l-8 8",
};
export const icon = (name) =>
  `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${PATHS[name]}"/></svg>`;

/** Line badge, like the coloured squares on a metro sign. `n` is 1-7 or "F". */
export const badge = (n) => `<span class="bdg" data-l="${n}">${n === "F" ? "F" : `D${n}`}</span>`;

// ------------------------------------------------------------------ feedback
export function toast(text) {
  const box = $("#toast");
  box.textContent = text;
  box.classList.add("on");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => box.classList.remove("on"), 3600);
}
/** In-app confirmation. Resolves to true when the person accepts. */
export function ask({ title, text, ok, cancel = "Cancelar" }) {
  const dlg = $("#ask");
  dlg.innerHTML = `<form method="dialog"><h2>${esc(title)}</h2><p>${esc(text)}</p>
    <div class="row end"><button class="btn" value="no">${esc(cancel)}</button><button class="btn pri" value="yes">${esc(ok)}</button></div></form>`;
  dlg.returnValue = "no";
  dlg.showModal();
  return new Promise((resolve) => {
    dlg.addEventListener("close", () => resolve(dlg.returnValue === "yes"), { once: true });
  });
}
export const buzz = (ms) => { if (!calm()) navigator.vibrate?.(ms); };
