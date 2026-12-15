# Skill 5.1: Guardrail Placement

**Domain 5: Governance, Safety, and Risk Management (16% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Analyzing guardrail placement in a system design against a described misuse path, and selecting the control that closes the path without degrading a stated legitimate use case.

**One-minute summary**

- Layers: input validation, system prompt, tool permissions, output filtering, human review.
- Choose the layer that closes exactly that path.
- Prefer deterministic enforcement in code over a prompt instruction.
- Check the legitimate use case still works.

> Decision rule: The right control closes the misuse path and leaves the legitimate use intact. Blocking everything is not an answer.

Common traps: Prompt as guarantee; Blocking the legitimate use case.

## Why it matters

Every production Claude system has a legitimate purpose and at least one way it can be abused: a user extracting data they should not see, an agent taking an action outside policy, generated content that violates a regulation, code execution reaching places it should not. A guardrail that blocks the abuse but also breaks the product is a failed design, and so is a guardrail that looks reassuring but can be talked around. The exam tests whether you can find **the one layer where the misuse path can actually be closed**, and whether you can recognise controls that only appear to close it.

## Core concepts

### The guardrail layers

Think of a Claude system as a pipeline and place controls along it:

1. **Input validation and classification**: checks on what enters (schema validation, allowed file types, size limits, a lightweight classifier that screens for clearly harmful or off-topic requests). A small, fast model such as a Haiku-class model is often used as a harmlessness or relevance screen in front of the main model.
2. **System prompt constraints**: role, scope, refusal behaviour, escalation instructions. Valuable for shaping behaviour, but **advisory**: a determined user, an injection or an unusual input can get around it.
3. **Tool permission scoping**: what each tool can reach and do, enforced in the tool backend: read-only credentials, row-level filters bound to the authenticated user, amount limits, allowlisted destinations, parameter validation.
4. **Execution environment controls**: sandboxing, network egress restrictions, resource limits for code execution.
5. **Output filtering**: checks on what leaves (validation against an approved catalogue, PII detection, schema checks, policy classifiers) before anything is shown, sent or published.
6. **Human review**: approval or review at the points where stakes justify it (see the HITL skill).

### Close the path where it is created

A misuse path has a point where harm becomes possible. The best control sits **at that point**:

- If the tool can read every employee's salary, the path exists in the **tool's scope**. Scope the tool to the authenticated user in the backend.
- If generated code can reach the internet, the path exists in the **execution environment**. Remove egress or allowlist domains.
- If retrieval returns documents the user is not permitted to read, the path exists in **retrieval**. Filter by the user's permissions before chunks enter the context.
- If the harm is in the **content that is published** (unapproved claims), validate the output against the source of truth and route mismatches to a human.

### Deterministic vs advisory controls

| Deterministic (enforced) | Advisory (best effort) |
|---|---|
| Tool backend checks, row-level security | System prompt rules |
| Sandbox without network egress | "Never do X" examples |
| Allowlists of destinations and tools | Asking the model to self-check |
| Hooks that block a tool call (e.g. a `PreToolUse` hook in Claude Code) | Disclaimers appended to output |
| Approval tokens required by the orchestrator | Model-reported confidence |

Use advisory controls as additional layers (defence in depth), never as the control that a hard requirement relies on.

### Do not degrade the legitimate use

Every guardrail item states a use case that must keep working. Typical over-corrections the exam punishes:

- Removing the tool entirely when scoping it would do.
- Blocking a whole topic ("no prices", "no confidential documents") instead of enforcing who may see what.
- Putting a human approval on every step of an interactive product.
- Keyword filters that block legitimate content and are trivially bypassed by rephrasing.

### Defence in depth without confusion

Real systems layer controls: a scoped tool **and** a prompt **and** output checks. On the exam, though, the question asks which control **closes** the path. Pick the deterministic one at the point of harm; the other layers are nice-to-haves.

## How the exam frames it

You get a system, a described abuse ("users persuade the agent to refund non-existent orders", "an intern obtained a summary of a document they cannot open"), and a legitimate use that must survive. Options typically include: a stronger prompt, a bigger model, a disclaimer, a blunt block of the whole feature, a detective control (logging, weekly review), and one precise deterministic control at the right layer. Multi-select variants often pair the enforcement control with an escalation path for legitimate edge cases (for example, refunds above the automatic limit go to a human rather than being executed or refused).

## Decision framework

| Where the harm originates | Control that closes it | Legitimate use preserved by |
|---|---|---|
| Tool can reach too much data | Scope tool in backend to user identity | Users still query their own data |
| Tool can perform out-of-policy actions | Business-rule validation at the tool boundary | In-policy actions still automatic |
| Generated code reaches network | Sandbox with no or allowlisted egress | Local analysis unaffected |
| Retrieval ignores source ACLs | Permission-aware retrieval filtering | Authorised users still get answers |
| Published content violates rules | Output validation against source of truth + human review of exceptions | Compliant content flows normally |
| Clearly harmful requests | Input screen (small classifier model) | Normal requests pass quickly |

## Worked example

An internal analytics assistant lets account managers ask questions about their own clients. It calls a SQL tool.

```
Tool: run_sql(query: string)
Credential: service account, SELECT on sales.* (all regions)
Incident: account managers in Region A obtained Region B client revenue
Legitimate use: each manager analyses the clients they own
```

Reasoning:

1. Where is the path created? The tool accepts arbitrary SQL with a credential that can read every region. The model is simply doing what it is asked.
2. Which layer closes it? Tool permission scoping: replace free SQL with parameterised queries (or a semantic layer) whose backend binds every query to the authenticated manager's client list, or use database row-level security keyed to the user's identity.
3. Does the legitimate use survive? Yes: managers still analyse their own clients with no added friction.

Why the alternatives fail: "Tell the model not to reveal other regions" is advisory. "Remove the SQL tool" kills the product. "Block answers containing revenue figures" degrades legitimate answers and is easy to bypass. "Log queries and review weekly" detects the leak after it happened.

## Exam traps

- **Prompt-as-guarantee**: an instruction is offered as the control for something that must always hold. It can be bypassed; choose enforcement in code.
- **Blocking the legitimate use**: removing the tool or banning the topic closes the path but fails the stated requirement.
- **Detective instead of preventive**: logging, alerting or periodic review where prevention is possible.
- **Bigger model as control**: more capability is not authorisation and does not guarantee policy adherence.
- **Generic disclaimer**: a warning label does not stop the harmful output from being published.
- **Keyword blocklists**: brittle, bypassable, and they block legitimate content.

## Key terms

- **Misuse path**: the concrete sequence by which a user or input turns the system against its policy.
- **Tool permission scoping**: restricting what a tool can reach or do, enforced in the tool's own backend.
- **Permission-aware retrieval**: filtering retrieval results by the requesting user's access rights before content enters the context.
- **Output filtering**: deterministic or classifier checks on generated content before it is shown, sent or published.
- **Harmlessness screen**: a lightweight model or classifier that pre-screens inputs for clearly harmful requests.
- **Defence in depth**: multiple independent layers, so a failure in one is caught by another.

## Check yourself

- **Q:** A support agent can issue refunds; users talk it into refunding orders they do not own. Best control? **A:** Validate ownership, existence and amount limits inside the refund tool's backend, with escalation to a human for amounts above the automatic limit.
- **Q:** Why is "add a firm rule to the system prompt" usually wrong as the answer? **A:** It is advisory; it can be bypassed by persuasion or injection, so it cannot be the control a hard requirement relies on.
- **Q:** Generated Python is used to scan external networks. Which layer closes it? **A:** The execution environment: sandbox without network egress (or with an allowlist), with resource limits.
- **Q:** An intern reads a summary of a document they cannot open in the source system. Where is the fix? **A:** In retrieval: filter by the user's permissions before chunks reach the model.
