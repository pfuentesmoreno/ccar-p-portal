# Skill 6.1: Unsupportable Commitments in Requirements and SLAs

**Domain 6: Stakeholder Communication and Lifecycle Management (7% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Identifying a commitment in discovery notes or a draft SLA that the proposed Claude architecture cannot meet, and specifying the requirement clarification or architectural change that resolves it.

**One-minute summary**

- Signals: 100% accuracy, absolute determinism, zero hallucinations, latency impossible for the chosen model.
- Restate as measured accuracy on an evaluation set, per segment.
- Define escalation for failure cases (human review).
- Agree how it will be measured in production.

> Decision rule: Never promise certainty about a probabilistic system: measure it and define what happens when it fails.

Common traps: Accepting the number without evidence; Promising a bigger model without testing it.

## Why it matters

Most failed AI projects do not fail because the model is weak. They fail because someone signed a promise that the architecture could never keep: perfect accuracy, identical answers, instant analysis of huge documents, or "real-time" knowledge of data that is indexed once a week. Once that promise is in a contract, every normal behavior of a probabilistic system becomes a breach. The architect's job is to catch these commitments during discovery or SLA drafting and convert them into something measurable and achievable, or to change the architecture so that the promise becomes realistic.

## Core concepts

### Structured discovery starts from outcomes

Good discovery captures the **business outcome** first (claims resolved per agent hour, contracts reviewed per week, time to first response), then the **success criteria** that prove the outcome, then the **constraints** (latency, cost ceiling, data residency, regulatory obligations), and only then the solution. Every success criterion should answer four questions: what is measured, on which data, against which target, and who signs off. A commitment that cannot answer those questions is not yet a requirement; it is a wish.

### Why probabilistic systems change what can be promised

A Claude-based system produces outputs from a probability distribution. Even with careful prompting, retrieval and validation, three properties follow:

- **Non-zero error rate.** Accuracy can be raised and contained, but never proven to be 100% across an open-ended input space.
- **Non-identical outputs.** Repeated runs can vary in wording. Consistency of **content** (same facts, same classification, same decision) can be measured and engineered; word-for-word identity across runs should not be promised.
- **Distribution sensitivity.** Performance measured on one input distribution (typed invoices, English emails) does not transfer automatically to another (handwritten invoices, mixed languages).

A deployed model also does not improve from the traffic it serves, so "it will get better with use" is not a basis for a commitment. Improvement comes from deliberate changes (prompts, retrieval, model version) that are evaluated before release.

### Anatomy of a supportable SLA for a Claude system

| Component | Supportable form | Example |
|---|---|---|
| Metric definition | Precise and unambiguous | Field-level extraction accuracy, judged against a human-labeled gold set |
| Measurement set | Representative, versioned, owned | 1,200 documents sampled from last quarter, refreshed quarterly |
| Target per segment | Targets where the risk differs | 97% typed invoices, 90% handwritten, with mandatory human review for handwritten |
| Latency | Percentiles, not maximums | p95 under 4 s for interactive Q&A; batch reports delivered within 2 h |
| Availability | Composite, with fallback | 99.5% including upstream model provider, with fallback routing to a second region or surface |
| Failure path | Defined escalation | Low-confidence or out-of-scope cases routed to a human queue within 15 min |
| Production measurement | Agreed sampling method | Weekly sample of 200 cases reviewed by the operations team |

Note the **availability** row. Your system's availability is bounded by its dependencies: if the model endpoint, the retrieval store and your own service each run at 99.9%, the composite is roughly 99.7%. Promising more than the dependency chain supports requires an architectural change such as fallback routing, queueing or graceful degradation.

### Red flags in discovery notes and draft SLAs

- "Never", "always", "zero errors", "100% of cases".
- "The same answer every time, word for word."
- A hard latency maximum for work that requires reading long documents or extended reasoning (for example 1 second for a full risk analysis of a 200-page contract).
- "Knows changes the moment they are approved" for a RAG system with no defined re-indexing process.
- A data-residency requirement combined with "always use the newest features the day they launch". Cloud marketplace surfaces keep data inside the customer boundary but can lag the first-party API in feature availability.
- An accuracy figure that is higher than anything the evaluation has shown, or a single global figure for a task whose segments behave very differently.
- A recall promise (catch 100% of fraud) that ignores the precision trade-off.

### Two ways to resolve an unsupportable commitment

1. **Requirement clarification.** Rewrite the commitment into a supportable form: measured accuracy on a named evaluation set, a per-segment target, latency as a percentile, a freshness window ("policy changes searchable within 24 hours of publication"), a defined escalation path for the error residual, and an agreed production measurement method.
2. **Architectural change.** Change the design so the original intent can be met: asynchronous processing with notification instead of synchronous response, human review for the high-risk segment, a re-indexing pipeline with a freshness SLA, deterministic code for steps that must be exact (calculations, routing rules), fallback routing for availability, a deployment surface that satisfies residency.

Often the best answer combines both: clarify the metric and add the control that contains the residual error.

### Expectation alignment with evidence

When a sponsor asks for a number the evidence does not support (99.9% when the evaluation shows 96.4%), the architect presents the measured results **broken down by segment**, shows where errors concentrate, proposes a target per segment with a human-review path for the weak segment, and agrees how accuracy will be measured in production. You neither accept the number nor refuse any SLA.

## How the exam frames it

Expect a short artifact (a requirement line, an SLA clause, discovery notes) and a question such as "Which commitment cannot be supported?" or "What is the best response?". In multi-response items you may need to pick the two commitments that are unsupportable among several that are perfectly feasible (multilingual answers, citing sources and deterministic routing rules are feasible). The winning option almost always contains a **measurable criterion** plus a **containment mechanism** for failures.

## Decision framework

| Commitment you see | Why it is unsupportable | Supportable replacement |
|---|---|---|
| Zero errors / 100% accuracy | Probabilistic system, open input space | Measured accuracy on an evaluation set, per segment, plus human escalation |
| Identical wording every run | Outputs vary across runs | Content consistency measured in evaluation; structured output for fields |
| 1 s for deep analysis of long documents | Reading and reasoning take time | Async job with p95 delivery SLA, or synchronous only for narrow queries |
| Real-time knowledge of new documents | RAG only knows what is indexed | Re-indexing pipeline with a freshness window |
| 100% recall on fraud | Recall and precision trade off | Agreed operating threshold from the measured curve, human review of borderline cases |
| Residency plus day-one features | Marketplace surfaces can lag | Accept feature lag, or relax one requirement explicitly |
| Availability above the dependency chain | Composite availability is bounded | Fallback routing, queueing, graceful degradation |

## Worked example

A logistics company is drafting the SLA for a customs-document extraction service built on Claude.

```
Draft SLA - Customs Extraction Service
4.1 The service will extract all 38 fields with 99.9% accuracy.
4.2 Results are returned within 2 seconds of upload.
4.3 Service availability: 99.99% monthly.
Evaluation summary (800 docs): typed 97.8% field accuracy,
scanned/handwritten 88.1%; p95 latency 6.2 s (multi-page docs).
```

**Step 1 - Compare each clause with the evidence.** 4.1 asks for 99.9% but the evaluation shows 97.8% on typed and 88.1% on handwritten documents. 4.2 asks for 2 s but p95 is 6.2 s on multi-page documents. 4.3 asks for 99.99%, which exceeds what a single upstream model endpoint plus your own service can guarantee.

**Step 2 - Decide clarification or architecture for each.** For 4.1, clarify: per-type targets (for example 97% typed) with mandatory human review of handwritten documents, measured on a versioned gold set. For 4.2, change the architecture or the commitment: asynchronous processing with a notification and a p95 delivery target, keeping synchronous responses only for single-page documents. For 4.3, either lower the target to what the dependency chain supports or add fallback routing and queueing, and state the availability as composite.

**Step 3 - Agree production measurement.** Weekly sampled human review, reported per document type.

**Why the alternatives fail.** Signing as drafted moves the breach to production. Instructing the model in the system prompt to be "100% accurate" changes nothing. Switching to the largest model without measuring may raise cost and latency while still missing 99.9%. Refusing any SLA damages the relationship and is not what the role requires.

## Exam traps

- **Promising certainty** - accepting "never wrong" because the model is strong. Wins instead: measured accuracy plus escalation.
- **Prompt as guarantee** - adding "never make mistakes" to the system prompt. A prompt cannot turn probability into a guarantee.
- **Bigger model fix** - "use the most capable model and keep the clause". No model guarantees 100%, and latency may get worse.
- **Caching as magic** - prompt caching reduces the cost and latency of a repeated prefix; it does not remove generation or reasoning time.
- **Refuse everything** - rejecting the project because LLMs are non-deterministic. The problem is the commitment, not the project.
- **Comply with the letter** - lowering a fraud threshold until everything is flagged to reach 100% recall destroys precision and usefulness.
- **The model learns from use** - inference traffic does not retrain the deployed model.

## Key terms

- **Success criterion**: a measurable condition, on named data with a target and an owner, that proves a business outcome.
- **Evaluation set (gold set)**: a representative, versioned set of labeled cases used to measure performance before and after changes.
- **Per-segment target**: a separate target for a slice of inputs whose risk or difficulty differs.
- **Latency percentile (p95)**: the latency below which 95% of requests complete; the supportable way to express speed.
- **Composite availability**: the availability of a system given all of its dependencies, roughly the product of their availabilities.
- **Escalation path**: the defined route for cases the system should not or cannot handle, usually to a human queue.
- **Freshness window**: the maximum time between a source change and its availability to the system.

## Check yourself

- **Q:** A client wants "the same answer word for word every time". What do you propose? **A:** Measured content consistency on an evaluation set, with structured output for fields that must be stable; word-for-word identity is not promised.
- **Q:** The evaluation shows 96% overall but 81% on one document type, and the contract asks for 95%. **A:** Report per type, set per-type targets, add human review for the weak type, and agree production measurement.
- **Q:** Why is "1 second for a full analysis of 200 pages" unsupportable even with prompt caching? **A:** Caching cuts prefix cost and latency but not the time to generate and reason; the fix is an async pattern or narrower synchronous scope.
- **Q:** Which two commitments in an HR-policy RAG assistant are typically unsupportable: bilingual answers, verbatim-identical answers, cited sources, same-day policy knowledge without re-indexing, routing dismissal questions to HR? **A:** Verbatim-identical answers and same-day knowledge without a re-indexing process.
