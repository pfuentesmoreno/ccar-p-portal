# Skill 5.4: Human-in-the-Loop Checkpoints

**Domain 5: Governance, Safety, and Risk Management (16% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Analyzing where human-in-the-loop checkpoints must sit in an agentic workflow containing irreversible or high-stakes actions, and specifying gates that pause execution without stalling acceptable-risk paths.

**One-minute summary**

- Pre-execution gate on irreversible or high-impact actions (charges, deletions, external sends).
- Reversible, auditable steps can run and be reviewed later.
- Outbound actions are constrained deterministically (e.g. only the email on file).
- Gates are deterministic; never based on the model's self-reported confidence.

> Decision rule: Reversibility and stakes decide the gate. Not a gate on every step, and not post-hoc review for irreversible actions.

Common traps: Confidence gate; Gates on every step.

## Why it matters

Human approval is the strongest control for actions that cannot be undone, and the most expensive control in latency and attention. Put it everywhere and the queue grows, reviewers rubber-stamp, and the business case for the agent collapses. Put it nowhere, or behind the model's own judgement, and one bad decision charges a customer, deletes data or sends a binding contract. The exam tests precise placement: **gates exactly where reversibility and stakes demand them, and nowhere else**.

## Core concepts

### Classify every step

For each step of the workflow ask two questions:

1. **Is it reversible?** Can the effect be undone completely, quickly and cheaply (update a contact field, restart a service, scale within limits)? Or is it irreversible (money moves, data is deleted, a message reaches a third party, a contract becomes binding, credentials are rotated and break consumers)?
2. **What are the stakes?** Financial amount, legal consequence for a person (denials, adverse decisions), safety, regulatory exposure, number of people affected.

| Step type | Treatment |
|---|---|
| Read-only, no side effects | No gate |
| Reversible and auditable | Run automatically; log; allow rollback; sample for quality |
| Outbound but constrainable | Constrain deterministically (recipient on file, template, allowlist) |
| Irreversible or high-stakes | Pre-execution human gate |
| High-stakes adverse decision about a person | Human decides; the model recommends |

### Pre-execution vs post-execution review

- **Pre-execution gate**: execution pauses until a human approves. Required for irreversible or high-stakes actions, because review after the fact cannot undo the effect.
- **Post-execution review**: the action runs, is logged and can be reversed if a reviewer finds a problem. Appropriate for reversible actions; inappropriate for irreversible ones.
- **Sampling**: for high-volume, low-risk automated paths, review a sample for quality and drift instead of every item.

### Gate at execution time, on the exact action

Approving a **plan** is weaker than approving the **action**: the agent's execution can diverge from the plan it presented. Strong gates:

- Show the approver the exact parameters that will be executed (amount, recipient, contract ID, resource name).
- Bind the approval to those parameters: if they change, the approval is invalid.
- Are **enforced by the orchestration layer**: the tool cannot be invoked without a valid approval token issued by the system, regardless of what the model says.

### Deterministic triggers, never self-reported confidence

The decision to require approval must come from **objective attributes of the action**: amount above a threshold, new beneficiary, adverse decision, destructive operation, production environment. It must not come from:

- The model's self-reported confidence score (models can be confidently wrong, and a manipulated model can report high confidence).
- The model deciding whether it "thinks" supervision is needed.

> A gate for an irreversible step must be deterministic, enforced in code, and bound to the exact action, never left to the model's judgement.

### Avoiding approval fatigue

Gates on every step create queues and train reviewers to approve without reading, which lowers safety. Remove gates from steps without side effects, constrain outbound steps deterministically, and keep human attention for the few decisions that matter. Measure approval latency and rejection rates: a gate that never rejects anything may be in the wrong place.

### Separation of recommendation and decision

When a human decides on the model's recommendation (credit, claims, hiring), record both separately: what the model recommended, which human decided, and what they decided. This supports accountability and audit (see the compliance skill).

## How the exam frames it

The classic item lists workflow steps (read, look up, draft, update a reversible field, perform an irreversible action, send a notification) and says the current design either gates everything (slow) or gates nothing (risky). The correct option gates only the irreversible or high-stakes step, constrains the outbound message deterministically and relies on audit and rollback for reversible updates. Distractors: remove all gates and rely on audit logs; gate only the plan; gate based on model confidence; gate everything until the agent "proves itself"; review weekly after execution.

## Decision framework

| Action | Example | Gate? |
|---|---|---|
| Read / look up | Read request, query account | No |
| Draft | Prepare plan or document | No |
| Reversible update | Change contact details, restart service | No; audit log + rollback |
| Bounded change | Scale up to 2x within budget | No; hard limit in code |
| Outbound message | Confirmation email | Constrain recipient/template deterministically |
| Financial effect | Charge, transfer above threshold, new payee | Pre-execution gate |
| Destructive | Delete volume, cancel contract | Pre-execution gate bound to exact parameters |
| Adverse decision about a person | Deny a claim | Human decides; model recommends |

## Worked example

```
HR onboarding agent - current design: approval before every tool call
1. read_offer_letter
2. create_directory_account         (reversible: can be disabled)
3. assign_standard_laptop_order     (reversible within 24h)
4. add_to_payroll(salary, bank)     (first payment run in 3 days)
5. send_welcome_email(to=personal address from offer letter)
Average delay: 2 days per hire
```

Reasoning:

1. Steps 1 to 3 are read-only or reversible: run automatically with audit logging.
2. Step 4 commits money and uses bank details that could be wrong or manipulated: pre-execution gate showing exact salary and bank account, bound to those values, enforced by the orchestrator.
3. Step 5 is outbound: constrain deterministically to the address on the signed offer record and a fixed template, no gate needed.

Why alternatives fail: removing all gates exposes payroll to an irreversible error; gating only the "onboarding plan" lets execution diverge; confidence thresholds trust the model's self-assessment; weekly review finds the problem after salaries are paid.

## Exam traps

- **All-or-nothing HITL**: gates on every step, or none at all.
- **Confidence gate**: approval only when the model reports low confidence.
- **Post-execution review for irreversible actions**: audit logs cannot undo a charge.
- **Plan-only approval**: execution can diverge from what was reviewed.
- **Model-triggered gate**: the model decides when it should be supervised.
- **Earn-your-autonomy gates everywhere**: keeps the queue and adds no safety on side-effect-free steps.

## Key terms

- **Pre-execution gate**: a mandatory approval that blocks an action until a human authorises it.
- **Reversibility**: whether an action's effect can be fully undone quickly and cheaply.
- **Stakes**: the magnitude of harm if the action is wrong.
- **Approval token**: a system-issued credential, bound to specific parameters, required by the tool to execute.
- **Approval fatigue**: degraded review quality caused by excessive approval requests.
- **Deterministic constraint**: a rule enforced in code (fixed recipient, template, limit) instead of reviewed by a person.

## Check yourself

- **Q:** Which step of "read, look up, draft, update contact, change billing (immediate charge), email confirmation" needs a pre-execution gate? **A:** The billing change; constrain the email to the address on file and rely on audit for the contact update.
- **Q:** Why is a confidence threshold not acceptable for transfers? **A:** Self-reported confidence is unreliable and manipulable; gates must use objective attributes such as amount or new payee.
- **Q:** Two properties of a good gate for an irreversible action? **A:** Enforced by the orchestration layer (approval token) and bound to the exact parameters shown to the approver.
- **Q:** When is post-execution review acceptable? **A:** For reversible, auditable actions, often combined with sampling.
