# Skill 1.1: Task Delegation Between Claude and Humans

**Domain 1: Solution Design and Architecture (18% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Determining which components of a described business process should be delegated to Claude, retained by humans, or handled collaboratively, and justifying each assignment against reversibility, stakes, and accountability.

**One-minute summary**

- Three axes: can it be undone, what does an error cost, who is legally accountable.
- Claude: reversible, high-volume, verifiable work (drafts, classification, extraction, search).
- Humans: irreversible decisions and non-delegable accountability (sign-off, credit approval, diagnosis).
- Collaborative: Claude proposes, a person approves; record model recommendation and human decision separately.

> Decision rule: The less reversible and the higher the stakes, the closer to the human. Accountability is never delegated to a model.

Common traps: Automate everything because the model is accurate; Leave humans trivial steps that add no control.

## Why it matters

Most enterprise failures of AI systems are not model failures; they are delegation failures. A model that is right 97% of the time is excellent at drafting and dangerous at sending, signing or charging. The exam expects you to decompose a business process into steps and assign each step to Claude, to a human, or to a collaborative pattern, and to justify every assignment with three criteria named in the objective: **reversibility, stakes and accountability**.

This skill also underpins Domain 5 (human-in-the-loop checkpoints) and Domain 6 (unsupportable commitments). If you can delegate correctly, you can usually also place gates correctly and avoid promising what a probabilistic system cannot deliver.

## Core concepts

### The three criteria

- **Reversibility.** Can the effect be undone cheaply and completely? A draft, a classification, an extracted field, a cancelable order within a free-cancellation window or a reversible contact-detail update are reversible. A payment, an immediate charge, a message to a counterparty, a regulatory filing, a deleted record without backup or a denial letter already sent are not.
- **Stakes.** What does an error cost, and to whom? Clinical harm, financial loss, legal exposure, regulatory penalties and reputational damage raise the stakes. Volume matters too: a small per-item error rate across millions of items can be a large absolute harm.
- **Accountability.** Who must legally or professionally answer for the decision? Licensed professionals (clinicians, lawyers, loss adjusters, compliance officers, credit officers) carry personal accountability that cannot be transferred to a model. If the law or a regulator names a human decision-maker, the decision stays with that human.

### Three assignment outcomes

| Outcome | Typical tasks | Pattern |
|---|---|---|
| Delegated to Claude | Extraction, classification, summarization, drafting, search, translation drafts, routing | Automate, measure quality, sample for review |
| Retained by humans | Final denials, signatures, prescriptions, regulatory reports, irreversible commitments | Claude prepares evidence; human decides and acts |
| Collaborative | Proposals with approval, drafts with edits, flagged exceptions | Claude proposes, human approves, both are logged separately |

### Collaborative patterns that work

- **Prepare-and-approve.** Claude assembles the evidence, proposes a decision and explains it; a human approves or edits; the system executes only after approval.
- **Exception routing.** Claude handles the routine path and flags discrepancies (for example identity data that does not match) for a human to resolve.
- **Separate provenance.** Record the model's recommendation and the human's decision as distinct fields so auditors can tell who decided what.

### What does NOT justify keeping a task human

- **Data sensitivity alone.** Sensitive data is handled with access control, residency and redaction, not by withholding the task from Claude.
- **Complex permissions.** Solve with identity propagation and scoped credentials.
- **Brand tone.** Solve with templates, examples and review sampling.

### What does NOT justify delegating to Claude

- **High aggregate accuracy.** A 97% eval score says nothing about whether the remaining 3% can be tolerated for an irreversible action.
- **A self-reported confidence score.** Model confidence is not a calibrated control; a gate on an irreversible step must be deterministic.
- **Speed.** Faster is not a reason to delegate a decision with personal legal accountability.
- **After-the-fact sampling.** Weekly review of already-sent decisions is detective, not preventive.

### Thresholds are not a substitute for nature

A monetary threshold (for example "auto-approve below a limit") can be legitimate for reversible or low-stakes actions, but it does not change the nature of an adverse, appealable decision such as a claim denial. If accountability sits with a licensed person, the threshold does not move it.

## How the exam frames it

Stems describe a process with five or six steps and add one or two facts that change the analysis: "denials can be appealed to the regulator", "binding from the moment it is sent", "the prescriber signs", "can be canceled free of charge within 24 hours". Options typically include:

- Full automation with a weak control (a confidence threshold, a weekly sample, a prompt instruction).
- Over-correction that keeps reversible, high-volume work manual.
- The correct split: Claude prepares or executes the reversible part; a human retains the irreversible or accountable part.
- A distractor that keeps something human for the wrong reason (data sensitivity).

The right answer automates the reversible bulk, keeps the irreversible or accountable decision with the named human, and makes the boundary deterministic.

## Decision framework

| Question | If yes | If no |
|---|---|---|
| Is a named human legally or professionally accountable? | Human decides; Claude prepares | Continue |
| Is the effect irreversible or externally visible immediately? | Pre-execution human approval or human action | Continue |
| Are the stakes high per item or in aggregate? | Collaborative with approval or strong sampling | Continue |
| Is the output verifiable and correctable later? | Delegate to Claude with monitoring | Collaborative |

## Worked example

**Scenario.** A pension fund wants Claude in its transfer-out process: read the request, verify identity documents, calculate the transfer value using the actuarial engine, draft the member letter, and execute the funds transfer to the receiving scheme. Transfers cannot be recalled once sent, and the trustee is legally accountable for the transfer decision.

**Reasoning.**

1. Reading the request and extracting fields: reversible, verifiable. Delegate.
2. Identity verification: Claude can compare documents and flag mismatches; the resolution of flagged cases needs a human. Collaborative via exception routing.
3. Transfer value: computed deterministically by the actuarial engine, not by the model. Claude can call the engine and present the result.
4. Member letter: reversible until sent, low stakes if reviewed. Delegate drafting; constrain the send deterministically.
5. Funds transfer: irreversible, high stakes, trustee accountable. Human approval before execution.

**Answer.** Claude handles intake, extraction, flagging and drafting; the actuarial engine computes; the trustee approves the transfer in a pre-execution gate, with recommendation and decision logged separately.

**Why the alternatives fail.** "Auto-execute below a value threshold" ignores accountability and irreversibility. "Approve only when the model reports low confidence" relies on an uncalibrated signal. "Keep identity checks manual because documents contain PII" confuses sensitivity with stakes. "Review a weekly sample of completed transfers" cannot prevent an unrecallable payment.

## Exam traps

- **Confidence gate** → self-reported confidence is not calibrated → deterministic gate based on the action type.
- **Accuracy as permission** → a high eval score does not change irreversibility → keep the irreversible step human.
- **Sensitivity instead of stakes** → sensitive data is an access-control problem → delegate with proper controls.
- **Detective instead of preventive** → sampling after the fact cannot undo harm → gate before execution.
- **Prompt as guarantee** → "never send risky changes" in a system prompt is advisory → remove the capability or gate it in code.
- **Over-correction** → keeping all work manual wastes the value → automate the reversible bulk.

## Key terms

- **Reversibility:** the ability to undo an action's effect completely and cheaply.
- **Stakes:** the magnitude of harm if the action is wrong, per item and in aggregate.
- **Accountability:** the legal or professional responsibility for a decision, often assigned to a named role.
- **Prepare-and-approve:** collaborative pattern where Claude drafts and a human approves before execution.
- **Exception routing:** Claude handles the routine path and routes flagged cases to humans.
- **Provenance separation:** logging the model's recommendation and the human's decision as distinct records.

## Check yourself

- **Q:** A legal-review assistant scores 97% on clause detection. Should it send redlines directly to opposing counsel? **A:** No. Sending is irreversible and carries professional accountability; Claude prepares, the lawyer sends.
- **Q:** Is "the document contains personal data" a reason to keep extraction manual? **A:** No. Handle it with access control, residency and redaction; delegation is decided by reversibility, stakes and accountability.
- **Q:** Orders are free to cancel for 24 hours; framework contracts bind on sending. How do you split? **A:** Automate cancelable orders; draft binding contracts for buyer approval before sending.
- **Q:** Why is a confidence threshold a poor gate? **A:** The model's self-reported confidence is not calibrated against real error rates and cannot be audited as a deterministic control.
