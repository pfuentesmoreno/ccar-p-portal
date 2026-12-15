/* Exam vocabulary the engine gets wrong ("prompt caching" became "fast caching").
   Each term travels as a placeholder (K1, K2…) that the engine copies, and comes back as written here. */
import { esc } from "./ui.js";

/* Kept in English, as the exam and the profession use them. */
const KEEP = [
  "Claude Code", "Claude Agent SDK", "Agent SDK", "Model Context Protocol", "(?:Messages|Batch|Batches|Files|Admin|Message Batches) API", "Haiku", "Sonnet", "Opus",
  "prompt caching", "prompt injections?", "prompt chaining", "prompt engineering", "system prompts?", "prompts?", "context rot", "context engineering",
  "agent harness", "harness(?:es)?", "guardrails?", "grounding", "few-shot", "zero-shot", "evals?", "ground truth", "golden (?:sets?|datasets?)",
  "LLM-as-(?:a-)?judge", "LLM judges?", "human[- ]in[- ]the[- ]loop", "human[- ]on[- ]the[- ]loop", "confused deputy", "red[- ]team(?:ing)?", "jailbreaks?",
  "chunking", "chunks?", "embeddings?", "rerank(?:ing|ers?)?", "recall", "top-k", "hooks?", "skills?", "plugins?", "subagents?", "slash commands?", "plan mode",
  "extended thinking", "headless mode", "worktrees?", "sandbox(?:es|ing)?", "checkpoints?", "rollbacks?", "fallbacks?", "backoff", "timeouts?", "canary", "runbooks?",
  "feature flags?", "shadow mode", "streaming", "throughput", "time to first token", "bearer tokens?", "token passthrough", "hosts?", "trade-offs?", "stakeholders?", "batch",
];
/* Translated by hand: pattern, singular and, when it changes, plural. */
const FIXED = [
  ["least[- ]privilege", "mínimo privilegio"], ["binding constraints?", "restricción vinculante", "restricciones vinculantes"],
  ["cache hits?", "acierto de caché", "aciertos de caché"], ["cache writes?", "escritura en caché", "escrituras en caché"],
  ["hit rates?", "tasa de aciertos", "tasas de aciertos"], ["rate limits?", "límite de uso", "límites de uso"],
  ["allowlists?", "lista de permitidos", "listas de permitidos"], ["deprecations?", "retirada", "retiradas"], ["idempotency", "idempotencia"],
  ["handoffs?", "traspaso", "traspasos"], ["baselines?", "línea base", "líneas base"], ["traces?", "traza", "trazas"],
  ["(?<=\\b(?:a|an|each|every|per|one|user|assistant|previous|earlier|next|single|this|last|first) )turn", "turno"],
  ["turns(?! (?:out|into|off|on|a|an|the|it|around)\\b)", "turnos"],
];
/* Identifiers, file names, URLs and flags are never translated. */
const LITERAL = ["https?://[^\\s<)]+", "--?[a-z]+(?:-[a-z]+)+", "\\w+(?:_\\w+)+", "[\\w./-]*\\w\\.(?:md|json|ya?ml|py|ts|js|sh|toml|com|io)\\b", "[a-z]+(?:[A-Z][a-z]+)+"];

const word = (p) => `(?<![\\w-])${p}(?![\\w])`;
const group = (list) => `(?:${list.join("|")})`;
const LITERALS = new RegExp(word(group(LITERAL)), "g");
const FIXES = FIXED.map(([p, one, many]) => ({ rx: new RegExp(`^${p.replace(/^\(\?<=.*?\) \)/, "").replace(/\(\?!.*$/, "")}$`, "i"), one, many }));
const TERMS = new RegExp(word(group([...FIXED.map(([p]) => p), ...KEEP])), "gi");

function fixed(term) {
  const hit = FIXES.find(({ rx }) => rx.test(term));
  if (!hit) return term;
  const out = hit.many && /s$/i.test(term) ? hit.many : hit.one;
  return /^[A-Z]/.test(term) ? out[0].toUpperCase() + out.slice(1) : out;
}

/** Replaces terms in plain text. `hold(html)` stores the final form and returns its placeholder. */
export function protect(text, hold) {
  const slots = [];
  const keep = (value) => `\uE000${slots.push(hold(esc(value))) - 1}\uE001`;
  const marked = text.replace(LITERALS, (t) => keep(t)).replace(TERMS, (t) => keep(fixed(t)));
  return esc(marked).replace(/\uE000(\d+)\uE001/g, (_, i) => slots[i]);
}

/* The model leans towards American Spanish. */
const SPAIN = [
  [/\bcosto(s?)\b/g, "coste$1"], [/\bCosto(s?)\b/g, "Coste$1"], [/\bcomputadora(s?)\b/g, "ordenador$1"], [/\bboleto(s?)\b/g, "ticket$1"],
  [/\breclamo(s?)\b/g, (_, s) => (s ? "reclamaciones" : "reclamación")], [/\bregulatorio(s?)\b/g, "normativo$1"], [/\bregulatoria(s?)\b/g, "normativa$1"],
];
export const spanish = (text) => SPAIN.reduce((t, [rx, to]) => t.replace(rx, to), text);
