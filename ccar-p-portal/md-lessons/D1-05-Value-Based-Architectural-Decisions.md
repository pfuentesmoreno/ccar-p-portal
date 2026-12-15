# Skill 1.5: Value-Based Architectural Decisions

**Domain 1: Solution Design and Architecture (18% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Selecting the architectural option that maximizes measurable business outcome under a stated cost or SLA ceiling, weighing competing feature proposals against stated business value pillars such as efficiency, transformation, productivity, solution cost, and performance SLAs.

**One-minute summary**

- Identify the pillar the sponsor actually measures.
- Translate each option into measurable impact (hours saved, conversion, response time).
- Respect the ceiling: a better option that breaks it is invalid.
- Prefer the option that moves the metric with the least risk and cost.

> Decision rule: Ceiling first (cost/SLA), then the largest measurable value inside it.

Common traps: Choose the most technically sophisticated option; Ignore cost at volume.

## Why it matters

Architecture exists to deliver business outcomes. The exam regularly gives a small table of options with outcome, cost and latency, plus one or two ceilings, and asks which option to choose. It also presents competing feature proposals and asks which one aligns with the value pillars the business declared. The skill is a constrained-optimization habit: eliminate options that break a ceiling, then maximize measurable outcome among the rest.

## Core concepts

### Value pillars

The guide names five pillars. Know what each looks like in metrics:

| Pillar | What it means | Example metrics |
|---|---|---|
| Efficiency | Same output with less effort or time | Handling time per case, effort freed in FTE, automation rate |
| Transformation | New capabilities or business models | New channels, new products, revenue from new offerings |
| Productivity | More output per person | Cases per agent per day, time to first draft |
| Solution cost | Total cost to run | Monthly model spend, infrastructure, operations |
| Performance SLAs | Contractual or internal service levels | p95 latency, percentage within SLA, availability |

When the business declares pillars for the year ("efficiency and solution cost"), proposals are weighed against those pillars, not against technical appeal or novelty.

### Ceilings are filters, not weights

A stated cost ceiling or latency SLA is **binding**. Any option that exceeds it is invalid, however good its quality numbers are. Do not "negotiate the budget after launch" or "renegotiate the SLA later": that ignores a stated constraint.

### Floors work the same way

A minimum quality threshold is also binding. With a quality floor and a cost ceiling, the right answer is usually **the cheapest option that meets the floor**. A cheaper option below the floor fails; an option above the ceiling fails.

### Measurable outcome

Value must be expressed as business outcomes, not activity:

- Good: resolution rate without human handoff, handling time before and after, percentage of cases within contractual SLA, conversion rate.
- Weak: tokens processed, number of prompts in the repository, public benchmark scores, model size.

### Levers that change cost or latency without changing quality

- **Prompt caching** of stable prefixes (catalog, policies, long instructions) reduces latency and input cost with no quality loss.
- **Model tier per step**: route simple steps to a smaller, faster tier; reserve larger tiers for hard steps.
- **Batch processing** for non-interactive volume (asynchronous, cheaper).
- **Output length limits** and streaming for perceived latency.
- **Retrieval tuning** rather than bigger models for accuracy.

Levers that usually raise cost or latency: extended reasoning on every request, the largest model everywhere, long agent loops.

### Comparing options step by step

1. List the binding ceilings and floors.
2. Strike out options that break any of them.
3. Among survivors, pick the highest measurable outcome on the declared pillars.
4. State the trade-off you accept (for example, slightly lower resolution than the flagship option, which was over budget).

## How the exam frames it

Artifacts are often small tables:

```
Option | Design                  | Resolution | Cost/month | p95
A      | Agent, top-tier model   | 45%        | 14,000     | 9 s
B      | Workflow + RAG, mid tier| 38%        | 6,000      | 3 s
C      | FAQ, small model        | 15%        | 1,000      | 1 s
Ceiling: 8,000/month, p95 < 5 s
```

The right answer is B: the best outcome that satisfies both ceilings. Distractors: A (best quality, breaks both), C (cheapest, leaves value behind), A with "renegotiate later". Other stems ask you to choose between a flashy transformation feature and an efficiency feature when the declared pillars are efficiency and cost, or to choose metrics that tie the architecture to declared pillars.

## Decision framework

| Situation | Choose |
|---|---|
| Ceiling + several options | Highest outcome among those under the ceiling |
| Quality floor + cost ceiling | Cheapest option meeting the floor |
| Declared pillars + competing features | The feature with measurable impact on declared pillars |
| Latency SLA + quality improvement that breaks it | Reject it; find a lever inside the SLA (caching, tiering) |
| Need to justify investment | Outcome metrics tied to pillars, before and after |

## Worked example

**Scenario.** A bank's mortgage team receives two proposals. Proposal 1: an agent with extended reasoning that drafts full credit memos (memo quality 4.7/5, p95 40 s, cost 22,000 per month). Proposal 2: a workflow that extracts and checks documents and drafts memo sections using a mid-tier model, with caching of the credit policy (quality 4.4/5, p95 12 s, cost 7,500 per month). Constraints: budget 10,000 per month; memos must score at least 4.3 with credit officers; declared pillar: productivity (memos per officer per day).

**Reasoning.** Proposal 1 breaks the budget, so it is invalid. Proposal 2 meets the budget and the quality floor. Productivity is measured by memos per officer per day, which Proposal 2 can improve with a 12-second turnaround.

**Answer.** Proposal 2, measured by memos per officer per day before and after, with the quality floor tracked by officer ratings.

**Why alternatives fail.** "Proposal 1 because quality is highest" ignores the ceiling. "Both in parallel" disperses budget and still breaks the ceiling. "Choose on public benchmark results" measures capability, not value.

## Exam traps

- **Flagship everywhere** → highest quality but over the ceiling → invalid.
- **Renegotiate later** → ignores a stated constraint → choose within it.
- **Shiny feature** → technically exciting but off the declared pillars → align to pillars.
- **Vanity metrics** → tokens, prompts, benchmarks → outcome metrics.
- **Cheapest wins** → below the quality floor or leaves value uncaptured → best outcome within constraints.
- **No-trade-off claims** → every choice gives something up → state it.

## Key terms

- **Value pillar:** a business dimension the organization prioritizes (efficiency, transformation, productivity, solution cost, performance SLAs).
- **Ceiling:** a hard upper limit on cost or latency.
- **Floor:** a hard lower limit on quality.
- **Outcome metric:** a measure of business result rather than system activity.
- **p95 latency:** the latency below which 95% of requests complete.

## Check yourself

- **Q:** Quality floor 4.2; models score 4.6 (over budget), 4.3, 3.9. Which? **A:** The 4.3 model: cheapest that meets the floor.
- **Q:** Extended reasoning adds 3% quality but takes p95 from 2 s to 6 s with a 2 s SLA. **A:** Reject it; use a lever that fits the SLA, such as caching.
- **Q:** Declared pillars are efficiency and cost. Voice assistant or invoice reconciliation? **A:** Invoice reconciliation, with freed effort as the metric.
- **Q:** Two metrics for productivity and SLA pillars? **A:** Handling time per case before and after, and percentage of cases resolved within the SLA.
