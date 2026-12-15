# Skill 4.2: Deriving Evaluations from Business Processes

**Domain 4: Evaluation, Testing, and Optimization (17% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Determining which portion of a business process constitutes a valid evaluation for a decision it must support (model change, prompt change, release gate), deriving the success criterion from the business outcome, and selecting the test-methodology mix that covers the deployed distribution.

**One-minute summary**

- The criterion comes from the business outcome (correct amount, resolved ticket), not a convenient metric.
- Cover the deployed distribution: document types, languages, segments, edge cases.
- Mix: code checks for exact things, LLM-as-judge for open-ended ones, human review to calibrate.
- Measure per segment when the requirement is per segment.

> Decision rule: If the requirement is per type, measure per type: the average hides the weak segment.

Common traps: The average hides the segment; Only synthetic happy-path cases.

## Why it matters

An evaluation is only useful if it predicts the business outcome the system exists to improve. Teams often grab whatever data is closest at hand: labels from the legacy rules engine, a few conversations written by the product manager, the customer satisfaction score for next quarter, synthetic examples generated from category names. Each of these is easy and each fails in a predictable way. This skill asks you to look at a business process and pick the part of it that is a **valid** test for the decision in front of you, define the success criterion from the **business outcome**, and choose a **mix of methods** that covers the **deployed distribution**.

## Core concepts

### Start from the decision

Different decisions need different evidence:

| Decision | What the eval must answer | Typical design |
|---|---|---|
| Prompt change | Does the new prompt do at least as well on the real task, with no new failures | Offline replay of representative cases with both prompts, paired, plus the regression suite |
| Model change | Does the candidate meet every threshold on every slice that matters | Full task eval sliced by segment, regression suite, latency and cost measured on realistic inputs |
| Release gate | Is the system good enough to expose to users | Thresholds derived from business requirements, including safety and security, measured before production |

The decision tells you the bar. A prompt tweak can be judged on a paired comparison; a release gate needs absolute thresholds that map to what the business promised.

### Derive the criterion from the business outcome

The success criterion should be the thing the business actually cares about, measured as directly as possible:

- A claims router exists to reduce rework from reassignments, so the label is **the final, confirmed route after any reassignment**, not the first route the old system chose.
- A document checklist assistant exists so that no file advances with missing documents, so the criterion is **correct detection of missing items**, not fluency of explanations.
- A support assistant exists to resolve issues and escalate correctly, so the rubric measures **resolution and correct escalation**, not length or politeness alone.

Labels produced by the process you are trying to improve (first-pass routing, legacy rules output) contain exactly the errors you want to remove. Using them as ground truth teaches the eval to reward the old mistakes.

### Cover the deployed distribution

An eval predicts production only if it looks like production:

- **Stratify** the sample by the real mix of segments: product lines, channels, languages, document types, scan quality, customer tiers.
- **Include edge cases** that production really contains: handwriting, mixed languages, partial documents, adversarial inputs.
- **Oversample rare but critical cases** and gate them separately, so a small but dangerous segment does not drown in the average.
- **Measure per segment when the requirement is per segment.** "At least 95% per field in each language" cannot be verified with a global average across languages.

Synthetic data has a place (coverage of rare paths, adversarial probes, privacy), but a perfectly balanced synthetic set of happy paths does not represent the deployed distribution and should not be the only gate.

### Golden sets, held-out sets and contamination

- A **golden set** is a curated, labeled set that represents the task and is used repeatedly as the reference.
- A **held-out set** is never used for tuning prompts or choosing examples; it exists to give an honest estimate.
- A **regression suite** collects past failures so they cannot silently return.
- **Contamination** happens when you iterate on prompts or few-shot examples using the same cases you later report as the test. The score becomes optimistic and stops predicting production. Keep tuning data and test data separate and refresh the test set as the distribution shifts.

### The methodology mix

No single method covers everything. A sound mix for most enterprise processes:

1. **Code-based checks** for anything objective: field values, presence of required items, schema validity, end-state verification. They scale and do not drift.
2. **LLM-as-judge with a clear rubric** for open-ended quality such as completeness of an explanation or correctness of an escalation decision, validated against human labels.
3. **Expert human review** for ambiguous and high-stakes cases, and to calibrate the automated graders.
4. **Production-shaped tests** where appropriate: shadow mode or a canary that compares outcomes on live traffic before full rollout.

### Lagging business metrics are not gates

Customer satisfaction, revenue or complaint volume are the outcomes you ultimately care about, but they are **lagging** (weeks or months late) and **confounded** (seasonality, pricing, other releases). They validate a strategy over time; they cannot gate a prompt change today. The eval should use a **leading proxy that is tightly tied** to the outcome, such as correct resolution, correct route or correct detection.

### Requirements that say "before go-live"

When legal, compliance or the sponsor demands a threshold "before production", any answer that ships first and measures later is wrong, even if the measurement plan is otherwise good.

## How the exam frames it

Stems describe a business process (claims routing, contract extraction, loan checklists, support resolution), the business goal, the decision about to be made and the data available. Options offer different label sources and sampling plans. The correct option:

- uses labels derived from the **verified business outcome**;
- samples the **real distribution**, sliced where the requirement is per segment;
- mixes **automated checks with human review**;
- runs **before** the decision takes effect.

Distractors use legacy labels, synthetic happy paths, global averages, a handful of hand-written cases, lagging metrics such as CSAT, or ship-and-monitor plans.

## Decision framework

| Candidate evaluation source | Valid for a gate? | Why |
|---|---|---|
| Historical cases with the final, verified outcome | Yes | Ground truth reflects the business result |
| First-pass labels from the legacy process | No | Contains the errors you want to remove |
| Balanced synthetic cases per category | Only as a supplement | Does not reflect real mix or real difficulty |
| Machine-translated golden set for new languages | Only as a supplement | Not real documents; hides language-specific issues |
| Twenty cases written by the product owner | No | Too small and not representative |
| Next quarter's CSAT | No | Lagging and confounded |
| Real cases stratified by segment with per-segment thresholds | Yes | Matches requirement and distribution |

## Worked example

A logistics company uses Claude to read delivery exception notes and decide whether a customer is owed compensation. Finance wants fewer wrongful payouts; customer care wants fewer wrongful denials. A new model version is proposed.

```
Available data
- 18,000 historical exception notes (12 months)
  - first decision by the old rules engine (all notes)
  - final decision after customer appeal and audit (all notes)
- segments: 62% parcel, 30% freight, 8% international
- requirement from finance: wrongful payout rate under 2% in every segment
- requirement from care: wrongful denial rate under 3% overall
```

Reasoning:

1. The decision is a **model change**, so we need a full task evaluation on representative data before switching.
2. The label must be the **final decision after appeal and audit**, because that is the verified business outcome. The rules-engine decision contains the errors the business wants to reduce.
3. Sample **stratified by segment** and, because finance's threshold is per segment, make sure the international slice has enough cases to estimate its rate with useful precision; oversample it and report it separately.
4. Measure **two criteria**, wrongful payouts per segment and wrongful denials overall, with code-based comparison against the final decision.
5. Add **human review** of disagreements between the model and the final label, because some final labels may be wrong or ambiguous.
6. Gate the switch on both criteria; then canary on live traffic.

Why alternatives fail: grading against the rules engine rewards old errors; one global accuracy number hides the international slice; waiting for next quarter's payout totals is too late; a synthetic balanced set misrepresents the real mix of notes.

## Exam traps

- **Legacy labels as truth**: they encode the process defect. What wins: labels from the verified final outcome.
- **Average hides segment**: a global 95% can hide a language or product at 80%. What wins: per-segment thresholds when the requirement is per segment.
- **Synthetic happy path**: clean, balanced, unrealistic. What wins: real stratified samples, synthetic only as a supplement.
- **Lagging metric as gate**: CSAT or revenue next quarter. What wins: a leading proxy tightly tied to the outcome.
- **Ship and monitor**: violates "before go-live". What wins: pre-production evaluation.
- **Proxy that is easy but unrelated**: response length, politeness, thumbs-up rate. What wins: the business criterion.

## Key terms

- **Deployed distribution**: the real mix of inputs the system will face in production.
- **Stratified sample**: a sample built to match the proportions of each segment.
- **Leading proxy**: a measure available immediately that predicts the business outcome.
- **Lagging metric**: a business measure that arrives late and is affected by many factors.
- **Contamination**: overlap between data used for tuning and data used for testing.
- **Golden set**: curated labeled set used as the reference for the task.
- **Shadow mode**: running a new configuration on live inputs without exposing its outputs, to compare outcomes.

## Check yourself

- **Q:** A router is evaluated against the old rules engine's labels. What is wrong? **A:** Those labels contain the routing errors the business wants to remove; use final verified routes.
- **Q:** Legal requires 95% per field in each of three languages. What gate is valid? **A:** Real documents per language with a 95% threshold per language and per field, checked before release.
- **Q:** Why is next quarter's CSAT a poor gate for a prompt change? **A:** It is lagging and confounded; it cannot isolate the prompt's effect in time to decide.
- **Q:** What is the role of human review in the method mix? **A:** Adjudicating ambiguous and high-stakes cases and calibrating automated graders.
