/* Progress and settings, kept in localStorage only on this device. */
import { cleanExam, cleanMaterial, cleanState } from "./backup.js";
import { D } from "./data.js";

const KEY = "ccarp.metro";
const KEY_EXAM = `${KEY}.exam`;
const DAY = 864e5;
/** Days until a card or question comes back, by box. */
const INTERVALS = [0, 1, 3, 7, 14, 30];

const blank = () => ({
  v: 1, date: "", plan: {}, read: {}, conf: {}, q: {}, cards: {}, hist: [], docs: {}, days: {},
  last: "", drill: { trap: { ok: 0, n: 0 }, rule: { ok: 0, n: 0 } },
<<<<<<< HEAD
  set: { theme: "auto", size: 1, auto: true },
  material: { docs: [], questions: [] },
=======
  set: { theme: "auto", size: 1, auto: true, lang: "en" },
>>>>>>> origin/main
});

function parse(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
function withDefaults(saved) {
  const base = blank();
  // material se reconstruye campo a campo, como el resto: un estado dañado no puede colarse.
  return {
    ...base, ...saved, set: { ...base.set, ...saved?.set }, drill: { ...base.drill, ...saved?.drill },
    material: cleanMaterial(saved?.material),
  };
}

export const store = { s: withDefaults(parse(KEY)), exam: parse(KEY_EXAM) };

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(store.s)); } catch { /* storage disabled */ }
}
export function saveExam(exam) {
  store.exam = exam;
  try {
    if (exam) localStorage.setItem(KEY_EXAM, JSON.stringify(exam));
    else localStorage.removeItem(KEY_EXAM);
  } catch { /* storage disabled */ }
}

export const dayKey = (d = new Date()) =>
  [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
const addDays = (n) => dayKey(new Date(Date.now() + n * DAY));

/** Counts study actions per day: feeds the monthly pass and the streak. */
export function stamp(n = 1) {
  const k = dayKey();
  store.s.days[k] = (store.s.days[k] ?? 0) + n;
}
export function streak() {
  const from = store.s.days[dayKey()] ? 0 : 1;
  let n = 0;
  while (store.s.days[addDays(-(from + n))]) n += 1;
  return n;
}
export function lastDays(n) {
  return Array.from({ length: n }, (_, i) => {
    const key = addDays(i - n + 1);
    return { key, count: store.s.days[key] ?? 0 };
  });
}

// ------------------------------------------------------------------ spaced repetition
export function schedule(prev, ok) {
  const box = ok ? Math.min((prev?.box ?? 0) + 1, INTERVALS.length - 1) : 0;
  return { box, due: addDays(INTERVALS[box]) };
}
export const isDue = (entry) => Boolean(entry?.due) && entry.due <= dayKey();

/** Records an answer. Missed questions enter the review queue and leave it after three hits. */
export function recordAnswer(id, ok) {
  const r = store.s.q[id] ?? { n: 0, k: 0 };
  r.n += 1;
  if (ok) r.k += 1;
  r.last = ok ? 1 : 0;
  if (!ok || r.due) Object.assign(r, schedule(r, ok));
  if (r.box > 3) { delete r.box; delete r.due; }
  store.s.q[id] = r;
}

// ------------------------------------------------------------------ backup
export function exportText() {
  return JSON.stringify({ app: "ccar-p-metro", saved: new Date().toISOString(), state: store.s, exam: store.exam }, null, 1);
}
export function importText(text) {
  const data = JSON.parse(text);
  if (data?.app !== "ccar-p-metro") throw new Error("not a backup");
  // Both are validated before anything is replaced: a bad file leaves the current progress untouched.
  const state = cleanState(data.state);
  const exam = cleanExam(data.exam, D.byId);
  store.s = withDefaults(state);
  save();
  saveExam(exam);
}
export function eraseProgress() {
  store.s = { ...blank(), set: store.s.set };
  save();
  saveExam(null);
}
