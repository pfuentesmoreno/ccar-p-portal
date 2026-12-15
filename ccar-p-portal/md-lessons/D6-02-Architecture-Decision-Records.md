# Skill 6.2: Architecture Decision Records

**Domain 6: Stakeholder Communication and Lifecycle Management (7% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating a draft architecture decision record against a stakeholder constraint it fails to address, and selecting the revision that makes the trade-off and its residual risk explicit without overstating certainty about model behavior.

**One-minute summary**

- An ADR has context, decision, alternatives, consequences and residual risk.
- Name the stakeholder constraint and how the decision treats it.
- Measured language: observed in the eval, not guaranteed.
- Include review triggers.

> Decision rule: A good ADR names the trade-off and residual risk with evidence, without promising behavior.

Common traps: 'The model will never do X'; Omitting rejected alternatives.

## Why it matters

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
- **Q:** Name three useful review triggers for a Claude ADR. **A:** Model deprecation notice, spend above a threshold, evaluation regression beyond tolerance (also new regulation or feature availability).
