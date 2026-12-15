# Domain 6: Stakeholder Communication and Lifecycle Management (7%)

Few items, very predictable: impossible SLA commitments, ADRs that hide risk and incomplete handoff packages.

## Domain overview

### What this domain covers

Domain 6, **Stakeholder Communication and Lifecycle Management**, weighs **7%** of the scored items in guide v1.1. That is roughly **4 of the 60 scored items**. It was 14% in v1.0, so the domain is now smaller, but it is also very predictable. All three skills ask you to review a written artifact produced by someone else (discovery notes, a draft SLA, an architecture decision record, a handoff package) and find the one gap that would hurt the project.

### Skills at a glance

| Skill | Artifact you review | What you must find |
|---|---|---|
| Unsupportable Commitments in Requirements and SLAs | Discovery notes, draft SLA, contract clause | A promise the Claude architecture cannot keep, and the clarification or architectural change that fixes it |
| Architecture Decision Records | Draft ADR | A stakeholder constraint the ADR ignores, and the revision that makes the trade-off and residual risk explicit |
| Operational Handoff Completeness | Handoff package, runbook, checklist | The missing assumption, dependency or runbook element that would block the receiving team |

### How items are framed

Items are scenario-based. A typical stem gives you a short artifact, names one or more stakeholders (legal, finance, security, operations, an executive sponsor) and asks for the **best** revision or the **missing** element. The distractors are usually responses that sound cooperative but are not: accept the promise and hope, refuse the project entirely, add an instruction to the system prompt, upgrade to a bigger model, or postpone the problem to "after go-live".

### Mindset

Think like the architect who must still be accountable six months after launch. You translate business intent into commitments that are **measurable**, **achievable with evidence** and **operable by another team**. You never promise certainty about model behavior, you never hide a constraint to get a decision approved, and you never hand over a system that only its builders can run.

### Rules that win most items

> A probabilistic system gets measured commitments, not guarantees: metric, evaluation set, target, segment, escalation path and production measurement.

- Replace "always", "never", "100%" and "zero errors" with measured performance on a representative evaluation set plus a defined path for failures.
- An ADR must name the stakeholder constraint, show the alternatives, state the trade-off and declare the residual risk in measured language.
- A handoff package is complete only when the receiving team can detect, diagnose, mitigate and roll back an incident without calling the project team.
- Hidden dependencies (quotas, credentials, manual scripts, pinned model versions, MCP servers owned by others) are the most common blocking gap.
- Postponing a known constraint, minimizing it with reassuring language, or deleting the sentence that raises it is always wrong.

## Skill 6.1: Unsupportable Commitments in Requirements and SLAs

**Domain 6: Stakeholder Communication and Lifecycle Management (7% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Identifying a commitment in discovery notes or a draft SLA that the proposed Claude architecture cannot meet, and specifying the requirement clarification or architectural change that resolves it.

**One-minute summary**

- Signals: 100% accuracy, absolute determinism, zero hallucinations, latency impossible for the chosen model.
- Restate as measured accuracy on an evaluation set, per segment.
- Define escalation for failure cases (human review).
- Agree how it will be measured in production.

> Decision rule: Never promise certainty about a probabilistic system: measure it and define what happens when it fails.

Common traps: Accepting the number without evidence; Promising a bigger model without testing it.

#### Why it matters

Most failed AI projects do not fail because the model is weak. They fail because someone signed a promise that the architecture could never keep: perfect accuracy, identical answers, instant analysis of huge documents, or "real-time" knowledge of data that is indexed once a week. Once that promise is in a contract, every normal behavior of a probabilistic system becomes a breach. The architect's job is to catch these commitments during discovery or SLA drafting and convert them into something measurable and achievable, or to change the architecture so that the promise becomes realistic.

#### Core concepts

#### Structured discovery starts from outcomes

Good discovery captures the **business outcome** first (claims resolved per agent hour, contracts reviewed per week, time to first response), then the **success criteria** that prove the outcome, then the **constraints** (latency, cost ceiling, data residency, regulatory obligations), and only then the solution. Every success criterion should answer four questions: what is measured, on which data, against which target, and who signs off. A commitment that cannot answer those questions is not yet a requirement; it is a wish.

#### Why probabilistic systems change what can be promised

A Claude-based system produces outputs from a probability distribution. Even with careful prompting, retrieval and validation, three properties follow:

- **Non-zero error rate.** Accuracy can be raised and contained, but never proven to be 100% across an open-ended input space.
- **Non-identical outputs.** Repeated runs can vary in wording. Consistency of **content** (same facts, same classification, same decision) can be measured and engineered; word-for-word identity across runs should not be promised.
- **Distribution sensitivity.** Performance measured on one input distribution (typed invoices, English emails) does not transfer automatically to another (handwritten invoices, mixed languages).

A deployed model also does not improve from the traffic it serves, so "it will get better with use" is not a basis for a commitment. Improvement comes from deliberate changes (prompts, retrieval, model version) that are evaluated before release.

#### Anatomy of a supportable SLA for a Claude system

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

#### Red flags in discovery notes and draft SLAs

- "Never", "always", "zero errors", "100% of cases".
- "The same answer every time, word for word."
- A hard latency maximum for work that requires reading long documents or extended reasoning (for example 1 second for a full risk analysis of a 200-page contract).
- "Knows changes the moment they are approved" for a RAG system with no defined re-indexing process.
- A data-residency requirement combined with "always use the newest features the day they launch". Cloud marketplace surfaces keep data inside the customer boundary but can lag the first-party API in feature availability.
- An accuracy figure that is higher than anything the evaluation has shown, or a single global figure for a task whose segments behave very differently.
- A recall promise (catch 100% of fraud) that ignores the precision trade-off.

#### Two ways to resolve an unsupportable commitment

1. **Requirement clarification.** Rewrite the commitment into a supportable form: measured accuracy on a named evaluation set, a per-segment target, latency as a percentile, a freshness window ("policy changes searchable within 24 hours of publication"), a defined escalation path for the error residual, and an agreed production measurement method.
2. **Architectural change.** Change the design so the original intent can be met: asynchronous processing with notification instead of synchronous response, human review for the high-risk segment, a re-indexing pipeline with a freshness SLA, deterministic code for steps that must be exact (calculations, routing rules), fallback routing for availability, a deployment surface that satisfies residency.

Often the best answer combines both: clarify the metric and add the control that contains the residual error.

#### Expectation alignment with evidence

When a sponsor asks for a number the evidence does not support (99.9% when the evaluation shows 96.4%), the architect presents the measured results **broken down by segment**, shows where errors concentrate, proposes a target per segment with a human-review path for the weak segment, and agrees how accuracy will be measured in production. You neither accept the number nor refuse any SLA.

#### How the exam frames it

Expect a short artifact (a requirement line, an SLA clause, discovery notes) and a question such as "Which commitment cannot be supported?" or "What is the best response?". In multi-response items you may need to pick the two commitments that are unsupportable among several that are perfectly feasible (multilingual answers, citing sources and deterministic routing rules are feasible). The winning option almost always contains a **measurable criterion** plus a **containment mechanism** for failures.

#### Decision framework

| Commitment you see | Why it is unsupportable | Supportable replacement |
|---|---|---|
| Zero errors / 100% accuracy | Probabilistic system, open input space | Measured accuracy on an evaluation set, per segment, plus human escalation |
| Identical wording every run | Outputs vary across runs | Content consistency measured in evaluation; structured output for fields |
| 1 s for deep analysis of long documents | Reading and reasoning take time | Async job with p95 delivery SLA, or synchronous only for narrow queries |
| Real-time knowledge of new documents | RAG only knows what is indexed | Re-indexing pipeline with a freshness window |
| 100% recall on fraud | Recall and precision trade off | Agreed operating threshold from the measured curve, human review of borderline cases |
| Residency plus day-one features | Marketplace surfaces can lag | Accept feature lag, or relax one requirement explicitly |
| Availability above the dependency chain | Composite availability is bounded | Fallback routing, queueing, graceful degradation |

#### Worked example

A logistics company is drafting the SLA for a customs-document extraction service built on Claude.

```
Draft SLA - Customs Extraction Service
4.1 The service will extract all 38 fields with 99.9% accuracy.
4.2 Results are returned within 2 seconds of upload.
4.3 Service availability: 99.99% monthly.
Evaluation summary (800 docs): typed 97.8% field accuracy,
scanned/handwritten 88.1%; p95 latency 6.2 s (multi-page docs).
```

**Step 1 - Compare each clause with the evidence.** 4.1 asks for 99.9% but the evaluation shows 97.8% on typed and 88.1% on handwritten documents. 4.2 asks for 2 s but p95 is 6.2 s on multi-page documents. 4.3 asks for 99.99%, which exceeds what a single upstream model endpoint plus your own service can guarantee.

**Step 2 - Decide clarification or architecture for each.** For 4.1, clarify: per-type targets (for example 97% typed) with mandatory human review of handwritten documents, measured on a versioned gold set. For 4.2, change the architecture or the commitment: asynchronous processing with a notification and a p95 delivery target, keeping synchronous responses only for single-page documents. For 4.3, either lower the target to what the dependency chain supports or add fallback routing and queueing, and state the availability as composite.

**Step 3 - Agree production measurement.** Weekly sampled human review, reported per document type.

**Why the alternatives fail.** Signing as drafted moves the breach to production. Instructing the model in the system prompt to be "100% accurate" changes nothing. Switching to the largest model without measuring may raise cost and latency while still missing 99.9%. Refusing any SLA damages the relationship and is not what the role requires.

#### Exam traps

- **Promising certainty** - accepting "never wrong" because the model is strong. Wins instead: measured accuracy plus escalation.
- **Prompt as guarantee** - adding "never make mistakes" to the system prompt. A prompt cannot turn probability into a guarantee.
- **Bigger model fix** - "use the most capable model and keep the clause". No model guarantees 100%, and latency may get worse.
- **Caching as magic** - prompt caching reduces the cost and latency of a repeated prefix; it does not remove generation or reasoning time.
- **Refuse everything** - rejecting the project because LLMs are non-deterministic. The problem is the commitment, not the project.
- **Comply with the letter** - lowering a fraud threshold until everything is flagged to reach 100% recall destroys precision and usefulness.
- **The model learns from use** - inference traffic does not retrain the deployed model.

#### Key terms

- **Success criterion**: a measurable condition, on named data with a target and an owner, that proves a business outcome.
- **Evaluation set (gold set)**: a representative, versioned set of labeled cases used to measure performance before and after changes.
- **Per-segment target**: a separate target for a slice of inputs whose risk or difficulty differs.
- **Latency percentile (p95)**: the latency below which 95% of requests complete; the supportable way to express speed.
- **Composite availability**: the availability of a system given all of its dependencies, roughly the product of their availabilities.
- **Escalation path**: the defined route for cases the system should not or cannot handle, usually to a human queue.
- **Freshness window**: the maximum time between a source change and its availability to the system.

#### Check yourself

- **Q:** A client wants "the same answer word for word every time". What do you propose? **A:** Measured content consistency on an evaluation set, with structured output for fields that must be stable; word-for-word identity is not promised.
- **Q:** The evaluation shows 96% overall but 81% on one document type, and the contract asks for 95%. **A:** Report per type, set per-type targets, add human review for the weak type, and agree production measurement.
- **Q:** Why is "1 second for a full analysis of 200 pages" unsupportable even with prompt caching? **A:** Caching cuts prefix cost and latency but not the time to generate and reason; the fix is an async pattern or narrower synchronous scope.
- **Q:** Which two commitments in an HR-policy RAG assistant are typically unsupportable: bilingual answers, verbatim-identical answers, cited sources, same-day policy knowledge without re-indexing, routing dismissal questions to HR? **A:** Verbatim-identical answers and same-day knowledge without a re-indexing process.

## Skill 6.2: Architecture Decision Records

**Domain 6: Stakeholder Communication and Lifecycle Management (7% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating a draft architecture decision record against a stakeholder constraint it fails to address, and selecting the revision that makes the trade-off and its residual risk explicit without overstating certainty about model behavior.

**One-minute summary**

- An ADR has context, decision, alternatives, consequences and residual risk.
- Name the stakeholder constraint and how the decision treats it.
- Measured language: observed in the eval, not guaranteed.
- Include review triggers.

> Decision rule: A good ADR names the trade-off and residual risk with evidence, without promising behavior.

Common traps: 'The model will never do X'; Omitting rejected alternatives.

#### Why it matters

An architecture decision record (ADR) is how an architect makes a decision reviewable, auditable and reversible. In Claude solutions the most consequential decisions (deployment surface, model tier, retrieval architecture, human review placement) carry trade-offs that security, legal, finance and operations must accept knowingly. An ADR that ignores a stakeholder constraint, or that describes model behavior with false certainty, creates two risks at once: a wrong decision, and stakeholders who approved it without understanding what they accepted.

#### Core concepts

#### Anatomy of a good ADR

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

#### Stakeholder constraints an ADR must address

- **Security / data**: "customer data must stay within our cloud tenant", "no third-party processing of PII".
- **Legal / compliance**: explainability of adverse decisions, audit trails, retention limits.
- **Finance**: monthly spend ceiling, cost per transaction.
- **Operations**: who runs the agent runtime, on-call ownership, change windows.
- **Product**: feature availability, latency targets, languages.

If the draft decision conflicts with one of these, a cosmetic fix (adding an alternatives section, a sentence saying "risk is low") is not enough. The decision itself must be re-evaluated against the constraint, and the record must show the resulting trade-off.

#### Writing about model behavior without overstating certainty

The guide specifically tests this. Compare:

| Overstated | Measured |
|---|---|
| "The model will always refuse out-of-scope requests." | "An input classifier and scoped system prompt reduced out-of-scope responses to 0.4% on the 600-case evaluation set; residual cases are caught by an output filter and logged for review." |
| "Claude explains its reasoning, so explainability is guaranteed." | "Claude recommends with cited factors; a credit analyst makes and justifies the adverse decision. Risk: a generated explanation may not faithfully reflect the model's internal process." |
| "No hallucinations are expected in production." | "Groundedness measured at 98.1%; answers without a supporting citation are blocked and escalated." |

Measured language names the **control**, the **evidence** (metric and evaluation set), the **residual risk** and its **mitigation**. It is honest without being alarming.

#### Making the trade-off explicit

Every meaningful Claude decision trades something:

- **Cloud marketplace surface** (Amazon Bedrock, Google Vertex AI, Microsoft Foundry): satisfies residency inside the customer boundary; costs feature lag versus the first-party API and ownership of the agent runtime and session state.
- **Anthropic API with Claude Managed Agents**: newest features and no runtime to operate; data custody and processing location are governed by Anthropic's terms rather than the customer's own cloud boundary.
- **Top model tier everywhere**: higher quality ceiling; higher cost and latency, may break a finance ceiling.
- **Smaller tier with escalation**: lower cost; needs evaluation evidence that quality meets the floor and a routing rule for hard cases.

A good ADR states the trade-off in numbers where possible (projected monthly cost, measured accuracy delta, expected feature lag) and states who accepted it.

#### Review triggers keep the ADR alive

AI decisions age quickly. Useful triggers: announced deprecation of the pinned model, cost exceeding a threshold for two consecutive months, an evaluation regression beyond an agreed tolerance, a new data-handling obligation, or availability of a required feature on the chosen surface.

#### How the exam frames it

You get a draft ADR (often with an empty "Alternatives" line or a reassuring "Consequences" line) and a stakeholder constraint recorded elsewhere in the scenario. The question asks for the **best revision**. The winner re-evaluates the decision against the constraint, documents the trade-off and the residual risk, and uses measured rather than absolute language. Distractors: add alternatives but keep the conflicting decision, minimize the risk with a reassuring claim, delete the uncomfortable sentence, escalate and leave the ADR unchanged, or declare the constraint out of scope.

#### Decision framework

| Defect in the draft ADR | Best revision |
|---|---|
| Decision conflicts with a binding constraint | Re-evaluate the decision against the constraint; document the new trade-off and residual risk |
| Constraint missing from context | Add it with its owner and show how the decision addresses it |
| Absolute claims about model behavior | Replace with control + measured evidence + residual risk + mitigation |
| No alternatives | Add real alternatives with reasons for rejection (not enough alone if the decision is wrong) |
| Cost or latency ignored | Add projections, compare with an option that meets the ceiling, decide with evidence |
| No review triggers | Add deprecation, cost, regression and regulatory triggers |

#### Worked example

```
ADR-031: Model tier for the claims-triage assistant
Status: Proposed
Context: 120,000 claims/month; triage into 9 categories.
Decision: Use the top model tier for all requests.
Consequences: Highest quality. The model will never misroute
an urgent claim.
Alternatives: none
(Finance constraint in discovery notes: max 18,000 USD/month)
```

**Step 1 - Find the ignored constraint.** Finance capped spend at 18,000 USD per month. The ADR does not mention cost at all.

**Step 2 - Find the overstated certainty.** "Will never misroute an urgent claim" is an absolute claim about model behavior.

**Step 3 - Choose the revision.** Add the cost projection for the top tier, compare it with a smaller tier evaluated on the same 9-category gold set, record the decision with its evidence (for example, a smaller tier meets the accuracy floor and fits the ceiling, with deterministic escalation of any claim flagged urgent to a human), and rewrite the consequence as "urgent-claim recall measured at 99.2% on the evaluation set; all claims classified urgent or low-confidence go to the human urgent queue". Add review triggers: spend above 16,000 USD for two months, evaluation regression above 1 point, deprecation notice.

**Why the alternatives fail.** "Review cost in six months" postpones a breach that happens in month three. "Switch to the cheapest model" decides without evidence. "Cost is out of scope for a technical ADR" is wrong because cost is an architectural constraint.

#### Exam traps

- **Ignored constraint** - polishing the ADR while the decision still violates a recorded stakeholder constraint.
- **Promising certainty** - "always", "never", "guaranteed" about model behavior.
- **Hiding the risk** - deleting the sentence that raises doubt so the ADR gets approved; stakeholders must accept residual risk knowingly.
- **Cosmetic completeness** - adding an alternatives list does not fix a wrong decision.
- **Deferral** - "will be addressed in operation" for a known legal or security constraint.
- **Escalate and freeze** - escalation may be needed, but the ADR must still reflect the known constraint.
- **Exposing raw reasoning as explanation** - showing the model's internal reasoning to a customer is not a valid justification of an adverse decision.

#### Key terms

- **ADR**: a short record of one architectural decision, its context, alternatives, consequences and status.
- **Binding constraint**: a requirement that eliminates options regardless of their other merits.
- **Residual risk**: the risk remaining after controls are applied, stated with likelihood, impact and mitigation.
- **Review trigger**: a predefined condition that reopens a decision.
- **Measured language**: describing behavior through controls and evaluation evidence rather than guarantees.
- **Faithfulness**: whether a generated explanation actually reflects how a decision was reached.

#### Check yourself

- **Q:** Security requires processing inside the company's Azure tenant; the ADR chooses the Anthropic API with Managed Agents. Best revision? **A:** Re-evaluate with Microsoft Foundry in the tenant and document the trade-off (feature lag, owning the runtime) and residual risk.
- **Q:** How should "the model will always reject out-of-scope requests" be rewritten? **A:** Name the controls, the measured out-of-scope rate on the evaluation set and the mitigation for the residual.
- **Q:** Is adding an "Alternatives considered" section enough when the decision violates a constraint? **A:** No; the decision itself must be reconsidered.
- **Q:** Name three useful review triggers for a Claude ADR. **A:** Model deprecation notice, spend above a threshold, evaluation regression beyond tolerance (also new regulation or feature availability).

## Skill 6.3: Operational Handoff Completeness

**Domain 6: Stakeholder Communication and Lifecycle Management (7% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Identifying the missing assumption, dependency, or runbook element in a handoff package that would block the team receiving a Claude system entering operation, and specifying the documentation that closes the gap.

**One-minute summary**

- Runbook: alerts, thresholds, 429 handling, fallback, prompt or model rollback, kill switch.
- Dependencies: pinned model versions, deprecation calendar, quotas, secrets, MCP servers.
- Assumptions: expected volume, input distribution, languages.
- Ownership: who maintains evals, prompts and escalations.

> Decision rule: Ask what the receiving team would need at 3 a.m. when something breaks.

Common traps: Documenting only the happy-path architecture; Forgetting the model deprecation calendar.

#### Why it matters

A correct architecture still fails if the team that inherits it cannot run it. Claude systems carry operational dependencies that traditional services do not: pinned model versions with deprecation dates, rate-limit tiers and quotas, prompt versions that behave like code, evaluation suites that gate every change, MCP servers owned by other teams, and indexes that must be refreshed. When the project team leaves, every undocumented assumption becomes an incident waiting to happen. The exam tests whether you can spot the single missing element that would block operations.

#### Core concepts

#### What "complete" means

A handoff is complete when the receiving team can, without contacting the builders:

1. **Detect** a problem (alerts with thresholds, dashboards that map to actions).
2. **Diagnose** it (traces, logs, known failure modes, decision trees).
3. **Mitigate** it (fallback routing, rate-limit handling, kill switch, human escalation).
4. **Roll back** a change (previous prompt version, previous model version, previous index).
5. **Change** the system safely (evaluation suite, release gates, ownership).
6. **Plan** ahead (deprecation calendar, quota growth, credential rotation).

#### The handoff package checklist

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

#### Hidden dependencies are the classic gap

The most common blocking items are things that worked during the project only because of a person or an exception:

- A **raised rate-limit quota** negotiated for the test account that does not exist on the production account.
- An **index rebuild script** that only one project engineer ran by hand.
- **Credentials** for an MCP server owned by another team, rotating every 90 days, with nobody in operations aware of the dependency.
- A **pinned model version** whose deprecation date falls months after the project team leaves.
- A **feature flag or kill switch** that exists in code but is not documented.

#### Dashboards are not runbooks

Dashboards show symptoms. A runbook tells the on-call engineer **when** to act (threshold), **what** to check first, **how** to mitigate, **how** to roll back and **who** to call. A package with dashboards, prompts and an evaluation set but no runbook blocks operations at the first incident.

#### Rollback for AI changes

Rollback must cover more than code: the previous **prompt version**, the previous **model version** (still available until its retirement date), the previous **retrieval index** snapshot, and the previous **tool configuration**. Each should be linked to the evaluation results that justified it.

#### Lifecycle phases

Discovery, design, handoff, monitoring, iteration. Handoff is not the end: monitoring feeds iteration, and each iteration goes through the same evaluation gates. The package should state who runs that loop.

#### How the exam frames it

You get a handoff package or checklist as an artifact and a short scenario. The question asks which missing element would **block** the receiving team, or which documentation closes the gap. Distractors are items that are nice to have but do not block operations: marketing demos, history of discarded design options, roadmap ideas, UI colors, personal formatting preferences. Other distractors propose unsafe fixes: email the current credential, replace a scoped integration with a non-expiring admin credential, switch to a floating model alias so migrations "never need planning", or add a system prompt instruction instead of documentation.

#### Decision framework

| Symptom in the package | Blocking gap | Documentation that closes it |
|---|---|---|
| Dashboards but no actions | No runbook | Alerts, thresholds, diagnosis steps, mitigation, rollback, contacts |
| Pinned model, no dates | Silent deprecation | Version, deprecation date, migration procedure with evaluation re-run, owner |
| Works in test, not in prod | Hidden quota | Rate-limit tier per environment, quota requests, 429 handling |
| Manual script known by one person | Undocumented process | Automated, scheduled job with documentation and owner |
| External MCP server | Hidden dependency | Owner team, credential rotation via secrets manager, failure mode |
| No volume assumptions | Capacity surprise | Expected volume, peaks, input distribution, cost per transaction |
| Nobody owns the evaluation set | Unsafe changes | Owner, cadence, release thresholds |

#### Worked example

```
Handoff package - Claims Assistant v2
[x] Architecture diagram
[x] Prompts versioned in repo (v2.3)
[x] Evaluation set (620 cases) + script
[x] Dashboards: latency, cost, escalation rate
[x] Model: pinned to a dated model version
[ ] ...
Note: project team available for 2 weeks after go-live.
```

**Step 1 - Run the six-capability test.** Detect: dashboards exist but no thresholds. Diagnose: no decision tree. Mitigate: no fallback or kill switch documented. Roll back: prompts are versioned, but there is no procedure. Plan: the model is pinned, but there is no deprecation date or migration plan.

**Step 2 - Pick the blocking element the question asks about.** If the question is "what would block operations at the first incident", the answer is the **runbook** (thresholds, diagnosis, rollback to prompt v2.2 or the previous model version, escalation contacts). If the question is about the pinned model, the answer is the **deprecation date, migration procedure with evaluation re-run and owner**.

**Why the alternatives fail.** A product demo, the history of discarded options and a list of future features are useful context but do not let anyone operate the system. "The provider will upgrade the model automatically with no impact" is false comfort: a model change can alter behavior and must be validated.

#### Exam traps

- **Dashboards without runbook** - observability without actions.
- **Silent deprecation** - pinned model with no date or migration plan.
- **Floating alias as a fix** - removes planned migrations but introduces uncontrolled behavioral drift.
- **Secrets by email** - insecure and does not document rotation.
- **Admin credential that never expires** - violates least privilege and widens exposure.
- **Prompt as documentation** - telling the model to warn users does not make a dependency operable.
- **Nice-to-have distractors** - demos, roadmap, discarded alternatives, cosmetic details.
- **"Out of warranty" thinking** - the receiving team inherits the problem anyway.

#### Key terms

- **Runbook**: step-by-step operational procedure tied to alerts: detect, diagnose, mitigate, roll back, escalate.
- **Kill switch**: a documented mechanism to disable the AI path quickly and fall back to a safe mode.
- **Pinned model version**: a fixed, dated model identifier that does not change behavior until you migrate.
- **Deprecation calendar**: dates on which model versions are deprecated and retired.
- **Rate-limit tier / quota**: the request and token limits that apply per account or environment.
- **Hidden dependency**: an operational requirement that worked during the project only through an undocumented exception or person.

#### Check yourself

- **Q:** The package has dashboards, versioned prompts and an evaluation set. What usually blocks operations? **A:** The runbook: thresholds, diagnosis, rollback to the previous prompt or model version, and escalation contacts.
- **Q:** The production account lacks the raised quota used in testing. Which document closes the gap? **A:** Rate-limit tier and quota per environment, the quota request, and 429 handling in the runbook.
- **Q:** Why is switching to a floating model alias a bad fix for an undocumented deprecation? **A:** It introduces uncontrolled behavioral drift; the fix is documenting the date, migration procedure with evaluation re-run and owner.
- **Q:** An MCP server owned by another team rotates credentials every 90 days. What must the handoff include? **A:** The dependency, its owner team, rotation through the secrets manager and the expected failure mode.
