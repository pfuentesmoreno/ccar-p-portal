# CCAR-P: Claude Certified Architect – Professional (exam guide v1.1)

This source summarizes the exam itself: format, blueprint, scoring, the decision rules that recur across domains, the trap catalog and the three official sample questions.

## Exam facts

| Item | Detail |
|---|---|
| Exam code | CCAR-P (Claude Certified Architect – Professional) |
| Guide version | 1.1 · effective December 7, 2026 |
| Items | 70 items: 60 scored and 10 unscored (unscored items are not identified) |
| Item format | Scenario-based multiple choice; each item states how many responses to select |
| Time limit | 120 minutes (about 1 min 43 s per item) |
| Passing score | Scaled 720 on a 100–1,000 scale (not the same as 72% correct) |
| Fee | USD 175 per attempt (checkout applies any partner discount) |
| Delivery | Pearson VUE, proctored: online (OnVUE) or test center |
| Prerequisites | None. Foundations is recommended; its scope is assumed knowledge |
| Languages | English and Japanese (per third-party reading of the FAQ); translation tools are not allowed |
| Validity | 12 months. Free on-time renewal through a non-proctored online assessment |
| Retakes | Waits of 14, 30 and 90 days; up to 4 attempts in a rolling 12 months; fee per attempt |
| Rescheduling | OnVUE up to 1 hour before; test center up to 48 hours before. Later changes forfeit the fee |
| Score report | Pass/fail, scaled score and percent correct by domain (diagnostic only) |

## Blueprint

| Domain | Name | Weight | Approx. items |
|---|---|---|---|
| D1 | Solution Design and Architecture | 18% | 13 |
| D2 | Claude Models, Prompting, and Context Engineering | 13% | 9 |
| D3 | Integration | 21% | 15 |
| D4 | Evaluation, Testing, and Optimization | 17% | 12 |
| D5 | Governance, Safety, and Risk Management | 16% | 11 |
| D6 | Stakeholder Communication and Lifecycle Management | 7% | 5 |
| D7 | Developer Productivity and Operational Enablement | 8% | 5 |

Integration, Solution Design, Evaluation and Governance together account for 72% of the exam.

## The 39 skills

### Domain 1: Solution Design and Architecture

- **Task Delegation Between Claude and Humans**: Decide which parts of a business process Claude handles, which humans retain and which are collaborative, justified by reversibility, stakes and accountability.
- **End-to-End Architecture Evaluation**: Check whether an architecture (input, processing, output, feedback) meets scalability, maintainability and access-control requirements, and find the component that fails first under a stated load or trust condition.
- **Architectural Pattern Selection**: Select among workflow, agentic, augmented-LLM and Skills-based patterns under reuse, governance and risk constraints, and justify the delegation boundary the pattern sets.
- **Orchestrator and Subagent Decomposition**: Evaluate an orchestrator/subagent decomposition against observability and error-recovery requirements, and find where task boundaries, control flow or result synthesis will fail.
- **Value-Based Architectural Decisions**: Select the option that maximizes measurable business outcome under a cost or SLA ceiling, weighing proposals against value pillars: efficiency, transformation, productivity, solution cost and performance SLAs.
- **Deployment Surface and Agent Runtime Selection**: Select a surface (Anthropic API, Amazon Bedrock, Google Vertex AI, Microsoft Foundry) and runtime (Messages API loop, self-hosted Agent SDK or headless Claude Code, Claude Managed Agents) under residency, compliance, model-availability and operational-ownership constraints.

### Domain 2: Claude Models, Prompting, and Context Engineering

- **Model Tier Selection**: Select the model tier that satisfies all binding latency, cost and quality constraints for a workload, and explain why each rejected alternative fails.
- **System Prompt Diagnosis and Revision**: Diagnose the underspecification that produces degraded or inconsistent output and choose the revision that constrains scope, format and behavior without over-constraining legitimate variation.
- **Prompting Technique Selection**: Apply the technique (zero-shot, few-shot, prompted reasoning vs native thinking, structured output) that addresses the observed failure pattern without unnecessary token cost.
- **Context Composition and Token Economics**: Analyze context composition and caching behavior against a token budget and call volume to find where consumption can drop without losing task-relevant information.
- **Cache Breakpoints and Reusable Packaging**: Apply cache breakpoints and modular or Skill-based packaging to a repeated prompt sequence so that stable content precedes dynamic content and reuse is maximized.
- **Reasoning Effort and Context Lifecycle**: Allocate reasoning effort and choose a context lifecycle strategy (context editing, memory tool, compaction) that sustains a long-running agent within latency and accuracy requirements.

### Domain 3: Integration

- **Least-Privilege Tool Configuration**: Evaluate an agent or subagent tool configuration against least privilege and minimal footprint, and decide which connections to remove, scope down or replace with a context-efficient access pattern.
- **Authentication and Authorization Posture**: Analyze an integration's authentication and authorization posture to identify credential exposure and privilege escalation risks, and specify the mitigation for each.
- **Relieving the Binding Performance Constraint**: Evaluate configuration changes (retrieval depth, model tier, caching, call pattern) for a system bound by accuracy or latency, and select the change that relieves the binding constraint at least cost to the other.
- **Instrumentation and Monitoring Gaps**: Analyze the instrumentation gap in a scaled agentic architecture where a failure went undetected, and select the monitoring strategy that would have surfaced it.
- **Retrieval Architecture Selection**: Select among pre-built RAG, agentic search with tools and full-corpus context based on corpus, query pattern, latency and cost; when indexing, specify contextual retrieval and fallback.
- **Connection Mechanism Selection**: Evaluate MCP, direct API/CLI and agent-to-agent handoff against latency, security and statefulness constraints, and select the mechanism the constraints favor.
- **Progressive Discovery vs. Monolithic Context Loading**: Evaluate progressive discovery against loading everything up front for a task with stated context demands and latency tolerance, and select the strategy whose context economics fit.
- **Production Reliability Controls**: Analyze the failure pattern in traces or throughput data and specify the control (rate-limit handling, retry and backoff, idempotency for side-effecting tools, fallback routing) that fixes it without duplicate effects.

### Domain 4: Evaluation, Testing, and Optimization

- **Evaluation Coverage Gaps**: After a failure reached production, determine which metric dimension (accuracy, groundedness, latency, cost, safety, security) or grading target was missing, and specify the metric that would have caught it.
- **Deriving Evaluations from Business Processes**: Determine which part of a business process is a valid evaluation for a decision (model change, prompt change, release gate), derive the success criterion from the business outcome and pick a methodology mix that covers the deployed distribution.
- **LLM-as-Judge Design and Bias**: Evaluate an LLM-as-judge or rubric evaluation that disagrees with human review and select the correction for the responsible bias: position, verbosity, self-preference or judge drift.
- **Experimental Design for Configuration Comparison**: Apply an experimental design that, within a sample and cost budget, yields an interpretable comparison of two configurations, including trials per case to separate effect from run-to-run variance.
- **Root-Cause Isolation from Logs and Traces**: Isolate the root cause of a failing system from logs or traces among prompt failure, retrieval failure, hallucination, tool or subagent error and model mismatch, and specify the corrective action.
- **Cost and Latency Optimization**: Analyze cost and latency telemetry, including cache hit rates, to find where spend or latency concentrates, and optimize without breaking the quality floor.
- **Model Version Migration**: Evaluate migration readiness from a deprecation timeline and regression results and select the response (pin, re-tune prompts, re-baseline evaluations, or defer) that manages behavioral drift within the timeline.

### Domain 5: Governance, Safety, and Risk Management

- **Guardrail Placement**: Analyze guardrail placement against a described misuse path and select the control that closes it without degrading a stated legitimate use case.
- **Prompt Injection Surface and Controls**: Analyze the injection surface when context includes retrieved documents, tool results, MCP server responses or third-party Skills, and specify controls that stop untrusted content being treated as instruction.
- **Risk Assessment and Ranking**: Analyze a deployment for risk categories (attack surface, failure modes, token and quota exhaustion, dependency and supply-chain risk) and rank them by exposure.
- **Human-in-the-Loop Checkpoints**: Analyze where human checkpoints must sit in an agentic workflow with irreversible or high-stakes actions, and specify gates that pause execution without stalling acceptable-risk paths.
- **Architectural Controls for Compliance Obligations**: Evaluate controls (data residency and deployment surface, retention and ZDR, PII detection and redaction, audit logging, tenant isolation) against a compliance obligation and select the set that evidences it.
- **Bias Source Identification and Mitigation**: Evaluate evidence of bias when outputs or a dataset show disparate results across groups, and select the mitigation for its source: data, prompt framing or evaluation design.

### Domain 6: Stakeholder Communication and Lifecycle Management

- **Unsupportable Commitments in Requirements and SLAs**: Identify a commitment in discovery notes or a draft SLA that the architecture cannot meet, and specify the requirement clarification or architectural change that resolves it.
- **Architecture Decision Records**: Evaluate a draft ADR against a stakeholder constraint it fails to address and select the revision that makes the trade-off and residual risk explicit without overstating certainty about model behavior.
- **Operational Handoff Completeness**: Identify the missing assumption, dependency or runbook element in a handoff package that would block the receiving team, and specify the documentation that closes the gap.

### Domain 7: Developer Productivity and Operational Enablement

- **Packaging and Distributing Claude Code Workflows**: Decide how to package and distribute a workflow proven on one team across the organization: plugin contents (skills, hooks, subagents, commands, MCP configuration), marketplace and managed settings, and which controls are enforced centrally.
- **Agent SDK and Claude Code Configuration**: Configure the Agent SDK or Claude Code (permission modes, hooks, subagent definitions, headless or CI operation) to support a team workflow within safety and automation guardrails.
- **Accountability for AI-Generated Code**: Analyze the review and accountability process of a team adopting AI-assisted development and identify the control that preserves human ownership of AI-generated code.

## Exam strategy

- **Find the binding constraint.** Before reading the options, find the sentence that cannot be violated (residency, cost ceiling, deprecation date, irreversibility). It eliminates half the answers.
- **Distrust 'no trade-off'.** Official sample 1 says it explicitly: an option that satisfies everything at no cost is usually false.
- **Code over prompt.** If something must always hold, the right answer enforces it in code, hooks, permissions or the tool itself. Prompts are advisory.
- **Preventive over detective.** Removing or scoping a capability beats logging it, alerting on it or asking for confirmation.
- **Simplest thing that works.** Workflow before agent, small model before large, full context before RAG if it fits. Escalate only when a constraint demands it.
- **Measure before changing.** In D4 the answer is rarely 'switch models': it is measure per segment, read the trace or calibrate the judge.
- **Pace.** 120 min / 70 items ≈ 1 min 43 s. First pass: answer everything and flag doubts; second pass: flagged items only. Never leave a blank.
- **Multiple response.** Check how many they ask for. No partial credit: select only options you are sure satisfy the stem.
- **Artifacts.** Scenarios include diagrams, configs, logs, traces and eval tables. The answer often hides in one detail of the artifact.
- **Reading English fast.** The exam is in English with no translation tools. Study the lessons and do every practice question in English.
- **Logistics.** Valid government photo ID with the exact registered name. OnVUE: system test the day before, empty desk, no second monitor. Reschedule up to 1 h (OnVUE) or 48 h (test center) before.
- **When to book.** Book after two consecutive mocks at 90%+ with no domain under 80%. A fail costs a 14-day wait and another fee.

## Trap catalog

| Trap | How it shows up | What wins |
|---|---|---|
| Prompt as guarantee | A prompt instruction used as the control for something that must always hold. | Enforce in code, a hook or permissions. |
| Confidence gate | Asking for approval only when the model reports low confidence. | A deterministic gate by reversibility and stakes. |
| ZDR as residency | Zero data retention governs how long data is kept, not where it is processed. | A surface or region inside the jurisdiction. |
| Retry the side effect | Retries that repeat payments or sends. | An idempotency key on the tool. |
| No trade-off | An option claiming to satisfy everything at no cost. | Find the binding constraint and accept its cost. |
| Flagship everywhere | The most capable model for everything. | The cheapest tier meeting every constraint. |
| Agentic by default | An agent or multi-agent system for fixed steps. | A workflow or one call with structured output. |
| Mega-agent | One agent with every tool. | Scoped subagents with least privilege. |
| Context stuffing | Putting everything in context every call. | Progressive discovery, retrieval or caching. |
| Detective instead of preventive | Logging or alerts where you must prevent. | Remove or scope the capability. |
| Average hides the segment | 96% overall hiding one type at 80%. | Measure per segment when the requirement is per segment. |
| Uncalibrated judge | LLM-as-judge without human checks, or the generator grading itself. | Calibrate against human labels and correct the bias. |
| All-or-nothing HITL | A gate on every step, or none. | Gate only irreversible or high-stakes actions. |
| Bigger-model fix | Upgrading the model without diagnosis. | Read the trace and fix the cause. |
| Certainty about the model | 'The model will never do X' or '100% accuracy'. | Measured accuracy, defined escalation, explicit residual risk. |

## Decision tables

### Architectural pattern

| Situation | Pattern |
|---|---|
| Fixed steps, high volume, auditable | Workflow (one call + logic in code) |
| One answer that needs external data | Augmented LLM (retrieval/tools/memory) |
| Unknown path, open exploration | Agentic with an iteration budget |
| Capability reused by many teams | Skills (packaging + progressive disclosure) |
| Independent subtasks in parallel | Orchestrator + subagents with structured output |

### Surface and runtime

| Binding constraint | Decision and accepted cost |
|---|---|
| Residency in the customer's cloud | Bedrock / Vertex AI / Foundry → feature lag, own runtime |
| New features on day one | Anthropic API |
| Do not want to operate session or sandbox | Claude Managed Agents → less custody control |
| Full control of data and sandbox | Self-hosted Agent SDK or headless Claude Code → you operate it |

### Retrieval

| Corpus and query | Architecture |
|---|---|
| Small and stable | Full corpus in context + prompt caching |
| Large, pointed queries, low latency | RAG: hybrid BM25 + embeddings, contextual retrieval, reranking, fallback |
| Code or volatile corpus, exploratory questions | Agentic search with tools |

### Connection mechanism

| Scenario | Mechanism |
|---|---|
| Capability shared across apps or teams | MCP |
| Single fixed integration, latency-critical | Direct API/CLI |
| Other system reasons with its own context | Agent-to-agent handoff |

### Context lifecycle

| Symptom | Tool |
|---|---|
| Old tool results fill the window | Context editing |
| Must remember across sessions | Memory tool |
| Long session near the limit | Compaction |
| Same long preamble every call | Prompt caching with a breakpoint after the stable part |

### Reliability

| Pattern in the traces | Control |
|---|---|
| Bursts of 429 | Honor retry-after, exponential backoff with jitter, bounded retries |
| Duplicated effects after timeouts | Idempotency key on the side-effecting tool |
| Region or surface outage | Fallback routing |
| Sustained spike | Queue + circuit breaker; Batch if not interactive |

### Judge biases

| Bias | Correction |
|---|---|
| Position | Swap order and average |
| Verbosity | Concrete rubric and length control |
| Self-preference | Judge from another family or human calibration |
| Drift | Pin judge model and prompt; recalibrate with human labels |

### Root cause

| What the trace shows | Cause and fix |
|---|---|
| Right document never retrieved | Retrieval → chunking, contextual retrieval, reranking |
| In context, yet the answer contradicts it | Hallucination → grounding, citations, verification |
| Model follows an ambiguous instruction | Prompt → clarify criteria |
| Tool error ignored | Tool → structured errors that propagate |
| Small model fails complex reasoning | Model mismatch → upgrade only that step |

### Model migration

| Situation | Response |
|---|---|
| Time available, minimal regression | Migrate after re-baselining evals |
| Localized regressions | Re-tune prompts and rerun regression |
| While evaluating | Pin the current version |
| Retirement far away, candidate immature | Defer, with an internal deadline |

### Compliance

| Obligation | Control that evidences it |
|---|---|
| Data stays in a jurisdiction | Surface or region in that jurisdiction (ZDR is not enough) |
| Do not retain data | Minimal retention or ZDR |
| Sensitive personal data | PII detection and redaction before the model and logs |
| Decision traceability | Audit log separating model recommendation and human decision |
| SaaS with many customers | Tenant isolation of data, indexes and caches |

### Human gates

| Action | Control |
|---|---|
| Irreversible or immediate financial impact | Deterministic pre-execution gate |
| Reversible and auditable | Execute, log, able to revert |
| Read-only, no side effects | No gate |
| Output to third parties | Deterministic constraint (allowed destination, template) |

### Permission modes

| Mode | Use |
|---|---|
| default | Asks permission for each sensitive action |
| acceptEdits | Auto-approves file edits |
| plan | Read-only: analyze and propose |
| auto | Approves through a safety classifier |
| dontAsk | Denies anything not pre-approved (CI) |
| bypassPermissions | No prompts: isolated container or sandbox only |

## Official sample questions

### Sample 1 (Domain 1: Deployment Surface and Agent Runtime Selection)

A financial services firm is designing a Claude-based contract-analysis assistant. Its legal team requires that customer documents and all model inputs remain inside the firm's existing cloud provider boundary, where the firm already holds its data-residency attestations. The product team wants the assistant to adopt newly released Claude features as soon as they are available, and the platform team would prefer that Anthropic host and scale the agent loop so they do not have to own session state. Which option correctly identifies the constraint that decides the architecture and the trade-off the firm must accept?

A. Deploy through the firm's cloud marketplace surface; the residency constraint is binding, and the firm accepts feature lag and ownership of the agent runtime and its session state.
B. Deploy on the Anthropic API with a hosted agent runtime; the hosting preference is binding, and residency is addressed by a zero-data-retention arrangement.
C. Deploy on the Anthropic API for feature availability and mirror customer documents into the firm's cloud provider; the feature-availability requirement is binding.
D. Deploy through the firm's cloud marketplace surface with a hosted agent runtime; all three requirements are satisfied and no trade-off is required.

**Answer: A.** A residency obligation backed by existing attestations is a hard constraint that eliminates any design in which model inputs leave the firm's cloud boundary. The marketplace surface satisfies it, and the firm must accept the trade-offs that surface imposes: feature availability lags the first-party API, and the agent loop and its session state become the firm's responsibility.

- A: Correct: residency is binding; the firm accepts feature lag and owns the runtime.
- B: Zero-data-retention governs how long data is held, not where it is processed, so it does not satisfy a residency obligation.
- C: Mirroring documents still sends model inputs outside the boundary.
- D: Assumes a hosted runtime is available on every surface and that the requirements do not conflict; an answer claiming no trade-off should be rejected.

### Sample 2 (Domain 3: Production Reliability Controls)

A Claude agent files expense reimbursements by calling a payments tool. During a traffic surge the integration layer receives a burst of rate-limit errors, and the team's client wrapper retries every failed request with exponential backoff. The next morning, finance reports that several employees were reimbursed twice. Traces show that each duplicated payment corresponds to a request that timed out on the client side after the payments tool had already executed. Which change most directly resolves the failure without reintroducing it elsewhere?

A. Lengthen the client timeout and reduce the maximum retry count so that fewer requests are retried during a surge.
B. Attach an idempotency key to each payment call so that the payments tool returns the original result when a retried request repeats an action it has already completed.
C. Route payment requests through batch processing during surges, since batch workloads are not subject to the same rate limits as real-time requests.
D. Add a system prompt instruction directing the model to check for an existing payment before calling the payments tool again.

**Answer: B.** The side-effecting tool executed before the client observed a result, so every retry replays a completed action. An idempotency key makes retry safe by letting the tool recognize and deduplicate the repeated request, which is the guard the objective calls for when retries meet side effects.

- A: Reduces how often the race occurs but leaves the mechanism in place.
- B: Correct: idempotency makes the retry safe.
- C: Batch changes throughput characteristics but is not a fit for synchronous side-effecting actions and does nothing about duplicate semantics.
- D: Relies on model behavior rather than an enforceable guard; the retry happens in the client wrapper, where the model never sees the earlier result.

### Sample 3 (Domain 5: Human-in-the-Loop Checkpoints)

An operations agent processes customer account-change requests through six steps: read the request, look up the account, draft an update plan, update contact details, change the billing plan (which triggers an immediate pro-rated charge), and send a confirmation email. To be safe, the team placed a human approval gate before every tool call. Approvals now accumulate, and requests wait several hours on average. Which revision keeps risk at an acceptable level while removing unnecessary delay?

A. Remove all gates and rely on post-execution review of the audit log, since every action the agent takes is logged.
B. Keep a pre-execution gate on the billing plan change only; let the remaining steps run without approval, constrain the confirmation email to the address already on file for the account, and rely on the audit log to reverse an incorrect contact-detail update.
C. Keep the gate on the update plan only, since a human who reviews the plan can catch problems before any action is taken.
D. Replace the gates with a confidence threshold so that the agent requests approval only when it reports low confidence in its plan.

**Answer: B.** Reversibility and stakes decide where a gate must sit. The billing change produces an immediate financial effect that cannot be undone by the agent, so it warrants pre-execution approval. Reading the request and looking up the account have no side effects, the contact-detail update is reversible and auditable, and the outbound email is constrained deterministically rather than by review.

- A: Post-execution review cannot prevent an irreversible charge.
- B: Correct: gate only the irreversible step; constrain and audit the rest.
- C: Gating the plan still delays every request, and execution may diverge from the reviewed plan.
- D: A self-reported confidence threshold is not a reliable control for irreversible actions; the gate must be deterministic.
