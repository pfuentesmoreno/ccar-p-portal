# Platform: Model family and selection

Assumed knowledge for the CCAR-P exam (Claude platform reference).


## Why this matters for CCAR-P

Model Tier Selection (Domain 2), Value-Based Decisions (Domain 1), Cost and Latency Optimization and Model Version Migration (Domain 4) all hinge on knowing how Claude models differ and how they are versioned and retired. Specific model versions change often; the exam reasons in **tiers** and **trade-offs**.

## The three tiers

| Tier | Strengths | Typical use |
|---|---|---|
| **Haiku** | Fastest, cheapest per token | High-volume classification, routing, extraction, moderation, sub-steps in pipelines, real-time UX with tight latency |
| **Sonnet** | Strong capability at moderate cost and latency | Most production assistants and agents, coding, analysis, tool-heavy workflows |
| **Opus** | Most capable reasoning, planning, long and complex tasks | Hard multi-step reasoning, complex agentic coding, research synthesis, high-stakes analysis where quality dominates |

> The right tier is the cheapest one that satisfies every binding constraint (quality floor, latency, cost). Defaulting to the most capable model everywhere is the classic wrong answer.

### Choosing per step

Pipelines rarely need one model throughout. A frequent pattern: a small model classifies or routes, a mid model handles standard cases, and a large model is reserved for the hard path or final synthesis. Measure with evals on representative data before and after any change.

### Reading a tier question

1. List the binding constraints: p95 latency, cost per request or per month, quality floor (often per segment), volume.
2. Eliminate tiers that break any constraint.
3. Among the survivors, pick the cheapest that meets the quality floor, and say why each rejected tier fails (too slow, too costly, below the quality floor).

## Model IDs, aliases and pinning

- Each model has a **versioned ID** (a snapshot with a date or version suffix). A snapshot's behaviour does not change.
- Some models also have **aliases** that point to the latest snapshot of that model; an alias can move to a new snapshot, which can shift behaviour.
- **Production systems should pin a specific version ID**, so behaviour only changes when you deliberately migrate after evaluation.
- Different deployment surfaces (Bedrock, Vertex AI, Foundry) use their own model identifiers and may list versions on different dates.

## Lifecycle: deprecation and retirement

Anthropic publishes model deprecations with advance notice. A deprecated model still works until its **retirement date**, after which requests fail. A sound migration:

1. **Pin** the current version and keep serving.
2. Run your **regression suite** on the candidate model with the same prompts.
3. **Re-tune prompts** where it regresses (newer models can follow instructions more literally, change verbosity or formatting).
4. **Re-baseline** evaluation thresholds and judges for the new model.
5. Roll out gradually (canary, then full), with rollback ready, well before retirement.
6. **Defer** only when the timeline leaves room, with an internal deadline.

> Never plan to switch on retirement day, and never switch blindly to "the latest" without regression results.

## Context windows and output limits

Current models offer large context windows (hundreds of thousands of tokens, with larger windows on some models or tiers) and model-specific maximum output tokens. Long contexts cost more and can dilute attention, so retrieval or progressive loading may still beat stuffing everything. Check current documentation for exact limits per model and surface.

## Pricing structure

Pricing is per million tokens and differs by tier. The structure is what matters for the exam:

| Component | Relative cost |
|---|---|
| Base input tokens | Baseline |
| Output tokens | Several times the input price |
| Cache write (5-minute TTL) | Somewhat above base input |
| Cache write (1-hour TTL) | Higher than the 5-minute write |
| Cache read (hit) | A small fraction of base input |
| Batch API | About half of standard prices, asynchronous |

Consequences:

- **Output-heavy** workloads are dominated by output price and output latency; limiting output length or verbosity pays.
- **Large repeated prefixes** (policies, manuals, tool definitions) should be cached.
- **Non-urgent bulk work** belongs in batch.
- Extended thinking tokens are billed as output tokens.
- Tool definitions and system prompts count as input on every call (unless cached).

## Other levers that interact with model choice

- **Extended thinking and effort**: raise quality on hard problems at the cost of latency and tokens; a mid tier with thinking can sometimes match a higher tier without it, and the reverse.
- **Prompt quality**: many "we need a bigger model" problems are prompt or retrieval problems. Diagnose with traces before upgrading.
- **Latency features**: streaming improves perceived latency; some models offer faster output modes (check docs).
- **Regional and surface availability**: not every model or feature is available on every cloud surface or region at the same time.

## Exam traps on model choice

- "Use the most capable model for everything" ignores cost and latency ceilings.
- "Upgrade the model" as a fix for a retrieval or prompt failure: diagnose first.
- "Switch to the latest alias" in production: pin and evaluate instead.
- Choosing by average quality when the requirement is per segment: a tier can pass overall yet fail one document type.
- Ignoring output cost: verbose answers on a large tier multiply spend.

## Key terms

- **Tier**: Haiku, Sonnet, Opus capability classes.
- **Snapshot / version ID**: an immutable model version.
- **Alias**: a pointer that may move to newer snapshots.
- **Deprecation / retirement**: announced end-of-life, then unavailability.
- **Cache write / cache read**: pricing for storing and reusing a cached prefix.

## Check yourself

- **Q:** A routing step classifies tickets into 8 fixed categories at 200 requests per second with a 300 ms budget. Which tier first? **A:** The smallest tier (Haiku-class), verified on an eval; larger tiers add latency and cost the task does not need.
- **Q:** Why pin a version ID rather than use an alias in production? **A:** An alias can move to a new snapshot and change behaviour without your evaluation.
- **Q:** A model retires in 60 days and the candidate shows regressions on two document types. Best response? **A:** Keep the current version pinned, re-tune prompts for those types, re-baseline evals, then roll out before retirement.
- **Q:** Spend is dominated by a 20,000-token policy prefix sent with every request. Main lever? **A:** Prompt caching of the stable prefix.
