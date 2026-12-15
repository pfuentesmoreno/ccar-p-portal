# Skill 4.5: Root-Cause Isolation from Logs and Traces

**Domain 4: Evaluation, Testing, and Optimization (17% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Isolating the root cause of a failing Claude system from its logs or traces among prompt failure, retrieval failure, hallucination, tool or subagent error, and model mismatch, and specifying the corrective action.

**One-minute summary**

- Retrieval: the right document is not in the results.
- Hallucination: the document was in context but the answer is not grounded in it.
- Prompt: ambiguous or contradictory instruction; the model did what the prompt said.
- Tool or subagent: an error returned and swallowed, or wrong parameters. Model: task beyond the tier.

> Decision rule: Read the trace in order: was the right thing retrieved, was it in context, what did the tool return, what did the prompt say?

Common traps: Switching models without reading the trace; Blaming the model for a retrieval failure.

## Why it matters

A wrong answer can come from five very different places, and each one has a different fix. Changing the model when retrieval failed wastes money and changes nothing. Adding prompt instructions when a tool error was swallowed hides the problem further. The exam gives you a trace and expects you to read it like a detective: follow the request through each component, find the first point where reality diverged from what should have happened, and apply the corrective action that belongs to that component.

## Core concepts

### The five root causes and their signatures

| Root cause | Signature in the trace | Corrective action |
|---|---|---|
| Retrieval failure | The correct document exists but is missing from the retrieved set, or ranked too low to be used; the answer is faithful to what was retrieved | Fix retrieval: hybrid search, reranking, contextual retrieval, better chunking, metadata filters such as validity date or permissions |
| Hallucination | The correct passage was in context, often ranked first, yet the answer contradicts it or adds unsupported claims | Fix generation: require quoting evidence before answering, citation checks, groundedness gate, allow "I don't know" |
| Prompt failure | The model followed an instruction that was ambiguous, contradictory or missing; behavior is consistent with the prompt as written | Fix the prompt: clarify criteria, scope, format and what to do when unsure |
| Tool or subagent error | A tool returned an error, a timeout or wrong parameters were sent, and the error was swallowed or misreported downstream | Propagate structured errors (type, retryable, partial results); validate parameters; make the orchestrator check coverage and handle failures |
| Model mismatch | Prompt clear, context correct, tools fine, yet errors concentrate on a task type that a higher tier solves with the same inputs; or a large model is too slow for a simple step | Route by complexity: higher tier only where needed, smaller tier where it meets the bar |

### Read the trace in order

A reliable procedure:

1. **Was the right information retrieved?** Look at retrieved IDs, ranks and scores. If the needed document is absent or at rank 14 with top-5 used, it is retrieval.
2. **Was it in the model's context?** Check truncation, context limits, whether the chunk was dropped by a filter or summarization step.
3. **What did tools return?** Look for error payloads, timeouts, empty results, and how the caller handled them.
4. **What did the prompt say?** Look for ambiguous or conflicting instructions that explain the behavior.
5. **Is it capability?** Compare tiers on the same inputs. If a stronger tier succeeds with identical prompt and context, it is model mismatch.

Only when the information was available, the instructions clear and the tools healthy should you attribute an unsupported claim to hallucination.

### Faithful but wrong is not hallucination

If the answer cites the 2023 policy and the retrieved set only contained the 2023 policy, the model was **faithful to its context**. The failure is upstream: retrieval returned outdated content. The fix is metadata filtering by validity, reranking or index hygiene, not an instruction to "only use the context".

### Swallowed errors are the most dangerous

A subagent that catches an HTTP 429 and returns `status: ok, results: []` has converted a failure into "no data". The orchestrator cannot distinguish "the competitor has no pricing page" from "the search was rate-limited". Correct design:

- Return **structured errors**: error type, whether retryable, what was attempted, partial results.
- Let the orchestrator **verify coverage** of required sections and retry, use an alternative, or explicitly flag the gap in the final output.

### Model mismatch in both directions

- **Under-powered**: multi-hop reasoning over three clauses fails on a small tier but succeeds on a larger tier with the same context. Route that query type to the larger tier.
- **Over-powered**: a simple classification step runs on the largest tier and breaks the latency SLA. Route it to a smaller tier if the eval shows it meets the floor.

Evidence for model mismatch is a **tier comparison with prompt and context held constant**, ideally sliced by task type.

### Observability you need to isolate causes

Isolation is only possible if the system records: query, retrieved document IDs with ranks and scores, the final assembled context or a hash of it, tool calls with parameters and raw results, subagent inputs and outputs, model ID and prompt version, tokens and latency per step. Missing any of these turns root-cause analysis into guessing.

## How the exam frames it

The stem provides a trace or log excerpt and asks for "the root cause and the corrective action". The options usually pair each of the five causes with a plausible fix. The key is to match the evidence:

- Correct document at a low rank: retrieval.
- Correct chunk first, answer contradicts it: hallucination.
- Error payload turned into success: tool or subagent error.
- Same prompt and context, better results on a larger tier for one task type: model mismatch.
- Behavior follows an ambiguous instruction: prompt failure.

## Decision framework

| Evidence | Not this | This |
|---|---|---|
| Needed document ranked 14, answer cites an older document | Hallucination, bigger model | Retrieval fix with validity filter and reranking |
| Retrieved chunk says 30 days, answer says 60 days | Larger top-k, smaller chunks | Groundedness: quote evidence, citation check |
| Tool returned seat_unavailable, assistant confirms booking | Tone rubric, prompt politeness | Structured error propagation and end-state checks |
| 61% on multi-hop with small tier, 94% with large tier, same inputs | More instructions, higher top-k | Route multi-hop to larger tier |
| Instruction says "be brief" and "include all details" | Model upgrade | Clarify the prompt's priority |

## Worked example

A procurement assistant answers "Can I approve this 48,000 EUR purchase?" incorrectly.

```
Trace
user role: department_manager (approval limit 50,000 EUR)
retrieved top-3:
  [1] approval_matrix_2025.pdf p.3 (score 0.89)
      "Department managers: up to 25,000 EUR. Above that,
       finance director approval is required."
  [2] faq_purchasing.md (score 0.71)
  [3] travel_policy.pdf (score 0.40)
tool get_user_profile -> {role: department_manager, limit: 50000}
system prompt: "Use the approval limit from the user's profile
  when available; otherwise use the approval matrix."
answer: "Yes, your approval limit is 50,000 EUR."
```

Reasoning:

1. Retrieval worked: the matrix was retrieved with a high score.
2. The tool worked: the profile returned 50,000.
3. The model followed the prompt exactly: it used the profile limit, which takes precedence according to the system prompt.
4. The answer contradicts the authoritative policy only because the **prompt** instructs the model to prefer the profile, which holds a stale value.
5. Root cause: **prompt failure** (wrong precedence rule), combined with a data-quality issue in the profile. Corrective action: make the policy document authoritative for limits or require both to agree and escalate on conflict; fix the stale profile data.

Why alternatives fail: calling it hallucination ignores that the answer is supported by the tool result; changing the model would produce the same result with the same instruction; retrieval tuning changes nothing because the right passage was already first.

## Exam traps

- **Bigger-model fix**: no model can use a document it never received. What wins: fix the component where the trace diverged.
- **Calling faithful answers hallucinations**: if the context was wrong, generation is not the problem. What wins: retrieval fix.
- **Fixing retrieval when generation failed**: more top-k when the right chunk was already first. What wins: groundedness controls.
- **Prompting around a swallowed error**: "be more thorough" cannot reveal a hidden failure. What wins: structured errors and coverage checks.
- **Prompting around a capability gap**: instructions do not create reasoning capacity. What wins: route by complexity.

## Key terms

- **Trace**: the recorded sequence of steps, inputs and outputs for one request.
- **Rank and score**: the position and relevance score of a retrieved chunk.
- **Faithfulness**: agreement of the answer with the provided context.
- **Structured error**: an error object with type, retryability and partial results, passed upward.
- **Coverage check**: verification by an orchestrator that every required part of the task was completed.
- **Complexity routing**: sending each request type to the cheapest tier that meets its quality bar.

## Check yourself

- **Q:** The correct chunk is ranked first, yet the answer gives a different number. What is the cause? **A:** Hallucination; enforce evidence quoting and a groundedness check.
- **Q:** The right document sits at rank 14 when only the top 5 are used. What is the cause? **A:** Retrieval failure; improve ranking with reranking, hybrid search or metadata filters.
- **Q:** A subagent returns an empty success after a rate-limit error. What two fixes apply? **A:** Propagate a structured error, and have the orchestrator verify coverage and retry or flag the gap.
- **Q:** What evidence supports model mismatch? **A:** A tier comparison with identical prompt and context showing failures concentrated on a task type that the larger tier solves.
