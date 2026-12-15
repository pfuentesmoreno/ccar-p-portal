# Skill 4.6: Cost and Latency Optimization

**Domain 4: Evaluation, Testing, and Optimization (17% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Analyzing cost and latency telemetry, including cache hit rates, to determine where spend or latency is concentrated, and specifying the optimization that reduces it without violating the stated quality floor.

**One-minute summary**

- Low hit rate: dynamic content before the breakpoint or TTL expiring between calls.
- Oversized model on simple steps: downgrade only there.
- Latency dominated by output tokens: cap length or stream.
- Offline work: Batch API, cheaper and asynchronous.

> Decision rule: Optimize where spend concentrates and confirm with the eval that quality stays above the floor.

Common traps: Cutting quality below the floor; Optimizing what barely affects the bill.

## Why it matters

Cost and latency problems are almost always concentrated: one step, one token type, one structural mistake. Teams that optimize without reading telemetry tend to cut in the wrong place, for example downgrading the model everywhere, which saves a little and breaks quality, while a misplaced timestamp is quietly defeating the cache. This skill asks you to read telemetry, find where spend or latency concentrates, and choose the optimization that removes it **while the eval proves quality stays above the floor**.

## Core concepts

### Where cost comes from

- **Input tokens**: system prompt, tool definitions, retrieved documents, conversation history, tool results. Often the largest share in RAG and agent systems.
- **Output tokens**: priced higher per token than input and the main driver of generation time.
- **Number of calls**: agent loops, retries, multi-step pipelines.
- **Model tier**: higher tiers cost more per token.

Always ask: which step, which token type, which share of the bill?

### Where latency comes from

- **Time to first token (TTFT)**: driven by input processing, queueing and model tier. Prompt caching can reduce it for long stable prefixes.
- **Generation time**: roughly proportional to the number of output tokens. A long output dominates total latency even when TTFT is small.
- **Sequential calls**: chains and agent loops add up. Independent steps can run in parallel.
- **Streaming** improves perceived latency for humans but does not reduce total time for a downstream system that needs the complete output.

### Prompt caching and cache hit rate

- Caching works on **exact prefixes**, in the order tools, then system, then messages. A cache breakpoint marks where the cacheable prefix ends.
- Any change before the breakpoint (a timestamp, a user name, a request ID, reordered tools) creates a new prefix and the cache misses.
- **Fix**: put stable content first, dynamic content after the breakpoint. Use additional breakpoints for layers that change at different rates.
- Cache reads are billed at a fraction of the normal input price; cache writes cost somewhat more than normal input. Entries expire after a time to live, with a longer option for spaced traffic. Check current docs for exact prices, minimum cacheable lengths and TTL options.
- A low hit rate with a large identical preamble almost always means **dynamic content before the breakpoint**. A longer TTL does not help if the prefix changes on every request.

### The Batch API

For work with no latency requirement (nightly classification, backfills, offline evaluations), the Batch API processes requests asynchronously at a substantial discount (check current docs). It is **not** suitable for interactive or SLA-bound requests.

### Model tier per step

Route each step to the **cheapest tier that meets its quality floor**, based on eval evidence per step. A pipeline can use a small tier for classification, a mid tier for extraction and a large tier only for complex reasoning. Moving a step to a smaller tier is valid only if its eval stays above its floor.

### Trim what nobody uses

- Output fields that no consumer reads (a long "reasoning" field in a structured output nobody parses) cost tokens and time. Remove or cap them, then confirm with the eval that quality of the consumed fields holds.
- Tool definitions that a step never uses still cost input tokens on every call.
- In long-running agents, old tool results dominate input. **Context editing** removes stale tool results; **compaction** summarizes history when the context grows. Both reduce cost per turn without losing task-relevant information.

### The quality floor is non-negotiable

Every optimization must be validated by re-running the eval. Summarizing a 12,000-token policy into 2,000 tokens "to save cost" is wrong if the task needs the exact policy text; downgrading a step whose eval falls below its floor is wrong even if it is the second most expensive step. Removing the regression eval to save calls removes the instrument that protects the floor.

## How the exam frames it

Expect a telemetry artifact: tokens per request split into input and output, cache hit rate, prompt structure, TTFT and p95, cost per step with latency requirements and eval results per tier. Your job:

1. Find the concentration (which step or token type dominates).
2. Identify the structural cause (cache defeated, unused output, offline work on a real-time endpoint, oversized tier, accumulating context).
3. Choose the fix that removes it while respecting latency requirements and quality floors.

## Decision framework

| Telemetry pattern | Cause | Optimization |
|---|---|---|
| 12k-token stable system prompt, 3% cache hit rate, timestamp at the top | Dynamic content before breakpoint | Move dynamic content after the stable prefix |
| TTFT 0.6 s, p95 9.8 s, 1,800 output tokens mostly unused reasoning | Output dominates latency | Restrict output to consumed fields |
| Nightly job on real-time endpoint, no latency requirement | Wrong processing mode | Batch API |
| Small tier meets floor in eval for a step currently on large tier | Oversized model | Route that step to the small tier |
| Small tier eval below floor for an expensive step | Tempting but invalid | Keep tier; optimize elsewhere |
| Input grows from 18k to 151k tokens over 60 turns, mostly old tool results | Context accumulation | Context editing plus compaction |
| Several independent lookups executed sequentially | Serial latency | Parallelize independent calls |

## Worked example

A contract-review service has a 6-second p95 SLA and a cost alert.

```
Telemetry (per request, 30 days)
step                tier    input tok  output tok  p95     cost share
1 classify type     large   2,100      12          1.9 s   21%
2 extract clauses   large   9,800      700         4.1 s   61%
3 risk summary      large   10,400     350         3.0 s   18%
prompt layout step 2: [request_id + date] -> [clause guide 8,000]
                      -> [contract text]
cache hit rate step 2: 0%
eval (quality floors): classify small tier 99.1% (floor 98%)
                       extract small tier 89% (floor 95%)
end-to-end p95: 9.0 s (SLA 6 s)
```

Reasoning:

1. Spend concentrates in step 2 (61%), whose 8,000-token clause guide is identical on every request but sits after a request ID and date, so the cache never hits. Moving the request ID and date after the guide and placing the breakpoint after the guide cuts cost and TTFT for step 2.
2. Step 1 runs on the large tier although the small tier exceeds its floor (99.1% vs 98%). Routing it to the small tier saves cost and latency.
3. Steps 1 and 3 do not depend on each other's output if the risk summary only needs the extracted clauses; at minimum, step 1 can run in parallel with preprocessing. Check dependencies before parallelizing.
4. Do **not** move step 2 to the small tier: 89% is below its 95% floor.
5. Re-run the full eval and measure p95 after the changes.

Why alternatives fail: downgrading everything breaks extraction quality; Batch API breaks the interactive SLA; a longer cache TTL does nothing while the prefix changes per request; summarizing the clause guide risks losing required detail.

## Exam traps

- **Dynamic content before the breakpoint**: the cache misses on every request. What wins: stable first, dynamic last.
- **Optimizing input when output dominates**: caching an already cached prefix does not fix a 1,800-token output. What wins: cut unused output.
- **Batch for interactive traffic**: asynchronous processing breaks SLAs. What wins: Batch only for offline work.
- **Downgrading below the floor**: savings that break quality are invalid. What wins: downgrade only where the eval stays above the floor.
- **Bigger window for long agents**: lets context grow but does not cut cost. What wins: context editing and compaction.
- **Removing the eval to save money**: removes the safety net. What wins: keep regression evaluation.

## Key terms

- **Cache hit rate**: share of requests or tokens served from the prompt cache.
- **Cache breakpoint**: marker that ends the cacheable prefix.
- **TTFT**: time to first token.
- **Quality floor**: the minimum eval score a change must keep.
- **Batch API**: asynchronous, discounted processing for non-urgent requests.
- **Context editing**: removing stale content such as old tool results from the context.
- **Compaction**: summarizing conversation history to keep a long session within budget.

## Check yourself

- **Q:** A 12,000-token stable system prompt has a 3% cache hit rate. What is the likely cause? **A:** Dynamic content placed before the cache breakpoint; move it after the stable prefix.
- **Q:** TTFT is 0.6 s but p95 is 9.8 s with 1,800 output tokens. What do you cut first? **A:** The output length, especially fields no consumer uses.
- **Q:** Can a nightly classification job with no latency requirement use the Batch API? **A:** Yes, it is the textbook case for asynchronous discounted processing.
- **Q:** The small tier would save 30% on a step but scores 88% against a 95% floor. Do you switch? **A:** No; the floor is binding, so optimize elsewhere.
