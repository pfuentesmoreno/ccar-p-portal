# Skill 3.3: Relieving the Binding Performance Constraint

**Domain 3: Integration (21% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating candidate configuration changes (retrieval depth, model tier, caching, call pattern) for a system whose dominant constraint is accuracy or latency, and selecting the change that relieves the binding constraint at least cost to the other.

**One-minute summary**

- Identify which constraint binds: accuracy or latency.
- Latency: prefix caching, parallel independent calls, smaller model on simple steps, fewer output tokens, streaming.
- Accuracy: better retrieval (reranking, contextual retrieval), larger model only on the critical step, few-shot.
- Higher top-k is not always better: it adds noise and latency.

> Decision rule: One change: the one that attacks the binding constraint without breaking the other.

Common traps: Upgrade the model everywhere; Raise top-k blindly.

## Why it matters

Production systems rarely fail on everything at once. Usually one dimension is out of spec (accuracy below target, or latency above the SLA) while the other has headroom. The skill is to **identify which constraint binds, find where it is concentrated, and spend the other dimension's headroom wisely**. The wrong move optimizes what is already fine or sacrifices the dimension that is failing.

## Core concepts

### Step 1: identify the binding constraint

Read the artifact for targets versus actuals:

- **Latency binding:** p95 or time-to-first-token (TTFT) above target while accuracy is above threshold. You may spend some accuracy headroom, carefully.
- **Accuracy binding:** quality below target while latency has slack. You may spend latency headroom on better retrieval or more reasoning.

### Step 2: locate where it is concentrated

Break the end-to-end number down. A typical latency decomposition:

| Component | What drives it |
|---|---|
| Retrieval | Index type, top-k, reranking, network |
| Prefill / TTFT | Input tokens processed before the first output token; reduced strongly by prompt caching |
| Generation | Output tokens times per-token speed of the model tier |
| Orchestration | Number of sequential calls, tool round trips |

For accuracy, decompose the **error analysis**: relevant chunk not retrieved, retrieved but ranked out of the context window, in context but answered wrongly, tool error, ambiguous instruction.

### Step 3: choose the lever

**Latency levers**

- **Prompt caching** of the stable prefix (tools, system prompt, policies). Large identical prefixes processed on every call with `cache_read_input_tokens: 0` are the classic case. Caching cuts TTFT and cost without changing content or accuracy.
- **Smaller or faster model tier** for the step that dominates generation time, only after confirming on the eval set that accuracy stays above threshold.
- **Shorter outputs:** generation time scales with output tokens; tighten the format or cap length.
- **Parallelize independent calls:** the critical path becomes the maximum of the calls, not the sum.
- **Merge calls over the same input** into one call with structured output, removing round trips.
- **Streaming** improves perceived latency (time to first visible token) for interactive UIs.
- **Avoid** adding steps (verification calls, rerankers) when latency is binding, unless they remove more time than they add.

**Accuracy levers**

- **Reranking** a wider candidate set when the relevant chunk is retrieved but ranked below the cut-off.
- **Better retrieval:** hybrid search, contextual retrieval, better chunking, when the chunk is not retrieved at all.
- **More reasoning** (native thinking, higher effort) for multi-step or cross-referencing tasks when latency has slack.
- **Higher model tier** for the specific failing step, when errors happen with the right context in place.
- **Few-shot examples** when the failure is inconsistent criteria or format.

### Retrieval depth is a double-edged lever

Raising top-k increases the chance the relevant chunk is present, but it also adds tokens, latency and noise, and models can be distracted by irrelevant context. The precise fix for "retrieved but ranked too low" is **retrieve wide, rerank, pass a few**, not "pass everything".

### Batch is not a latency fix

The Message Batches API is cheaper and asynchronous. It is excellent for offline workloads with relaxed deadlines and useless for interactive latency targets.

### Always verify with evals

Any change that might affect quality (smaller tier, shorter context, summarized policies) must be validated on the eval set before rollout. The exam often hides the correct option behind the phrase "after confirming on the eval set".

## How the exam frames it

- A latency breakdown where one component dominates (generation 3.6 of 4.8 seconds; TTFT dominated by 43k identical tokens).
- An error analysis table where most failures share one cause (relevant chunk at positions 6 to 30 while top-5 is passed).
- A pipeline trace with sequential independent calls.
- Distractors that improve the non-binding dimension (reranker when accuracy already passes), that sacrifice the binding one (smaller model that drops accuracy below target when a neutral option exists), or that are categorically wrong (Batch API for voice).

## Decision framework

| Binding constraint | Where it concentrates | Change that relieves it at least cost |
|---|---|---|
| Latency | Prefill of a large identical prefix | Prompt caching with a breakpoint after the stable block |
| Latency | Generation on a large tier, accuracy headroom exists | Faster tier verified on evals, shorter outputs |
| Latency | Sequential independent calls | Parallelize; merge calls over the same input |
| Latency | Perceived wait in a chat UI | Streaming |
| Accuracy | Relevant chunk retrieved but ranked low | Wider retrieval plus reranking, pass top few |
| Accuracy | Relevant chunk never retrieved | Hybrid search, contextual retrieval, better chunking |
| Accuracy | Right context, wrong reasoning, latency slack | Native thinking or higher effort, or higher tier for that step |
| Cost (offline) | Large non-urgent volume | Batch API |

## Worked example

A claims-triage assistant must answer in under 3 seconds at p95.

```
p95 total: 5.1 s (target < 3 s)
  retrieval:   0.4 s
  TTFT:        2.9 s  (input ~52,000 tokens; 47,000 identical
                       policy + tool definitions; cache reads: 0)
  generation:  1.8 s  (~250 output tokens)
accuracy on eval: 89% (threshold 85%)
```

1. **Binding constraint:** latency (5.1 s vs 3 s). Accuracy has 4 points of headroom.
2. **Concentration:** TTFT is the largest component, driven by 47k identical tokens with zero cache reads.
3. **Lever:** enable prompt caching with a breakpoint after the stable tools and policy block. This removes most of the prefill cost on cache hits, without touching content or accuracy.
4. **Check:** after caching, re-measure. If generation still pushes p95 over the target, consider shortening outputs next.

Why the alternatives fail: summarizing the policies loses task-relevant detail; a smaller tier spends accuracy headroom when a neutral option exists; moving policies to RAG adds retrieval risk; Batch is asynchronous.

## Exam traps

- **Optimizing the non-binding constraint** → a reranker when accuracy already passes adds latency → fix the dimension that fails.
- **Increasing top-k blindly** → more noise and tokens → rerank a wider set and pass a few.
- **Bigger-model fix** → larger tiers are slower and do not fix sequential calls or missing chunks → target the cause.
- **Context reduction that loses information** → summarizing what the task needs verbatim → cache it instead.
- **Batch for interactive traffic** → asynchronous by design → use it only for offline work.
- **Unverified tier downgrade** → may break the quality floor → confirm on the eval set first.

## Key terms

- **Binding constraint:** the requirement currently out of spec that limits the system.
- **TTFT (time to first token):** latency until the first output token, dominated by input processing.
- **Prefill:** processing of input tokens before generation; reduced by prompt caching.
- **Critical path:** the longest chain of dependent steps that determines end-to-end latency.
- **Reranking:** reordering retrieved candidates with a stronger relevance model before passing the best few.

## Check yourself

- **Q:** TTFT is 3.9 s against a 1.5 s target, 43k of 46k input tokens are identical across requests and cache reads are 0. Fix? **A:** Prompt caching with a breakpoint after the stable prefix.
- **Q:** 61% of errors have the relevant chunk at positions 6 to 30 while top-5 is passed, and latency has slack. Fix? **A:** Retrieve a wider set, rerank, pass the top 5 of the new order.
- **Q:** Three independent sequential calls plus a summary take 9 s. Two best changes? **A:** Run the independent calls in parallel and merge calls over the same input into one structured-output call.
- **Q:** A nightly job has hours of slack but low accuracy on cross-references. Lever? **A:** More reasoning (native thinking, higher effort), validated on evals.
