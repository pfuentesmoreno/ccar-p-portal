# Platform: Extended thinking and effort

Assumed knowledge for the CCAR-P exam (Claude platform reference).


## Why this matters for CCAR-P

The Domain 2 skill "Reasoning Effort and Context Lifecycle" and the technique choice "prompted reasoning versus native thinking" test when to spend reasoning tokens and when not to. Over-spending is as wrong as under-spending.

## What extended thinking is

With extended thinking enabled, the model produces **thinking blocks** (its internal reasoning) before the final text. You control how much reasoning it may do through a **budget** (a maximum number of thinking tokens) or, on models that support it, an **effort** setting (for example low, medium, high) that tunes how much the model thinks and how thoroughly it works. Recent models can also decide adaptively how much to think. Exact parameter names and support vary by model; check current docs.

```
"thinking": {"type": "enabled", "budget_tokens": 8000},
"max_tokens": 16000
```

- The thinking budget must fit inside `max_tokens`.
- Thinking tokens are **billed as output tokens** and add latency before the answer begins.
- Some models return a **summarised** form of the thinking rather than the full raw reasoning; billing still reflects the full thinking.
- Some features do not combine with thinking (for example response prefill, and certain sampling settings). Check docs.

## When thinking helps

| Helps | Rarely helps |
|---|---|
| Multi-step maths, logic, planning | Short classification or routing |
| Complex coding and debugging | Extraction from clean, structured text |
| Agentic tasks with many tool decisions | Rewriting, formatting, translation of short text |
| Analysis weighing many constraints | Simple FAQ answering with retrieved context |
| Hard cases where evals show a gap | Tasks already at the quality ceiling |

> Allocate reasoning where evals show it moves the metric that matters, and only there. If accuracy is the same with and without thinking, remove it.

## Effort as a dial

Effort (where available) trades quality for speed and tokens across the whole response, including tool calls and text, not only the visible thinking. Patterns:

- **Low effort** for high-volume, latency-sensitive sub-steps.
- **Medium** as a default for standard agent work.
- **High** for the hard path: final synthesis, complex debugging, planning steps.
- Combine with tiering: a mid-tier model at higher effort versus a top-tier model at lower effort is a legitimate trade to evaluate.

## Interleaved thinking with tools

In agentic loops the model can think **between** tool calls: reason about a tool result before choosing the next action. This improves multi-step tool use (deciding what to search next, catching a bad result). On some models it requires a specific setting or is the default; check docs.

### Rules for thinking blocks in tool use

- When the model calls a tool after thinking, you must pass the **thinking blocks back unmodified** (they carry a signature) in the assistant message along with the tool_use block, then send tool results. Altering or dropping them breaks the turn.
- In ordinary multi-turn conversation, thinking from earlier completed turns can be stripped by the API to save context; within an active tool-use cycle it must be preserved.
- Redacted thinking blocks (encrypted for safety reasons) must also be passed back as received.

## Prompted chain of thought versus native thinking

| Aspect | Prompted CoT | Native thinking |
|---|---|---|
| How | Instruct "think step by step in thinking tags" | Enable thinking or set effort |
| Availability | Any model | Models that support it |
| Control | You shape the reasoning structure | Model-driven, budget or effort bounded |
| Visibility | Fully visible, parseable | Thinking blocks, possibly summarised |
| Typical quality on hard problems | Good | Usually better |
| Use when | Thinking unavailable, or you need a specific visible structure (for example an audit trail you parse) | Complex reasoning and agentic work |

Prompting tips with native thinking: give high-level guidance ("consider edge cases, verify the result") rather than rigid step-by-step scripts; let the model choose its approach; ask it to check its work.

## Cost and latency implications

- Time to first visible token grows with thinking length; streaming the thinking or a status indicator helps UX.
- Long thinking on every request in a high-volume path can dominate the bill.
- For batch workloads latency matters less, so higher effort can be cheap insurance on quality.
- Cache stable prefixes; thinking changes can affect cache reuse of message content in some cases.

## Diagnosing with evals

1. Run the eval set with thinking off, low and high (or prompted CoT).
2. Compare accuracy per segment, latency p50 and p95, and cost per task.
3. Choose the lowest setting that meets the quality floor on every segment.
4. Re-check after model migrations: newer models may need less (or different) reasoning configuration.

## Exam traps on reasoning

- Turning on maximum thinking for a simple classification "to be safe".
- Treating visible chain of thought as a guarantee of correctness: reasoning can still be wrong; validate outputs.
- Assuming thinking fixes a retrieval failure: if the right document is not in context, more reasoning will not find it.
- Forgetting that thinking tokens count against max_tokens and are billed as output.

## Key terms

- **Thinking block**: reasoning content produced before the answer.
- **Budget tokens**: upper bound on thinking tokens.
- **Effort**: setting that scales how much the model reasons and works.
- **Interleaved thinking**: reasoning between tool calls.
- **Prompted CoT**: reasoning requested through instructions.

## Check yourself

- **Q:** A ticket router uses high thinking budget; accuracy equals the no-thinking run and latency triples. What do you change? **A:** Disable thinking (or use the lowest effort) for that step.
- **Q:** An agent loop errors after you strip thinking blocks from the assistant message before returning tool results. Why? **A:** Within a tool-use cycle, thinking blocks must be passed back unmodified.
- **Q:** When would you prefer prompted CoT over native thinking? **A:** When native thinking is unavailable, or when you need a specific visible reasoning structure you can parse or audit.
- **Q:** How are thinking tokens billed? **A:** As output tokens.
