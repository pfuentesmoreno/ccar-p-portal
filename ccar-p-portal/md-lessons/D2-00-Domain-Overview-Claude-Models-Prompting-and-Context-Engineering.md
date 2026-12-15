# Domain 2 overview: Claude Models, Prompting, and Context Engineering (13%)

## What this domain covers

Domain 2, **Claude Models, Prompting, and Context Engineering**, carries **13%** of the scored items, which is roughly **8 of the 60 scored questions**. It is the domain closest to the model itself: which model tier to run, how to write and fix the instructions it receives, which prompting technique fixes an observed failure, and how to manage what goes into the context window over time and across calls.

The Professional exam does not ask you to recite API parameters. It gives you a **workload profile, a telemetry table, a system prompt excerpt or a usage report**, and asks you to choose the change that satisfies every binding constraint at the lowest cost. Expect artifacts: eval tables by tier, `cache_creation_input_tokens` versus `cache_read_input_tokens`, token composition breakdowns, contradictory system prompts.

## The six skills at a glance

| Skill | What you must be able to do |
|---|---|
| Model Tier Selection | Pick the cheapest tier that meets every latency, cost and quality constraint, and say why each alternative fails |
| System Prompt Diagnosis and Revision | Find the missing specification behind inconsistent output and fix it without over-constraining |
| Prompting Technique Selection | Match zero-shot, few-shot, thinking or structured output to the observed failure pattern |
| Context Composition and Token Economics | Find where tokens go and cut what carries no task-relevant information |
| Cache Breakpoints and Reusable Packaging | Order stable before dynamic content, place breakpoints, package reusable modules as Skills |
| Reasoning Effort and Context Lifecycle | Allocate reasoning effort per step and choose context editing, memory tool or compaction for long-running agents |

## The mindset the exam rewards

- **Constraints first, capability second.** A binding constraint (p95 latency, cost ceiling, quality floor) eliminates options before anything else is weighed.
- **Evidence over habit.** If an eval shows no gain from reasoning, a bigger model or more context, the extra cost is waste.
- **Fix the cause, not the symptom.** Inconsistent output is usually a missing specification, not a model that is too small.
- **Stable before dynamic.** Caching rewards exact, unchanging prefixes; one timestamp in the wrong place destroys it.
- **Right tool for the context problem.** Stale tool results, cross-session memory and a full window are three different problems with three different tools.

> Rule of thumb for this domain: the correct answer is the smallest change that fixes the observed failure while keeping every stated constraint. Answers that default to the flagship model, add more text to the prompt or stuff more into context are usually traps.
