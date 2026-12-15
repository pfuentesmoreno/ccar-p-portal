# Skill 1.2: End-to-End Architecture Evaluation

**Domain 1: Solution Design and Architecture (18% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating whether a proposed end-to-end architecture (input, processing, output, feedback) satisfies stated scalability, maintainability, and access-control requirements, and identifying the component that fails first under a specified load or trust condition.

**One-minute summary**

- Walk the flow: ingestion → context/retrieval → model → tools → output → feedback loop.
- Find the bottleneck: rate limits, context window, synchronous tools, queues.
- Trust condition: what happens with untrusted input or a user from another tenant?
- Access control is enforced in retrieval and tools, not in the prompt.

> Decision rule: Always ask: what breaks first at 10× load, or when the input is hostile?

Common traps: Fix the symptom (bigger model) instead of the saturated component; Filter permissions after documents are retrieved.

## Why it matters

Architects are often handed a design rather than asked to create one. The exam reproduces this: you get a diagram or a component list and stated non-functional requirements, and you must find the component that fails first. This requires walking the whole path (input, processing, output, feedback), doing quick capacity arithmetic, and reasoning about trust boundaries. The skill is less about Claude features and more about disciplined systems thinking applied to LLM systems.

## Core concepts

### The four stages

- **Input:** channels, authentication, upload or event sources, rate of arrival, untrusted content entering the system.
- **Processing:** model calls, retrieval, tools, orchestration, queues, concurrency, timeouts, rate limits.
- **Output:** where results go (databases, users, downstream systems), who can see them, side effects.
- **Feedback:** how quality signals (human corrections, ratings, escalations) are captured, aggregated, alerted on and fed back into evaluation.

### Scalability: find the narrowest pipe

Compute the throughput of each component and compare it with the required peak. A synchronous worker pool caps throughput at concurrency multiplied by (time window divided by average duration). Example: 100 concurrent workers, 20 seconds each, gives 100 x 3,600 / 20 = 18,000 items per hour. If the requirement is 50,000 per hour, that stage fails first, regardless of how fast the database is.

Remedies for an LLM processing bottleneck:

- **Decouple with a queue** so bursts are absorbed and workers scale independently.
- **Respect API rate limits** with client-side throttling, backoff and possibly multiple deployments or surfaces.
- **Use the Batch API** for work that does not need an interactive response (cheaper, asynchronous).
- **Right-size the model** per step: smaller tiers are faster for simple classification.
- **Cache stable prefixes** to cut latency and cost of repeated context.

### Maintainability: count the places a change touches

Duplication is the main maintainability failure. If the same policy text lives in 14 services, a monthly change requires 14 deployments. Centralize stable content as a versioned template or a Skill with a single owner, and load it at runtime. Stable shared content also makes an ideal prompt-caching prefix. Other maintainability signals: hard-coded model versions with no pinning strategy, prompts that are not versioned, no evaluation suite to detect regressions after a change.

### Access control: enforce before data reaches the context

- **Retrieval must filter by identity.** In multi-tenant RAG, the tenant filter (or a separate index per tenant) belongs in the retrieval query, bound to the authenticated user. Once a document is in the context, it can leak through injection or error.
- **Prompts are not security boundaries.** "Use only documents from tenant X" is advisory.
- **Tools must be scoped.** A single service account with write and refund permissions for every conversation is a confused-deputy risk. Use per-user identity propagation and scoped credentials.
- **Trust conditions.** "A malicious user from tenant A tries to read tenant B" or "a retrieved web page contains instructions" are trust conditions: ask which control would stop the attack and whether it exists.

### Feedback loops that actually work

Capturing corrections is not enough. A feedback stage works only if signals are aggregated into metrics (for example correction rate by supplier and document format), alerted on with thresholds, and routed into the evaluation set so regressions are caught before the next release. A thumbs-up button with nobody consuming it is decoration.

### Traceability as a requirement

When a requirement says "every action must be traceable", logging only the final text is insufficient. You need each tool call with parameters, results, identity, timestamps and a correlation ID.

## How the exam frames it

Expect an artifact like:

```
INPUT:    object bucket -> event per document
PROCESS:  serverless function (max concurrency 100), synchronous model call (~20 s)
OUTPUT:   managed database (5,000 writes/s)
FEEDBACK: thumbs up/down in internal panel
```

The question names a load ("peaks of 50,000 per hour") or a trust condition ("a user from another tenant") and asks what fails first. Distractors point at components that are imperfect but have headroom, or propose a bigger model. The right answer identifies the narrowest component for the stated condition and the targeted fix.

## Decision framework

| Requirement | What to check | Typical first failure | Fix |
|---|---|---|---|
| Scalability | Throughput per stage vs peak | Synchronous model calls with capped concurrency | Queue, autoscaling workers, rate-limit handling, batch |
| Maintainability | Number of places a change touches | Duplicated prompts or policies | Central versioned template or Skill |
| Access control | Where identity is enforced | Filter in the prompt, shared credentials | Filter in retrieval, scoped per-user credentials |
| Traceability | What is logged | Only final text | Tool-call traces with correlation IDs |
| Quality over time | Whether signals drive action | Unused corrections | Segmented metrics, alerts, feed the eval set |

## Worked example

**Scenario.** A public agency builds a citizen assistant. Citizens authenticate; the assistant answers from a policy corpus and can look up the status of the citizen's own applications through a case-management API. The design uses one API key with read access to all applications; the prompt says "only reveal data belonging to the logged-in citizen". The requirement: no citizen can ever see another citizen's case. Under the trust condition "a citizen crafts a prompt to request another case number", what fails first?

**Reasoning.** The policy corpus is public, so retrieval is not the risk. Processing scale is not mentioned. The case lookup tool runs with an all-access key, and the only barrier is a prompt instruction. A crafted request can make the model call the tool with another case number, and the API will return it.

**Answer.** The case-lookup tool's authorization: propagate the citizen's identity to the API (or enforce ownership in a tool wrapper) so the call itself fails for other cases.

**Why alternatives fail.** "Strengthen the system prompt" keeps a non-deterministic barrier. "Log all lookups" detects but does not prevent. "Use a more capable model" does not create an authorization boundary.

## Exam traps

- **Wrong bottleneck** → a component that looks old or small but has headroom → do the arithmetic.
- **Prompt as access control** → instructions can be bypassed → filter in retrieval and tools.
- **Bigger model fix** → model capability does not fix throughput, duplication or authorization → fix the component.
- **Logging as control** → detective, not preventive → enforce at the boundary.
- **Feedback without consumption** → signals nobody reads → metrics, alerts, eval set.

## Key terms

- **Throughput ceiling:** maximum items per unit time a stage can process, often concurrency times window divided by duration.
- **Decoupling queue:** buffer between producers and model workers that absorbs bursts.
- **Trust condition:** a stated adversarial or untrusted scenario under which the design is evaluated.
- **Confused deputy:** a component with broad privileges acting on behalf of a less-privileged requester.
- **Identity propagation:** passing the end user's identity to downstream systems so they authorize per user.
- **Correlation ID:** an identifier carried across every step to reconstruct a request end to end.

## Check yourself

- **Q:** 50 workers, 30 seconds per item: maximum per hour? **A:** 50 x 3,600 / 30 = 6,000 items per hour.
- **Q:** Where must tenant filtering happen in shared-index RAG? **A:** In the retrieval query, bound to the authenticated identity, or by using separate indexes.
- **Q:** A monthly policy change requires redeploying 14 services. Which requirement fails? **A:** Maintainability; centralize the content as a versioned template or Skill.
- **Q:** Corrections are stored but quality drifts unnoticed. What is broken? **A:** The feedback stage: aggregate corrections into segmented metrics with alerts and feed them into the eval set.
