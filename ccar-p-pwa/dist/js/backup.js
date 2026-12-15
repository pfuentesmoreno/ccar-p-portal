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
