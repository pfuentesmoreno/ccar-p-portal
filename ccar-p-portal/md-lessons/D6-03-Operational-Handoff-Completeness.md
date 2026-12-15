# Skill 6.3: Operational Handoff Completeness

**Domain 6: Stakeholder Communication and Lifecycle Management (7% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Identifying the missing assumption, dependency, or runbook element in a handoff package that would block the team receiving a Claude system entering operation, and specifying the documentation that closes the gap.

**One-minute summary**

- Runbook: alerts, thresholds, 429 handling, fallback, prompt or model rollback, kill switch.
- Dependencies: pinned model versions, deprecation calendar, quotas, secrets, MCP servers.
- Assumptions: expected volume, input distribution, languages.
- Ownership: who maintains evals, prompts and escalations.

> Decision rule: Ask what the receiving team would need at 3 a.m. when something breaks.

Common traps: Documenting only the happy-path architecture; Forgetting the model deprecation calendar.

## Why it matters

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
- **Q:** An MCP server owned by another team rotates credentials every 90 days. What must the handoff include? **A:** The dependency, its owner team, rotation through the secrets manager and the expected failure mode.
