# Domain 1: Solution Design and Architecture (18%)

Turn a business problem into a Claude architecture: what to delegate, which pattern, how to decompose, how to justify by value and where to deploy.

## Domain overview

### What this domain covers

Domain 1, **Solution Design and Architecture**, is worth **18%** of the scored items, roughly **11 of the 60** that count. It tests whether you can turn a business problem into a Claude architecture that is safe, scalable, affordable and operable, and whether you can defend each choice against the constraints the scenario states.

Almost every item gives you a business context (a bank, a hospital, a retailer, a SaaS vendor, a public agency), a proposed or partial design, and a set of constraints. Some constraints are binding (data residency backed by attestations, a hard cost ceiling, a latency SLA, legal accountability) and some are preferences (the product team would like new features early, the platform team would prefer not to own session state). Your job is to tell them apart and pick the option that satisfies every binding constraint while accepting an explicit trade-off on the preferences.

### The architect's mindset

- **Start from the simplest thing that works.** A single well-prompted call, then a fixed workflow, then an agent, then multiple agents. Move up only when a stated requirement forces you to.
- **Enforce what must always hold in code, permissions or infrastructure,** never only in a prompt.
- **Reversibility, stakes and accountability decide who does what.** Claude prepares; humans keep irreversible, high-stakes and legally accountable decisions.
- **Every surface and runtime choice has a cost.** An answer that claims "no trade-off" is almost always wrong.
- **Measure value against the pillars the business declared,** inside the stated ceiling.

### The six skills at a glance

| Skill | The question it asks |
|---|---|
| Task Delegation Between Claude and Humans | Who should do each step, and why? |
| End-to-End Architecture Evaluation | Does the design meet scalability, maintainability and access control, and what breaks first? |
| Architectural Pattern Selection | Workflow, agentic, augmented LLM or Skills-based? |
| Orchestrator and Subagent Decomposition | Where will task boundaries, control flow or synthesis fail? |
| Value-Based Architectural Decisions | Which option maximizes measurable outcome under the ceiling? |
| Deployment Surface and Agent Runtime Selection | Which surface and runtime, and what trade-off do we accept? |

### Top decision rules

> Identify the binding constraint first; it usually eliminates half the options before you compare the rest.

- Residency backed by existing attestations beats feature freshness and hosting preferences.
- Zero data retention governs how long data is kept, not where it is processed.
- Well-defined steps favor a workflow over an agent on cost, latency and auditability.
- A decomposition fails at its contracts: overlapping tasks, free-text results, missing error states.
- A higher aggregate accuracy does not change the nature of an irreversible action.
- Options that break a stated ceiling are invalid, however attractive their quality numbers.

## Skill 1.1: Task Delegation Between Claude and Humans

**Domain 1: Solution Design and Architecture (18% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Determining which components of a described business process should be delegated to Claude, retained by humans, or handled collaboratively, and justifying each assignment against reversibility, stakes, and accountability.

**One-minute summary**

- Three axes: can it be undone, what does an error cost, who is legally accountable.
- Claude: reversible, high-volume, verifiable work (drafts, classification, extraction, search).
- Humans: irreversible decisions and non-delegable accountability (sign-off, credit approval, diagnosis).
- Collaborative: Claude proposes, a person approves; record model recommendation and human decision separately.

> Decision rule: The less reversible and the higher the stakes, the closer to the human. Accountability is never delegated to a model.

Common traps: Automate everything because the model is accurate; Leave humans trivial steps that add no control.

#### Why it matters

Most enterprise failures of AI systems are not model failures; they are delegation failures. A model that is right 97% of the time is excellent at drafting and dangerous at sending, signing or charging. The exam expects you to decompose a business process into steps and assign each step to Claude, to a human, or to a collaborative pattern, and to justify every assignment with three criteria named in the objective: **reversibility, stakes and accountability**.

This skill also underpins Domain 5 (human-in-the-loop checkpoints) and Domain 6 (unsupportable commitments). If you can delegate correctly, you can usually also place gates correctly and avoid promising what a probabilistic system cannot deliver.

#### Core concepts

#### The three criteria

- **Reversibility.** Can the effect be undone cheaply and completely? A draft, a classification, an extracted field, a cancelable order within a free-cancellation window or a reversible contact-detail update are reversible. A payment, an immediate charge, a message to a counterparty, a regulatory filing, a deleted record without backup or a denial letter already sent are not.
- **Stakes.** What does an error cost, and to whom? Clinical harm, financial loss, legal exposure, regulatory penalties and reputational damage raise the stakes. Volume matters too: a small per-item error rate across millions of items can be a large absolute harm.
- **Accountability.** Who must legally or professionally answer for the decision? Licensed professionals (clinicians, lawyers, loss adjusters, compliance officers, credit officers) carry personal accountability that cannot be transferred to a model. If the law or a regulator names a human decision-maker, the decision stays with that human.

#### Three assignment outcomes

| Outcome | Typical tasks | Pattern |
|---|---|---|
| Delegated to Claude | Extraction, classification, summarization, drafting, search, translation drafts, routing | Automate, measure quality, sample for review |
| Retained by humans | Final denials, signatures, prescriptions, regulatory reports, irreversible commitments | Claude prepares evidence; human decides and acts |
| Collaborative | Proposals with approval, drafts with edits, flagged exceptions | Claude proposes, human approves, both are logged separately |

#### Collaborative patterns that work

- **Prepare-and-approve.** Claude assembles the evidence, proposes a decision and explains it; a human approves or edits; the system executes only after approval.
- **Exception routing.** Claude handles the routine path and flags discrepancies (for example identity data that does not match) for a human to resolve.
- **Separate provenance.** Record the model's recommendation and the human's decision as distinct fields so auditors can tell who decided what.

#### What does NOT justify keeping a task human

- **Data sensitivity alone.** Sensitive data is handled with access control, residency and redaction, not by withholding the task from Claude.
- **Complex permissions.** Solve with identity propagation and scoped credentials.
- **Brand tone.** Solve with templates, examples and review sampling.

#### What does NOT justify delegating to Claude

- **High aggregate accuracy.** A 97% eval score says nothing about whether the remaining 3% can be tolerated for an irreversible action.
- **A self-reported confidence score.** Model confidence is not a calibrated control; a gate on an irreversible step must be deterministic.
- **Speed.** Faster is not a reason to delegate a decision with personal legal accountability.
- **After-the-fact sampling.** Weekly review of already-sent decisions is detective, not preventive.

#### Thresholds are not a substitute for nature

A monetary threshold (for example "auto-approve below a limit") can be legitimate for reversible or low-stakes actions, but it does not change the nature of an adverse, appealable decision such as a claim denial. If accountability sits with a licensed person, the threshold does not move it.

#### How the exam frames it

Stems describe a process with five or six steps and add one or two facts that change the analysis: "denials can be appealed to the regulator", "binding from the moment it is sent", "the prescriber signs", "can be canceled free of charge within 24 hours". Options typically include:

- Full automation with a weak control (a confidence threshold, a weekly sample, a prompt instruction).
- Over-correction that keeps reversible, high-volume work manual.
- The correct split: Claude prepares or executes the reversible part; a human retains the irreversible or accountable part.
- A distractor that keeps something human for the wrong reason (data sensitivity).

The right answer automates the reversible bulk, keeps the irreversible or accountable decision with the named human, and makes the boundary deterministic.

#### Decision framework

| Question | If yes | If no |
|---|---|---|
| Is a named human legally or professionally accountable? | Human decides; Claude prepares | Continue |
| Is the effect irreversible or externally visible immediately? | Pre-execution human approval or human action | Continue |
| Are the stakes high per item or in aggregate? | Collaborative with approval or strong sampling | Continue |
| Is the output verifiable and correctable later? | Delegate to Claude with monitoring | Collaborative |

#### Worked example

**Scenario.** A pension fund wants Claude in its transfer-out process: read the request, verify identity documents, calculate the transfer value using the actuarial engine, draft the member letter, and execute the funds transfer to the receiving scheme. Transfers cannot be recalled once sent, and the trustee is legally accountable for the transfer decision.

**Reasoning.**

1. Reading the request and extracting fields: reversible, verifiable. Delegate.
2. Identity verification: Claude can compare documents and flag mismatches; the resolution of flagged cases needs a human. Collaborative via exception routing.
3. Transfer value: computed deterministically by the actuarial engine, not by the model. Claude can call the engine and present the result.
4. Member letter: reversible until sent, low stakes if reviewed. Delegate drafting; constrain the send deterministically.
5. Funds transfer: irreversible, high stakes, trustee accountable. Human approval before execution.

**Answer.** Claude handles intake, extraction, flagging and drafting; the actuarial engine computes; the trustee approves the transfer in a pre-execution gate, with recommendation and decision logged separately.

**Why the alternatives fail.** "Auto-execute below a value threshold" ignores accountability and irreversibility. "Approve only when the model reports low confidence" relies on an uncalibrated signal. "Keep identity checks manual because documents contain PII" confuses sensitivity with stakes. "Review a weekly sample of completed transfers" cannot prevent an unrecallable payment.

#### Exam traps

- **Confidence gate** → self-reported confidence is not calibrated → deterministic gate based on the action type.
- **Accuracy as permission** → a high eval score does not change irreversibility → keep the irreversible step human.
- **Sensitivity instead of stakes** → sensitive data is an access-control problem → delegate with proper controls.
- **Detective instead of preventive** → sampling after the fact cannot undo harm → gate before execution.
- **Prompt as guarantee** → "never send risky changes" in a system prompt is advisory → remove the capability or gate it in code.
- **Over-correction** → keeping all work manual wastes the value → automate the reversible bulk.

#### Key terms

- **Reversibility:** the ability to undo an action's effect completely and cheaply.
- **Stakes:** the magnitude of harm if the action is wrong, per item and in aggregate.
- **Accountability:** the legal or professional responsibility for a decision, often assigned to a named role.
- **Prepare-and-approve:** collaborative pattern where Claude drafts and a human approves before execution.
- **Exception routing:** Claude handles the routine path and routes flagged cases to humans.
- **Provenance separation:** logging the model's recommendation and the human's decision as distinct records.

#### Check yourself

- **Q:** A legal-review assistant scores 97% on clause detection. Should it send redlines directly to opposing counsel? **A:** No. Sending is irreversible and carries professional accountability; Claude prepares, the lawyer sends.
- **Q:** Is "the document contains personal data" a reason to keep extraction manual? **A:** No. Handle it with access control, residency and redaction; delegation is decided by reversibility, stakes and accountability.
- **Q:** Orders are free to cancel for 24 hours; framework contracts bind on sending. How do you split? **A:** Automate cancelable orders; draft binding contracts for buyer approval before sending.
- **Q:** Why is a confidence threshold a poor gate? **A:** The model's self-reported confidence is not calibrated against real error rates and cannot be audited as a deterministic control.

## Skill 1.2: End-to-End Architecture Evaluation

**Domain 1: Solution Design and Architecture (18% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating whether a proposed end-to-end architecture (input, processing, output, feedback) satisfies stated scalability, maintainability, and access-control requirements, and identifying the component that fails first under a specified load or trust condition.

**One-minute summary**

- Walk the flow: ingestion → context/retrieval → model → tools → output → feedback loop.
- Find the bottleneck: rate limits, context window, synchronous tools, queues.
- Trust condition: what happens with untrusted input or a user from another tenant?
- Access control is enforced in retrieval and tools, not in the prompt.

> Decision rule: Always ask: what breaks first at 10× load, or when the input is hostile?

Common traps: Fix the symptom (bigger model) instead of the saturated component; Filter permissions after documents are retrieved.

#### Why it matters

Architects are often handed a design rather than asked to create one. The exam reproduces this: you get a diagram or a component list and stated non-functional requirements, and you must find the component that fails first. This requires walking the whole path (input, processing, output, feedback), doing quick capacity arithmetic, and reasoning about trust boundaries. The skill is less about Claude features and more about disciplined systems thinking applied to LLM systems.

#### Core concepts

#### The four stages

- **Input:** channels, authentication, upload or event sources, rate of arrival, untrusted content entering the system.
- **Processing:** model calls, retrieval, tools, orchestration, queues, concurrency, timeouts, rate limits.
- **Output:** where results go (databases, users, downstream systems), who can see them, side effects.
- **Feedback:** how quality signals (human corrections, ratings, escalations) are captured, aggregated, alerted on and fed back into evaluation.

#### Scalability: find the narrowest pipe

Compute the throughput of each component and compare it with the required peak. A synchronous worker pool caps throughput at concurrency multiplied by (time window divided by average duration). Example: 100 concurrent workers, 20 seconds each, gives 100 x 3,600 / 20 = 18,000 items per hour. If the requirement is 50,000 per hour, that stage fails first, regardless of how fast the database is.

Remedies for an LLM processing bottleneck:

- **Decouple with a queue** so bursts are absorbed and workers scale independently.
- **Respect API rate limits** with client-side throttling, backoff and possibly multiple deployments or surfaces.
- **Use the Batch API** for work that does not need an interactive response (cheaper, asynchronous).
- **Right-size the model** per step: smaller tiers are faster for simple classification.
- **Cache stable prefixes** to cut latency and cost of repeated context.

#### Maintainability: count the places a change touches

Duplication is the main maintainability failure. If the same policy text lives in 14 services, a monthly change requires 14 deployments. Centralize stable content as a versioned template or a Skill with a single owner, and load it at runtime. Stable shared content also makes an ideal prompt-caching prefix. Other maintainability signals: hard-coded model versions with no pinning strategy, prompts that are not versioned, no evaluation suite to detect regressions after a change.

#### Access control: enforce before data reaches the context

- **Retrieval must filter by identity.** In multi-tenant RAG, the tenant filter (or a separate index per tenant) belongs in the retrieval query, bound to the authenticated user. Once a document is in the context, it can leak through injection or error.
- **Prompts are not security boundaries.** "Use only documents from tenant X" is advisory.
- **Tools must be scoped.** A single service account with write and refund permissions for every conversation is a confused-deputy risk. Use per-user identity propagation and scoped credentials.
- **Trust conditions.** "A malicious user from tenant A tries to read tenant B" or "a retrieved web page contains instructions" are trust conditions: ask which control would stop the attack and whether it exists.

#### Feedback loops that actually work

Capturing corrections is not enough. A feedback stage works only if signals are aggregated into metrics (for example correction rate by supplier and document format), alerted on with thresholds, and routed into the evaluation set so regressions are caught before the next release. A thumbs-up button with nobody consuming it is decoration.

#### Traceability as a requirement

When a requirement says "every action must be traceable", logging only the final text is insufficient. You need each tool call with parameters, results, identity, timestamps and a correlation ID.

#### How the exam frames it

Expect an artifact like:

```
INPUT:    object bucket -> event per document
PROCESS:  serverless function (max concurrency 100), synchronous model call (~20 s)
OUTPUT:   managed database (5,000 writes/s)
FEEDBACK: thumbs up/down in internal panel
```

The question names a load ("peaks of 50,000 per hour") or a trust condition ("a user from another tenant") and asks what fails first. Distractors point at components that are imperfect but have headroom, or propose a bigger model. The right answer identifies the narrowest component for the stated condition and the targeted fix.

#### Decision framework

| Requirement | What to check | Typical first failure | Fix |
|---|---|---|---|
| Scalability | Throughput per stage vs peak | Synchronous model calls with capped concurrency | Queue, autoscaling workers, rate-limit handling, batch |
| Maintainability | Number of places a change touches | Duplicated prompts or policies | Central versioned template or Skill |
| Access control | Where identity is enforced | Filter in the prompt, shared credentials | Filter in retrieval, scoped per-user credentials |
| Traceability | What is logged | Only final text | Tool-call traces with correlation IDs |
| Quality over time | Whether signals drive action | Unused corrections | Segmented metrics, alerts, feed the eval set |

#### Worked example

**Scenario.** A public agency builds a citizen assistant. Citizens authenticate; the assistant answers from a policy corpus and can look up the status of the citizen's own applications through a case-management API. The design uses one API key with read access to all applications; the prompt says "only reveal data belonging to the logged-in citizen". The requirement: no citizen can ever see another citizen's case. Under the trust condition "a citizen crafts a prompt to request another case number", what fails first?

**Reasoning.** The policy corpus is public, so retrieval is not the risk. Processing scale is not mentioned. The case lookup tool runs with an all-access key, and the only barrier is a prompt instruction. A crafted request can make the model call the tool with another case number, and the API will return it.

**Answer.** The case-lookup tool's authorization: propagate the citizen's identity to the API (or enforce ownership in a tool wrapper) so the call itself fails for other cases.

**Why alternatives fail.** "Strengthen the system prompt" keeps a non-deterministic barrier. "Log all lookups" detects but does not prevent. "Use a more capable model" does not create an authorization boundary.

#### Exam traps

- **Wrong bottleneck** → a component that looks old or small but has headroom → do the arithmetic.
- **Prompt as access control** → instructions can be bypassed → filter in retrieval and tools.
- **Bigger model fix** → model capability does not fix throughput, duplication or authorization → fix the component.
- **Logging as control** → detective, not preventive → enforce at the boundary.
- **Feedback without consumption** → signals nobody reads → metrics, alerts, eval set.

#### Key terms

- **Throughput ceiling:** maximum items per unit time a stage can process, often concurrency times window divided by duration.
- **Decoupling queue:** buffer between producers and model workers that absorbs bursts.
- **Trust condition:** a stated adversarial or untrusted scenario under which the design is evaluated.
- **Confused deputy:** a component with broad privileges acting on behalf of a less-privileged requester.
- **Identity propagation:** passing the end user's identity to downstream systems so they authorize per user.
- **Correlation ID:** an identifier carried across every step to reconstruct a request end to end.

#### Check yourself

- **Q:** 50 workers, 30 seconds per item: maximum per hour? **A:** 50 x 3,600 / 30 = 6,000 items per hour.
- **Q:** Where must tenant filtering happen in shared-index RAG? **A:** In the retrieval query, bound to the authenticated identity, or by using separate indexes.
- **Q:** A monthly policy change requires redeploying 14 services. Which requirement fails? **A:** Maintainability; centralize the content as a versioned template or Skill.
- **Q:** Corrections are stored but quality drifts unnoticed. What is broken? **A:** The feedback stage: aggregate corrections into segmented metrics with alerts and feed them into the eval set.

## Skill 1.3: Architectural Pattern Selection

**Domain 1: Solution Design and Architecture (18% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Selecting among workflow, agentic, augmented-LLM, and Skills-based architectural patterns for a use case with stated reuse, governance, and risk-profile constraints, and justifying the delegation boundary the selected pattern establishes.

**One-minute summary**

- Augmented LLM: one call enriched with retrieval, tools or memory.
- Workflow: predefined steps in code (prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer).
- Agentic: the model chooses its own steps in a tool loop; for paths you cannot predict.
- Skills: packaged reusable capabilities (instructions + scripts + resources) with progressive disclosure.

> Decision rule: Start with the simplest thing that works. When steps are well defined, a workflow wins on cost, latency and auditability.

Common traps: Agentic by default; Multi-agent for a fixed classification problem.

#### Why it matters

Pattern selection is where architects most often over-engineer. Anthropic's guidance in "Building effective agents" is explicit: find the simplest solution possible and increase complexity only when needed. Agentic systems trade latency and cost for flexibility; that trade is worth it only when the task genuinely requires model-driven control flow. The exam rewards candidates who match the pattern to the stated reuse, governance and risk constraints, and who can say where the pattern draws the line between what the model decides and what the code enforces.

#### Core concepts

#### Augmented LLM

The building block: a single model call enhanced with **retrieval, tools and memory**. Use it when one well-informed response answers the need (for example "what does my policy cover?" with retrieval of the policy wording and a read-only status lookup). It is fast, cheap and easy to reason about. The delegation boundary is narrow: the model answers; it takes no autonomous multi-step actions.

#### Workflows

Systems where LLM calls and tools are orchestrated through **predefined code paths**. Anthropic describes five common workflow patterns:

- **Prompt chaining:** a task split into fixed sequential steps, each processing the previous output, with programmatic checks (gates) between steps.
- **Routing:** classify an input and direct it to a specialized prompt, tool or model tier.
- **Parallelization:** sectioning (independent subtasks in parallel) or voting (the same task several times for confidence).
- **Orchestrator-workers:** a central LLM breaks down a task dynamically and delegates to workers, then synthesizes. Subtasks are not predefined.
- **Evaluator-optimizer:** one call generates, another evaluates against criteria, iterating until acceptable.

Workflows win when steps are known: they offer predictability, auditability, lower latency and lower cost. Deterministic validations stay in code.

#### Agents

Systems where the **model dynamically directs its own process and tool usage**, operating in a loop: act, observe tool results, decide the next step, until a stop condition. Use agents for open-ended problems where the number and order of steps cannot be predicted (incident diagnosis, research, coding tasks). Agents need:

- Clear, well-documented tools (the agent-computer interface).
- Iteration or budget limits to bound cost.
- Ground truth from the environment at each step (tool results).
- Guardrails: the tools and their permissions define the space of possible actions; hard limits live in code.
- Human checkpoints before irreversible actions.

#### Skills-based

**Agent Skills** package instructions, scripts and resources into a folder with a SKILL.md. Their metadata is loaded up front, and the full content loads only when relevant (**progressive disclosure**), so many skills can be available without bloating context. Skills are the pattern for **reuse and governance**: one owner, versioning, central review, consistent behavior across many agents or teams. They fit when the same capability (brand formatting, a credit-risk methodology, a regulated document template) is needed in multiple places.

#### The delegation boundary each pattern establishes

| Pattern | Who decides the steps | Where hard limits live |
|---|---|---|
| Augmented LLM | Code (one call) | Tool scope, retrieval filters |
| Workflow | Code | Code between steps (gates, validators) |
| Agentic | Model, within tool space | Tool permissions, limits validated in code, approval gates |
| Skills-based | Packaged capability, invoked by agent or workflow | Skill content governance, plus the host's permissions |

A recurring exam point: in an agentic pattern the model chooses the sequence, but **the tools and their permissions are the boundary**. A refund agent may decide when to call the refund tool, but the maximum amount and eligibility must be validated in the tool, not in the model's reasoning or a later log review.

#### Constraints that drive the choice

- **Reuse across teams + governance** → Skills.
- **Fixed, auditable steps + regulatory audit** → workflow, model only where it adds value (narrative, extraction).
- **Unpredictable path + read-only exploration** → agent with iteration limit; gate write actions.
- **Single answer + low latency + no actions** → augmented LLM.
- **High-risk actions** → whatever the pattern, keep them behind deterministic gates.

#### How the exam frames it

Stems state reuse ("nine teams need the same capability"), governance ("single owner, versioned, centrally reviewed"), risk ("remediation tools affect production") and predictability ("each incident is different"). Distractors: an autonomous agent for a fixed monthly report, a multi-agent system for simple Q&A, a mega-agent replacing nine agents, copying instructions into every prompt, fine-tuning per team, or loading a month of logs into one call.

#### Decision framework

| Stated constraint | Pattern | Delegation boundary |
|---|---|---|
| Steps known, audit required | Workflow | Model drafts; code validates; human reviews |
| Steps unknown, read-only tools | Agentic with iteration cap | Model chooses tools; writes need approval |
| One answer, low latency, no actions | Augmented LLM | Read-only tools scoped to the user |
| Same capability across teams, governance | Skills-based | Versioned skill, single owner |
| Inputs of distinct types | Workflow with routing | Classifier routes; specialists handle |
| Quality needs iteration against criteria | Evaluator-optimizer | Evaluator criteria fixed in code or rubric |

#### Worked example

**Scenario.** A logistics company wants to automate customs declarations. Every shipment follows the same steps: extract invoice fields, map goods to tariff codes from a reference table, compute duties with fixed rules, generate the declaration, and submit to the customs authority. Submissions are legally binding. The authority audits the process yearly.

**Reasoning.** The steps are known and identical every time. Duty computation is deterministic and must not be left to the model. Tariff mapping benefits from the model (fuzzy product descriptions) but must be checked against the reference table. Submission is binding.

**Answer.** A workflow: Claude extracts fields and proposes tariff codes with justifications; code validates codes against the reference table and computes duties; a declarant approves the submission. An agent would add cost and unpredictability; a multi-agent system would add failure points with no benefit.

**Why alternatives fail.** "An autonomous agent with access to the customs API" gives the model control over a binding action and an unpredictable path. "One augmented call that also submits" mixes a binding action into a single model step. "A multi-agent system with one agent per field" fragments a simple sequential task.

#### Exam traps

- **Agentic by default** → autonomy adds cost, latency and risk → workflow when steps are known.
- **Mega-agent** → one agent with all capabilities mixes contexts → separate scoped agents or Skills.
- **Copy-paste instructions** → divergence, no owner → Skills.
- **Fine-tune per team** → expensive, hard to govern → Skills or shared prompts.
- **Context stuffing** → loading everything into one call → retrieval or agentic search.
- **Logs as limits** → logging is not a boundary → validate limits in the tool.

#### Key terms

- **Augmented LLM:** a model call enhanced with retrieval, tools and memory.
- **Workflow:** LLM calls orchestrated through predefined code paths.
- **Agent:** a model that dynamically directs its own process and tool use in a loop.
- **Prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer:** the canonical workflow patterns.
- **Agent Skill:** a packaged, versioned capability loaded via progressive disclosure.
- **Delegation boundary:** the line between what the model decides and what code, permissions or humans enforce.

#### Check yourself

- **Q:** A monthly regulatory report with fixed steps and a full audit requirement: which pattern? **A:** A workflow with deterministic validation; the model only drafts the narrative.
- **Q:** Incidents vary and diagnostic tools are read-only; remediation affects production. **A:** Agentic with an iteration limit for diagnosis; remediation behind human approval.
- **Q:** Nine teams need the same methodology with a single owner. **A:** Package it as a versioned Skill.
- **Q:** In an agentic refund flow, where does the maximum refund limit belong? **A:** In the tool's code validation, not in the prompt or audit log.

## Skill 1.4: Orchestrator and Subagent Decomposition

**Domain 1: Solution Design and Architecture (18% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating a proposed orchestrator/subagent decomposition for a multi-step workload against stated observability and error-recovery requirements, and identifying where task boundaries, control flow, or result synthesis will fail.

**One-minute summary**

- Each subagent needs an objective, output format, tools and boundaries.
- Subagents have isolated context: the orchestrator only sees what they return.
- Typical failures: overlapping or missing tasks, swallowed errors, synthesis that drops sources or contradictions.
- Observability: per-subagent traces, structured errors that reach the orchestrator, iteration budgets.

> Decision rule: Subagents must return structured results with explicit error status; a swallowed error is a design failure.

Common traps: A mega-agent with every tool; Parallelizing tasks that depend on each other.

#### Why it matters

Multi-agent systems can parallelize work, isolate context and scale effort to hard problems. Anthropic's multi-agent research system showed large gains on breadth-first research by having a lead agent spawn parallel subagents. It also showed the costs: multi-agent systems use many more tokens than single-agent chat, and they fail in characteristic ways when delegation is vague, results are unstructured or errors are swallowed. The exam asks you to read a proposed decomposition, usually as a trace or tree, and find where it breaks.

#### Core concepts

#### Why decompose at all

Decomposition is justified when at least one of these holds:

- **The task exceeds one context window** or would degrade attention if crammed in.
- **Real parallelism** exists: independent subtasks whose results can be combined.
- **Context isolation** helps: each subagent explores noisy material and returns a compressed result.
- **Different tools or permissions** per subtask (least privilege per subagent).

If none holds (for example summarizing a 10-page document), a single call or a short workflow is better: lower latency, lower cost, fewer failure points.

#### The three failure zones named by the objective

1. **Task boundaries.** Each subagent needs an objective, scope, output format, tools and a stopping rule. Vague briefs ("research the beverage market" and "research the European beverage market") create overlap, duplicated work and contradictions, or gaps where nobody covers a topic. Fix: disjoint tasks with explicit scope and a common output schema.
2. **Control flow.** What happens when a subagent times out, returns partial data, or a dependency fails? If the flow has no branches for these states, the system will proceed on incomplete data. Sequential dependencies must not be parallelized; independent tasks should not be serialized.
3. **Result synthesis.** The orchestrator must combine results without losing exact values or provenance. Free-text results force the orchestrator to reconcile contradictions without structure. Paraphrased handoffs ("a natural-language summary written by the orchestrator") destroy exact figures and the link to source documents.

#### Contracts between agents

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

#### Context isolation and what the orchestrator sees

Subagents run in their own context. The orchestrator sees only what they return. Two consequences:

- Pass subagents what they need (the brief and relevant structured inputs), not the orchestrator's entire history, which adds noise and cost.
- Ask subagents to return compressed, structured results with citations, so synthesis is reliable.

#### Observability in multi-agent systems

Requirements such as "trace any claim to its origin in minutes" need:

- A **trace ID** propagated through the whole agent tree.
- Per-subagent logs of input brief, tool calls (with parameters and results), output and token use.
- **Provenance per claim**: each claim in the final output carries its source.

A model-written summary of its own reasoning is not a trace. More log volume without correlation is not observability.

#### Error recovery patterns

- Structured errors that propagate upward with cause and retryability.
- Bounded retries with backoff for transient failures; never infinite retries.
- Fallback sources or degraded modes, explicitly labelled.
- Checkpointing for long-running work so a failure does not restart everything.
- Iteration and budget caps to prevent runaway loops.

#### How the exam frames it

You will see a trace such as:

```
orchestrator -> spawn(sub_1, "research plant-based beverages")
orchestrator -> spawn(sub_2, "research European beverages")
sub_1 -> 2,300 words, free text
sub_2 -> 1,900 words, free text
orchestrator -> synthesize(all) -> final report
```

or a tree with "control flow: sequential, no branches defined". The question asks where the decomposition fails given an observability or error-recovery requirement. Distractors: a bigger model for subagents, serializing everything, a longer synthesis prompt, adding another verifier agent, or collapsing everything into a single context.

#### Decision framework

| Symptom | Failure zone | Fix |
|---|---|---|
| Duplicated sections, contradictory figures | Task boundaries | Disjoint briefs, explicit scope, common schema |
| Missing section with no warning | Control flow | Status field; retry or declare the gap |
| Exact values lost, no provenance | Synthesis | Pass structured fields with source references |
| Cannot find which agent introduced an error | Observability | Propagated trace ID, per-agent logs, per-claim provenance |
| High latency and cost for small task | Over-decomposition | Single call or short workflow |
| Runaway token use | Control flow | Iteration and budget caps |

#### Worked example

**Scenario.** An insurer's claims-fraud system has an orchestrator with three subagents: one checks the claimant's history, one analyzes photos, one queries an external vehicle-registry API that is often slow. The orchestrator waits for all three and writes a fraud score. In production, about 4% of claims are scored "low risk" with no registry information, and nobody notices. Requirement: no score may be produced on incomplete evidence without flagging it.

**Reasoning.** The registry subagent times out and returns nothing; the orchestrator treats missing data as clean. The boundaries are fine and synthesis would be fine with data. The failure is control flow plus the result contract.

**Answer.** Make each subagent return a structured status. On error or partial, the orchestrator retries a bounded number of times, then either routes the claim to manual review or produces a score explicitly flagged as incomplete. Add a metric for incomplete-evidence rate.

**Why alternatives fail.** "Tell the orchestrator to be suspicious of short outputs" relies on judgment. "Use the largest model" does not fix missing data. "Retry until a result arrives" may never terminate. "Remove the subagents" loses parallelism without fixing the ambiguity.

#### Exam traps

- **Bigger model fix** → capability does not fix overlapping briefs or missing states → fix the contracts.
- **Prompt as control flow** → "be suspicious of empty results" is not deterministic → status fields.
- **Lossy handoff** → paraphrased summaries drop exact values → structured fields with provenance.
- **Infinite retries** → no termination → bounded retries and fallback.
- **Over-decomposition** → five agents for a 10-page summary → single call.
- **Full-history sharing** → destroys isolation, adds noise → pass only what is needed.

#### Key terms

- **Orchestrator (lead agent):** plans, delegates to subagents and synthesizes results.
- **Subagent:** an agent with its own context, brief, tools and output contract.
- **Result contract:** the structured schema a subagent must return, including status.
- **Context isolation:** each subagent's working context is separate from the orchestrator's.
- **Provenance:** the traceable source of each claim or value.
- **Trace ID:** an identifier propagated across all agents for end-to-end reconstruction.

#### Check yourself

- **Q:** Two briefs overlap and results are free text. Which zone fails? **A:** Task boundaries; make briefs disjoint with explicit scope and a common schema.
- **Q:** A timed-out subagent returns an empty string treated as "no findings". **A:** Control flow and contract; return a status and either retry or declare the gap.
- **Q:** The decision subagent receives the orchestrator's paraphrase. **A:** Synthesis loses exact data and provenance; pass structured fields with source references.
- **Q:** When is a multi-agent design unjustified? **A:** When the task fits one context, has no real parallelism and needs no isolation.

## Skill 1.5: Value-Based Architectural Decisions

**Domain 1: Solution Design and Architecture (18% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Selecting the architectural option that maximizes measurable business outcome under a stated cost or SLA ceiling, weighing competing feature proposals against stated business value pillars such as efficiency, transformation, productivity, solution cost, and performance SLAs.

**One-minute summary**

- Identify the pillar the sponsor actually measures.
- Translate each option into measurable impact (hours saved, conversion, response time).
- Respect the ceiling: a better option that breaks it is invalid.
- Prefer the option that moves the metric with the least risk and cost.

> Decision rule: Ceiling first (cost/SLA), then the largest measurable value inside it.

Common traps: Choose the most technically sophisticated option; Ignore cost at volume.

#### Why it matters

Architecture exists to deliver business outcomes. The exam regularly gives a small table of options with outcome, cost and latency, plus one or two ceilings, and asks which option to choose. It also presents competing feature proposals and asks which one aligns with the value pillars the business declared. The skill is a constrained-optimization habit: eliminate options that break a ceiling, then maximize measurable outcome among the rest.

#### Core concepts

#### Value pillars

The guide names five pillars. Know what each looks like in metrics:

| Pillar | What it means | Example metrics |
|---|---|---|
| Efficiency | Same output with less effort or time | Handling time per case, effort freed in FTE, automation rate |
| Transformation | New capabilities or business models | New channels, new products, revenue from new offerings |
| Productivity | More output per person | Cases per agent per day, time to first draft |
| Solution cost | Total cost to run | Monthly model spend, infrastructure, operations |
| Performance SLAs | Contractual or internal service levels | p95 latency, percentage within SLA, availability |

When the business declares pillars for the year ("efficiency and solution cost"), proposals are weighed against those pillars, not against technical appeal or novelty.

#### Ceilings are filters, not weights

A stated cost ceiling or latency SLA is **binding**. Any option that exceeds it is invalid, however good its quality numbers are. Do not "negotiate the budget after launch" or "renegotiate the SLA later": that ignores a stated constraint.

#### Floors work the same way

A minimum quality threshold is also binding. With a quality floor and a cost ceiling, the right answer is usually **the cheapest option that meets the floor**. A cheaper option below the floor fails; an option above the ceiling fails.

#### Measurable outcome

Value must be expressed as business outcomes, not activity:

- Good: resolution rate without human handoff, handling time before and after, percentage of cases within contractual SLA, conversion rate.
- Weak: tokens processed, number of prompts in the repository, public benchmark scores, model size.

#### Levers that change cost or latency without changing quality

- **Prompt caching** of stable prefixes (catalog, policies, long instructions) reduces latency and input cost with no quality loss.
- **Model tier per step**: route simple steps to a smaller, faster tier; reserve larger tiers for hard steps.
- **Batch processing** for non-interactive volume (asynchronous, cheaper).
- **Output length limits** and streaming for perceived latency.
- **Retrieval tuning** rather than bigger models for accuracy.

Levers that usually raise cost or latency: extended reasoning on every request, the largest model everywhere, long agent loops.

#### Comparing options step by step

1. List the binding ceilings and floors.
2. Strike out options that break any of them.
3. Among survivors, pick the highest measurable outcome on the declared pillars.
4. State the trade-off you accept (for example, slightly lower resolution than the flagship option, which was over budget).

#### How the exam frames it

Artifacts are often small tables:

```
Option | Design                  | Resolution | Cost/month | p95
A      | Agent, top-tier model   | 45%        | 14,000     | 9 s
B      | Workflow + RAG, mid tier| 38%        | 6,000      | 3 s
C      | FAQ, small model        | 15%        | 1,000      | 1 s
Ceiling: 8,000/month, p95 < 5 s
```

The right answer is B: the best outcome that satisfies both ceilings. Distractors: A (best quality, breaks both), C (cheapest, leaves value behind), A with "renegotiate later". Other stems ask you to choose between a flashy transformation feature and an efficiency feature when the declared pillars are efficiency and cost, or to choose metrics that tie the architecture to declared pillars.

#### Decision framework

| Situation | Choose |
|---|---|
| Ceiling + several options | Highest outcome among those under the ceiling |
| Quality floor + cost ceiling | Cheapest option meeting the floor |
| Declared pillars + competing features | The feature with measurable impact on declared pillars |
| Latency SLA + quality improvement that breaks it | Reject it; find a lever inside the SLA (caching, tiering) |
| Need to justify investment | Outcome metrics tied to pillars, before and after |

#### Worked example

**Scenario.** A bank's mortgage team receives two proposals. Proposal 1: an agent with extended reasoning that drafts full credit memos (memo quality 4.7/5, p95 40 s, cost 22,000 per month). Proposal 2: a workflow that extracts and checks documents and drafts memo sections using a mid-tier model, with caching of the credit policy (quality 4.4/5, p95 12 s, cost 7,500 per month). Constraints: budget 10,000 per month; memos must score at least 4.3 with credit officers; declared pillar: productivity (memos per officer per day).

**Reasoning.** Proposal 1 breaks the budget, so it is invalid. Proposal 2 meets the budget and the quality floor. Productivity is measured by memos per officer per day, which Proposal 2 can improve with a 12-second turnaround.

**Answer.** Proposal 2, measured by memos per officer per day before and after, with the quality floor tracked by officer ratings.

**Why alternatives fail.** "Proposal 1 because quality is highest" ignores the ceiling. "Both in parallel" disperses budget and still breaks the ceiling. "Choose on public benchmark results" measures capability, not value.

#### Exam traps

- **Flagship everywhere** → highest quality but over the ceiling → invalid.
- **Renegotiate later** → ignores a stated constraint → choose within it.
- **Shiny feature** → technically exciting but off the declared pillars → align to pillars.
- **Vanity metrics** → tokens, prompts, benchmarks → outcome metrics.
- **Cheapest wins** → below the quality floor or leaves value uncaptured → best outcome within constraints.
- **No-trade-off claims** → every choice gives something up → state it.

#### Key terms

- **Value pillar:** a business dimension the organization prioritizes (efficiency, transformation, productivity, solution cost, performance SLAs).
- **Ceiling:** a hard upper limit on cost or latency.
- **Floor:** a hard lower limit on quality.
- **Outcome metric:** a measure of business result rather than system activity.
- **p95 latency:** the latency below which 95% of requests complete.

#### Check yourself

- **Q:** Quality floor 4.2; models score 4.6 (over budget), 4.3, 3.9. Which? **A:** The 4.3 model: cheapest that meets the floor.
- **Q:** Extended reasoning adds 3% quality but takes p95 from 2 s to 6 s with a 2 s SLA. **A:** Reject it; use a lever that fits the SLA, such as caching.
- **Q:** Declared pillars are efficiency and cost. Voice assistant or invoice reconciliation? **A:** Invoice reconciliation, with freed effort as the metric.
- **Q:** Two metrics for productivity and SLA pillars? **A:** Handling time per case before and after, and percentage of cases resolved within the SLA.

## Skill 1.6: Deployment Surface and Agent Runtime Selection

**Domain 1: Solution Design and Architecture (18% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Selecting a deployment surface (Anthropic API, Amazon Bedrock, Google Vertex AI, Microsoft Foundry) and an agent runtime (Messages API loop, self-hosted Agent SDK or headless Claude Code, Claude Managed Agents) under data residency, compliance, model-availability, and operational-ownership constraints, and justifying the trade-offs the selection imposes on latency, feature availability, hosting, session state, sandboxing, and data custody.

**One-minute summary**

- Anthropic API: first to receive new features.
- Customer cloud (Bedrock, Vertex AI, Foundry): data stays in their boundary and attestations; trade-off is feature lag.
- Managed Agents: Anthropic hosts loop, session and sandbox; less operations, less custody control.
- Self-hosted Agent SDK / headless Claude Code: full control of session, sandbox and data; you operate it.

> Decision rule: Residency backed by existing attestations is binding. Accept feature lag and runtime ownership. Reject any option claiming no trade-off.

Common traps: ZDR as a residency solution; Assuming every feature exists on every surface.

#### Why it matters

This is the newest and most product-specific skill in Domain 1, and it appears in the official sample question. Enterprises rarely start on a blank slate: they have a cloud provider, residency attestations, procurement channels, security teams and operations capacity. Choosing where Claude runs (surface) and what runs the agent loop (runtime) determines feature availability, who operates what, where data lives and which compliance claims you can make.

#### Core concepts

#### Deployment surfaces

- **Anthropic API (first-party):** the Claude Developer Platform. Typically the first place new models, features and beta tools appear. Data is processed by Anthropic under its commercial terms; retention options such as zero data retention can be arranged for eligible use cases.
- **Amazon Bedrock:** Claude through AWS, inside the customer's AWS account boundary and regions, billed through AWS, integrated with AWS identity, networking and logging.
- **Google Vertex AI:** Claude through Google Cloud, in chosen Google Cloud regions, with Google Cloud identity and procurement.
- **Microsoft Foundry:** Claude through Microsoft's AI platform on Azure, aligned with Microsoft identity and procurement.

Cloud surfaces let a firm keep model inputs inside an existing provider boundary where it already holds **residency attestations**, use existing **procurement commitments**, and plug into its identity, networking and audit tooling. The common trade-off is **feature lag**: models and features may arrive later or differ by surface and region. Always verify model and feature availability per surface and region; check current docs for availability rather than assuming parity.

#### Agent runtimes

- **Messages API loop (build your own):** your code calls the model, executes tools, appends results and loops. Maximum control and portability across surfaces; you own everything: tool execution, retries, session state, sandboxing, scaling.
- **Self-hosted Claude Agent SDK or headless Claude Code:** the same agent harness that powers Claude Code (tools, permissions, hooks, subagents, context management), running on your infrastructure: a VPC, a container platform or a CI runner. You control hosting, data custody, credentials and sandbox; you operate it. Headless Claude Code fits unattended automation in CI pipelines.
- **Claude Managed Agents:** Anthropic hosts the agent loop, sandboxed execution environment and session state. Least operational burden and fastest access to new agent capabilities; less control over hosting location, sandbox internals and data custody. Availability may be limited to particular surfaces; do not assume a hosted runtime exists everywhere.

#### The trade-off dimensions named by the objective

| Dimension | What changes with the choice |
|---|---|
| Latency | Network path (in-cloud vs external), region proximity, runtime overhead |
| Feature availability | First-party API usually first; cloud surfaces may lag |
| Hosting | Who runs the loop and tools: you or Anthropic |
| Session state | Who stores conversation and agent state, and where |
| Sandboxing | Who provides and secures code execution environments |
| Data custody | Where data rests and is processed, and under whose control |

#### Residency vs retention

- **Data residency** is about **where** data is stored and processed (a jurisdiction, a cloud boundary, a region).
- **Retention / zero data retention (ZDR)** is about **how long** data is kept after processing.

ZDR does not satisfy a residency obligation. Mirroring documents into the firm's cloud while sending model inputs to an external endpoint does not satisfy it either: the inputs still leave the boundary. An isolated sandbox outside the required boundary is isolated, but it is not inside the boundary.

#### Binding constraints vs preferences

The official sample illustrates the pattern: legal requires inputs to stay inside the firm's cloud boundary (binding, backed by attestations); product wants new features immediately (preference); platform prefers that Anthropic host the loop (preference). The residency constraint decides: deploy through the firm's cloud surface and accept feature lag plus ownership of the runtime and its session state. Any option claiming all three are satisfied with no trade-off should be rejected.

#### Typical pairings

| Situation | Surface | Runtime |
|---|---|---|
| Residency inside existing cloud, attestations held | That cloud's surface | Self-hosted loop or Agent SDK in the firm's environment |
| No residency constraint, no ops team, wants new features | Anthropic API | Claude Managed Agents |
| Unattended code migrations in CI with CI secrets | Any approved surface | Headless Claude Code or Agent SDK on the CI runner |
| Data and code execution must stay inside a VPC | Approved cloud surface | Self-hosted Agent SDK in the VPC |
| Procurement through a cloud commitment | That cloud's surface | Depends on ops capacity and custody |

#### How the exam frames it

Stems list three or four stakeholder statements and ask which constraint decides and what trade-off is accepted. Distractors: ZDR offered as a residency solution; mirroring data; a hosted runtime on a surface where it may not exist; "all requirements satisfied, no trade-off"; personal credentials or laptops for production automation; self-hosting by default for a team with no operations capacity.

#### Decision framework

1. Identify binding constraints: residency with attestations, compliance scope, procurement, custody of data and code execution.
2. Choose the surface that satisfies them.
3. Check model and feature availability on that surface and region.
4. Choose the runtime by operational ownership: managed if allowed and no ops capacity; self-hosted if custody or sandbox location is binding.
5. State the trade-offs: feature lag, runtime ownership, session state, sandboxing.

#### Worked example

**Scenario.** A European insurer runs everything on Azure and holds residency attestations for an EU region. It wants an agent that reads claim files, runs Python analysis on them and keeps multi-day session context. The innovation team wants the newest agent features; security requires that claim files and code execution never leave the insurer's Azure tenancy.

**Reasoning.** Two binding constraints: model inputs inside the Azure boundary, and execution inside the tenancy. The newest features are a preference. A managed runtime hosted elsewhere fails custody. ZDR on the first-party API fails residency.

**Answer.** Claude through Microsoft Foundry in the attested EU region, with a self-hosted Agent SDK runtime inside the insurer's tenancy providing the sandbox and session store. Accept possible feature lag and the operational burden of hosting the loop, sandbox and state.

**Why alternatives fail.** "Anthropic API with ZDR" confuses retention with residency. "Managed Agents with an isolated sandbox" places execution outside the tenancy. "Foundry plus a hosted runtime, no trade-off" assumes availability and ignores the constraint conflict.

#### Exam traps

- **ZDR as residency** → governs retention, not location → choose the surface and region in the jurisdiction.
- **No-trade-off answer** → surfaces constrain runtimes and features → name the trade-off.
- **Isolation equals location** → a sandbox elsewhere is still elsewhere → self-host inside the boundary.
- **Mirroring data** → inputs still leave the boundary → process inside it.
- **Personal credentials or laptops** → violates least privilege and secrets management → CI runner with CI secrets.
- **Self-host by default** → teams without ops capacity → managed runtime when constraints allow.

#### Key terms

- **Deployment surface:** where the model is accessed: Anthropic API, Amazon Bedrock, Google Vertex AI, Microsoft Foundry.
- **Agent runtime:** what executes the agent loop, tools and state.
- **Claude Agent SDK:** the agent harness behind Claude Code, usable programmatically and self-hosted.
- **Headless Claude Code:** non-interactive Claude Code for scripts and CI.
- **Claude Managed Agents:** Anthropic-hosted agent loop, sandbox and session state.
- **Data custody:** who controls where data rests and is processed.
- **Feature lag:** delay or difference in model and feature availability on a surface.

#### Check yourself

- **Q:** Does zero data retention satisfy an EU residency obligation? **A:** No; it limits retention, not processing location.
- **Q:** A startup with no ops team and no residency needs wants long-running sandboxed agents and the newest features. **A:** Claude Managed Agents on the Anthropic API, accepting less control over custody.
- **Q:** Nightly migrations across 200 repos using CI secrets? **A:** Headless Claude Code or the Agent SDK on the CI runner with scoped tools.
- **Q:** What two trade-offs come with moving to a cloud surface for residency? **A:** Possible feature lag and owning the agent runtime and session state when a hosted runtime is unavailable there.
