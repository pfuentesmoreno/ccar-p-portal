# Domain 6 overview: Stakeholder Communication and Lifecycle Management (7%)

## What this domain covers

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
- Postponing a known constraint, minimizing it with reassuring language, or deleting the sentence that raises it is always wrong.
