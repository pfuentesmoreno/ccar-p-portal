// Exports the portal syllabus to standalone Markdown files for NotebookLM.
// Usage: node tools/export-notebooklm.js   (run from the ccar-p-portal folder)
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
global.window = {};
const load = f => { const p = path.join(root, 'data', f); if (fs.existsSync(p)) require(p); else console.warn('missing', f); };
['content.js', 'l-d1.js', 'l-d2.js', 'l-d3a.js', 'l-d3b.js', 'l-d4.js', 'l-d5.js', 'l-d6d7.js', 'l-ref.js', 'master.js'].forEach(load);
const C = window.C, LS = window.LS || {}, LSD = window.LSD || {}, LREF = window.LREF || [];

const toMd = s => String(s || '').replace(/\{\{(.+?)\}\}/g, '`$1`').replace(/^~~~.*$/gm, '```');
const slug = s => s.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
const table = (h, rows) => `| ${h.join(' | ')} |\n|${h.map(() => '---').join('|')}|\n` + rows.map(r => `| ${r.join(' | ')} |`).join('\n') + '\n';
const outA = path.join(root, 'notebooklm');
const outB = path.join(root, 'md-lessons');
for (const d of [outA, outB]) { fs.rmSync(d, {recursive: true, force: true}); fs.mkdirSync(d, {recursive: true}); }
const write = (dir, name, body) => fs.writeFileSync(path.join(dir, name), body.trim() + '\n', 'utf8');

function skillMd(d, k, i, level) {
  const h = '#'.repeat(level);
  const L = LS[k.name];
  let s = `${h} Skill ${d.n}.${i + 1}: ${k.name}\n\n`;
  s += `**Domain ${d.n}: ${d.name} (${d.w}% of the exam).**\n\n`;
  s += `**Official objective (CCAR-P exam guide v1.1):** ${L ? L.objective : k.what}\n\n`;
  s += `**One-minute summary**\n\n${k.key.map(x => '- ' + x).join('\n')}\n\n> Decision rule: ${k.rule}\n\nCommon traps: ${k.traps.join('; ')}.\n\n`;
  if (L) s += toMd(L.md).replace(/^## /gm, '#'.repeat(level + 1) + ' ').replace(/^### /gm, '#'.repeat(level + 2) + ' ') + '\n';
  return s;
}

// 00 overview
let ov = `# CCAR-P: Claude Certified Architect – Professional (exam guide v1.1)\n\nThis source summarizes the exam itself: format, blueprint, scoring, the decision rules that recur across domains, the trap catalog and the three official sample questions.\n\n## Exam facts\n\n${table(['Item', 'Detail'], C.exam)}\n## Blueprint\n\n${table(['Domain', 'Name', 'Weight', 'Approx. items'], C.domains.map(d => ['D' + d.n, d.name, d.w + '%', String(d.items)]))}\n`;
ov += `Integration, Solution Design, Evaluation and Governance together account for 72% of the exam.\n\n## The 39 skills\n\n` + C.domains.map(d => `### Domain ${d.n}: ${d.name}\n\n` + d.skills.map(k => `- **${k.name}**: ${k.what}`).join('\n')).join('\n\n') + '\n\n';
ov += `## Exam strategy\n\n` + C.tips.map(t => `- **${t[0]}.** ${t[1]}`).join('\n') + '\n\n';
ov += `## Trap catalog\n\n${table(['Trap', 'How it shows up', 'What wins'], C.traps)}\n## Decision tables\n\n` + C.cheat.map(t => `### ${t.t}\n\n${table(t.h, t.r)}`).join('\n') + '\n';
ov += `## Official sample questions\n\n` + C.official.map((q, i) => `### Sample ${i + 1} (Domain ${q.d}: ${q.s})\n\n${q.q}\n\n${q.o.map((o, k) => `${'ABCD'[k]}. ${o}`).join('\n')}\n\n**Answer: ${'ABCD'[q.a[0]]}.** ${q.e}\n\n${q.o.map((o, k) => `- ${'ABCD'[k]}: ${q.w[k]}`).join('\n')}`).join('\n\n') + '\n';
write(outA, '00-CCAR-P-Exam-Overview.md', ov);

// 01 master summary / knowledge map
const M = window.MASTER;
if (M) {
  let ms = `# CCAR-P master map: the whole syllabus on one page\n\nThis source condenses everything that matters for the Claude Certified Architect – Professional exam: the way of thinking it rewards, the essence and decision rule of every domain and skill, the 15 laws behind almost every correct answer, the numbers to memorize, decision trees and the exam-day playbook.\n\n## Knowledge map: domains by weight\n\n`;
  ms += C.domains.slice().sort((a, b) => b.w - a.w).map(d => `### Domain ${d.n}: ${d.name} (${d.w}%)\n\n**Essence:** ${M.essence[d.n]}\n\n` + d.skills.map((k, i) => `- **${d.n}.${i + 1} ${k.name}:** ${k.rule}`).join('\n')).join('\n\n') + '\n\n';
  ms += `## The 15 laws\n\n` + M.laws.map((l, i) => `${i + 1}. **${l[0]}.** ${l[1]}`).join('\n') + '\n\n';
  ms += toMd(M.md) + '\n';
  write(outA, '01-CCAR-P-Master-Map.md', ms);
  write(outB, '00-CCAR-P-Master-Map.md', ms);
}

// One file per domain (NotebookLM-friendly) + one file per lesson
C.domains.forEach(d => {
  let s = `# Domain ${d.n}: ${d.name} (${d.w}%)\n\n${d.sum}\n\n`;
  if (LSD[d.n]) s += `## Domain overview\n\n${toMd(LSD[d.n]).replace(/^## /gm, '### ').replace(/^### (?!#)/gm, '### ')}\n\n`;
  d.skills.forEach((k, i) => { s += skillMd(d, k, i, 2) + '\n'; });
  write(outA, `D${d.n}-${slug(d.name)}.md`, s);
  if (LSD[d.n]) write(outB, `D${d.n}-00-Domain-Overview-${slug(d.name)}.md`, `# Domain ${d.n} overview: ${d.name} (${d.w}%)\n\n${toMd(LSD[d.n])}`);
  d.skills.forEach((k, i) => write(outB, `D${d.n}-${String(i + 1).padStart(2, '0')}-${slug(k.name)}.md`, skillMd(d, k, i, 1)));
});

// Reference modules
LREF.forEach((r, i) => {
  const body = `# ${r.group}: ${r.title}\n\nAssumed knowledge for the CCAR-P exam (${r.group === 'Foundations' ? 'Claude Certified Architect – Foundations scope' : 'Claude platform reference'}).\n\n${toMd(r.md)}`;
  const name = `${r.group === 'Foundations' ? 'F' : 'P'}${String(i + 1).padStart(2, '0')}-${slug(r.title)}.md`;
  write(outA, name, body);
  write(outB, name, body);
});

const readme = `# CCAR-P syllabus for NotebookLM

Two folders, same content:

- notebooklm/ — ${fs.readdirSync(outA).length} sources: one exam overview, one master map (knowledge map + master summary), one file per domain (all its skill lessons together) and one file per Foundations/Platform reference module. Fits NotebookLM's per-notebook source limit. Upload this folder.
- md-lessons/ — ${fs.readdirSync(outB).length} files: one per lesson (domain overviews, 39 skills, reference modules), for finer-grained notebooks or reading.

Suggested Audio Overview prompts (Customize):

1. "You are two senior solution architects coaching a candidate for the Claude Certified Architect – Professional exam. Focus on the decision rules, the trade-offs and the traps for this domain. Use concrete enterprise scenarios and explain why the tempting wrong answers fail."
2. Master-map episode (upload only 01-CCAR-P-Master-Map.md): "A 20-minute final-review briefing for a candidate sitting the exam this week. Walk through the reasoning routine, the 15 laws with one example each, and the decision rule of each domain, heaviest domain first."
3. "Quiz-style episode: pose exam-like scenarios from these sources, pause, then reveal and justify the best answer."
4. "Cover only Domain 3 (Integration): least privilege, auth, performance, monitoring, retrieval, connection mechanisms, progressive discovery and reliability."

Tip: create one notebook per domain (overview + that domain file + related reference modules) for focused 15–25 minute episodes.
`;
write(root, 'NOTEBOOKLM-README.md', readme);
console.log('notebooklm/:', fs.readdirSync(outA).length, 'files · md-lessons/:', fs.readdirSync(outB).length, 'files');
console.log('lessons loaded:', Object.keys(LS).length, '/ 39 · domain intros:', Object.keys(LSD).length, '/ 7 · reference modules:', LREF.length);
