# Skill 3.4: Instrumentation and Monitoring Gaps

**Domain 3: Integration (21% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Analyzing the instrumentation gap in a scaled agentic architecture where a described failure went undetected, and selecting the monitoring strategy that would have surfaced it.

**One-minute summary**

- Infrastructure metrics (CPU, 5xx) do not see semantic failures.
- Per-step traces: tool called, parameters, result, tokens, latency.
- Quality sampling with evaluators (calibrated LLM-as-judge) on real traffic.
- Silent signals: empty retrievals, agent loops, schema drift, escalation rate.

> Decision rule: Monitor what failed: a quality failure needs a quality signal, not another infrastructure dashboard.

Common traps: More infrastructure alerts for a semantic failure; Only reviewing customer complaints.

## Why it matters

LLM systems fail **silently**. A retrieval collection empties, an upstream API changes its schema, a subagent loops all night, a prompt change hurts one language: every request still returns HTTP 200 with normal latency. Traditional infrastructure monitoring stays green. The exam describes such an incident after the fact and asks which signal would have caught it. The answer is almost never "another infrastructure dashboard".

## Core concepts

### Infrastructure signals vs semantic signals

| Layer | Examples | Catches |
|---|---|---|
| Infrastructure | Availability, 5xx rate, latency, CPU, memory, tokens per day | Outages, saturation, slowness |
| Task / execution | Steps per run, tokens and cost per task, iterations, retries, tool error rate | Loops, runaway cost, failing tools |
| Retrieval | Empty-result rate, low-score rate, recall on a canary set, per-collection volume | Broken indexes, failed reindexing, drift |
| Content / quality | Groundedness, schema validation of tool results, refusal rate, escalation rate, sampled judge scores | Hallucination, silent schema drift, quality regressions |
| Segments | All of the above sliced by language, channel, customer, document type | Regressions hidden by averages |

> Monitor the layer where the failure happened. A semantic failure needs a semantic signal.

### Tracing for agentic systems

A single user request may involve an orchestrator, several subagents, many model calls and tool calls across MCP servers. Without correlation, an incident takes days to reconstruct.

- **Distributed tracing** with a trace id propagated across orchestrator, subagents, model calls and tools (for example OpenTelemetry-style spans).
- Each span records: component, model and version, tool name, parameters (redacted), result status, tokens in and out, latency, cache hits.
- Centralizing logs in one bucket is not enough without a **shared correlation id**.

### Silent failure signals worth alerting on

- **Empty or low-score retrieval rate** per collection or segment (catches a failed reindex).
- **Tool result schema validation failures** (catches upstream format changes before the model fills gaps with invented values).
- **Loop and iteration counts**, plus tokens or cost per task, with anomaly alerts and a hard iteration cap (catches retry loops that are individually "successful").
- **Escalation and refusal rates** (sudden shifts reveal prompt or policy regressions).
- **Groundedness** of answers against retrieved documents or tool results, measured by sampled LLM-as-judge evaluation calibrated against human labels.
- **Cost per task** and per tenant (catches abuse and quota exhaustion early).

### Online quality evaluation

Offline evals before release are necessary but not sufficient: production traffic drifts. Sample a fraction of real traffic and run automated evaluators (groundedness, policy compliance, format) with periodic human calibration. Track results per segment and alert on drops after each change.

### Segment-level metrics

A global average can stay flat while one segment collapses and another improves. Slice quality metrics by the business dimensions that matter (language, channel, product, ticket type, customer tier) and set **per-segment alerts**, especially after prompt or model changes.

### Logging is not monitoring

More log retention, DEBUG level or storing every payload helps investigation, but **detection** needs a metric plus a threshold or anomaly alert. Manual morning reviews detect too late.

## How the exam frames it

- A dashboard that stayed green during the incident (availability, p95, 5xx, tokens per day) and a description of a quality failure discovered through complaints.
- A runaway subagent loop found on the invoice, with only API-level request and error metrics available.
- An upstream API change that returned nulls with HTTP 200 while the agent invented values.
- A global resolution rate that stayed flat while one language dropped.
- Logs scattered across components with no way to link a tool call to a conversation.

## Decision framework

| Undetected failure | Missing instrumentation | Strategy that surfaces it |
|---|---|---|
| Retrieval returned nothing useful, answers generic | Retrieval quality signals | Empty or low-score rate per collection; sampled groundedness |
| Subagent looped, cost spiked | Task-level metrics | Steps and cost per run, anomaly alerts, iteration cap |
| Upstream schema changed, model invented data | Content validation | Schema validation of tool results with alerts; groundedness sampling |
| One segment regressed, average flat | Segmentation | Per-segment quality metrics and alerts |
| Incident took days to reconstruct | Correlation | Distributed tracing with a propagated trace id |
| Quality drifted over weeks | Online evaluation | Sampled production evals calibrated against humans |

## Worked example

A procurement assistant answered with generic text for two weeks after a nightly reindex silently produced an empty collection.

```
dashboard during the incident:
  availability 99.97%   p95 1.8 s   5xx 0.01%
  tokens/day stable     CSAT -1 point (global)
retrieval logs (not monitored):
  collection=procurement  results=0  for 96% of queries
```

1. **Failure type:** semantic and silent. Requests succeeded and were fast.
2. **What existed:** infrastructure and volume metrics only, plus a global CSAT that diluted the signal.
3. **Missing signal:** retrieval quality per collection. An alert on the empty-result rate for the procurement collection would have fired on the first morning.
4. **Second layer:** sampled groundedness evaluation would have shown answers without document support.

Why the alternatives fail: CPU and disk metrics for the vector store see a healthy, fast, empty index; longer log retention helps forensics, not detection; a p95 latency alert never fires because latency did not change.

## Exam traps

- **Infrastructure dashboard for a semantic failure** → green while answers are wrong → retrieval and quality signals.
- **API-level metrics for a task-level failure** → each call succeeded → per-run steps, tokens and cost.
- **Aggregate-only metrics** → averages hide segment regressions → slice by segment.
- **Centralize without correlation** → one bucket, still unlinkable → trace id propagation.
- **More logs instead of alerts** → retention and DEBUG do not detect → metric plus alert.
- **Manual sampling as primary detection** → too slow and too small → automated online evaluation.

## Key terms

- **Silent failure:** a failure with normal status codes and latency but wrong or degraded content.
- **Distributed tracing:** linking all spans of one request across services with a shared trace id.
- **Groundedness:** whether an answer is supported by the retrieved documents or tool results provided.
- **Schema drift:** an upstream change in the structure of data a tool returns.
- **Online evaluation:** automated quality scoring on sampled production traffic.

## Check yourself

- **Q:** Answers turned generic after a failed reindex while all infra metrics were green. Missing signal? **A:** Empty or low-score retrieval rate per collection, plus sampled groundedness.
- **Q:** A subagent retried 47 times overnight and cost 14x normal. What would have caught it? **A:** Per-run step and cost metrics with anomaly alerts, and a maximum iteration cap.
- **Q:** An upstream API started returning nulls with HTTP 200 and the agent invented dates. Two controls? **A:** Schema validation of tool results with alerts, and sampled groundedness evaluation.
- **Q:** Resolution in one language fell 19 points while the global rate was flat. What gap? **A:** Quality metrics were not segmented by language.
