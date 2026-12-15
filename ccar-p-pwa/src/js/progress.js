/* What the saved progress means: mastery per station and what to do next. */
import { D, domain } from "./data.js";
import { isDue, store } from "./store.js";
import { pct } from "./ui.js";

const MASTERED = { answers: 3, accuracy: 80 };

export function accuracy(questions) {
  let n = 0;
  let k = 0;
  for (const q of questions) {
    const r = store.s.q[q.id];
    if (r) { n += 1; k += r.last; }
  }
  return { n, k, pct: n ? pct(k, n) : null };
}
export const ofSkill = (name) => D.bank.filter((q) => q.s === name);
export const ofDomain = (n) => D.bank.filter((q) => q.d === n);

/** "todo" | "read" | "done": done needs the lesson read and the skill answered well. */
export function stationState(skill) {
  if (!store.s.read[skill]) return "todo";
  const a = accuracy(ofSkill(skill));
  return a.n >= MASTERED.answers && a.pct >= MASTERED.accuracy ? "done" : "read";
}
export const allSkills = () => D.study.domains.flatMap((d) => d.skills.map((s) => D.skills.get(s.name)));
export const readCount = () => allSkills().filter((s) => store.s.read[s.name]).length;

/** Next lesson: the one after the last studied, skipping those already read. */
export function nextLesson() {
  const list = allSkills();
  const from = list.findIndex((s) => s.name === store.s.last) + 1;
  return [...list.slice(from), ...list].find((s) => !store.s.read[s.name]) ?? null;
}
export function nextPlanDay() {
  const days = D.study.plan.flatMap((w, wi) => w.days.map((d, di) => ({ key: `${wi}-${di}`, week: w, text: d[0], hours: d[1] })));
  const i = days.findIndex((d) => !store.s.plan[d.key]);
  return { total: days.length, done: days.filter((d) => store.s.plan[d.key]).length, n: i + 1, day: days[i] ?? null };
}
export const dueQuestions = () => D.bank.filter((q) => isDue(store.s.q[q.id]));
export const dueCards = () => D.study.cards.filter((c) => isDue(store.s.cards[c[0]]));
export const wrongQuestions = () => D.bank.filter((q) => store.s.q[q.id]?.last === 0);

export function daysToExam() {
  if (!store.s.date) return null;
  const [y, m, d] = store.s.date.split("-").map(Number);
  const now = new Date();
  return Math.round((new Date(y, m - 1, d) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
}
export function weakestDomain() {
  const rated = D.study.domains.map((d) => ({ d, a: accuracy(ofDomain(d.n)) })).filter((x) => x.a.n >= 4);
  rated.sort((a, b) => a.a.pct - b.a.pct);
  return rated[0] ? domain(rated[0].d.n) : null;
}
