{
const C = window.C;
const QB = (window.QB || []).concat(C.official);
const LS = window.LS || {}, LSD = window.LSD || {}, LREF = window.LREF || [];
const byId = Object.fromEntries(QB.map(q => [q.id, q]));
const DOM = C.domains;
const KEY = 'ccarp.v1';
const L = 'ABCDE';
const view = document.getElementById('view');
const blank = () => ({q:{}, hist:[], plan:{}, conf:{}, date:'', cards:{}, read:{}});
let S = blank();
try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = blank(); }
let X = null;
try { X = JSON.parse(localStorage.getItem(KEY + '.x') || 'null'); } catch (e) { X = null; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const saveX = () => { try { X ? localStorage.setItem(KEY + '.x', JSON.stringify(X)) : localStorage.removeItem(KEY + '.x'); } catch (e) {} };
/* Rebuild a progress object from an imported file. Nothing is copied as-is: every field is
   re-created with the expected type, so a malformed or hostile file cannot break the views
   or inject markup (numbers stay numbers, strings are still escaped by esc() when rendered). */
function cleanState(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('bad state');
  const num = (v, lo, hi) => { v = Number(v); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : 0; };
  const str = (v, max) => String(v ?? '').slice(0, max);
  const entries = o => (o && typeof o === 'object' && !Array.isArray(o) ? Object.entries(o) : []).filter(([k]) => k !== '__proto__');
  const out = blank();
  for (const [id, r] of entries(raw.q)) if (Object.hasOwn(byId, id) && r && typeof r === 'object') out.q[id] = {n: num(r.n, 0, 1e4), k: num(r.k, 0, 1e4), last: r.last ? 1 : 0};
  for (const [k, v] of entries(raw.plan)) if (/^\d{1,2}-\d{1,2}$/.test(k) && v) out.plan[k] = true;
  for (const [k, v] of entries(raw.conf)) if (k.length <= 200) out.conf[str(k, 200)] = num(v, 0, 5);
  for (const [k, v] of entries(raw.cards)) if (/^\d{1,5}$/.test(k)) out.cards[k] = !!v;
  for (const [k, v] of entries(raw.read)) if (k.length <= 200 && v) out.read[str(k, 200)] = true;
  out.date = typeof raw.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.date) ? raw.date : '';
  // No cap on history: the file is already limited to 2 MB, and truncating would drop legitimate records.
  out.hist = (Array.isArray(raw.hist) ? raw.hist : []).filter(h => h && typeof h === 'object').map(h => ({
    ts: num(h.ts, 0, 8.64e15), mode: str(h.mode, 20), title: str(h.title, 200),
    n: num(h.n, 0, 1000), ok: num(h.ok, 0, 1000), pct: num(h.pct, 0, 100),
    dom: Object.fromEntries(entries(h.dom).filter(([d, v]) => /^[1-7]$/.test(d) && Array.isArray(v)).map(([d, v]) => [d, [num(v[0], 0, 1000), Math.max(1, num(v[1], 0, 1000))]]))
  }));
  return out;
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const dname = n => DOM[n - 1];
const fmt = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(ss).padStart(2, '0'); };
const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const parseD = s => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const daysLeft = () => { const d = parseD(S.date); return d ? Math.round((d - today()) / 864e5) : null; };
const fdate = d => d.toLocaleDateString('en-GB', {weekday:'short', day:'numeric', month:'short'});
const pool = d => QB.filter(q => q.d === d && !q.off);
const wrongIds = () => Object.keys(S.q).filter(id => S.q[id].last === 0 && byId[id]);
const planDays = C.plan.reduce((n, w) => n + w.days.length, 0);
const planDone = () => Object.values(S.plan).filter(Boolean).length;
const isOk = (q, sel) => { const a = q.a.slice().sort(), s = (sel || []).slice().sort(); return s.length === a.length && s.every((v, i) => v === a[i]); };
const SK = {}; DOM.forEach(d => d.skills.forEach((k, i) => { SK[k.name] = [d.n, i + 1]; }));
const lessonHref = name => SK[name] ? '#l-' + SK[name][0] + '-' + SK[name][1] : '#syllabus';
const nSkills = DOM.reduce((s, d) => s + d.skills.length, 0);
const nRead = () => DOM.reduce((s, d) => s + d.skills.filter(k => S.read[k.name]).length, 0);

/* ---------- mini markdown (lessons are our own files; everything is escaped first) ---------- */
function md(src) {
  const lines = String(src || '').replace(/\r/g, '').split('\n'), out = [];
  const inl = t => esc(t).replace(/\{\{(.+?)\}\}/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const isBlock = l => /^(#{2,3} |~~~|> |\s*\||\s*- |\s*\d+\. )/.test(l);
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (/^~~~/.test(l)) { const b = []; i++; while (i < lines.length && !/^~~~/.test(lines[i])) b.push(lines[i++]); i++; out.push('<pre>' + esc(b.join('\n')) + '</pre>'); continue; }
    if (/^### /.test(l)) { out.push('<h4>' + inl(l.slice(4)) + '</h4>'); i++; continue; }
    if (/^## /.test(l)) { out.push('<h3>' + inl(l.slice(3)) + '</h3>'); i++; continue; }
    if (/^> /.test(l)) { const b = []; while (i < lines.length && /^> /.test(lines[i])) b.push(lines[i++].slice(2)); out.push('<div class="rule">' + inl(b.join(' ')) + '</div>'); continue; }
    if (/^\s*\|/.test(l)) {
      const rows = []; while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = r => r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
      const body = rows.filter(r => !/^[\s|:-]+$/.test(r));
      const [h, ...rs] = body;
      out.push('<div class="scroll"><table><thead><tr>' + cells(h).map(c => '<th>' + inl(c) + '</th>').join('') + '</tr></thead><tbody>' + rs.map(r => '<tr>' + cells(r).map(c => '<td>' + inl(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>');
      continue;
    }
    if (/^\s*- /.test(l)) { const b = []; while (i < lines.length && /^\s*- /.test(lines[i])) b.push(lines[i++].replace(/^\s*- /, '')); out.push('<ul>' + b.map(x => '<li>' + inl(x) + '</li>').join('') + '</ul>'); continue; }
    if (/^\s*\d+\. /.test(l)) { const b = []; while (i < lines.length && /^\s*\d+\. /.test(lines[i])) b.push(lines[i++].replace(/^\s*\d+\. /, '')); out.push('<ol>' + b.map(x => '<li>' + inl(x) + '</li>').join('') + '</ol>'); continue; }
    if (!l.trim()) { i++; continue; }
    const b = []; while (i < lines.length && lines[i].trim() && !isBlock(lines[i])) b.push(lines[i++]);
    out.push('<p>' + inl(b.join(' ')) + '</p>');
  }
  return out.join('');
}

function mastery(d) {
  let seen = 0, ok = 0;
  for (const q of QB) { if (q.d !== d) continue; const r = S.q[q.id]; if (r) { seen++; if (r.last) ok++; } }
  return {seen, ok, pct: seen ? Math.round(ok / seen * 100) : null};
}
function pick(list, n) { return shuffle(list).sort((a, b) => (S.q[a.id]?.n || 0) - (S.q[b.id]?.n || 0)).slice(0, n); }
function weighted(n) {
  let ids = [];
  for (const d of DOM) { const k = n === 70 ? d.items : Math.round(d.w / 100 * n); ids = ids.concat(pick(pool(d.n), k).map(q => q.id)); }
  return shuffle(ids);
}
function nextDay() {
  let n = 0;
  for (let wi = 0; wi < C.plan.length; wi++) for (let di = 0; di < C.plan[wi].days.length; di++) {
    n++;
    if (!S.plan[wi + '-' + di]) { const d = C.plan[wi].days[di]; return `<div style="margin-top:18px;border-top:1px solid var(--rule);padding-top:14px"><h3>Next session: day ${n}</h3><p style="margin:0 0 10px">${esc(d[0])}</p><div class="row"><span class="chip">${esc(C.plan[wi].w)}</span>${d[1] ? `<span class="chip">${d[1]} h</span>` : ''}<a href="#plan">Open the plan</a></div></div>`; }
  }
  return '<p style="margin-top:18px"><b>Plan complete.</b> Keep reviewing misses and flashcards until exam day.</p>';
}

/* ---------- Home ---------- */
function home() {
  const dl = daysLeft(), last = S.hist.filter(h => h.mode === 'sim').slice(-1)[0];
  const wc = wrongIds().length, seen = Object.keys(S.q).filter(id => byId[id]).length;
  const rows = DOM.map(d => {
    const m = mastery(d.n);
    return `<div class="bprow"><div class="nm"><b>D${d.n} · ${esc(d.name)}</b><span class="en">≈${d.items} items · ${pool(d.n).length} practice questions</span></div>
      <div class="track" title="Weight ${d.w}%"><div class="wbar" style="width:${d.w * 4}%"></div><span class="wlab">${d.w}%</span><div class="mbar" style="width:${m.pct ?? 0}%"></div></div>
      <div class="val">${m.pct == null ? '<span class="muted">—</span>' : m.pct + '%'}</div></div>`;
  }).join('');
  view.innerHTML = `<div class="grid2"><section>
    <h1>Claude Certified Architect – Professional</h1>
    <p class="lede">Exam guide v1.1, in force from December 7: 70 items in 120 minutes, pass at 720/1,000. Integration, design, evaluation and governance make up 72% of the exam. That is where you pass.</p>
    <div class="panel light"><h3>Blueprint and your mastery</h3><div class="bp">${rows}</div>
    <div class="legend"><span><i class="sw" style="background:var(--fill)"></i>Exam weight (bar up to 25%)</span><span><i class="sw" style="background:var(--hi)"></i>Your accuracy in the domain (0–100%)</span></div></div>
  </section><aside class="panel">
    <h3>Your exam</h3>
    <label for="xd">Exam date</label>
    <div class="row" style="margin:6px 0 12px"><input type="date" id="xd" value="${esc(S.date)}" min="2026-12-07"></div>
    <div class="big">${dl == null ? '—' : dl}</div>
    <div>${dl == null ? 'Pick a date to see the countdown and plan calendar.' : dl >= 0 ? 'days to the exam' : 'days since the exam'}</div>
    <div class="kv">
      <div><b>${nRead()}/${nSkills}</b><span>lessons studied</span></div>
      <div><b>${seen}/${QB.length}</b><span>questions seen</span></div>
      <div><b>${last ? last.pct + '%' : '—'}</b><span>last mock exam</span></div>
      <div><b>${wc}</b><span>misses to review</span></div>
    </div>
    <div class="row"><button class="pri" data-go="sim">Full mock exam</button><button data-go="diag">20-item diagnostic</button><button data-go="wrong"${wc ? '' : ' disabled'}>Review misses</button></div>
    ${X && !X.done ? '<p class="note" style="margin-top:12px">You have an exam in progress: <a href="#exams">resume</a>.</p>' : ''}
    ${nextDay()}
  </aside></div>
  <h2 class="sec-h">The exam at a glance</h2>
  <div class="scroll"><table class="stack"><thead><tr><th>Item</th><th>Detail</th></tr></thead><tbody>${C.exam.map(r => `<tr><td data-l="Item"><b>${esc(r[0])}</b></td><td data-l="Detail">${esc(r[1])}</td></tr>`).join('')}</tbody></table></div>
  <p class="note">Source: official exam guide v1.1 (PDF in the portal folder). The language detail comes from third parties.</p>`;
}

/* ---------- Plan ---------- */
function plan() {
  const ex = parseD(S.date), start = ex ? new Date(ex.getFullYear(), ex.getMonth(), ex.getDate() - (planDays - 1)) : null;
  let n = 0;
  const weeks = C.plan.map((w, wi) => `<section class="week"><h3>${esc(w.w)}: ${esc(w.t)}</h3>${w.days.map((d, di) => {
    n++; const k = wi + '-' + di, done = !!S.plan[k];
    const dt = start ? fdate(new Date(start.getFullYear(), start.getMonth(), start.getDate() + n - 1)) : 'Day ' + n;
    return `<div class="day${done ? ' done' : ''}"><input type="checkbox" id="p${k}" data-plan="${k}"${done ? ' checked' : ''} aria-label="Day ${n} done"><label class="dn" for="p${k}">${esc(dt)}</label><div class="tx">${esc(d[0])}</div><div class="h val">${d[1] ? d[1] + ' h' : ''}</div></div>`;
  }).join('')}</section>`).join('');
  const pc = Math.round(planDone() / planDays * 100);
  const hrs = C.plan.reduce((s, w) => s + w.days.reduce((a, d) => a + d[1], 0), 0);
  view.innerHTML = `<h1>Study plan: 4 weeks</h1>
  <p class="lede">28 days and about ${hrs} hours. The order follows domain weight: design first, then Integration (21%), then quality and governance, with three full mocks before the exam. Every day links to lessons in Syllabus and Reference.</p>
  <div class="grid2"><div>
    <div class="row" style="justify-content:space-between"><b>${planDone()} of ${planDays} days done</b><span class="val">${pc}%</span></div>
    <div class="prog" style="margin:8px 0 20px"><i style="width:${pc}%"></i></div>
    ${weeks}
  </div><aside class="panel">
    <h3>Calendar</h3>
    <label for="xd">Exam date</label>
    <div class="row" style="margin:6px 0 10px"><input type="date" id="xd" value="${esc(S.date)}" min="2026-12-07"></div>
    <p class="note">${start ? 'Start on ' + esc(fdate(start)) + '. Plan dates count back from the exam.' : 'With a date, each plan day shows its real date.'}</p>
    <h3 style="margin-top:18px">Only 2 weeks?</h3>
    <ul><li>Merge days in pairs (about 4 h a day).</li><li>Prioritize D3, D1, D4 and D5 (72%).</li><li>D6 and D7 (15%): lesson summaries, cheat sheet and flashcards.</li><li>Two full mocks instead of three.</li></ul>
    <h3 style="margin-top:18px">When to book</h3>
    <p>Two consecutive mocks at 90% or more and no domain under 80%.</p>
    <h3 style="margin-top:18px">Labs worth doing</h3>
    <ul><li>Measure cache hit rate moving a variable field before and after the breakpoint.</li><li>Mini-RAG with BM25 + embeddings + reranking, plus an unauthorized-document test.</li><li>Claude Code plugin with a PreToolUse hook that blocks dangerous commands.</li><li>LLM judge calibrated on 30 human labels, with order swapping.</li></ul>
  </aside></div>`;
}

/* ---------- Syllabus ---------- */
function syllabus() {
  const confL = ['Weak', 'Partial', 'Strong'];
  view.innerHTML = `<h1>Syllabus: 7 domains, ${nSkills} skills</h1>
  <p class="lede">Every skill from the official v1.1 blueprint has a full lesson: why it matters, core concepts, how the exam frames it, a decision framework, a worked example, traps, key terms and self-check questions. You have studied ${nRead()} of ${nSkills}.</p>
  <div class="row" style="margin-bottom:10px">${DOM.map(d => `<button data-act="jump" data-d="${d.n}">D${d.n} · ${d.w}%</button>`).join('')}<a class="btn" href="#reference">Foundations &amp; platform reference</a></div>
  ${DOM.map(d => `<section id="dom-${d.n}"><h2 class="sec-h">D${d.n}. ${esc(d.name)} <span class="muted">· ${d.w}%</span></h2>
    <p class="en" style="margin-top:-6px">≈${d.items} of 70 items · ${pool(d.n).length} practice questions · ${d.skills.filter(k => S.read[k.name]).length}/${d.skills.length} lessons studied</p>
    <p>${esc(d.sum)} ${LSD[d.n] ? `<a href="#l-${d.n}-0">Read the domain overview</a>` : ''}</p>
    <div class="cards">${d.skills.map((k, i) => {
      const nq = QB.filter(q => q.s === k.name).length, has = !!LS[k.name];
      return `<article class="card"><h3>${S.read[k.name] ? '<span class="ok">✓</span> ' : ''}${esc(k.name)}</h3>
      <p style="margin:0">${esc(k.what)}</p>
      <div class="rule">${esc(k.rule)}</div>
      <div class="row" style="justify-content:space-between;margin-top:auto">
        <div class="conf" role="group" aria-label="Confidence">${confL.map((l, j) => `<button data-act="conf" data-k="${esc(k.name)}" data-v="${j + 1}" class="${S.conf[k.name] === j + 1 ? 'on' : ''}">${l}</button>`).join('')}</div>
        <div class="row"><a class="btn${has ? ' pri' : ''}" href="#l-${d.n}-${i + 1}">${has ? 'Study lesson' : 'Summary'}</a><button data-act="skill" data-k="${esc(k.name)}"${nq ? '' : ' disabled'}>Practice (${nq})</button></div>
      </div></article>`;
    }).join('')}</div></section>`).join('')}`;
}

function lesson(dn, idx) {
  const d = dname(dn); if (!d) return syllabus();
  const side = `<nav class="lnav" aria-label="Lessons in this domain"><b>D${d.n}. ${esc(d.name)}</b>
    ${LSD[d.n] ? `<a href="#l-${d.n}-0" class="${idx === 0 ? 'on' : ''}">Domain overview</a>` : ''}
    ${d.skills.map((k, i) => `<a href="#l-${d.n}-${i + 1}" class="${idx === i + 1 ? 'on' : ''}">${S.read[k.name] ? '✓ ' : ''}${esc(k.name)}</a>`).join('')}
    <a href="#syllabus">← All domains</a></nav>`;
  const prevHref = idx > 0 ? `#l-${d.n}-${idx - 1}` : dn > 1 ? `#l-${dn - 1}-${dname(dn - 1).skills.length}` : '';
  const nextHref = idx < d.skills.length ? `#l-${d.n}-${idx + 1}` : dn < 7 ? `#l-${dn + 1}-0` : '';
  let body;
  if (idx === 0) {
    body = `<p class="en">Domain ${d.n} · ${d.w}% · ≈${d.items} items</p><h1>${esc(d.name)}</h1>${LSD[d.n] ? md(LSD[d.n]) : `<p>${esc(d.sum)}</p>`}
    <h3>Skills in this domain</h3><ul>${d.skills.map((k, i) => `<li><a href="#l-${d.n}-${i + 1}">${esc(k.name)}</a>: ${esc(k.what)}</li>`).join('')}</ul>`;
  } else {
    const k = d.skills[idx - 1]; if (!k) return syllabus();
    const Lx = LS[k.name], nq = QB.filter(q => q.s === k.name).length;
    body = `<p class="en">Domain ${d.n} · Skill ${idx} of ${d.skills.length}</p><h1>${esc(k.name)}</h1>
    <div class="panel light"><b>Official objective (exam guide v1.1)</b><p style="margin:.4em 0 0">${esc(Lx ? Lx.objective : k.what)}</p></div>
    <details class="sum" open><summary>One-minute summary</summary><ul>${k.key.map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="rule">${esc(k.rule)}</div><div class="chips" style="margin-top:8px">${k.traps.map(t => `<span class="chip r">Trap: ${esc(t)}</span>`).join('')}</div></details>
    ${Lx ? md(Lx.md) : '<p class="muted">The full lesson file for this skill is not loaded.</p>'}
    <div class="row" style="margin-top:24px;padding-top:16px;border-top:1px solid var(--rule)">
      <label><input type="checkbox" id="lread" data-k="${esc(k.name)}"${S.read[k.name] ? ' checked' : ''}> I have studied this lesson</label>
      <button class="sec" data-act="skill" data-k="${esc(k.name)}"${nq ? '' : ' disabled'}>Practice this skill (${nq})</button>
    </div>`;
  }
  view.innerHTML = `<div class="lwrap">${side}<article class="lesson">${body}
    <div class="row" style="justify-content:space-between;margin-top:22px">${prevHref ? `<a class="btn" href="${prevHref}">← Previous</a>` : '<span></span>'}${nextHref ? `<a class="btn pri" href="${nextHref}">Next →</a>` : ''}</div></article></div>`;
}

/* ---------- Reference ---------- */
function reference() {
  const groups = [...new Set(LREF.map(r => r.group))];
  view.innerHTML = `<h1>Foundations &amp; platform reference</h1>
  <p class="lede">The guide states that the Foundations scope is assumed knowledge, and the scenarios assume fluency with the Claude Developer Platform, Agent Skills, Claude Code, the Agent SDK, Managed Agents, MCP and the four deployment surfaces. These modules cover that ground.</p>
  ${LREF.length ? groups.map(g => `<h2 class="sec-h">${esc(g)}</h2><div class="cards">${LREF.filter(r => r.group === g).map(r => `<article class="card"><h3>${S.read['ref:' + r.id] ? '<span class="ok">✓</span> ' : ''}${esc(r.title)}</h3><div class="row" style="margin-top:auto"><a class="btn pri" href="#r-${esc(r.id)}">Study module</a></div></article>`).join('')}</div>`).join('') : '<p class="muted">Reference modules are not loaded.</p>'}`;
}
function refLesson(id) {
  const i = LREF.findIndex(r => r.id === id); if (i < 0) return reference();
  const r = LREF[i], p = LREF[i - 1], n = LREF[i + 1];
  view.innerHTML = `<div class="lwrap"><nav class="lnav" aria-label="Reference modules"><b>Reference</b>${LREF.map(x => `<a href="#r-${esc(x.id)}" class="${x.id === id ? 'on' : ''}">${S.read['ref:' + x.id] ? '✓ ' : ''}${esc(x.title)}</a>`).join('')}<a href="#reference">← All modules</a></nav>
  <article class="lesson"><p class="en">${esc(r.group)} · module ${i + 1} of ${LREF.length}</p><h1>${esc(r.title)}</h1>${md(r.md)}
  <div class="row" style="margin-top:24px;padding-top:16px;border-top:1px solid var(--rule)"><label><input type="checkbox" id="lread" data-k="ref:${esc(r.id)}"${S.read['ref:' + r.id] ? ' checked' : ''}> I have studied this module</label></div>
  <div class="row" style="justify-content:space-between;margin-top:22px">${p ? `<a class="btn" href="#r-${esc(p.id)}">← ${esc(p.title)}</a>` : '<span></span>'}${n ? `<a class="btn pri" href="#r-${esc(n.id)}">${esc(n.title)} →</a>` : ''}</div></article></div>`;
}

/* ---------- Cheat sheet ---------- */
function cheatsheet() {
  view.innerHTML = `<h1>Decision cheat sheet</h1>
  <p class="lede">The tables that resolve most scenarios. Find the binding constraint in the stem first, then look up its row.</p>
  <div class="cards">${C.cheat.map(t => `<article class="card"><h3>${esc(t.t)}</h3><div class="scroll"><table><thead><tr>${t.h.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.r.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></article>`).join('')}</div>
  <h2 class="sec-h">Trap catalog</h2>
  <p>Distractors on this exam repeat. If an option fits one of these rows, it is almost certainly wrong.</p>
  <div class="scroll"><table class="stack"><thead><tr><th>Trap</th><th>How it shows up</th><th>What wins</th></tr></thead><tbody>${C.traps.map(t => `<tr><td data-l="Trap"><b>${esc(t[0])}</b></td><td data-l="Shows up">${esc(t[1])}</td><td data-l="Wins">${esc(t[2])}</td></tr>`).join('')}</tbody></table></div>`;
}

/* ---------- Exams ---------- */
function exams() {
  if (X && !X.done) return run();
  if (X && X.done) return results();
  const wc = wrongIds().length, unseen = QB.filter(q => !S.q[q.id]).length;
  const hist = S.hist.slice(-12).reverse();
  view.innerHTML = `<h1>Exams and practice</h1>
  <p class="lede">${QB.length} original questions in the style of guide v1.1, weighted across all 39 skills, with an explanation for every option. The mock reproduces the exam: 70 items, 120 minutes, scored at the end.</p>
  <div class="cards">
    <article class="card"><h3>Full mock exam</h3><p style="margin:0">70 items weighted like the blueprint (D1 13, D2 9, D3 15, D4 12, D5 11, D6 5, D7 5). 120 minutes. Least-seen questions come first.</p><div class="row" style="margin-top:auto"><button class="pri" data-go="sim">Start mock</button></div></article>
    <article class="card"><h3>Quick diagnostic</h3><p style="margin:0">20 weighted items with instant feedback. Use it on day 1 and weekly.</p><div class="row" style="margin-top:auto"><button data-go="diag">Start diagnostic</button></div></article>
    <article class="card"><h3>By domain</h3>
      <div class="row"><select id="pd" aria-label="Domain">${DOM.map(d => `<option value="${d.n}">D${d.n} · ${esc(d.name)} (${pool(d.n).length})</option>`).join('')}</select></div>
      <div class="row"><select id="pn" aria-label="Number of questions"><option value="10">10 questions</option><option value="20">20 questions</option><option value="999">All</option></select>
      <label><input type="checkbox" id="pi" checked> Instant feedback</label></div>
      <div class="row" style="margin-top:auto"><button data-go="dom">Practice domain</button></div></article>
    <article class="card"><h3>By skill</h3>
      <div class="row"><select id="ps" aria-label="Skill">${DOM.map(d => `<optgroup label="D${d.n} ${esc(d.name)}">${d.skills.map(k => `<option value="${esc(k.name)}">${esc(k.name)} (${QB.filter(q => q.s === k.name).length})</option>`).join('')}</optgroup>`).join('')}</select></div>
      <div class="row" style="margin-top:auto"><button data-go="skill">Practice skill</button></div></article>
    <article class="card"><h3>Smart review</h3><p style="margin:0">${wc} missed on their last attempt and ${unseen} not seen yet.</p>
      <div class="row" style="margin-top:auto"><button data-go="wrong"${wc ? '' : ' disabled'}>Misses (${wc})</button><button data-go="unseen"${unseen ? '' : ' disabled'}>Unseen (20)</button></div></article>
    <article class="card"><h3>Official sample questions</h3><p style="margin:0">The 3 samples from guide v1.1 with their official rationale.</p><div class="row" style="margin-top:auto"><button data-go="off">Take the official samples</button></div></article>
  </div>
  <h2 class="sec-h">History</h2>
  ${hist.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Date</th><th>Mode</th><th>Correct</th><th>%</th><th>Weakest domain</th></tr></thead><tbody>${hist.map(h => {
    const worst = Object.entries(h.dom || {}).map(([d, v]) => [d, v[0] / v[1]]).sort((a, b) => a[1] - b[1])[0];
    return `<tr><td data-l="Date">${esc(new Date(h.ts).toLocaleString('en-GB', {day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'}))}</td><td data-l="Mode">${esc(h.title)}</td><td data-l="Correct" class="val">${h.ok}/${h.n}</td><td data-l="%" class="val ${h.pct >= 90 ? 'ok' : h.pct < 75 ? 'ko' : ''}">${h.pct}%</td><td data-l="Weakest">${worst ? 'D' + esc(worst[0]) + ' (' + Math.round(worst[1] * 100) + '%)' : '—'}</td></tr>`;
  }).join('')}</tbody></table></div>` : '<p class="muted">No finished exams yet. Start with the diagnostic.</p>'}
  <div class="row" style="margin-top:20px"><button data-act="pexport">Export progress</button><button data-act="pimport">Import progress</button><input type="file" id="pfile" accept="application/json,.json" hidden><button data-act="reset">Erase all progress</button></div>
  <p class="note" id="pmsg" role="status" style="margin-top:8px">Progress lives only on this device. Export it here and import it on your phone (or the other way round) to move it.</p>`;
}

function start(mode, ids, opt) {
  if (!ids.length) return;
  X = {mode, ids, i:0, ans:{}, flag:{}, chk:{}, imm:!!opt.imm, t0:Date.now(), lim:opt.lim || 0, title:opt.title, done:false, ask:false};
  saveX();
  if (location.hash !== '#exams') location.hash = '#exams'; else render();
  window.scrollTo(0, 0);
}
function go(kind) {
  const v = id => document.getElementById(id)?.value;
  if (kind === 'sim') start('sim', weighted(70), {lim:7200, title:'Full mock exam'});
  if (kind === 'diag') start('diag', weighted(20), {imm:true, title:'Diagnostic 20'});
  if (kind === 'wrong') start('rev', shuffle(wrongIds()), {imm:true, title:'Missed questions'});
  if (kind === 'unseen') start('rev', shuffle(QB.filter(q => !S.q[q.id])).slice(0, 20).map(q => q.id), {imm:true, title:'Unseen questions'});
  if (kind === 'off') start('off', C.official.map(q => q.id), {imm:true, title:'Official samples'});
  if (kind === 'dom') { const d = +v('pd'); start('dom', pick(pool(d), +v('pn')).map(q => q.id), {imm:document.getElementById('pi').checked, title:'Domain D' + d}); }
  if (kind === 'skill') { const k = v('ps'); start('skill', shuffle(QB.filter(q => q.s === k)).map(q => q.id), {imm:true, title:'Skill: ' + k}); }
}

function optHtml(q, k, sel, show) {
  const on = sel.includes(k), good = q.a.includes(k);
  const cls = show ? (good ? ' good' : on ? ' wrong' : '') : on ? ' sel' : '';
  const mark = show ? (good ? ' ✓' : on ? ' ✗' : '') : '';
  return `<button class="opt${cls}" data-o="${k}" aria-pressed="${on}"><span class="lt">${L[k]}${mark}</span><span>${esc(q.o[k])}</span>${show && q.w ? `<span class="why">${esc(q.w[k])}</span>` : ''}</button>`;
}
function feedback(q, sel) {
  const g = isOk(q, sel);
  return `<div class="fb ${g ? 'fok' : 'fko'}"><b>${g ? 'Correct.' : 'Incorrect. Answer: ' + q.a.map(k => L[k]).join(' and ')}</b><p style="margin:.4em 0 0">${esc(q.e)}</p>${q.trap ? `<p class="note" style="margin:.4em 0 0">Main distractor trap: ${esc(q.trap)}</p>` : ''}<p class="note" style="margin:.4em 0 0"><a href="${lessonHref(q.s)}">Study the lesson: ${esc(q.s)}</a></p></div>`;
}
function run() {
  const q = byId[X.ids[X.i]], sel = X.ans[q.id] || [], show = X.imm && X.chk[q.id];
  const d = dname(q.d), n = q.a.length, left = X.ids.filter(id => !(X.ans[id] || []).length).length;
  view.innerHTML = `<div class="qhead"><div><b>${esc(X.title)}</b> <span class="muted">· Question ${X.i + 1} of ${X.ids.length}</span></div><div class="timer" id="tm"></div></div>
  <div class="prog" style="margin-bottom:16px"><i style="width:${(X.i + 1) / X.ids.length * 100}%"></i></div>
  <div class="chips" style="margin-bottom:10px"><span class="chip">D${q.d} · ${esc(d.name)}</span>${X.mode === 'sim' ? '' : `<span class="chip">${esc(q.s)}</span>`}${q.off ? '<span class="chip r">Official sample</span>' : ''}</div>
  <p class="stem">${esc(q.q)}</p>
  ${q.art ? `<pre>${esc(q.art)}</pre>` : ''}
  <p class="note">${n > 1 ? 'Choose ' + n + '. Credit only if all selections are correct.' : 'Choose 1.'}</p>
  <div class="opts">${q.o.map((_, k) => optHtml(q, k, sel, show)).join('')}</div>
  ${show ? feedback(q, sel) : ''}
  ${X.ask ? `<div class="fb fko"><b>${left} question${left === 1 ? '' : 's'} unanswered.</b> Unanswered items count as wrong. <div class="row" style="margin-top:8px"><button class="pri" data-act="fin">Finish anyway</button><button data-act="noask">Keep answering</button></div></div>` : ''}
  <div class="row" style="justify-content:space-between;margin-top:14px">
    <div class="row"><button data-act="prev"${X.i ? '' : ' disabled'}>Previous</button><button data-act="flag">${X.flag[q.id] ? 'Unflag' : 'Flag for review'}</button></div>
    <div class="row">${X.imm && !show ? `<button class="sec" data-act="chk"${sel.length === n ? '' : ' disabled'}>Check</button>` : ''}
    ${X.i < X.ids.length - 1 ? '<button class="pri" data-act="next">Next</button>' : ''}<button data-act="end">Finish</button></div>
  </div>
  <div class="nav-q" aria-label="Go to question">${X.ids.map((id, i) => `<button data-act="jumpq" data-i="${i}" class="${(X.ans[id] || []).length ? 'ans' : ''}${X.flag[id] ? ' flag' : ''}${i === X.i ? ' cur' : ''}">${i + 1}</button>`).join('')}</div>
  <p class="note">Grey: answered · Red underline: flagged · Border: current. ${X.mode === 'sim' ? 'The skill is hidden during the mock, as in the real exam.' : ''} Arrow keys move between questions.</p>`;
  tick();
}
function tick() {
  const el = document.getElementById('tm'); if (!el || !X || X.done) return;
  const t = (Date.now() - X.t0) / 1000;
  if (X.lim) { const r = X.lim - t; el.textContent = fmt(r); el.classList.toggle('low', r < 600); if (r <= 0) finish(); }
  else el.textContent = fmt(t);
}
setInterval(tick, 1000);

function finish() {
  let ok = 0; const dom = {};
  for (const id of X.ids) {
    const q = byId[id], sel = X.ans[id] || [], g = isOk(q, sel);
    dom[q.d] = dom[q.d] || [0, 0]; dom[q.d][1]++;
    if (g) { ok++; dom[q.d][0]++; }
    if (sel.length) { const r = S.q[id] || {n:0, k:0}; r.n++; if (g) r.k++; r.last = g ? 1 : 0; S.q[id] = r; }
  }
  const pct = Math.round(ok / X.ids.length * 100);
  X.done = true; X.ask = false; X.res = {ok, n:X.ids.length, pct, dom, secs:Math.round((Date.now() - X.t0) / 1000)}; X.filter = 'all';
  S.hist.push({ts:Date.now(), mode:X.mode, title:X.title, n:X.ids.length, ok, pct, dom});
  save(); saveX(); render(); window.scrollTo(0, 0);
}
function results() {
  const r = X.res, f = X.filter || 'all';
  const verdict = r.pct >= 90 ? ['ok', 'Excellent. You are at the level you are aiming for; keep reviewing misses.'] : r.pct >= 75 ? ['', 'Likely pass, but not yet 100. Re-read the lessons of every missed skill.'] : ['ko', 'Not there yet. Go back to the lessons of your weakest domains and practice by skill.'];
  const list = X.ids.map((id, i) => [i, byId[id]]).filter(([i, q]) => f === 'all' || (f === 'bad' && !isOk(q, X.ans[q.id])) || (f === 'flag' && X.flag[q.id]));
  const missedSkills = [...new Set(X.ids.map(id => byId[id]).filter(q => !isOk(q, X.ans[q.id])).map(q => q.s))];
  view.innerHTML = `<div class="grid2"><section>
    <h1>${esc(X.title)}: result</h1>
    <div class="row" style="align-items:baseline;gap:18px"><div class="big ${verdict[0]}">${r.pct}%</div><div><b>${r.ok} of ${r.n} correct</b><br><span class="muted">Time: ${fmt(r.secs)}</span></div></div>
    <p class="lede">${verdict[1]}</p>
    <p class="note">The official score is scaled (720/1,000) and the formula is not public. Aim for 90%+ consistently on mocks.</p>
    ${missedSkills.length ? `<h3>Lessons to re-read</h3><ul>${missedSkills.map(s => `<li><a href="${lessonHref(s)}">${esc(s)}</a></li>`).join('')}</ul>` : ''}
  </section><aside class="panel"><h3>By domain</h3><div class="bp">${Object.keys(r.dom).sort().map(d => {
    const [o, n] = r.dom[d], p = Math.round(o / n * 100);
    return `<div class="bprow"><div class="nm"><b>D${d} · ${esc(dname(+d).name)}</b></div><div class="track"><div class="wbar" style="width:${p}%;background:${p >= 90 ? 'var(--ok)' : p >= 75 ? 'var(--fill)' : 'var(--red)'}"></div></div><div class="val">${o}/${n}</div></div>`;
  }).join('')}</div></aside></div>
  <div class="row" style="margin:20px 0"><button class="pri" data-act="retrybad"${r.ok < r.n ? '' : ' disabled'}>Retry the misses</button><button data-act="close">Close and return to exams</button></div>
  <h2 class="sec-h">Question-by-question review</h2>
  <div class="row" style="margin-bottom:8px">${[['all', 'All'], ['bad', 'Missed'], ['flag', 'Flagged']].map(([k, l]) => `<button data-act="filter" data-f="${k}" class="${f === k ? 'sec' : ''}">${l}</button>`).join('')}</div>
  ${list.length ? list.map(([i, q]) => {
    const sel = X.ans[q.id] || [], g = isOk(q, sel);
    return `<details class="res-row"><summary><span class="${g ? 'ok' : 'ko'}">${g ? '✓' : '✗'}</span> ${i + 1}. <span class="muted">D${q.d} · ${esc(q.s)}</span> ${sel.length ? '' : '<span class="chip r">Unanswered</span>'}</summary>
      <p class="stem" style="margin-top:10px">${esc(q.q)}</p>${q.art ? `<pre>${esc(q.art)}</pre>` : ''}
      <div class="opts">${q.o.map((_, k) => optHtml(q, k, sel, true)).join('')}</div>${feedback(q, sel)}</details>`;
  }).join('') : '<p class="muted">Nothing to show with this filter.</p>'}`;
}

/* ---------- Flashcards ---------- */
let F = {i:0, show:false, only:false, order:C.cards.map((_, i) => i)};
function flashcards() {
  const list = F.order.filter(i => !F.only || !S.cards[i]);
  const known = Object.values(S.cards).filter(Boolean).length;
  if (F.i >= list.length) F.i = 0;
  const c = C.cards[list[F.i]];
  view.innerHTML = `<h1>Flashcards</h1>
  <p class="lede">${C.cards.length} cards with the facts and rules asked most often. You know ${known}. Tap the card or press space to reveal the answer.</p>
  ${c ? `<div class="fc" data-act="flip" tabindex="0" role="button" aria-label="Reveal answer"><div class="muted">${F.i + 1} / ${list.length}</div><div class="q">${esc(c[0])}</div>${F.show ? `<div class="a">${esc(c[1])}</div>` : '<div class="muted">Tap to reveal</div>'}</div>
  <div class="row" style="justify-content:center;margin-top:14px"><button data-act="fprev">Previous</button><button class="sec" data-act="know">I knew it</button><button class="pri" data-act="again">Review again</button><button data-act="fnext">Next</button></div>` : '<p class="panel">You know every card. Turn off the filter to go through them again.</p>'}
  <div class="row" style="justify-content:center;margin-top:14px"><button data-act="fshuf">Shuffle</button><label><input type="checkbox" id="fonly"${F.only ? ' checked' : ''}> Only cards I don't know</label><button data-act="freset">Reset cards</button></div>`;
}

/* ---------- Master map ---------- */
function master() {
  const M = window.MASTER;
  if (!M) { view.innerHTML = '<h1>Master map</h1><p class="muted">The master map is not loaded.</p>'; return; }
  const byW = DOM.slice().sort((a, b) => b.w - a.w);
  const branch = d => {
    const m = mastery(d.n);
    return `<article class="mbr" style="--w:${d.w}">
      <div class="mbh"><span class="mbn">D${d.n}</span><h3><a href="#l-${d.n}-0">${esc(d.name)}</a></h3><span class="mbw">${d.w}%</span></div>
      <div class="mtrack"><i style="width:${Math.round(d.w / 21 * 100)}%"></i></div>
      <p class="mess">${esc(M.essence[d.n] || '')}</p>
      <ol class="msk">${d.skills.map((k, i) => `<li><a href="#l-${d.n}-${i + 1}">${S.read[k.name] ? '✓ ' : ''}${esc(k.name)}</a><span>${esc(k.rule)}</span></li>`).join('')}</ol>
      <div class="mft">${d.items} items · ${d.skills.length} skills · ${m.pct === null ? 'not practised yet' : 'your accuracy ' + m.pct + '%'}</div>
    </article>`;
  };
  view.innerHTML = `<h1>Master map</h1>
  <p class="lede">The whole syllabus on one page: the way of thinking the exam rewards, the seven domains ordered by weight with the decision rule of each of the 39 skills, the 15 laws behind almost every correct answer, and the master summary. Every skill links to its full lesson.</p>
  <div class="mhub"><div class="mcore"><span>CCAR-P</span><b>Satisfy the binding constraint at the lowest cost and risk, enforce what matters in code, and be honest about the trade-off.</b></div>
    <ol class="msteps"><li><b>Question line</b> first</li><li>Underline the <b>binding constraint</b></li><li><b>Classify</b> into a skill</li><li><b>Eliminate</b> by trap</li><li>Fix the <b>mechanism</b>, not the symptom</li></ol></div>
  <div class="mbranches">${byW.map(branch).join('')}</div>
  <h2 class="sec-h">The 15 laws</h2>
  <p>Almost every correct answer on this exam follows from one of these. Almost every distractor breaks one.</p>
  <div class="mlaws">${M.laws.map((l, i) => `<article><span>${i + 1}</span><h3>${esc(l[0])}</h3><p>${esc(l[1])}</p></article>`).join('')}</div>
  <h2 class="sec-h">Master summary</h2>
  <article class="lesson">${md(M.md)}</article>`;
}

/* ---------- Tips ---------- */
function tips() {
  view.innerHTML = `<h1>Exam tips</h1>
  <p class="lede">What separates a top score: reading each scenario for the constraint that decides it, and recognizing the standard distractors.</p>
  <div class="cards">${C.tips.map(t => `<article class="card"><h3>${esc(t[0])}</h3><p style="margin:0">${esc(t[1])}</p></article>`).join('')}</div>
  <h2 class="sec-h">Resources</h2>
  <div class="scroll"><table class="stack"><thead><tr><th>Type</th><th>Resource</th></tr></thead><tbody>${C.resources.map(r => `<tr><td data-l="Type">${esc(r[0])}</td><td data-l="Resource"><a href="${esc(r[2])}" target="_blank" rel="noopener">${esc(r[1])}</a></td></tr>`).join('')}</tbody></table></div>
  <p class="note">Third-party resources are commercial or personal and not endorsed by Anthropic. The official guide is the reference.</p>`;
}

/* ---------- Router and events ---------- */
const R = {home, plan, syllabus, master, reference, cheatsheet, exams, flashcards, tips};
function render() {
  const h = (location.hash || '#home').slice(1);
  let m;
  if ((m = /^l-(\d)-(\d+)$/.exec(h))) lesson(+m[1], +m[2]);
  else if ((m = /^r-([a-z0-9-]+)$/.exec(h))) refLesson(m[1]);
  else (R[h] || home)();
  const base = /^l-/.test(h) ? 'syllabus' : /^r-/.test(h) ? 'reference' : (R[h] ? h : 'home');
  for (const a of document.querySelectorAll('#nav a')) a.classList.toggle('on', a.getAttribute('href') === '#' + base);
}
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });

view.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'xd') { S.date = t.value; save(); render(); }
  if (t.dataset.plan) { S.plan[t.dataset.plan] = t.checked; save(); render(); }
  if (t.id === 'fonly') { F.only = t.checked; F.i = 0; F.show = false; render(); }
  if (t.id === 'lread') { S.read[t.dataset.k] = t.checked; save(); const y = window.scrollY; render(); window.scrollTo(0, y); }
  if (t.id === 'pfile' && t.files[0]) {
    const msg = text => { const m = document.getElementById('pmsg'); if (m) m.textContent = text; };
    const file = t.files[0];
    t.value = '';
    if (file.size > 2e6) return msg('That file is too large to be a progress export. Nothing was changed.');
    file.text().then(txt => {
      const d = JSON.parse(txt);
      if (!d || d.app !== 'ccarp' || d.v !== 1) throw new Error('not a CCAR-P progress file');
      const clean = cleanState(d.state);                      // rebuild from validated pieces only
      localStorage.setItem(KEY, JSON.stringify(clean));       // throws if storage is full: nothing changes
      S = clean; render();
      msg('Progress imported.');
    }).catch(() => msg('Could not import that file: it is not a valid CCAR-P progress export, or the browser storage is full. Nothing was changed.'));
  }
});
view.addEventListener('click', e => {
  const b = e.target.closest('button,[data-act]'); if (!b || b.disabled) return;
  if (b.dataset.go) return go(b.dataset.go);
  if (b.dataset.o != null && X && !X.done) {
    const q = byId[X.ids[X.i]], k = +b.dataset.o, n = q.a.length;
    if (X.imm && X.chk[q.id]) return;
    let sel = (X.ans[q.id] || []).slice();
    if (n === 1) sel = [k]; else if (sel.includes(k)) sel = sel.filter(x => x !== k); else if (sel.length < n) sel.push(k);
    X.ans[q.id] = sel; saveX(); return render();
  }
  const a = b.dataset.act;
  if (a === 'next' && X) { X.i++; saveX(); render(); window.scrollTo(0, 0); }
  if (a === 'prev' && X) { X.i--; saveX(); render(); window.scrollTo(0, 0); }
  if (a === 'jumpq') { X.i = +b.dataset.i; saveX(); render(); window.scrollTo(0, 0); }
  if (a === 'flag') { const id = X.ids[X.i]; X.flag[id] = !X.flag[id]; saveX(); render(); }
  if (a === 'chk') { X.chk[X.ids[X.i]] = true; saveX(); render(); }
  if (a === 'end') { const left = X.ids.filter(id => !(X.ans[id] || []).length).length; if (left) { X.ask = true; render(); } else finish(); }
  if (a === 'noask') { X.ask = false; render(); }
  if (a === 'fin') finish();
  if (a === 'filter') { X.filter = b.dataset.f; saveX(); render(); }
  if (a === 'close') { X = null; saveX(); render(); }
  if (a === 'retrybad') { const ids = X.ids.filter(id => !isOk(byId[id], X.ans[id])); start('rev', ids, {imm:true, title:'Misses from the exam'}); }
  if (a === 'jump') document.getElementById('dom-' + b.dataset.d)?.scrollIntoView({behavior:'smooth'});
  if (a === 'conf') { const k = b.dataset.k, v = +b.dataset.v; S.conf[k] = S.conf[k] === v ? 0 : v; save(); const y = window.scrollY; render(); window.scrollTo(0, y); }
  if (a === 'skill') start('skill', shuffle(QB.filter(q => q.s === b.dataset.k)).map(q => q.id), {imm:true, title:'Skill: ' + b.dataset.k});
  if (a === 'pexport') {
    const blob = new Blob([JSON.stringify({app: 'ccarp', v: 1, exported: new Date().toISOString(), state: S}, null, 1)], {type: 'application/json'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob); link.download = 'ccarp-progress-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  if (a === 'pimport') document.getElementById('pfile').click();
  if (a === 'reset') { if (b.dataset.arm) { S = blank(); X = null; save(); saveX(); render(); } else { b.dataset.arm = '1'; b.textContent = 'Click again to erase everything'; b.classList.add('pri'); } }
  if (a === 'flip') { F.show = !F.show; render(); }
  if (a === 'fnext' || a === 'fprev') { const n = F.order.filter(i => !F.only || !S.cards[i]).length || 1; F.i = (F.i + (a === 'fnext' ? 1 : n - 1)) % n; F.show = false; render(); }
  if (a === 'know' || a === 'again') { const list = F.order.filter(i => !F.only || !S.cards[i]); S.cards[list[F.i]] = a === 'know'; save(); if (!(F.only && a === 'know')) F.i++; F.show = false; render(); }
  if (a === 'fshuf') { F.order = shuffle(F.order); F.i = 0; F.show = false; render(); }
  if (a === 'freset') { S.cards = {}; save(); F.i = 0; F.show = false; render(); }
});
/* On phones the secondary sections live in a menu behind the "More" button. */
const more = document.getElementById('more');
const openMore = on => more.setAttribute('aria-expanded', String(on));
document.addEventListener('click', e => { openMore(Boolean(e.target.closest('#more')) && more.getAttribute('aria-expanded') !== 'true'); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') openMore(false);
  if (e.target.matches('input,select,textarea,#more')) return;
  const h = location.hash.slice(1);
  if (h === 'flashcards' && e.key === ' ') { e.preventDefault(); F.show = !F.show; render(); }
  if (h === 'exams' && X && !X.done) {
    if (e.key === 'ArrowRight' && X.i < X.ids.length - 1) { X.i++; saveX(); render(); }
    if (e.key === 'ArrowLeft' && X.i > 0) { X.i--; saveX(); render(); }
  }
});
render();
}
