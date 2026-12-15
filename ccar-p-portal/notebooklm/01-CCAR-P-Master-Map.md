# CCAR-P master map: the whole syllabus on one page

This source condenses everything that matters for the Claude Certified Architect – Professional exam: the way of thinking it rewards, the essence and decision rule of every domain and skill, the 15 laws behind almost every correct answer, the numbers to memorize, decision trees and the exam-day playbook.

## Knowledge map: domains by weight

### Domain 3: Integration (21%)

**Essence:** Least privilege enforced at the tool, retrieval matched to the corpus, and retries that can never duplicate effects.

- **3.1 Least-Privilege Tool Configuration:** Removing beats watching. Logging, confirmations or bigger models manage risk; they do not remove it.
- **3.2 Authentication and Authorization Posture:** The agent must never be able to do more than the user it serves, enforced at the tool.
- **3.3 Relieving the Binding Performance Constraint:** One change: the one that attacks the binding constraint without breaking the other.
- **3.4 Instrumentation and Monitoring Gaps:** Monitor what failed: a quality failure needs a quality signal, not another infrastructure dashboard.
- **3.5 Retrieval Architecture Selection:** Size, volatility and question type decide. If you index: sensible chunking, hybrid (embeddings + BM25), contextual retrieval, reranking and fallback.
- **3.6 Connection Mechanism Selection:** Reuse across teams → MCP. One fixed critical integration → direct. Another domain with its own logic → agent handoff.
- **3.7 Progressive Discovery vs. Monolithic Context Loading:** Few stable pieces → monolithic with caching. Many pieces used sparsely → progressive.
- **3.8 Production Reliability Controls:** If a retry can repeat an effect, the fix is idempotency, not timeout tuning or a prompt instruction.

### Domain 1: Solution Design and Architecture (18%)

**Essence:** Pick the simplest architecture that satisfies the binding constraint, and put humans where actions are irreversible.

- **1.1 Task Delegation Between Claude and Humans:** The less reversible and the higher the stakes, the closer to the human. Accountability is never delegated to a model.
- **1.2 End-to-End Architecture Evaluation:** Always ask: what breaks first at 10× load, or when the input is hostile?
- **1.3 Architectural Pattern Selection:** Start with the simplest thing that works. When steps are well defined, a workflow wins on cost, latency and auditability.
- **1.4 Orchestrator and Subagent Decomposition:** Subagents must return structured results with explicit error status; a swallowed error is a design failure.
- **1.5 Value-Based Architectural Decisions:** Ceiling first (cost/SLA), then the largest measurable value inside it.
- **1.6 Deployment Surface and Agent Runtime Selection:** Residency backed by existing attestations is binding. Accept feature lag and runtime ownership. Reject any option claiming no trade-off.

### Domain 4: Evaluation, Testing, and Optimization (17%)

**Essence:** Measure before you change: per segment, with calibrated judges, paired experiments and traces read in order.

- **4.1 Evaluation Coverage Gaps:** Map the failure to the missing dimension: invented facts → groundedness; leaked data → security; slow → latency.
- **4.2 Deriving Evaluations from Business Processes:** If the requirement is per type, measure per type: the average hides the weak segment.
- **4.3 LLM-as-Judge Design and Bias:** Always calibrate against humans. Identify the bias first, then apply its specific correction.
- **4.4 Experimental Design for Configuration Comparison:** Same cases, several runs, fixed rubric. One run per case cannot separate signal from noise.
- **4.5 Root-Cause Isolation from Logs and Traces:** Read the trace in order: was the right thing retrieved, was it in context, what did the tool return, what did the prompt say?
- **4.6 Cost and Latency Optimization:** Optimize where spend concentrates and confirm with the eval that quality stays above the floor.
- **4.7 Model Version Migration:** Pin + regression + re-tune + re-baseline, with margin before retirement.

### Domain 5: Governance, Safety, and Risk Management (16%)

**Essence:** Deterministic controls over model judgment: close the exact misuse path, gate by reversibility, evidence each obligation.

- **5.1 Guardrail Placement:** The right control closes the misuse path and leaves the legitimate use intact. Blocking everything is not an answer.
- **5.2 Prompt Injection Surface and Controls:** Everything from outside is data, not instruction, and the defense is architectural: fewer privileges where untrusted content enters.
- **5.3 Risk Assessment and Ranking:** Rank by real exposure in this scenario, not by how dramatic the risk sounds.
- **5.4 Human-in-the-Loop Checkpoints:** Reversibility and stakes decide the gate. Not a gate on every step, and not post-hoc review for irreversible actions.
- **5.5 Architectural Controls for Compliance Obligations:** Map the obligation to the control that evidences it. v1.1 names no specific laws: reason from the obligation.
- **5.6 Bias Source Identification and Mitigation:** Mitigate at the source. If the bias comes from data, changing the prompt will not fix it.

### Domain 2: Claude Models, Prompting, and Context Engineering (13%)

**Essence:** The cheapest model and the leanest context that meet every constraint; stable content first so it caches.

- **2.1 Model Tier Selection:** The right tier is the cheapest one that satisfies every binding constraint. Defaulting to the strongest model is junior thinking.
- **2.2 System Prompt Diagnosis and Revision:** Fix the cause (missing criteria, scope or format), not the emphasis.
- **2.3 Prompting Technique Selection:** Match technique to failure: format → structured output; judgment → few-shot; reasoning → thinking. Never add thinking to simple tasks.
- **2.4 Context Composition and Token Economics:** Cut what does not serve the task and cache what is stable. Never summarize information the task needs verbatim.
- **2.5 Cache Breakpoints and Reusable Packaging:** Stable first, dynamic last. A low hit rate means variable content sits before the breakpoint.
- **2.6 Reasoning Effort and Context Lifecycle:** Tool noise → context editing. Cross-session persistence → memory tool. Long session filling the window → compaction.

### Domain 7: Developer Productivity and Operational Enablement (8%)

**Essence:** Central safety, local convenience: managed settings and hooks enforce, humans own every merged line.

- **7.1 Packaging and Distributing Claude Code Workflows:** Central safety, local convenience. If it must always hold, it goes in managed settings.
- **7.2 Agent SDK and Claude Code Configuration:** Automate with minimal permissions and deterministic hooks. bypassPermissions only inside an isolated container.
- **7.3 Accountability for AI-Generated Code:** AI-generated code has a human owner who reviews and approves it.

### Domain 6: Stakeholder Communication and Lifecycle Management (7%)

**Essence:** Never promise certainty about a probabilistic system; write down trade-offs, residual risk and the 3 a.m. runbook.

- **6.1 Unsupportable Commitments in Requirements and SLAs:** Never promise certainty about a probabilistic system: measure it and define what happens when it fails.
- **6.2 Architecture Decision Records:** A good ADR names the trade-off and residual risk with evidence, without promising behavior.
- **6.3 Operational Handoff Completeness:** Ask what the receiving team would need at 3 a.m. when something breaks.

## The 15 laws

1. **Find the binding constraint.** Every scenario has one sentence that cannot be violated: residency, a cost or SLA ceiling, a deprecation date, an irreversible action. Find it first; it eliminates most options.
2. **Every real option has a trade-off.** An answer that satisfies every requirement at no cost is almost always the distractor. Name the cost the right answer accepts.
3. **Enforce in code, not in the prompt.** Prompts are advisory. Anything that must always hold lives in code, tool permissions, hooks, schemas or the tool itself.
4. **Prevent before you detect.** Removing or scoping a capability beats logging it, alerting on it or adding a confirmation dialog in front of it.
5. **Simplest thing that works.** Single call before workflow, workflow before agent, agent before multi-agent; small model before large; full context before RAG if it fits.
6. **Reversibility and stakes decide human gates.** Pre-execution gates on irreversible or high-stakes steps only; reversible steps run and are audited; outbound actions are constrained deterministically.
7. **Self-reported confidence is not a control.** Never gate, route or approve irreversible actions on what the model says about its own confidence.
8. **The agent never exceeds its user.** Propagate user identity, use scoped short-lived credentials and authorize at the tool boundary. No shared super-accounts.
9. **Untrusted content is data, never instruction.** Retrieved documents, tool results, MCP responses and third-party Skills can carry injections. Separate privileges where they enter.
10. **Retries must be idempotent.** If a retry can repeat a side effect, the fix is an idempotency key, not timeout tuning or a prompt.
11. **Retention is not residency.** Zero data retention governs how long data is kept, not where it is processed. Residency is a surface or region choice.
12. **Measure per segment, compare paired, run several times.** Averages hide weak segments; compare configurations on the same cases with multiple trials per case and a fixed rubric.
13. **Calibrate every judge against humans.** LLM-as-judge needs human agreement checks and a correction matched to the bias: position, verbosity, self-preference or drift.
14. **Read the trace before changing the model.** Retrieved? In context? What did the tool return? What did the prompt say? Only then consider a model mismatch.
15. **Stable first, dynamic last.** Prompt caching matches exact prefixes in the order tools → system → messages. Anything variable before a breakpoint kills the hit rate.

## How to think on this exam

The exam rewards one way of thinking: an architect who satisfies the hard constraint at the lowest cost and risk, enforces what matters deterministically, and is honest about trade-offs. Use this five-step routine on every item.

1. **Read the question line first.** Know whether you are asked for the best control, the root cause, the first failing component, the binding constraint or the trade-off.
2. **Underline the binding constraint.** Residency with existing attestations, a cost ceiling, a latency SLA, an irreversible action, a deprecation date, a per-segment requirement.
3. **Classify the scenario** into its skill. The skill tells you which decision rule applies (see the map above).
4. **Eliminate by trap.** Strike options that rely on a prompt as a guarantee, a confidence threshold, ZDR for residency, a bigger model without diagnosis, logging instead of prevention, or "no trade-off".
5. **Choose the option that fixes the mechanism**, not the symptom, at least cost to the other requirements. For "Choose 2", select only the two that independently satisfy the stem.

> If two options look right, prefer the one that is deterministic, preventive, scoped and measured.

## Domain 1 · Solution Design and Architecture (18%)

- **Delegation:** score each step on reversibility, stakes and accountability. Claude takes reversible, verifiable, high-volume work; humans keep non-delegable sign-off; collaborative steps record the model recommendation and the human decision separately.
- **End-to-end evaluation:** walk input → retrieval/context → model → tools → output → feedback and ask what fails first at 10× load or under hostile input. Typical first failures: rate limits on a synchronous path, a context window filled by unbounded history, access control applied after retrieval, a feedback loop with no owner.
- **Patterns:** augmented LLM (one enriched call), workflow (prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer), agentic (model chooses steps in a tool loop), Skills-based (packaged reusable capability with progressive disclosure). Fixed steps → workflow. Unknown path → agent with an iteration budget. Reuse across teams under governance → Skills.
- **Decomposition:** subagents need a clear objective, output schema, tool set and boundary; they return structured results with explicit error status. Failures appear at task boundaries (overlap or gaps), control flow (dependent tasks run in parallel, no retry path) and synthesis (sources or contradictions dropped).
- **Value:** respect the cost or SLA ceiling first, then maximize the pillar the sponsor measures: efficiency, transformation, productivity, solution cost, performance SLAs.
- **Surface and runtime:** Anthropic API gets features first. Bedrock, Vertex AI and Foundry keep data in the customer's cloud boundary with feature lag. Runtimes: your own Messages API loop, self-hosted Agent SDK or headless Claude Code (you own session, sandbox, data custody), Claude Managed Agents (Anthropic hosts loop, sessions and sandbox). Residency with attestations is binding and forces the cloud surface plus runtime ownership.

## Domain 2 · Models, Prompting and Context Engineering (13%)

- **Tier:** Haiku for fast, cheap, bounded, high-volume steps; Sonnet as the balanced production default; Opus for the hardest reasoning and long-horizon work. Mix tiers per step. The right tier is the cheapest one that meets every binding constraint, and you must be able to say why each other tier fails.
- **System prompt diagnosis:** inconsistent output usually means missing scope, decision criteria, output format or uncertainty behavior. Explain the why behind rules, separate instructions from data with XML tags, and avoid over-constraining legitimate variation.
- **Technique:** format failures → structured outputs or tool schemas; inconsistent judgment or style → 3–5 diverse few-shot examples; multi-step reasoning failures → native thinking with appropriate effort (prompted chain-of-thought where needed); no failure → do not add tokens.
- **Token economics:** cost = volume × tokens per call. Inventory system prompt, tool definitions, documents, history and tool results. Trim tool definitions and stale tool results; never summarize text the task must quote.
- **Caching:** up to 4 `cache_control` breakpoints; prefix order tools → system → messages; exact-prefix match; any change before a breakpoint invalidates the rest. Short default TTL refreshed on use, longer TTL option for spaced traffic; writes cost more than base input, reads a small fraction. Watch `cache_creation_input_tokens` and `cache_read_input_tokens`. Package repeated modules as Skills or stable prompt blocks.
- **Long-running agents:** context editing clears stale tool results; the memory tool persists information outside the window across sessions; compaction summarizes history near the limit. Allocate high effort only where accuracy needs it.

## Domain 3 · Integration (21%, the heaviest)

- **Least privilege:** remove tools the role does not need, scope the rest (read-only, row or table scope, amount limits, allowlisted destinations), give each subagent its own minimal set, replace dozens of endpoint tools with a context-efficient pattern such as search, code execution or tool search.
- **AuthN/AuthZ:** watch for the confused deputy, shared service accounts, credentials in prompts or logs, token passthrough to downstream APIs, cross-tenant access. Fix with per-user identity propagation, OAuth with minimal scopes and short lifetimes for remote MCP, secrets managers and authorization at the tool boundary.
- **Binding performance constraint:** latency → caching, parallel independent calls, smaller tier on simple steps, fewer output tokens, streaming. Accuracy → better retrieval (reranking, contextual retrieval), larger tier only on the critical step, examples. Change one lever, the one that relieves the binding constraint at least cost to the other.
- **Monitoring gaps:** infrastructure metrics miss semantic failures. Instrument per-step traces (tool, parameters, result, tokens, latency), sample production quality with calibrated evaluators, and alert on silent signals: empty retrievals, tool error rates, loop counts, escalation rate, schema drift, refusal rate, cost per task.
- **Retrieval:** small stable corpus → full context with caching; large corpus with pointed questions and tight latency → indexed RAG with hybrid embeddings + BM25, contextual retrieval, reranking, ACL filters at query time and a fallback; code or volatile corpora and exploratory questions → agentic search.
- **Connection mechanism:** MCP for capabilities reused across apps and teams with standard discovery; direct API/CLI for one fixed, tightly controlled, latency-sensitive integration; agent-to-agent handoff when the other side needs its own reasoning, context or owner.
- **Progressive discovery vs monolithic:** few, stable, always-used pieces → load up front and cache; many pieces used sparsely → progressive disclosure (Skills, tool search, just-in-time documents), accepting extra turns.
- **Reliability:** 429 → honor `retry-after`, exponential backoff with jitter, bounded retries; 529 → back off or fall back; side-effecting tools → idempotency keys; outages → fallback routing to another region, surface or tier; spikes → queues and circuit breakers; offline work → Batch API.

## Domain 4 · Evaluation, Testing and Optimization (17%)

- **Coverage gaps:** map the production failure to the missing dimension (accuracy, groundedness, latency, cost, safety, security) or the wrong grading target (final answer graded, citations or tool calls not).
- **Business-derived evals:** success criteria come from the business outcome; cover the deployed distribution (segments, languages, document types, edge cases); mix code checks, LLM grading with rubrics and human review; measure per segment when requirements are per segment.
- **Judges:** position bias → swap order and average; verbosity → concrete rubric and length control; self-preference → a judge from another family or human calibration; drift → pin judge model and prompt, recalibrate on human labels.
- **Experiments:** paired design on the same cases, several trials per case for non-determinism, fixed rubric, held-out set, offline before online A/B, significance before rollout.
- **Root cause:** document never retrieved → retrieval; retrieved but contradicted → hallucination; ambiguous instruction followed literally → prompt; error swallowed or wrong parameters → tool or subagent; reasoning beyond the tier → model mismatch.
- **Cost and latency:** read telemetry for where spend concentrates; fix low cache hit rates, oversized tiers on simple steps, output-heavy latency, and move offline work to batch, all verified against the quality floor.
- **Migration:** pin the current version, run regression on the candidate, re-tune prompts for regressions, re-baseline evals, defer only within the timeline. Release gate order: regression → sliced offline eval → significance → canary → full rollout with rollback.

## Domain 5 · Governance, Safety and Risk (16%)

- **Guardrails:** layers are input validation, system prompt, tool permissions, output filtering and human review; choose the layer that closes the specific misuse path while the legitimate use case still works.
- **Prompt injection:** enumerate every untrusted channel; keep high-risk tools out of contexts that read untrusted content; allowlist tools and egress destinations; require confirmation for sensitive actions; vet and pin third-party Skills and MCP servers. Delimiting content as data helps but is never sufficient alone.
- **Risk ranking:** exposure = likelihood × impact × reach across attack surface, failure modes, token and quota exhaustion (budgets, max iterations, per-user limits) and supply chain (pinned dependencies, vetted servers).
- **Human-in-the-loop:** deterministic pre-execution gates on irreversible or high-stakes actions at execution time; reversible steps audited after; no gate on reads; no confidence thresholds; no gate on every step.
- **Compliance controls:** residency → surface or region; retention → minimal retention or ZDR; sensitive data → PII detection and redaction before the model and logs; traceability → audit logs separating model recommendation from human decision; multi-tenant → isolation of data, indexes, caches and credentials. Pick the set that evidences the obligation.
- **Bias:** data bias → rebalance or augment data; prompt-framing bias → neutralize wording and examples, counterfactual tests; evaluation-design bias → fix the test set or metric. Measure disparity per group; removing the protected attribute is not enough because proxies remain.

## Domain 6 · Stakeholders and Lifecycle (7%)

- **Unsupportable commitments:** 100% accuracy, determinism, zero hallucinations or latency the tier cannot meet. Replace with measured per-segment accuracy on an agreed eval set, a human escalation path for failures and an agreed production measurement method.
- **ADRs:** context, decision, alternatives, consequences, residual risk and review triggers; name the stakeholder constraint; use measured language ("observed in evaluation") instead of guarantees about model behavior.
- **Handoff:** runbooks (429, outage, fallback, prompt or model rollback, kill switch), alert thresholds, pinned model versions and the deprecation calendar, quotas, secrets rotation, MCP dependencies, volume and distribution assumptions, owners of evals, prompts and escalations.

## Domain 7 · Developer Productivity (8%)

- **Packaging:** a plugin bundles skills, hooks, subagents, commands and MCP configuration; a marketplace distributes and versions it; managed settings enforce what must hold for unattended runs (denied permissions, required hooks, allowed marketplaces). Preferences stay with teams.
- **Configuration:** settings precedence managed > command line > local project > shared project > user. Permission modes: default (asks), acceptEdits (auto-approves edits), plan (read-only), auto (classifier-approved), dontAsk (denies anything not pre-approved, good for CI), bypassPermissions (isolated sandboxes only). PreToolUse hooks can block deterministically. Headless `claude -p` in CI with an allowed-tools list and scoped credentials.
- **Accountability:** a named human reviews and approves every change; PR review, tests and CI apply unchanged; AI review complements human review; shared standards live in version-controlled config (CLAUDE.md, .claude/settings.json).

## Numbers and facts to memorize

| Fact | Value |
|---|---|
| Items | 70 (60 scored, 10 unscored) |
| Time | 120 minutes, about 1 min 43 s per item |
| Pass mark | Scaled 720 on 100–1,000 |
| Heaviest domains | Integration 21%, Design 18%, Evaluation 17%, Governance 16% |
| Lightest domains | Models 13%, Dev productivity 8%, Stakeholders 7% |
| Cache breakpoints | Up to 4 per request |
| Cache prefix order | tools → system → messages |
| Few-shot sweet spot | 3–5 diverse examples |
| Rate-limit / overload | 429 rate limited (honor retry-after) · 529 overloaded |
| Batch API | Asynchronous, discounted, for non-urgent work |
| Surfaces | Anthropic API, Amazon Bedrock, Google Vertex AI, Microsoft Foundry |
| Runtimes | Messages API loop · self-hosted Agent SDK / headless Claude Code · Claude Managed Agents |
| Permission modes | default, acceptEdits, plan, auto, dontAsk, bypassPermissions |
| Judge biases | position, verbosity, self-preference, drift |
| Eval dimensions | accuracy, groundedness, latency, cost, safety, security |
| Risk categories | attack surface, failure modes, token/quota exhaustion, dependency/supply chain |
| Migration responses | pin, re-tune prompts, re-baseline evals, defer |
| Retake waits | 14, 30, 90 days; max 4 attempts per 12 months |

## Decision trees

**Which architecture?** Can one call with structured output do it? → single call. Are the steps known in advance? → workflow. Is the path unknown and exploratory? → agent with budget and traces. Do independent subtasks benefit from parallel context? → orchestrator + subagents. Is the capability reused across teams with governance needs? → Skills.

**Which retrieval?** Fits in context and rarely changes? → full context + caching. Large, pointed queries, tight latency? → hybrid RAG + contextual retrieval + reranking + fallback. Code or fast-changing corpus? → agentic search.

**Which human gate?** Irreversible or immediate financial or legal effect? → deterministic pre-execution gate. Reversible and auditable? → run, log, allow rollback. Read-only? → no gate. Outbound message? → constrain recipient and template in code.

**Which fix for a failing answer?** Right source missing from results → retrieval. Source present but ignored or contradicted → grounding/hallucination. Instruction ambiguous → prompt. Tool error hidden → error propagation. Only after these → model tier.

**Which context strategy?** Stale tool output → context editing. Needs memory next session → memory tool. Window filling mid-task → compaction. Same big preamble every call → caching.

## Exam-day playbook

- First pass: answer every item in about 1.5 minutes, flag anything uncertain, never leave blanks (unscored items are hidden, so treat every item as scored).
- Second pass: only flagged items; re-read the question line and the binding constraint.
- For "Choose 2": each selected option must stand on its own; there is no partial credit.
- Trust the patterns: deterministic beats advisory, preventive beats detective, scoped beats broad, measured beats assumed.
- Logistics: government photo ID matching your registration exactly; OnVUE system check the day before; empty desk, no second monitor, no phone; rescheduling closes 1 hour (OnVUE) or 48 hours (test center) before.

## Last 24 hours

- Re-read this map, the 15 laws and the trap catalog.
- Run your missed-question review once, then stop doing new questions.
- Skim the cheat-sheet tables and the official samples with their rationales.
- Sleep. Pattern recognition beats last-minute cramming on a scenario exam.
