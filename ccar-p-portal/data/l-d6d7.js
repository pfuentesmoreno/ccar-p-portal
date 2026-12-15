/* Lessons for Domain 6 and Domain 7 (CCAR-P v1.1). Mini-markdown rendered by the portal. */
window.LS = window.LS || {};
window.LSD = window.LSD || {};

window.LSD[6] = `## What this domain covers

Domain 6, **Stakeholder Communication and Lifecycle Management**, weighs **7%** of the scored items in guide v1.1. That is roughly **4 of the 60 scored items**. It was 14% in v1.0, so the domain is now smaller, but it is also very predictable. All three skills ask you to review a written artifact produced by someone else (discovery notes, a draft SLA, an architecture decision record, a handoff package) and find the one gap that would hurt the project.

## Skills at a glance

| Skill | Artifact you review | What you must find |
|---|---|---|
| Unsupportable Commitments in Requirements and SLAs | Discovery notes, draft SLA, contract clause | A promise the Claude architecture cannot keep, and the clarification or architectural change that fixes it |
| Architecture Decision Records | Draft ADR | A stakeholder constraint the ADR ignores, and the revision that makes the trade-off and residual risk explicit |
| Operational Handoff Completeness | Handoff package, runbook, checklist | The missing assumption, dependency or runbook element that would block the receiving team |

## How items are framed

Items are scenario-based. A typical stem gives you a short artifact, names one or more stakeholders (legal, finance, security, operations, an executive sponsor) and asks for the **best** revision or the **missing** element. The distractors are usually responses that sound cooperative but are not: accept the promise and hope, refuse the project entirely, add an instruction to the system prompt, upgrade to a bigger model, or postpone the problem to "after go-live".

## Mindset

Think like the architect who must still be accountable six months after launch. You translate business intent into commitments that are **measurable**, **achievable with evidence** and **operable by another team**. You never promise certainty about model behavior, you never hide a constraint to get a decision approved, and you never hand over a system that only its builders can run.

## Rules that win most items

> A probabilistic system gets measured commitments, not guarantees: metric, evaluation set, target, segment, escalation path and production measurement.

- Replace "always", "never", "100%" and "zero errors" with measured performance on a representative evaluation set plus a defined path for failures.
- An ADR must name the stakeholder constraint, show the alternatives, state the trade-off and declare the residual risk in measured language.
- A handoff package is complete only when the receiving team can detect, diagnose, mitigate and roll back an incident without calling the project team.
- Hidden dependencies (quotas, credentials, manual scripts, pinned model versions, MCP servers owned by others) are the most common blocking gap.
- Postponing a known constraint, minimizing it with reassuring language, or deleting the sentence that raises it is always wrong.`;

window.LS["Unsupportable Commitments in Requirements and SLAs"] = {d:6,
objective:"Identifying a commitment in discovery notes or a draft SLA that the proposed Claude architecture cannot meet, and specifying the requirement clarification or architectural change that resolves it.",
md:`## Why it matters

Most failed AI projects do not fail because the model is weak. They fail because someone signed a promise that the architecture could never keep: perfect accuracy, identical answers, instant analysis of huge documents, or "real-time" knowledge of data that is indexed once a week. Once that promise is in a contract, every normal behavior of a probabilistic system becomes a breach. The architect's job is to catch these commitments during discovery or SLA drafting and convert them into something measurable and achievable, or to change the architecture so that the promise becomes realistic.

## Core concepts

### Structured discovery starts from outcomes

Good discovery captures the **business outcome** first (claims resolved per agent hour, contracts reviewed per week, time to first response), then the **success criteria** that prove the outcome, then the **constraints** (latency, cost ceiling, data residency, regulatory obligations), and only then the solution. Every success criterion should answer four questions: what is measured, on which data, against which target, and who signs off. A commitment that cannot answer those questions is not yet a requirement; it is a wish.

### Why probabilistic systems change what can be promised

A Claude-based system produces outputs from a probability distribution. Even with careful prompting, retrieval and validation, three properties follow:

- **Non-zero error rate.** Accuracy can be raised and contained, but never proven to be 100% across an open-ended input space.
- **Non-identical outputs.** Repeated runs can vary in wording. Consistency of **content** (same facts, same classification, same decision) can be measured and engineered; word-for-word identity across runs should not be promised.
- **Distribution sensitivity.** Performance measured on one input distribution (typed invoices, English emails) does not transfer automatically to another (handwritten invoices, mixed languages).

A deployed model also does not improve from the traffic it serves, so "it will get better with use" is not a basis for a commitment. Improvement comes from deliberate changes (prompts, retrieval, model version) that are evaluated before release.

### Anatomy of a supportable SLA for a Claude system

| Component | Supportable form | Example |
|---|---|---|
| Metric definition | Precise and unambiguous | Field-level extraction accuracy, judged against a human-labeled gold set |
| Measurement set | Representative, versioned, owned | 1,200 documents sampled from last quarter, refreshed quarterly |
| Target per segment | Targets where the risk differs | 97% typed invoices, 90% handwritten, with mandatory human review for handwritten |
| Latency | Percentiles, not maximums | p95 under 4 s for interactive Q&A; batch reports delivered within 2 h |
| Availability | Composite, with fallback | 99.5% including upstream model provider, with fallback routing to a second region or surface |
| Failure path | Defined escalation | Low-confidence or out-of-scope cases routed to a human queue within 15 min |
| Production measurement | Agreed sampling method | Weekly sample of 200 cases reviewed by the operations team |

Note the **availability** row. Your system's availability is bounded by its dependencies: if the model endpoint, the retrieval store and your own service each run at 99.9%, the composite is roughly 99.7%. Promising more than the dependency chain supports requires an architectural change such as fallback routing, queueing or graceful degradation.

### Red flags in discovery notes and draft SLAs

- "Never", "always", "zero errors", "100% of cases".
- "The same answer every time, word for word."
- A hard latency maximum for work that requires reading long documents or extended reasoning (for example 1 second for a full risk analysis of a 200-page contract).
- "Knows changes the moment they are approved" for a RAG system with no defined re-indexing process.
- A data-residency requirement combined with "always use the newest features the day they launch". Cloud marketplace surfaces keep data inside the customer boundary but can lag the first-party API in feature availability.
- An accuracy figure that is higher than anything the evaluation has shown, or a single global figure for a task whose segments behave very differently.
- A recall promise (catch 100% of fraud) that ignores the precision trade-off.

### Two ways to resolve an unsupportable commitment

1. **Requirement clarification.** Rewrite the commitment into a supportable form: measured accuracy on a named evaluation set, a per-segment target, latency as a percentile, a freshness window ("policy changes searchable within 24 hours of publication"), a defined escalation path for the error residual, and an agreed production measurement method.
2. **Architectural change.** Change the design so the original intent can be met: asynchronous processing with notification instead of synchronous response, human review for the high-risk segment, a re-indexing pipeline with a freshness SLA, deterministic code for steps that must be exact (calculations, routing rules), fallback routing for availability, a deployment surface that satisfies residency.

Often the best answer combines both: clarify the metric and add the control that contains the residual error.

### Expectation alignment with evidence

When a sponsor asks for a number the evidence does not support (99.9% when the evaluation shows 96.4%), the architect presents the measured results **broken down by segment**, shows where errors concentrate, proposes a target per segment with a human-review path for the weak segment, and agrees how accuracy will be measured in production. You neither accept the number nor refuse any SLA.

## How the exam frames it

Expect a short artifact (a requirement line, an SLA clause, discovery notes) and a question such as "Which commitment cannot be supported?" or "What is the best response?". In multi-response items you may need to pick the two commitments that are unsupportable among several that are perfectly feasible (multilingual answers, citing sources and deterministic routing rules are feasible). The winning option almost always contains a **measurable criterion** plus a **containment mechanism** for failures.

## Decision framework

| Commitment you see | Why it is unsupportable | Supportable replacement |
|---|---|---|
| Zero errors / 100% accuracy | Probabilistic system, open input space | Measured accuracy on an evaluation set, per segment, plus human escalation |
| Identical wording every run | Outputs vary across runs | Content consistency measured in evaluation; structured output for fields |
| 1 s for deep analysis of long documents | Reading and reasoning take time | Async job with p95 delivery SLA, or synchronous only for narrow queries |
| Real-time knowledge of new documents | RAG only knows what is indexed | Re-indexing pipeline with a freshness window |
| 100% recall on fraud | Recall and precision trade off | Agreed operating threshold from the measured curve, human review of borderline cases |
| Residency plus day-one features | Marketplace surfaces can lag | Accept feature lag, or relax one requirement explicitly |
| Availability above the dependency chain | Composite availability is bounded | Fallback routing, queueing, graceful degradation |

## Worked example

A logistics company is drafting the SLA for a customs-document extraction service built on Claude.

~~~
Draft SLA - Customs Extraction Service
4.1 The service will extract all 38 fields with 99.9% accuracy.
4.2 Results are returned within 2 seconds of upload.
4.3 Service availability: 99.99% monthly.
Evaluation summary (800 docs): typed 97.8% field accuracy,
scanned/handwritten 88.1%; p95 latency 6.2 s (multi-page docs).
~~~

**Step 1 - Compare each clause with the evidence.** 4.1 asks for 99.9% but the evaluation shows 97.8% on typed and 88.1% on handwritten documents. 4.2 asks for 2 s but p95 is 6.2 s on multi-page documents. 4.3 asks for 99.99%, which exceeds what a single upstream model endpoint plus your own service can guarantee.

**Step 2 - Decide clarification or architecture for each.** For 4.1, clarify: per-type targets (for example 97% typed) with mandatory human review of handwritten documents, measured on a versioned gold set. For 4.2, change the architecture or the commitment: asynchronous processing with a notification and a p95 delivery target, keeping synchronous responses only for single-page documents. For 4.3, either lower the target to what the dependency chain supports or add fallback routing and queueing, and state the availability as composite.

**Step 3 - Agree production measurement.** Weekly sampled human review, reported per document type.

**Why the alternatives fail.** Signing as drafted moves the breach to production. Instructing the model in the system prompt to be "100% accurate" changes nothing. Switching to the largest model without measuring may raise cost and latency while still missing 99.9%. Refusing any SLA damages the relationship and is not what the role requires.

## Exam traps

- **Promising certainty** - accepting "never wrong" because the model is strong. Wins instead: measured accuracy plus escalation.
- **Prompt as guarantee** - adding "never make mistakes" to the system prompt. A prompt cannot turn probability into a guarantee.
- **Bigger model fix** - "use the most capable model and keep the clause". No model guarantees 100%, and latency may get worse.
- **Caching as magic** - prompt caching reduces the cost and latency of a repeated prefix; it does not remove generation or reasoning time.
- **Refuse everything** - rejecting the project because LLMs are non-deterministic. The problem is the commitment, not the project.
- **Comply with the letter** - lowering a fraud threshold until everything is flagged to reach 100% recall destroys precision and usefulness.
- **The model learns from use** - inference traffic does not retrain the deployed model.

## Key terms

- **Success criterion**: a measurable condition, on named data with a target and an owner, that proves a business outcome.
- **Evaluation set (gold set)**: a representative, versioned set of labeled cases used to measure performance before and after changes.
- **Per-segment target**: a separate target for a slice of inputs whose risk or difficulty differs.
- **Latency percentile (p95)**: the latency below which 95% of requests complete; the supportable way to express speed.
- **Composite availability**: the availability of a system given all of its dependencies, roughly the product of their availabilities.
- **Escalation path**: the defined route for cases the system should not or cannot handle, usually to a human queue.
- **Freshness window**: the maximum time between a source change and its availability to the system.

## Check yourself

- **Q:** A client wants "the same answer word for word every time". What do you propose? **A:** Measured content consistency on an evaluation set, with structured output for fields that must be stable; word-for-word identity is not promised.
- **Q:** The evaluation shows 96% overall but 81% on one document type, and the contract asks for 95%. **A:** Report per type, set per-type targets, add human review for the weak type, and agree production measurement.
- **Q:** Why is "1 second for a full analysis of 200 pages" unsupportable even with prompt caching? **A:** Caching cuts prefix cost and latency but not the time to generate and reason; the fix is an async pattern or narrower synchronous scope.
- **Q:** Which two commitments in an HR-policy RAG assistant are typically unsupportable: bilingual answers, verbatim-identical answers, cited sources, same-day policy knowledge without re-indexing, routing dismissal questions to HR? **A:** Verbatim-identical answers and same-day knowledge without a re-indexing process.`};

window.LS["Architecture Decision Records"] = {d:6,
objective:"Evaluating a draft architecture decision record against a stakeholder constraint it fails to address, and selecting the revision that makes the trade-off and its residual risk explicit without overstating certainty about model behavior.",
md:`## Why it matters

An architecture decision record (ADR) is how an architect makes a decision reviewable, auditable and reversible. In Claude solutions the most consequential decisions (deployment surface, model tier, retrieval architecture, human review placement) carry trade-offs that security, legal, finance and operations must accept knowingly. An ADR that ignores a stakeholder constraint, or that describes model behavior with false certainty, creates two risks at once: a wrong decision, and stakeholders who approved it without understanding what they accepted.

## Core concepts

### Anatomy of a good ADR

| Section | Purpose | What reviewers look for |
|---|---|---|
| Title and status | Identify the decision and its state (proposed, accepted, superseded) | A single decision per record |
| Context | Forces, requirements and **stakeholder constraints** | Every binding constraint named, with its owner |
| Decision | What was chosen | Clear, testable statement |
| Alternatives considered | Options and why they were rejected | Real alternatives, not straw men |
| Consequences | Positive and negative effects | Explicit trade-offs (cost, latency, features, operations) |
| Residual risk | What can still go wrong and how it is mitigated | Measured likelihood, mitigation, owner |
| Review triggers | Conditions that reopen the decision | Model deprecation, cost threshold, new regulation, evaluation regression |

The classic Nygard format has context, decision, status and consequences. For AI systems, adding explicit **alternatives**, **residual risk** and **review triggers** is what makes the record useful.

### Stakeholder constraints an ADR must address

- **Security / data**: "customer data must stay within our cloud tenant", "no third-party processing of PII".
- **Legal / compliance**: explainability of adverse decisions, audit trails, retention limits.
- **Finance**: monthly spend ceiling, cost per transaction.
- **Operations**: who runs the agent runtime, on-call ownership, change windows.
- **Product**: feature availability, latency targets, languages.

If the draft decision conflicts with one of these, a cosmetic fix (adding an alternatives section, a sentence saying "risk is low") is not enough. The decision itself must be re-evaluated against the constraint, and the record must show the resulting trade-off.

### Writing about model behavior without overstating certainty

The guide specifically tests this. Compare:

| Overstated | Measured |
|---|---|
| "The model will always refuse out-of-scope requests." | "An input classifier and scoped system prompt reduced out-of-scope responses to 0.4% on the 600-case evaluation set; residual cases are caught by an output filter and logged for review." |
| "Claude explains its reasoning, so explainability is guaranteed." | "Claude recommends with cited factors; a credit analyst makes and justifies the adverse decision. Risk: a generated explanation may not faithfully reflect the model's internal process." |
| "No hallucinations are expected in production." | "Groundedness measured at 98.1%; answers without a supporting citation are blocked and escalated." |

Measured language names the **control**, the **evidence** (metric and evaluation set), the **residual risk** and its **mitigation**. It is honest without being alarming.

### Making the trade-off explicit

Every meaningful Claude decision trades something:

- **Cloud marketplace surface** (Amazon Bedrock, Google Vertex AI, Microsoft Foundry): satisfies residency inside the customer boundary; costs feature lag versus the first-party API and ownership of the agent runtime and session state.
- **Anthropic API with Claude Managed Agents**: newest features and no runtime to operate; data custody and processing location are governed by Anthropic's terms rather than the customer's own cloud boundary.
- **Top model tier everywhere**: higher quality ceiling; higher cost and latency, may break a finance ceiling.
- **Smaller tier with escalation**: lower cost; needs evaluation evidence that quality meets the floor and a routing rule for hard cases.

A good ADR states the trade-off in numbers where possible (projected monthly cost, measured accuracy delta, expected feature lag) and states who accepted it.

### Review triggers keep the ADR alive

AI decisions age quickly. Useful triggers: announced deprecation of the pinned model, cost exceeding a threshold for two consecutive months, an evaluation regression beyond an agreed tolerance, a new data-handling obligation, or availability of a required feature on the chosen surface.

## How the exam frames it

You get a draft ADR (often with an empty "Alternatives" line or a reassuring "Consequences" line) and a stakeholder constraint recorded elsewhere in the scenario. The question asks for the **best revision**. The winner re-evaluates the decision against the constraint, documents the trade-off and the residual risk, and uses measured rather than absolute language. Distractors: add alternatives but keep the conflicting decision, minimize the risk with a reassuring claim, delete the uncomfortable sentence, escalate and leave the ADR unchanged, or declare the constraint out of scope.

## Decision framework

| Defect in the draft ADR | Best revision |
|---|---|
| Decision conflicts with a binding constraint | Re-evaluate the decision against the constraint; document the new trade-off and residual risk |
| Constraint missing from context | Add it with its owner and show how the decision addresses it |
| Absolute claims about model behavior | Replace with control + measured evidence + residual risk + mitigation |
| No alternatives | Add real alternatives with reasons for rejection (not enough alone if the decision is wrong) |
| Cost or latency ignored | Add projections, compare with an option that meets the ceiling, decide with evidence |
| No review triggers | Add deprecation, cost, regression and regulatory triggers |

## Worked example

~~~
ADR-031: Model tier for the claims-triage assistant
Status: Proposed
Context: 120,000 claims/month; triage into 9 categories.
Decision: Use the top model tier for all requests.
Consequences: Highest quality. The model will never misroute
an urgent claim.
Alternatives: none
(Finance constraint in discovery notes: max 18,000 USD/month)
~~~

**Step 1 - Find the ignored constraint.** Finance capped spend at 18,000 USD per month. The ADR does not mention cost at all.

**Step 2 - Find the overstated certainty.** "Will never misroute an urgent claim" is an absolute claim about model behavior.

**Step 3 - Choose the revision.** Add the cost projection for the top tier, compare it with a smaller tier evaluated on the same 9-category gold set, record the decision with its evidence (for example, a smaller tier meets the accuracy floor and fits the ceiling, with deterministic escalation of any claim flagged urgent to a human), and rewrite the consequence as "urgent-claim recall measured at 99.2% on the evaluation set; all claims classified urgent or low-confidence go to the human urgent queue". Add review triggers: spend above 16,000 USD for two months, evaluation regression above 1 point, deprecation notice.

**Why the alternatives fail.** "Review cost in six months" postpones a breach that happens in month three. "Switch to the cheapest model" decides without evidence. "Cost is out of scope for a technical ADR" is wrong because cost is an architectural constraint.

## Exam traps

- **Ignored constraint** - polishing the ADR while the decision still violates a recorded stakeholder constraint.
- **Promising certainty** - "always", "never", "guaranteed" about model behavior.
- **Hiding the risk** - deleting the sentence that raises doubt so the ADR gets approved; stakeholders must accept residual risk knowingly.
- **Cosmetic completeness** - adding an alternatives list does not fix a wrong decision.
- **Deferral** - "will be addressed in operation" for a known legal or security constraint.
- **Escalate and freeze** - escalation may be needed, but the ADR must still reflect the known constraint.
- **Exposing raw reasoning as explanation** - showing the model's internal reasoning to a customer is not a valid justification of an adverse decision.

## Key terms

- **ADR**: a short record of one architectural decision, its context, alternatives, consequences and status.
- **Binding constraint**: a requirement that eliminates options regardless of their other merits.
- **Residual risk**: the risk remaining after controls are applied, stated with likelihood, impact and mitigation.
- **Review trigger**: a predefined condition that reopens a decision.
- **Measured language**: describing behavior through controls and evaluation evidence rather than guarantees.
- **Faithfulness**: whether a generated explanation actually reflects how a decision was reached.

## Check yourself

- **Q:** Security requires processing inside the company's Azure tenant; the ADR chooses the Anthropic API with Managed Agents. Best revision? **A:** Re-evaluate with Microsoft Foundry in the tenant and document the trade-off (feature lag, owning the runtime) and residual risk.
- **Q:** How should "the model will always reject out-of-scope requests" be rewritten? **A:** Name the controls, the measured out-of-scope rate on the evaluation set and the mitigation for the residual.
- **Q:** Is adding an "Alternatives considered" section enough when the decision violates a constraint? **A:** No; the decision itself must be reconsidered.
- **Q:** Name three useful review triggers for a Claude ADR. **A:** Model deprecation notice, spend above a threshold, evaluation regression beyond tolerance (also new regulation or feature availability).`};

window.LS["Operational Handoff Completeness"] = {d:6,
objective:"Identifying the missing assumption, dependency, or runbook element in a handoff package that would block the team receiving a Claude system entering operation, and specifying the documentation that closes the gap.",
md:`## Why it matters

A correct architecture still fails if the team that inherits it cannot run it. Claude systems carry operational dependencies that traditional services do not: pinned model versions with deprecation dates, rate-limit tiers and quotas, prompt versions that behave like code, evaluation suites that gate every change, MCP servers owned by other teams, and indexes that must be refreshed. When the project team leaves, every undocumented assumption becomes an incident waiting to happen. The exam tests whether you can spot the single missing element that would block operations.

## Core concepts

### What "complete" means

A handoff is complete when the receiving team can, without contacting the builders:

1. **Detect** a problem (alerts with thresholds, dashboards that map to actions).
2. **Diagnose** it (traces, logs, known failure modes, decision trees).
3. **Mitigate** it (fallback routing, rate-limit handling, kill switch, human escalation).
4. **Roll back** a change (previous prompt version, previous model version, previous index).
5. **Change** the system safely (evaluation suite, release gates, ownership).
6. **Plan** ahead (deprecation calendar, quota growth, credential rotation).

### The handoff package checklist

| Area | Must include |
|---|---|
| Architecture | Component diagram, data flows, trust boundaries, deployment surface and region |
| Runbooks | Alert thresholds; handling of 429 rate limits and 5xx outages; fallback routing; rollback of prompt or model version; kill switch; escalation contacts |
| Model management | Pinned model versions, deprecation dates, migration procedure with evaluation re-run, owner |
| Prompts and config | Versioned prompts in the repository, change process, link between prompt version and evaluation results |
| Evaluation | Gold set, scripts, thresholds that gate release, owner, refresh cadence |
| Capacity | Rate-limit tier and quotas per environment, projected growth, cost per transaction, budget alerts |
| Secrets | Where credentials live (secrets manager), rotation schedule, who rotates |
| Dependencies | MCP servers and external APIs, owning teams, SLAs, expected failure modes |
| Data | Index refresh process (automated, scheduled), retention, PII handling |
| Assumptions | Expected volume, input distribution (languages, document types), peak patterns |
| Ownership | Who owns prompts, evaluations, escalations, on-call, budget |

### Hidden dependencies are the classic gap

The most common blocking items are things that worked during the project only because of a person or an exception:

- A **raised rate-limit quota** negotiated for the test account that does not exist on the production account.
- An **index rebuild script** that only one project engineer ran by hand.
- **Credentials** for an MCP server owned by another team, rotating every 90 days, with nobody in operations aware of the dependency.
- A **pinned model version** whose deprecation date falls months after the project team leaves.
- A **feature flag or kill switch** that exists in code but is not documented.

### Dashboards are not runbooks

Dashboards show symptoms. A runbook tells the on-call engineer **when** to act (threshold), **what** to check first, **how** to mitigate, **how** to roll back and **who** to call. A package with dashboards, prompts and an evaluation set but no runbook blocks operations at the first incident.

### Rollback for AI changes

Rollback must cover more than code: the previous **prompt version**, the previous **model version** (still available until its retirement date), the previous **retrieval index** snapshot, and the previous **tool configuration**. Each should be linked to the evaluation results that justified it.

### Lifecycle phases

Discovery, design, handoff, monitoring, iteration. Handoff is not the end: monitoring feeds iteration, and each iteration goes through the same evaluation gates. The package should state who runs that loop.

## How the exam frames it

You get a handoff package or checklist as an artifact and a short scenario. The question asks which missing element would **block** the receiving team, or which documentation closes the gap. Distractors are items that are nice to have but do not block operations: marketing demos, history of discarded design options, roadmap ideas, UI colors, personal formatting preferences. Other distractors propose unsafe fixes: email the current credential, replace a scoped integration with a non-expiring admin credential, switch to a floating model alias so migrations "never need planning", or add a system prompt instruction instead of documentation.

## Decision framework

| Symptom in the package | Blocking gap | Documentation that closes it |
|---|---|---|
| Dashboards but no actions | No runbook | Alerts, thresholds, diagnosis steps, mitigation, rollback, contacts |
| Pinned model, no dates | Silent deprecation | Version, deprecation date, migration procedure with evaluation re-run, owner |
| Works in test, not in prod | Hidden quota | Rate-limit tier per environment, quota requests, 429 handling |
| Manual script known by one person | Undocumented process | Automated, scheduled job with documentation and owner |
| External MCP server | Hidden dependency | Owner team, credential rotation via secrets manager, failure mode |
| No volume assumptions | Capacity surprise | Expected volume, peaks, input distribution, cost per transaction |
| Nobody owns the evaluation set | Unsafe changes | Owner, cadence, release thresholds |

## Worked example

~~~
Handoff package - Claims Assistant v2
[x] Architecture diagram
[x] Prompts versioned in repo (v2.3)
[x] Evaluation set (620 cases) + script
[x] Dashboards: latency, cost, escalation rate
[x] Model: pinned to a dated model version
[ ] ...
Note: project team available for 2 weeks after go-live.
~~~

**Step 1 - Run the six-capability test.** Detect: dashboards exist but no thresholds. Diagnose: no decision tree. Mitigate: no fallback or kill switch documented. Roll back: prompts are versioned, but there is no procedure. Plan: the model is pinned, but there is no deprecation date or migration plan.

**Step 2 - Pick the blocking element the question asks about.** If the question is "what would block operations at the first incident", the answer is the **runbook** (thresholds, diagnosis, rollback to prompt v2.2 or the previous model version, escalation contacts). If the question is about the pinned model, the answer is the **deprecation date, migration procedure with evaluation re-run and owner**.

**Why the alternatives fail.** A product demo, the history of discarded options and a list of future features are useful context but do not let anyone operate the system. "The provider will upgrade the model automatically with no impact" is false comfort: a model change can alter behavior and must be validated.

## Exam traps

- **Dashboards without runbook** - observability without actions.
- **Silent deprecation** - pinned model with no date or migration plan.
- **Floating alias as a fix** - removes planned migrations but introduces uncontrolled behavioral drift.
- **Secrets by email** - insecure and does not document rotation.
- **Admin credential that never expires** - violates least privilege and widens exposure.
- **Prompt as documentation** - telling the model to warn users does not make a dependency operable.
- **Nice-to-have distractors** - demos, roadmap, discarded alternatives, cosmetic details.
- **"Out of warranty" thinking** - the receiving team inherits the problem anyway.

## Key terms

- **Runbook**: step-by-step operational procedure tied to alerts: detect, diagnose, mitigate, roll back, escalate.
- **Kill switch**: a documented mechanism to disable the AI path quickly and fall back to a safe mode.
- **Pinned model version**: a fixed, dated model identifier that does not change behavior until you migrate.
- **Deprecation calendar**: dates on which model versions are deprecated and retired.
- **Rate-limit tier / quota**: the request and token limits that apply per account or environment.
- **Hidden dependency**: an operational requirement that worked during the project only through an undocumented exception or person.

## Check yourself

- **Q:** The package has dashboards, versioned prompts and an evaluation set. What usually blocks operations? **A:** The runbook: thresholds, diagnosis, rollback to the previous prompt or model version, and escalation contacts.
- **Q:** The production account lacks the raised quota used in testing. Which document closes the gap? **A:** Rate-limit tier and quota per environment, the quota request, and 429 handling in the runbook.
- **Q:** Why is switching to a floating model alias a bad fix for an undocumented deprecation? **A:** It introduces uncontrolled behavioral drift; the fix is documenting the date, migration procedure with evaluation re-run and owner.
- **Q:** An MCP server owned by another team rotates credentials every 90 days. What must the handoff include? **A:** The dependency, its owner team, rotation through the secrets manager and the expected failure mode.`};

window.LSD[7] = `## What this domain covers

Domain 7, **Developer Productivity and Operational Enablement**, weighs **8%** of the scored items, about **5 of the 60 scored items**. It is the domain where the exam checks that you can take Claude Code and the Claude Agent SDK from one enthusiastic team to a whole organization **safely**: packaged, versioned, centrally governed where it matters, and with humans still accountable for the code that ships.

## Skills at a glance

| Skill | Typical scenario | What wins |
|---|---|---|
| Packaging and Distributing Claude Code Workflows | A workflow proven on one team must reach 40 teams, including unattended nightly jobs | A plugin in an internal marketplace, with mandatory controls in managed settings |
| Agent SDK and Claude Code Configuration | CI pipeline, developer laptops, subagents, hooks, permission modes | Least privilege: right permission mode, allow/deny rules, deterministic hooks, scoped subagent tools |
| Accountability for AI-Generated Code | AI-written PRs approved by AI reviewers; nobody owns an incident | A named human approver who understands the change, with AI review as support |

## How items are framed

Expect configuration artifacts: a {{settings.json}} excerpt, a hook definition, a subagent definition, a CI step running {{claude -p}}, or a description of a review process. The question asks which configuration satisfies stated safety and automation guardrails, which control should be central, or which control preserves human ownership.

## Mindset

Treat Claude Code like any other powerful automation in a regulated engineering organization. **Safety controls are enforced centrally and deterministically; preferences are left to teams.** Instructions in {{CLAUDE.md}} guide behavior but do not enforce anything. Permissions, hooks and managed settings enforce.

## Rules that win most items

> If a control must hold every time, especially when nobody is watching, it goes into managed settings or a deterministic hook, never only into CLAUDE.md or a prompt.

- Package workflows as **plugins** (commands, subagents, skills, hooks, MCP configuration) and distribute them through a **marketplace** with versions and staged rollout.
- **Managed settings** sit above every other settings level and cannot be overridden by projects or individuals.
- In CI there is no human to approve: use headless mode with an allowlist, and a mode that never waits for approval (for example {{dontAsk}} with explicit allow rules).
- {{bypassPermissions}} belongs only in isolated, disposable sandboxes or containers, never on laptops or shared runners with real credentials.
- Subagents get only the tools their role needs; a reviewer gets read-only tools.
- AI review complements human review; it never replaces the accountable human approver.`;

window.LS["Packaging and Distributing Claude Code Workflows"] = {d:7,
objective:"Evaluating how to package and distribute a Claude Code workflow proven on one team across an organization, including plugin contents (skills, hooks, subagents, commands, MCP configuration), marketplace, and managed settings, and deciding which controls are enforced centrally versus left to teams so the workflow stays safe when it runs unattended.",
md:`## Why it matters

A team that gets real value from Claude Code usually builds a bundle of customizations: slash commands for recurring tasks, a security-review subagent, a hook that blocks writes to production paths, and an MCP server for an internal system. Copying these files by hand into 40 repositories produces drift, silently removed controls and no way to roll out fixes. When the same workflow runs **unattended** (nightly jobs, CI), a removed control becomes an incident with nobody watching. This skill tests whether you can industrialize the workflow.

## Core concepts

### The building blocks of a Claude Code workflow

| Component | What it is | Where it usually lives |
|---|---|---|
| Slash commands | Reusable prompts invoked as /name | {{.claude/commands/}} or a plugin |
| Subagents | Specialized agents with their own system prompt, tools, model and isolated context | {{.claude/agents/}} or a plugin |
| Skills | Packaged capabilities (SKILL.md plus scripts and resources) loaded by progressive disclosure | {{.claude/skills/}} or a plugin |
| Hooks | Commands that run deterministically on lifecycle events (PreToolUse, PostToolUse, ...) | settings files or a plugin |
| MCP configuration | Connections to MCP servers | {{.mcp.json}}, settings or a plugin |
| CLAUDE.md | Instructions and conventions loaded as memory | repository, user or enterprise level |

### Plugins

A **plugin** bundles commands, subagents, skills, hooks and MCP server configuration into one versioned unit with a manifest. Installing the plugin gives a team the whole workflow consistently; updating the plugin updates everyone who installed that version line. (Exact directory layout and manifest fields: check current docs.)

### Marketplaces

A **marketplace** is a catalog of plugins, for example an internal Git repository listing approved plugins and their versions. Teams add the marketplace and install plugins from it. The organization can publish new versions, maintain changelogs and roll out to a **pilot group** before everyone. Managed settings can restrict which marketplaces and plugins are allowed, which limits supply-chain exposure (check current docs for the exact setting names).

### Settings levels and precedence

| Level | Typical location | Who controls it |
|---|---|---|
| Managed (enterprise policy) | System-level managed settings file deployed by IT | Organization; cannot be overridden |
| Command-line arguments | Flags for a single session | The person or pipeline launching it |
| Local project | {{.claude/settings.local.json}} (not committed) | Individual developer |
| Shared project | {{.claude/settings.json}} (committed) | Team, via code review |
| User | {{~/.claude/settings.json}} | Individual developer |

Precedence runs from top to bottom: **managed > command line > local project > shared project > user**. A control placed in the shared project file can therefore be overridden by a developer's local file. Only managed settings are guaranteed to apply.

### Central versus team-level controls

Centralize what protects the organization when nobody is watching:

- Deny rules for secrets ({{.env}}, credential files, key stores).
- Hooks that block destructive operations or writes to production paths.
- The list of approved MCP servers and marketplaces.
- Disabling {{bypassPermissions}} outside sandboxes.
- Telemetry and audit settings required by policy.

Leave to teams what only affects productivity:

- Their own slash commands and style conventions.
- Model choice for interactive exploration (within approved models).
- Commit-message format and local workflow preferences.

### Change management for shared workflows

Treat the plugin like a product: semantic versions, changelog, pilot rollout, ability to pin a version and roll back. Auto-updating everyone from the main branch propagates regressions to the whole organization at once; per-team forks fragment the standard; freezing forever leaves teams with an obsolete workflow.

## How the exam frames it

Typical stems: "The platform team wants to extend the workflow to 40 teams, including unattended nightly jobs. How should they distribute it?" or "Which two controls must be enforced centrally?" or "A developer disabled the hook in settings.local.json and a job wrote to production. What prevents a recurrence?". The winner combines a **plugin + marketplace** for distribution with **managed settings** for mandatory controls.

## Decision framework

| Need | Mechanism |
|---|---|
| Distribute the same workflow to many teams | Plugin in an internal marketplace |
| A control nobody may override | Managed settings |
| A team convention | Shared project settings or CLAUDE.md |
| A personal preference | User or local project settings |
| Deterministic block of an action | PreToolUse hook (enforced centrally if mandatory) |
| Safe rollout of a new version | Versioned release, pilot group, changelog, rollback path |
| Limit third-party code and tools | Managed allowlist of marketplaces and MCP servers |

## Worked example

~~~
Platform team proposal
- Wiki page: "copy these 5 commands, the security-review subagent,
  hooks.json and .mcp.json into your repo"
- Hook blocks writes to /infra/prod (in .claude/settings.json)
- Nightly unattended job runs the workflow on every repository
~~~

**Step 1 - Identify the distribution problem.** Manual copies drift and can be edited or removed per repository.

**Step 2 - Identify the control problem.** The production-protection hook sits in shared project settings, which a local file can override. In unattended runs, nobody would notice.

**Step 3 - Choose the design.** Package commands, subagent, hooks and MCP configuration as a plugin published in an internal marketplace with versions and a pilot group. Enforce the production hook, secret deny rules and the approved MCP server list through managed settings. Leave team-specific commands to teams.

**Why the alternatives fail.** A CLAUDE.md line ("never modify /infra/prod") is guidance, not enforcement. A giant shared CLAUDE.md repository does not package hooks or MCP configuration and enforces nothing. Moving the hook to user settings lowers its precedence and lets each user edit it.

## Exam traps

- **Prompt as guarantee** - relying on CLAUDE.md instructions for mandatory controls.
- **Overridable control** - putting a mandatory hook in project or user settings.
- **Controls left to teams** - letting each team decide on secrets access or approved MCP servers.
- **Big-bang rollout** - auto-updating everyone from main.
- **Fork per team** - fragments the standard and multiplies maintenance.
- **Code review of local files** - settings.local.json is not committed, so review never sees it.

## Key terms

- **Plugin**: a versioned bundle of commands, subagents, skills, hooks and MCP configuration.
- **Marketplace**: a catalog from which plugins are discovered, installed and updated.
- **Managed settings**: organization-level policy at the top of the precedence order; cannot be overridden.
- **Unattended run**: execution with no human available to approve or notice problems (nightly jobs, CI).
- **Staged rollout**: releasing a new version to a pilot group before the whole organization.

## Check yourself

- **Q:** Where must a hook that protects production live if it must hold for every team and every unattended job? **A:** In managed settings (optionally delivered with the plugin, but enforced centrally).
- **Q:** Name two controls to centralize and one to leave to teams. **A:** Central: secret deny rules, approved MCP servers/marketplaces (also destructive-command hooks). Teams: their own slash commands or commit-message format.
- **Q:** A plugin update broke several teams at once. Which practice prevents it? **A:** Versioned releases with changelog and a pilot group before general rollout.
- **Q:** Why does a hook in .claude/settings.json not guarantee protection? **A:** A developer's settings.local.json has higher precedence and can override it.`};

window.LS["Agent SDK and Claude Code Configuration"] = {d:7,
objective:"Configuring the Claude Agent SDK or Claude Code (permission modes such as default, acceptEdits, plan, auto, dontAsk, and bypassPermissions; hooks; subagent definitions; headless or CI operation) to support a team workflow within stated safety and automation guardrails.",
md:`## Why it matters

The same agent can be safe or dangerous depending on configuration. A CI job that waits for an approval nobody will give never finishes; a laptop running with every permission bypassed can push to production or read credentials; a reviewer subagent with write access may "fix" the code it was supposed to review. This skill tests whether you can choose the configuration that meets both the automation goal and the safety guardrail stated in the scenario.

## Core concepts

### Permission modes

| Mode | Behavior | Appropriate for |
|---|---|---|
| default | Asks for approval when a tool is used for the first time or is sensitive | Interactive work where a human watches |
| acceptEdits | Auto-approves file edits; other actions (for example shell commands) still follow the rules | Developers who want fewer interruptions without opening shell execution |
| plan | Read-only: explores and proposes a plan, makes no changes | Reviewing an approach before touching files |
| auto | Approvals decided automatically by a safety classifier (check current docs for availability and details) | Long interactive tasks with lower interruption, within guardrails |
| dontAsk | Never prompts; anything not pre-approved by allow rules is denied | CI and other unattended runs with an explicit allowlist |
| bypassPermissions | Skips permission checks entirely | Only isolated, disposable sandboxes or containers with no real credentials |

Managed settings can disable bypass mode for the whole organization (check current docs for the setting name).

### Permission rules

Settings contain {{permissions}} with **allow**, **ask** and **deny** lists. Rules target tools and patterns, for example allowing {{Bash(npm run test:*)}}, asking for {{Bash(git push:*)}} and denying {{Read(./.env)}}. Deny rules win over allow rules. A good CI configuration is an explicit allowlist (edit files, run lint and tests) with everything else denied.

### Hooks: deterministic enforcement

Hooks run your own commands on lifecycle events:

| Event | Typical use |
|---|---|
| PreToolUse | Inspect a pending tool call and **block** it deterministically (for example rm -rf, force push, writes to production paths) |
| PostToolUse | Run formatters, linters or tests after edits; log actions |
| UserPromptSubmit | Validate or enrich prompts; block prompts containing secrets |
| Stop / SubagentStop | Check completion criteria, record results |
| SessionStart | Load context, check environment |
| Notification, PreCompact, SessionEnd | Alerts, housekeeping (check current docs) |

A PreToolUse hook can deny a call (for example by exiting with a blocking code or returning a deny decision), and the model cannot talk its way around it. That is the difference between a hook and a CLAUDE.md instruction.

### Subagent definitions

A subagent has its own system prompt, its own **tool list**, optionally its own model, and an **isolated context window**; the orchestrator sees only what it returns. Least privilege is applied in the definition: a code-review subagent gets read-only tools (Read, Grep, Glob), not Write or Bash. If a subagent inherits all tools, a prompt instruction "do not modify files" is not a control.

~~~
---
name: security-reviewer
description: Reviews diffs for security issues. Read-only.
tools: Read, Grep, Glob
model: sonnet
---
You review code for injection, secrets and authz flaws.
Report findings as a list with file, line and severity.
~~~

### Headless and CI operation

{{claude -p "prompt"}} runs non-interactively. Useful options include an output format (text, json, stream-json), the allowed tools, the permission mode and a maximum number of turns (check current docs for exact flags). In CI:

- Run in an **ephemeral container** with a minimal, scoped credential (for example a token that can comment on PRs but not push to protected branches).
- Use an **allowlist** and a mode that never waits for approval.
- Keep secrets out of reach with deny rules; do not mount production credentials.
- Use the official GitHub Actions integration or your CI runner; outputs (comments, patches) go through normal review.

### Agent SDK specifics

The Claude Agent SDK exposes the same building blocks programmatically: allowed tools, permission mode, a permission callback to approve or deny each tool call in code, hooks, subagent definitions and MCP servers. Whether filesystem settings and CLAUDE.md are loaded depends on configuration (check current docs). For production agents, prefer explicit configuration in code over implicit local files.

### Choosing for the scenario

- Developers complain about constant approvals: acceptEdits plus a PreToolUse hook that blocks destructive commands.
- Tech lead wants to approve the approach first: plan mode, approve, then switch to acceptEdits or default.
- CI must never block and may only edit files and run lint/tests: headless with dontAsk and an explicit allowlist.
- Reviewer subagent modified code: restrict its tools to read-only.

## How the exam frames it

Stems describe a team workflow with an automation goal and a guardrail, sometimes with a settings or subagent excerpt. You choose the configuration. Distractors: default mode in CI (blocks forever), bypassPermissions on a shared runner or laptop, plan mode for a task that must edit files, removing deny rules to reduce friction, or a CLAUDE.md line instead of a hook.

## Decision framework

| Goal and guardrail | Configuration |
|---|---|
| Unattended, limited actions | Headless, dontAsk, explicit allow rules, scoped credentials |
| Fewer interruptions, no destructive commands | acceptEdits + PreToolUse blocking hook |
| Review approach before changes | plan, then acceptEdits/default |
| Fully autonomous experimentation | bypassPermissions only inside an isolated container without real secrets |
| Reviewer must not change code | Subagent with read-only tools |
| Rule must hold even if the model disagrees | Hook or deny rule, not instructions |

## Worked example

~~~
CI step (proposed)
  run: claude -p "Fix lint errors in this PR" --permission-mode default
  env: ANTHROPIC_API_KEY, DEPLOY_TOKEN (prod), GITHUB_TOKEN (write)
Requirements: never block; only edit files and run lint/tests.
~~~

**Step 1 - Check automation.** Default mode asks for approval; in CI nobody answers, so the job hangs.

**Step 2 - Check least privilege.** The production deploy token is exposed, and nothing restricts which commands may run.

**Step 3 - Choose.** Headless with dontAsk, allow rules limited to file edits and the lint and test commands, deny rules for secret files, remove the deploy token, and scope the GitHub token to commenting or pushing to the PR branch only.

**Why the alternatives fail.** bypassPermissions on a runner with secrets removes every control. Plan mode cannot edit files. Leaving default mode blocks the pipeline.

## Exam traps

- **bypassPermissions on dev laptops or shared runners** - real credentials plus no checks.
- **Default mode in CI** - waits for approvals that never come.
- **Plan mode for execution** - read-only cannot complete the task.
- **Prompt as guarantee** - "never force push" in CLAUDE.md instead of a hook.
- **Inherited tools** - subagents with more tools than their role needs.
- **Reactive fixes** - auto-reverting changes after the fact instead of removing the capability.
- **Removing deny rules for speed** - trades a small convenience for real risk.

## Key terms

- **Permission mode**: the policy that decides whether tool calls are asked, auto-approved or denied.
- **Allow / ask / deny rules**: pattern-based permissions; deny takes precedence.
- **Hook**: a deterministic command run on a lifecycle event; PreToolUse can block a tool call.
- **Subagent**: a specialized agent with its own prompt, tools, model and isolated context.
- **Headless mode**: non-interactive execution ({{claude -p}}) for scripts and CI.
- **Ephemeral container**: a disposable, isolated environment destroyed after the run.

## Check yourself

- **Q:** CI must never block and only edit files and run lint/tests. Configuration? **A:** Headless with dontAsk and allow rules limited to edits and those commands, with scoped credentials.
- **Q:** Developers want fewer prompts but rm -rf and force push must be impossible. **A:** acceptEdits plus a PreToolUse hook that blocks those commands.
- **Q:** When is bypassPermissions acceptable? **A:** Only in an isolated, disposable sandbox or container without real credentials.
- **Q:** A review subagent edited the code it reviewed. Fix? **A:** Define it with read-only tools (Read, Grep, Glob).`};

window.LS["Accountability for AI-Generated Code"] = {d:7,
objective:"Analyzing the review and accountability process of a team adopting AI-assisted development, and identifying the control that preserves human ownership of AI-generated code.",
md:`## Why it matters

AI-assisted development multiplies output. Without the right controls it also dilutes ownership: large diffs accepted without understanding, AI reviewers approving AI authors, and incidents where nobody can say who was responsible for a change. Regulators, auditors and incident reviews all expect a **named human** who understood and approved each change. This skill tests whether you can identify the control that keeps that ownership intact while preserving the productivity gain.

## Core concepts

### The accountable human

The person who submits AI-assisted code is its **author** and is responsible for it, exactly as if they had typed it. A second person, ideally a code owner for the affected area, approves it. Neither role can be delegated to a model. AI review tools add value (catching defects, enforcing style, spotting security issues) but are **support**, not the approval gate.

### Controls that preserve ownership

| Control | What it protects |
|---|---|
| Branch protection requiring approval from a human code owner | No change merges without an accountable person |
| Author explains design and tests in the PR | The author understands what they submit |
| Limits on PR size | Reviews stay effective; 2,000-line diffs get rubber-stamped |
| Unchanged CI gates (tests, security scans) for AI code | No exception path for generated code |
| Shared review standards in version-controlled config (CLAUDE.md, review checklist, settings) | Consistent criteria for humans and AI across teams |
| Provenance in PR metadata (AI-assisted flag, approver identity) retained in version control | Audit evidence of assistance and human approval |

### Anti-patterns

- **AI reviewing AI as the only gate.** Adding more AI reviewers does not create an accountable human.
- **Auto-merge when tests pass.** Removes the human decision entirely.
- **Removing attribution** so reviewers are "not biased". Destroys the traceability that accountability needs.
- **Exempting generated code** from review because "the model is good".
- **Self-attestation.** A comment such as "reviewed" written by the model is not evidence of human review.
- **Volume KPIs.** Measuring lines generated rewards quantity over quality and ownership.
- **Banning the tool.** Throws away the benefit instead of controlling the risk.

### Shared standards as code

Conventions belong in version-controlled project configuration so they apply equally to people and to Claude: CLAUDE.md with architecture rules and conventions, a review checklist, shared settings with deny rules. Because they are versioned, changes to the standards are themselves reviewed and auditable.

### Audit evidence

For regulated environments, evidence must be systematic, centralized and retained: PR metadata recording AI assistance, the identity of the human approver, links to CI results, all kept in the version-control platform. Session transcripts stored on individual laptops are scattered and easy to lose or alter; notification emails do not link a change to an approver.

### Skills of reviewers

Teams adopting AI assistance should train reviewers to read for intent and edge cases, ask authors to explain non-obvious changes, and reject changes the author cannot explain. Junior developers in particular should not accept diffs they do not understand.

## How the exam frames it

You read a short description of a team's process and an incident or audit requirement. The question asks for the control that preserves human ownership, or for two controls that scale AI-assisted development responsibly. The winner nearly always involves a **human approver who is accountable** and **reviewable, versioned standards or provenance**. Distractors offer more AI, less review, auto-merge, labels without consequences, or bans.

## Decision framework

| Situation | Control that wins |
|---|---|
| AI PRs approved by an AI reviewer; incident with no owner | Mandatory approval by a human code owner; AI review as support |
| Huge diffs accepted without understanding | PR size limits, author explains design and tests, human review by someone who understands |
| Inconsistent review criteria across teams | Shared standards in version-controlled config |
| Auditors need proof of assistance and approver | PR metadata with AI-assisted flag and mandatory human approval, retained centrally |
| Pressure to go faster | Keep the gates; reduce friction elsewhere (smaller PRs, better tests) |

## Worked example

~~~
Team process after adopting Claude Code
1. Claude writes the change from a ticket
2. AI reviewer bot comments and approves
3. Auto-merge when CI is green
Incident: a pricing bug reached production; post-mortem could not
identify who approved the change.
~~~

**Step 1 - Find the missing control.** No human is accountable at any step: AI authors, AI approves, automation merges.

**Step 2 - Choose the control.** Branch protection requiring approval from a human code owner for the pricing module, the submitting developer named as author and required to describe design and tests, AI review kept as an assistant, provenance recorded in PR metadata.

**Why the alternatives fail.** A second AI reviewer from a different model still leaves nobody accountable. Banning AI removes the benefit. Labeling PRs "AI-generated" informs but changes nothing. Requiring the top model tier does not replace review.

## Exam traps

- **AI reviewing AI** - more automated reviewers, still no accountable human.
- **Auto-merge** - removes the human decision.
- **Self-attestation** - the model claiming it reviewed the code.
- **Label without control** - tagging PRs as AI-generated and merging anyway.
- **Bigger model** - quality of the generator does not replace accountability.
- **Ban the tool** - controls the risk by discarding the value.

## Key terms

- **Code owner**: a person or group designated as responsible for reviewing changes to a part of the codebase.
- **Branch protection**: repository rules that block merges until required checks and approvals pass.
- **Provenance**: recorded information about how a change was produced and who approved it.
- **Accountable author**: the human who submits a change and answers for it, regardless of how it was written.
- **Version-controlled standards**: conventions and rules stored in the repository so they are shared, reviewed and auditable.

## Check yourself

- **Q:** AI writes PRs and an AI bot approves them. Which control preserves ownership? **A:** Mandatory approval by an accountable human code owner, with AI review as support.
- **Q:** Juniors accept huge AI diffs they do not understand. Control that targets the cause? **A:** Limit PR size and require the author to explain design and tests, reviewed by someone who understands the change.
- **Q:** Auditors want to know, per change, whether AI assisted and who approved. Evidence? **A:** PR metadata with AI-assistance flag and mandatory human approval, retained in version control.
- **Q:** Which two controls scale AI-assisted development responsibly? **A:** Branch protection requiring a human code owner, and shared review standards in version-controlled configuration.`};
