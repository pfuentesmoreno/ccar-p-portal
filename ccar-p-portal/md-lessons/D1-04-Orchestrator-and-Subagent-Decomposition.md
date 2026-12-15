# Skill 1.4: Orchestrator and Subagent Decomposition

**Domain 1: Solution Design and Architecture (18% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating a proposed orchestrator/subagent decomposition for a multi-step workload against stated observability and error-recovery requirements, and identifying where task boundaries, control flow, or result synthesis will fail.

**One-minute summary**

- Each subagent needs an objective, output format, tools and boundaries.
- Subagents have isolated context: the orchestrator only sees what they return.
- Typical failures: overlapping or missing tasks, swallowed errors, synthesis that drops sources or contradictions.
- Observability: per-subagent traces, structured errors that reach the orchestrator, iteration budgets.

> Decision rule: Subagents must return structured results with explicit error status; a swallowed error is a design failure.

Common traps: A mega-agent with every tool; Parallelizing tasks that depend on each other.

## Why it matters

Multi-agent systems can parallelize work, isolate context and scale effort to hard problems. Anthropic's multi-agent research system showed large gains on breadth-first research by having a lead agent spawn parallel subagents. It also showed the costs: multi-agent systems use many more tokens than single-agent chat, and they fail in characteristic ways when delegation is vague, results are unstructured or errors are swallowed. The exam asks you to read a proposed decomposition, usually as a trace or tree, and find where it breaks.

## Core concepts

### Why decompose at all

Decomposition is justified when at least one of these holds:

- **The task exceeds one context window** or would degrade attention if crammed in.
- **Real parallelism** exists: independent subtasks whose results can be combined.
- **Context isolation** helps: each subagent explores noisy material and returns a compressed result.
- **Different tools or permissions** per subtask (least privilege per subagent).

If none holds (for example summarizing a 10-page document), a single call or a short workflow is better: lower latency, lower cost, fewer failure points.

### The three failure zones named by the objective

1. **Task boundaries.** Each subagent needs an objective, scope, output format, tools and a stopping rule. Vague briefs ("research the beverage market" and "research the European beverage market") create overlap, duplicated work and contradictions, or gaps where nobody covers a topic. Fix: disjoint tasks with explicit scope and a common output schema.
2. **Control flow.** What happens when a subagent times out, returns partial data, or a dependency fails? If the flow has no branches for these states, the system will proceed on incomplete data. Sequential dependencies must not be parallelized; independent tasks should not be serialized.
3. **Result synthesis.** The orchestrator must combine results without losing exact values or provenance. Free-text results force the orchestrator to reconcile contradictions without structure. Paraphrased handoffs ("a natural-language summary written by the orchestrator") destroy exact figures and the link to source documents.

### Contracts between agents

The strongest design lever is a **structured result contract**:

```
{
  "status": "ok | partial | error",
  "error_cause": "timeout on income_api",
  "findings": [ { "claim": "...", "value": 1234.5, "source": "doc-17 p.3" } ],
  "coverage": "EU only; UK not covered"
}
```

With explicit status, the orchestrator can apply deterministic control flow: bounded retry, alternative source, or declaring a gap in the final output. An empty string must never mean both "nothing found" and "could not search".

### Context isolation and what the orchestrator sees

Subagents run in their own context. The orchestrator sees only what they return. Two consequences:

- Pass subagents what they need (the brief and relevant structured inputs), not the orchestrator's entire history, which adds noise and cost.
- Ask subagents to return compressed, structured results with citations, so synthesis is reliable.

### Observability in multi-agent systems

Requirements such as "trace any claim to its origin in minutes" need:

- A **trace ID** propagated through the whole agent tree.
- Per-subagent logs of input brief, tool calls (with parameters and results), output and token use.
- **Provenance per claim**: each claim in the final output carries its source.

A model-written summary of its own reasoning is not a trace. More log volume without correlation is not observability.

### Error recovery patterns

- Structured errors that propagate upward with cause and retryability.
- Bounded retries with backoff for transient failures; never infinite retries.
- Fallback sources or degraded modes, explicitly labelled.
- Checkpointing for long-running work so a failure does not restart everything.
- Iteration and budget caps to prevent runaway loops.

## How the exam frames it

You will see a trace such as:

```
orchestrator -> spawn(sub_1, "research plant-based beverages")
orchestrator -> spawn(sub_2, "research European beverages")
sub_1 -> 2,300 words, free text
sub_2 -> 1,900 words, free text
orchestrator -> synthesize(all) -> final report
```

or a tree with "control flow: sequential, no branches defined". The question asks where the decomposition fails given an observability or error-recovery requirement. Distractors: a bigger model for subagents, serializing everything, a longer synthesis prompt, adding another verifier agent, or collapsing everything into a single context.

## Decision framework

| Symptom | Failure zone | Fix |
|---|---|---|
| Duplicated sections, contradictory figures | Task boundaries | Disjoint briefs, explicit scope, common schema |
| Missing section with no warning | Control flow | Status field; retry or declare the gap |
| Exact values lost, no provenance | Synthesis | Pass structured fields with source references |
| Cannot find which agent introduced an error | Observability | Propagated trace ID, per-agent logs, per-claim provenance |
| High latency and cost for small task | Over-decomposition | Single call or short workflow |
| Runaway token use | Control flow | Iteration and budget caps |

## Worked example

**Scenario.** An insurer's claims-fraud system has an orchestrator with three subagents: one checks the claimant's history, one analyzes photos, one queries an external vehicle-registry API that is often slow. The orchestrator waits for all three and writes a fraud score. In production, about 4% of claims are scored "low risk" with no registry information, and nobody notices. Requirement: no score may be produced on incomplete evidence without flagging it.

**Reasoning.** The registry subagent times out and returns nothing; the orchestrator treats missing data as clean. The boundaries are fine and synthesis would be fine with data. The failure is control flow plus the result contract.

**Answer.** Make each subagent return a structured status. On error or partial, the orchestrator retries a bounded number of times, then either routes the claim to manual review or produces a score explicitly flagged as incomplete. Add a metric for incomplete-evidence rate.

**Why alternatives fail.** "Tell the orchestrator to be suspicious of short outputs" relies on judgment. "Use the largest model" does not fix missing data. "Retry until a result arrives" may never terminate. "Remove the subagents" loses parallelism without fixing the ambiguity.

## Exam traps

- **Bigger model fix** → capability does not fix overlapping briefs or missing states → fix the contracts.
- **Prompt as control flow** → "be suspicious of empty results" is not deterministic → status fields.
- **Lossy handoff** → paraphrased summaries drop exact values → structured fields with provenance.
- **Infinite retries** → no termination → bounded retries and fallback.
- **Over-decomposition** → five agents for a 10-page summary → single call.
- **Full-history sharing** → destroys isolation, adds noise → pass only what is needed.

## Key terms

- **Orchestrator (lead agent):** plans, delegates to subagents and synthesizes results.
- **Subagent:** an agent with its own context, brief, tools and output contract.
- **Result contract:** the structured schema a subagent must return, including status.
- **Context isolation:** each subagent's working context is separate from the orchestrator's.
- **Provenance:** the traceable source of each claim or value.
- **Trace ID:** an identifier propagated across all agents for end-to-end reconstruction.

## Check yourself

- **Q:** Two briefs overlap and results are free text. Which zone fails? **A:** Task boundaries; make briefs disjoint with explicit scope and a common schema.
- **Q:** A timed-out subagent returns an empty string treated as "no findings". **A:** Control flow and contract; return a status and either retry or declare the gap.
- **Q:** The decision subagent receives the orchestrator's paraphrase. **A:** Synthesis loses exact data and provenance; pass structured fields with source references.
- **Q:** When is a multi-agent design unjustified? **A:** When the task fits one context, has no real parallelism and needs no isolation.
