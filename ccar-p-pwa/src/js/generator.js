/* Exam generator: filters the question bank and splits the exam among domains. */
import { D, domain } from "./data.js";
import { store } from "./store.js";
import { shuffle } from "./ui.js";

/** Pace of the real exam: 120 minutes for 70 items. */
export const SECS_PER_ITEM = 7200 / 70;

export const defaults = () => ({ n: 20, dom: [1, 2, 3, 4, 5, 6, 7], src: "all", fmt: "any", lv: 0, fb: "now", time: true, weight: true });

export const SOURCES = {
  all: ["Todas", () => true],
  unseen: ["No vistas", (q) => !store.s.q[q.id]],
  wrong: ["Falladas", (q) => store.s.q[q.id]?.last === 0],
};
export const FORMATS = {
  any: ["Cualquiera", () => true],
  single: ["Una respuesta", (q) => q.a.length === 1],
  multi: ["Varias", (q) => q.a.length > 1],
};
export const LEVELS = { 0: ["Todas", () => true], 2: ["Media", (q) => q.lv <= 2], 3: ["Alta", (q) => q.lv === 3] };

/** Questions that match the filters. The 3 official samples stay out: they have their own exam. */
export const available = (c) => D.bank.filter((q) =>
  !q.off && c.dom.includes(q.d) && SOURCES[c.src][1](q) && FORMATS[c.fmt][1](q) && LEVELS[c.lv][1](q));

/** Gives each item to the domain furthest below its fair share, skipping domains without questions left.
    For 70 items and official weights this yields the official split (13, 9, 15, 12, 11, 5, 5). */
export function quotas(n, groups) {
  const total = groups.reduce((a, g) => a + g.w, 0);
  const given = new Map(groups.map((g) => [g.d, 0]));
  const gap = (g) => (n * g.w) / total - given.get(g.d);
  for (let i = 0; i < n; i += 1) {
    const open = groups.filter((g) => given.get(g.d) < g.size);
    if (!open.length) break;
    const pick = open.reduce((best, g) => (gap(g) > gap(best) + 1e-9 ? g : best));
    given.set(pick.d, given.get(pick.d) + 1);
  }
  return given;
}

/** Least-seen questions first, rotating skills so one topic does not fill the quota. */
function choose(list, n) {
  const seen = (q) => store.s.q[q.id]?.n ?? 0;
  const bySkill = new Map();
  for (const q of shuffle(list).sort((a, b) => seen(a) - seen(b))) {
    if (!bySkill.has(q.s)) bySkill.set(q.s, []);
    bySkill.get(q.s).push(q);
  }
  const queues = shuffle([...bySkill.values()]);
  const out = [];
  while (out.length < n && queues.some((k) => k.length)) {
    for (const k of queues) if (k.length && out.length < n) out.push(k.shift());
  }
  return out;
}

export function generate(c) {
  const pool = available(c);
  const groups = c.dom
    .map((d) => ({ d, w: c.weight ? domain(d).w : 1, size: pool.filter((q) => q.d === d).length }))
    .filter((g) => g.size);
  const share = quotas(c.n, groups);
  return shuffle(groups.flatMap((g) => choose(pool.filter((q) => q.d === g.d), share.get(g.d))));
}
