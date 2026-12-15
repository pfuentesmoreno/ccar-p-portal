/* Validates a progress backup before it replaces the saved progress. Nothing is copied as is:
   every field is rebuilt with its expected type, so a damaged file cannot leave the app unable to open. */
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const num = (v, min = 0, max = 1e9) => (Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : min);
const text = (v, max = 300) => (typeof v === "string" ? v.slice(0, max) : "");
const list = (v) => (Array.isArray(v) ? v : []);
const isDay = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const oneOf = (v, options, fallback) => (options.includes(v) ? v : fallback);

/** Rebuilds a dictionary. Entries whose value maps to undefined are left out. */
function dict(raw, map) {
  if (!isObject(raw)) return {};
  return Object.fromEntries(Object.entries(raw)
    .filter(([k]) => k !== "__proto__")
    .map(([k, v]) => [k, map(v, k)])
    .filter(([, v]) => v !== undefined));
}
const flags = (raw) => dict(raw, (v) => (v ? true : undefined));
const due = (v) => (isDay(v.due) ? { box: num(v.box, 0, 5), due: v.due } : {});
const answer = (v) => (isObject(v) ? { n: num(v.n), k: num(v.k), last: v.last ? 1 : 0, ...due(v) } : undefined);
const card = (v) => (isObject(v) && isDay(v.due) ? due(v) : undefined);
const tally = (v) => ({ ok: num(v?.ok), n: num(v?.n) });
const byDomain = (raw) => dict(raw, (v, d) => (/^[1-7]$/.test(d) && Array.isArray(v) ? [num(v[0]), num(v[1])] : undefined));
const result = (r) => ({ ok: num(r.ok), n: num(r.n, 1), pct: num(r.pct, 0, 100), dom: byDomain(r.dom), secs: num(r.secs) });
const ids = (v) => list(v).filter((id) => typeof id === "string");

function pastExam(h) {
  return { ts: num(h.ts, 0, 8e15), title: text(h.title), mode: text(h.mode), ids: ids(h.ids), limit: num(h.limit), now: Boolean(h.now), ...result(h) };
}
function examOptions(raw) {
  const dom = list(raw.dom).filter((d) => Number.isInteger(d) && d >= 1 && d <= 7);
  return {
    n: Math.round(num(raw.n, 1, 1000)),
    dom: dom.length ? [...new Set(dom)] : [1, 2, 3, 4, 5, 6, 7],
    src: oneOf(raw.src, ["all", "unseen", "wrong"], "all"),
    fmt: oneOf(raw.fmt, ["any", "single", "multi"], "any"),
    lv: oneOf(raw.lv, [0, 2, 3], 0),
    fb: oneOf(raw.fb, ["now", "end"], "now"),
    time: Boolean(raw.time),
    weight: Boolean(raw.weight),
  };
}
function settings(raw) {
  const set = isObject(raw) ? raw : {};
  return {
    theme: oneOf(set.theme, ["auto", "light", "dark"], "auto"),
    size: oneOf(set.size, [0.92, 1, 1.12, 1.25], 1),
    auto: set.auto !== false,
    lang: oneOf(set.lang, ["en", "es"], "en"),
    ...(isObject(set.exam) ? { exam: examOptions(set.exam) } : {}),
  };
}

/** Material propio: apuntes y preguntas importadas. Se reconstruye con los mismos
    topes que la importación, así una copia grande o dañada no puede colarse. */
const MAT = { title: 200, docText: 150_000, stem: 4_000, option: 1_000, why: 4_000, docs: 200, questions: 1_000 };
const matId = (v, seen) => (typeof v === "string" && /^[\w.-]{1,64}$/.test(v) && !seen.has(v) ? (seen.add(v), v) : "");
const matLv = (v) => (Number.isFinite(v) ? Math.min(3, Math.max(1, Math.round(v))) : 2);

export function cleanMaterial(raw) {
  const seenD = new Set();
  const seenQ = new Set();
  const docs = list(raw?.docs).slice(0, MAT.docs).map((d) => {
    if (!isObject(d)) return undefined;
    const id = matId(d.id, seenD);
    const textDoc = text(d.text, MAT.docText).trim();
    if (!id || !textDoc) return undefined;
    return { id, title: text(d.title, MAT.title) || "Documento", text: textDoc };
  }).filter((d) => d !== undefined);
  const questions = list(raw?.questions).slice(0, MAT.questions).map((q) => {
    if (!isObject(q)) return undefined;
    const id = matId(q.id, seenQ);
    const o = list(q.o);
    const a = list(q.a);
    if (!id) return undefined;
    const stem = text(q.q, MAT.stem).trim();
    const why = text(q.e, MAT.why).trim();
    const s = text(q.s, 300).trim();
    if (!stem || !why || !s) return undefined;
    if (o.length < 2 || o.length > 6 || o.some((x) => typeof x !== "string" || !x.trim())) return undefined;
    if (!a.length || a.some((k) => !Number.isInteger(k) || k < 0 || k >= o.length) || new Set(a).size !== a.length) return undefined;
    const d = q.d;
    if (!Number.isInteger(d) || d < 1 || d > 7) return undefined;
    const out = {
      id, d, s, t: a.length > 1 ? "multi" : "single", lv: matLv(q.lv),
      q: stem, o: o.map((x) => x.slice(0, MAT.option)), a, e: why,
    };
    if (Array.isArray(q.w) && q.w.length === o.length && q.w.every((x) => typeof x === "string")) {
      out.w = q.w.map((x) => x.slice(0, MAT.option));
    }
    return out;
  }).filter((q) => q !== undefined);
  return { docs, questions };
}

export function cleanState(raw) {
  if (!isObject(raw)) throw new Error("not a backup");
  return {
    v: 1,
    date: isDay(raw.date) ? raw.date : "",
    plan: flags(raw.plan),
    read: flags(raw.read),
    conf: dict(raw.conf, (v) => num(v, 0, 3)),
    q: dict(raw.q, answer),
    cards: dict(raw.cards, card),
    hist: list(raw.hist).filter(isObject).map(pastExam),
    docs: dict(raw.docs, (v) => (v ? 1 : undefined)),
    days: dict(raw.days, (v, k) => (isDay(k) ? num(v) : undefined)),
    last: text(raw.last),
    drill: { trap: tally(raw.drill?.trap), rule: tally(raw.drill?.rule) },
    set: settings(raw.set),
    material: cleanMaterial(raw.material),
  };
}

/** The exam in progress or just finished. Returns null when it cannot be resumed with this question bank. */
export function cleanExam(raw, bank) {
  if (!isObject(raw) || !isObject(raw.ord)) return null;
  const known = ids(raw.ids);
  const isOrder = (id) => {
    const order = list(raw.ord[id]);
    const options = bank.get(id)?.o.length;
    return order.length === options && new Set(order).size === options && order.every((k) => Number.isInteger(k) && k >= 0 && k < options);
  };
  if (!known.length || known.length !== list(raw.ids).length || !known.every(isOrder)) return null;
  if (raw.done && !isObject(raw.res)) return null;
  const perQuestion = (source, map) => dict(source, (v, id) => (known.includes(id) ? map(v, id) : undefined));
  return {
    title: text(raw.title), mode: text(raw.mode), now: Boolean(raw.now), limit: num(raw.limit), ids: known,
    ord: perQuestion(raw.ord, (v) => v),
    i: Math.round(num(raw.i, 0, known.length - 1)),
    ans: perQuestion(raw.ans, (v, id) => list(v).filter((k) => raw.ord[id].includes(k))),
    flag: perQuestion(raw.flag, Boolean),
    chk: perQuestion(raw.chk, (v) => (v ? 1 : undefined)),
    t: perQuestion(raw.t, (v) => num(v)),
    secs: num(raw.secs), done: Boolean(raw.done),
    ...(raw.done ? { res: result(raw.res) } : {}),
  };
}
