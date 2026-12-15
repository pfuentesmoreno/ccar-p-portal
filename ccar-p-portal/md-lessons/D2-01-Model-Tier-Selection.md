# Skill 2.1: Model Tier Selection

**Domain 2: Claude Models, Prompting, and Context Engineering (13% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Selecting the Claude model tier that satisfies all binding latency, cost, and quality constraints for a stated workload profile, and identifying why each rejected alternative fails.

**One-minute summary**

- Haiku: low latency and cost, high volume, bounded tasks (classification, extraction, routing).
- Sonnet: the balanced default for most production workloads and agents.
- Opus: maximum capability for complex reasoning, planning and long tasks.
- Mix tiers per step: a small model to route, a large model only where needed.

> Decision rule: The right tier is the cheapest one that satisfies every binding constraint. Defaulting to the strongest model is junior thinking.

Common traps: Flagship everywhere; Choosing on quality while ignoring p95 latency.

## Why it matters

Model choice is the single biggest lever on cost and latency in a Claude system. Choosing a tier that is too large multiplies spend and response time for no business benefit; choosing one that is too small silently degrades quality. Architects are expected to choose deliberately, per workload and often per step, and to defend the choice with evidence. The exam treats "use the most capable model everywhere" as a junior reflex.

## Core concepts

### The three tiers as a trade-off space

Claude models come in tiers that trade capability against speed and price:

- **Haiku class**: the fastest and cheapest tier. Built for high volume, low latency and well-bounded tasks such as classification, extraction, routing, moderation, short summaries and sub-steps inside larger pipelines.
- **Sonnet class**: the balanced tier. Strong reasoning, coding and agentic capability at moderate cost and latency. It is the common default for production agents, but a default is not a justification.
- **Opus class**: the most capable tier. It is best for complex multi-step reasoning, hard coding and planning, long-horizon agentic work and tasks where quality dominates. It is slower and more expensive per token.

Model versions change over time, so the exam reasons in **tiers and measured results**, not version numbers. Always check current docs for specific model names, context windows, pricing and feature support.

### Binding constraints eliminate options

A workload profile states constraints such as p95 latency, time-to-first-token (TTFT), cost per request or per month, and a quality floor measured on an eval set. A constraint is **binding** when violating it makes the solution unacceptable. The selection procedure is mechanical:

1. List every binding constraint from the scenario.
2. For each tier, check measured results against each constraint.
3. Eliminate any tier that violates any binding constraint, even by a small margin. "Close to 500 ms" does not meet 500 ms.
4. Among the survivors, choose the cheapest, or the one with the best margin if cost is equal.

Quality above the floor is not a requirement. If Haiku scores 97% against a 95% floor, Opus scoring 98.3% is not a reason to pay several times more.

### Latency levers and their limits

- **Streaming** delivers tokens as they are generated. It improves perceived responsiveness after the first token, but it does **not** reduce TTFT.
- **Extended thinking** adds reasoning tokens before the answer, which increases TTFT and total latency.
- **Output length** often dominates total latency. Shorter required outputs speed up every tier.
- **Batch API** is asynchronous and cheaper, roughly half the price, but results can take hours. It suits offline workloads and fails any interactive latency requirement.

### Mixing tiers per step and per segment

Real workloads are heterogeneous. Common patterns:

- **Routing**: a small model classifies the request and sends simple traffic to a cheap tier and complex traffic to a capable one.
- **Per-step tiers in a pipeline**: Haiku extracts or classifies, Opus plans, Haiku formats.
- **Orchestrator and workers**: a capable orchestrator delegates bounded subtasks to cheaper workers.

Any move to a cheaper tier must be validated with a **per-segment eval**. An overall average can hide a segment that falls below its floor.

### What does not turn a small model into a big one

Few-shot examples, longer prompts or more `max_tokens` can improve formatting and consistency, but they do not give a smaller tier reasoning capability the eval shows it lacks. If the eval says only the top tier reaches the quality floor, the answer is the top tier, made cheaper by other means such as Batch for offline work, prompt caching for repeated context, or shorter outputs.

## How the exam frames it

Items present a workload profile and often an eval table with accuracy, p95 latency, TTFT and relative cost per tier, plus configurations such as "Sonnet with thinking". You must pick the tier or configuration that satisfies all constraints. Strong distractors include the most accurate option that breaks latency, a configuration that is "close" to the threshold, streaming presented as a fix for TTFT, and Batch presented as a cost fix for an interactive workload. Some items ask why each rejected option fails, so practise naming the violated constraint for every alternative.

## Decision framework

| Situation | Choose | Why the alternatives fail |
|---|---|---|
| High volume, simple bounded task, strict latency | Haiku class | Larger tiers break latency or cost without a quality requirement for them |
| General production agent, moderate latency, solid reasoning | Sonnet class, validated by eval | Opus is often unnecessary cost; Haiku may miss the quality floor |
| Hard multi-step reasoning where only the top tier passes the eval | Opus class | Prompting does not close a capability gap |
| Top-tier quality needed, latency not binding (overnight) | Opus class through Batch API | Interactive pricing is wasted spend |
| Heterogeneous traffic | Route per segment, each validated by eval | One tier for all either overpays or misses a segment floor |
| TTFT is binding | Smallest passing tier, no thinking | Streaming does not reduce TTFT; thinking increases it |

## Worked example

A retail bank runs a chat assistant on Opus for every request. Finance wants a 50% cost reduction. Product insists that the quality floors still hold.

```
Segment            Share  Floor   Haiku   Sonnet  Opus
Balance/FAQ        65%    95%     97.4%   98.1%   98.3%
Card disputes      25%    92%     84.0%   93.5%   95.2%
Mortgage planning  10%    90%     71.2%   86.0%   93.1%
p95 latency target: 2.5 s   (Haiku 0.6 s, Sonnet 1.4 s, Opus 2.3 s)
```

Reasoning:

1. Constraints: per-segment floors and 2.5 s p95. All tiers meet the latency target here.
2. Balance and FAQ: Haiku passes (97.4% against 95%), so it should be the cheapest tier for 65% of traffic.
3. Card disputes: Haiku fails (84% against 92%) but Sonnet passes (93.5%), so Sonnet is the cheapest passing tier.
4. Mortgage planning: only Opus passes (93.1% against 90%), so it stays on Opus.
5. Add a lightweight router, itself evaluated for routing accuracy, so that misroutes do not leak complex questions to Haiku.

Why the alternatives fail: "Move everything to Sonnet" breaks the mortgage floor (86% against 90%). "Move everything to Haiku" breaks two floors. "Keep Opus and use Batch" breaks interactivity. "Haiku with more few-shot examples for mortgages" ignores the eval evidence of a capability gap.

## Exam traps

- **Flagship everywhere**: it is wrong because quality beyond the floor is not a requirement and cost and latency usually are. The cheapest tier that passes every constraint wins.
- **"Close enough" to the threshold**: it is wrong because a binding constraint is pass or fail. Only options that meet it survive.
- **Streaming hides latency**: it is wrong because streaming does not reduce TTFT. A faster tier or a configuration without thinking wins.
- **Batch for interactive work**: it is wrong because Batch is asynchronous. Use Batch only when latency is not binding.
- **Cheaper tier plus prompting**: it is wrong because examples do not create missing capability. Use the tier the eval proves sufficient.
- **One tier for heterogeneous traffic**: it is wrong because an average hides segments. Route per segment and validate each one with an eval.

## Key terms

- **Binding constraint**: a requirement whose violation makes the solution unacceptable, such as p95 latency, a cost ceiling or a quality floor.
- **Quality floor**: the minimum acceptable score on a representative eval set, often defined per segment.
- **TTFT (time to first token)**: the delay before the first output token. Streaming does not change it.
- **p95 latency**: the latency below which 95% of requests complete.
- **Routing**: classifying requests so each one goes to the cheapest tier able to handle it.
- **Batch API**: an asynchronous, discounted processing mode for workloads with no latency requirement.

## Check yourself

- **Q:** Haiku meets the 95% floor and the latency SLA; Opus is two points more accurate. Which tier do you choose? **A:** Haiku, because extra quality above the floor does not justify the cost and latency.
- **Q:** Your TTFT target is 500 ms and the best-quality configuration has a TTFT of 1.4 s. Does streaming fix it? **A:** No. Streaming does not reduce TTFT, so choose a configuration that meets it.
- **Q:** Overnight legal analysis needs top-tier quality. How do you cut cost? **A:** Use the top tier through the Batch API, because latency is not binding.
- **Q:** 70% of traffic is simple and 30% is complex. What is the pattern? **A:** Route per segment and validate each tier with a per-segment eval.
