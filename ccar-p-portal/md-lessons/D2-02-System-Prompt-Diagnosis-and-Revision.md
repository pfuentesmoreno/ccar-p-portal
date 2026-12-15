# Skill 2.2: System Prompt Diagnosis and Revision

**Domain 2: Claude Models, Prompting, and Context Engineering (13% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Diagnosing the underspecification in a system prompt that produces degraded or inconsistent output, and selecting the revision that constrains scope, format, and behavior without over-constraining legitimate variation.

**One-minute summary**

- Symptoms: varying formats, inconsistent tone, drifting out of scope, invented policies.
- Fixes: explicit role and scope, decision criteria, output format, what to do when unsure (escalate, ask).
- Explain why a rule exists: the model generalizes better.
- Avoid all-caps prohibition lists that block valid cases.

> Decision rule: Fix the cause (missing criteria, scope or format), not the emphasis.

Common traps: Over-constraining and breaking legitimate cases; Treating the prompt as a compliance guarantee.

## Why it matters

Most production quality problems that look like "the model is unreliable" are really **specification problems**. When a system prompt leaves scope, audience, format or edge-case behaviour undefined, the model fills the gap differently on each call, and that is inconsistency by design. Architects must read a prompt, map each symptom to the missing specification, and choose a revision that fixes it without swinging to the opposite failure: rules so rigid that legitimate requests break.

## Core concepts

### Anatomy of a production system prompt

A robust system prompt usually specifies:

- **Role and context**: who the assistant is, who it serves and what business it operates in.
- **Scope**: what is in bounds, what is out of bounds and how to handle out-of-scope requests (redirect, decline politely or escalate).
- **Audience**: who reads the output and at what expertise level, which drives tone and vocabulary.
- **Decision criteria**: the rules for judgement calls, such as when to approve, when to ask and when to escalate.
- **Output format**: structure, sections, length guidance and required fields.
- **Uncertainty and escalation behaviour**: what to do when information is missing or a request is risky.
- **The why**: brief reasons behind rules. Claude generalises better from a rule plus its rationale than from a bare command, because it can apply the intent to cases the author did not foresee.

Use **XML tags** to separate instructions from data, for example `<policies>`, `<document>` and `<examples>`. This reduces confusion between what to do and what to read, and it is also a first defence against injected instructions inside documents.

### Underspecification: symptoms and causes

| Symptom | Likely missing specification |
|---|---|
| Answers drift into unrelated topics or competitors | Scope and out-of-scope handling |
| Tone alternates between jargon and casual language | Audience definition |
| Structure differs from call to call | Output format or template |
| Length varies wildly | Length guidance tied to content |
| Invents policy or gives legal or medical advice | Decision criteria and escalation rules |
| Ignores one of two rules at random | Conflicting instructions without priority |

### Over-constraint: the opposite failure

Over-constraint shows up as legitimate requests being refused, required content being omitted to satisfy a rigid format, or brittle behaviour on inputs the author did not foresee. Typical causes include long CAPITALISED blacklists, allowlists of "approved questions", fixed counts such as "exactly 3 bullets of 10 words" applied to inputs of very different complexity, and absolute words such as ALWAYS and NEVER on rules that need judgement.

The fix is to **constrain what matters** (required content, scope and safety boundaries) and **leave legitimate variation free** (length adapting to complexity, phrasing adapting to context).

### Conflicting instructions

When a prompt says "under 50 words", "always include the full policy citation" and "be exhaustive", the model cannot satisfy all three. It will resolve the conflict differently on different calls. The revision must establish an **explicit priority**: which requirement is mandatory and which limit applies to which part.

### What does not fix a specification gap

- **Emphasis** (IMPORTANT, capitals, repetition) adds no information.
- **Temperature 0** reduces sampling randomness, but it does not tell the model which tone or structure you want.
- **A bigger model** cannot guess business rules nobody wrote down.
- **Moving the same vague text** to another position or into user messages changes nothing.
- **Prompt instructions as guarantees**: a prompt is guidance. If a rule must hold every time, such as never exposing account numbers or never executing a payment without approval, enforce it in code, tool permissions or a hook. Use the prompt for behaviour, not for hard compliance.

## How the exam frames it

Expect an artifact containing a short system prompt excerpt plus a list of observed symptoms. Options typically include a precise revision, a giant blacklist, "be consistent and professional", a model upgrade, and a temperature change. Look for the option that **addresses every observed symptom** with a specific specification and keeps legitimate variation possible. When the prompt contains contradictions, the correct answer establishes priority instead of deleting a business requirement.

## Decision framework

| If you observe | Revise by | Avoid |
|---|---|---|
| Off-topic or out-of-scope answers | Define scope and the redirect or escalation path | Exhaustive blacklists |
| Inconsistent tone | Define audience and register | Temperature tweaks |
| Inconsistent structure | Provide a template or example | "Be consistent" |
| Missing critical content in complex cases | Specify required elements and let length scale | Fixed counts and lengths |
| Random violation of one of two rules | State priority and scope of each rule | Deleting a requirement |
| Risky advice | Add decision criteria and escalation, enforced in code if mandatory | Relying on "do not" alone |

## Worked example

An HR assistant answers employee questions. Complaints: it sometimes speculates about salary bands it does not know, some answers are one line and others a full page, and managers and staff receive the same detail level.

```
Current system prompt:
"You are HelpHR, a friendly HR assistant for Northwind. Answer employee
questions accurately. NEVER discuss anything confidential."
```

Diagnosis:

1. Speculation about salary bands means there are no decision criteria for missing information and no escalation path.
2. Wildly varying length means there is no format or length guidance tied to question type.
3. The same detail for managers and staff means there is no audience definition. The role arrives in metadata, but the prompt never uses it.
4. "NEVER discuss anything confidential" is vague, and if it is mandatory it is a guarantee placed in the wrong layer.

Best revision: define scope (Northwind HR policies in `<policies>`). When the answer is not in the policies, say so and route to an HR ticket. Do not estimate figures. Adapt detail to the `role` field: managers receive process steps and staff receive plain-language answers. Use a short answer plus "next steps" format. Enforce confidential data access through tool permissions, not the prompt.

Why alternatives fail: a 60-item list of forbidden topics would block legitimate questions. "Be accurate and consistent" adds nothing. Upgrading the model does not create the missing escalation rule.

## Exam traps

- **Over-constraining blacklist**: it is wrong because it refuses legitimate requests and still fails to fix format. Define scope and how to handle what is out of scope.
- **Emphasis as a fix**: it is wrong because capitals add no specification. Add the missing information.
- **Temperature as a fix**: it is wrong because it changes randomness, not intent. Specify audience and format.
- **Bigger model**: it is wrong because the model cannot infer unwritten rules. Write the rule.
- **Removing a requirement to resolve a conflict**: it is wrong because it breaks the business need. Prioritise and scope the rules.
- **Removing all structure**: it is wrong because it trades over-constraint for under-specification. Constrain content and leave form flexible.

## Key terms

- **Underspecification**: a missing instruction that the model fills inconsistently.
- **Over-constraint**: rigid rules that block legitimate variation or force omission of required content.
- **Scope**: the boundary of what the assistant handles and how it treats requests outside it.
- **Escalation rule**: an explicit instruction for when to hand off to a human or another process.
- **XML tags**: delimiters that separate instructions, data and examples within a prompt.

## Check yourself

- **Q:** Output alternates between technical jargon and casual language. What is missing? **A:** An audience definition, plus usually a format specification.
- **Q:** A prompt requires exactly 3 bullets, and complex contracts lose key clauses. What is the fix? **A:** Specify mandatory elements and let the length scale with complexity.
- **Q:** Two instructions conflict and the model obeys them at random. What is the fix? **A:** Give an explicit priority and define which part each limit applies to.
- **Q:** A rule must never be broken. Is the system prompt enough? **A:** No. Enforce it deterministically in code, permissions or hooks.
