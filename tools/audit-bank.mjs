#!/usr/bin/env node
/* Audits the CCAR-P question bank (ccar-p-portal/data/q-d*.js) with no dependencies:
   duplicate and near-duplicate stems, explanations shorter than 120 characters,
   broken answer keys (out-of-range indexes, wrong or empty selection count, empty
   options) and skills that content.js does not name. Also reports counts per domain.
   Usage: node tools/audit-bank.mjs [--data <dir>]
          --data overrides the bank directory (default: <repo root>/ccar-p-portal/data)
   Exit code 1 when any check finds a problem, 0 otherwise. */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const dataDir = path.resolve(ROOT, args.includes("--data")
  ? args[args.indexOf("--data") + 1]
  : path.join("ccar-p-portal", "data"));
const MIN_EXPLAIN = 120;
const NEAR_DUPLICATE = 0.9; // word-set Jaccard over normalised stems

const sandbox = () => {
  const ctx = {};
  ctx.window = ctx;
  return vm.createContext(ctx);
};

// ------------------------------------------------------------------ load
const bankFiles = fs.readdirSync(dataDir).filter((f) => /^q-d.*\.js$/.test(f)).sort();
if (!bankFiles.length) {
  console.error(`No q-d*.js files found in ${dataDir}`);
  process.exit(1);
}
const ctx = sandbox();
try {
  for (const f of bankFiles) vm.runInContext(fs.readFileSync(path.join(dataDir, f), "utf8"), ctx, { filename: f });
} catch (e) {
  console.error(`Cannot load the bank from ${dataDir}: ${e.message}`);
  process.exit(1);
}
const bank = ctx.window.QB ?? [];

const content = sandbox();
vm.runInContext(fs.readFileSync(path.join(dataDir, "content.js"), "utf8"), content, { filename: "content.js" });
const skills = new Set((content.window.C?.domains ?? []).flatMap((d) => d.skills ?? []).map((s) => s.name));

// ------------------------------------------------------------------ checks
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const words = (s) => new Set(norm(s).split(" ").filter((w) => w.length > 2));
const jaccard = (a, b) => {
  let shared = 0;
  for (const w of a) if (b.has(w)) shared += 1;
  return shared / (a.size + b.size - shared);
};

const problems = [];
const flag = (check, item, text) => problems.push(`${check} — ${item}: ${text}`);

const byStem = new Map();
const stems = bank.map((q) => ({ id: q.id, tokens: words(q.q ?? "") }));
for (const { id, tokens } of stems) {
  const key = [...tokens].sort().join(" ");
  if (!byStem.has(key)) byStem.set(key, []);
  byStem.get(key).push(id);
}
for (const [key, ids] of byStem) {
  if (ids.length > 1) flag("duplicate stems", ids.join(" = "), key);
}
const seen = new Set();
for (let i = 0; i < stems.length; i += 1) {
  for (let j = i + 1; j < stems.length; j += 1) {
    const pair = `${stems[i].id}~${stems[j].id}`;
    if (seen.has(pair)) continue;
    const score = jaccard(stems[i].tokens, stems[j].tokens);
    if (score >= NEAR_DUPLICATE && score < 1) {
      flag("near-duplicate stems", pair, `word overlap ${score.toFixed(2)}`);
    }
  }
}
for (const q of bank) {
  if (typeof q.e !== "string" || q.e.length < MIN_EXPLAIN) {
    flag("short explanation", q.id, `${q.e?.length ?? 0} characters (< ${MIN_EXPLAIN})`);
  }
  if (!Array.isArray(q.o) || q.o.length === 0) {
    flag("empty options", q.id, "o is empty or missing");
  }
  const pick = q.t === "multi" ? 2 : 1;
  if (!Array.isArray(q.a) || q.a.length === 0) {
    flag("answer key", q.id, "a is empty or missing");
  } else {
    if (q.a.length !== pick) flag("answer key", q.id, `${q.t} item selects ${q.a.length}, expected ${pick}`);
    for (const k of q.a) {
      if (!Number.isInteger(k) || k < 0 || k >= (q.o?.length ?? 0)) {
        flag("answer key", q.id, `index ${k} out of range for ${q.o?.length ?? 0} options`);
      }
    }
  }
  if (!skills.has(q.s)) flag("unknown skill", q.id, `"${q.s}" is not in content.js`);
}

// ------------------------------------------------------------------ report
const domains = {};
for (const q of bank) domains[q.d ?? "?"] = (domains[q.d ?? "?"] ?? 0) + 1;
const counts = Object.entries(domains).sort(([a], [b]) => a - b).map(([d, n]) => `D${d} ${n}`).join("   ");

console.log(`CCAR-P bank audit — ${bank.length} items from ${bankFiles.length} files (${dataDir})`);
console.log(`Per domain: ${counts}`);
if (problems.length) {
  console.log(`\nProblems (${problems.length}):`);
  for (const p of problems) console.log(`  ${p}`);
  console.log("\nFAILED: fix the bank or adjust the checks deliberately.");
  process.exitCode = 1;
} else {
  console.log("\nNo problems found.");
}
