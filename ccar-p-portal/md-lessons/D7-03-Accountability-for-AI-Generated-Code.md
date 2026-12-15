# Skill 7.3: Accountability for AI-Generated Code

**Domain 7: Developer Productivity and Operational Enablement (8% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Analyzing the review and accountability process of a team adopting AI-assisted development, and identifying the control that preserves human ownership of AI-generated code.

**One-minute summary**

- A person reviews and approves every change: they are the accountable author.
- Shared standards in version-controlled config (CLAUDE.md, .claude/settings.json).
- AI review complements but never replaces human review.
- Traceability: PRs, tests and CI required exactly as for human code.

> Decision rule: AI-generated code has a human owner who reviews and approves it.

Common traps: AI reviewing AI as the only control; Process exceptions because the code was generated.

## Why it matters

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

```
Team process after adopting Claude Code
1. Claude writes the change from a ticket
2. AI reviewer bot comments and approves
3. Auto-merge when CI is green
Incident: a pricing bug reached production; post-mortem could not
identify who approved the change.
```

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
- **Q:** Which two controls scale AI-assisted development responsibly? **A:** Branch protection requiring a human code owner, and shared review standards in version-controlled configuration.
