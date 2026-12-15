# Skill 5.5: Architectural Controls for Compliance Obligations

**Domain 5: Governance, Safety, and Risk Management (16% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating candidate architectural controls (data residency and deployment surface, retention and zero-data-retention configuration, PII detection and redaction, audit logging, tenant isolation) against a stated compliance obligation, and selecting the control set that evidences the obligation.

**One-minute summary**

- Residency: a surface or region inside the jurisdiction. ZDR governs how long data is kept, not where it is processed.
- Minimization: redact PII before it reaches the model or logs.
- Traceability: audit logs of who, what, when; separate model recommendation and human decision.
- Multi-tenant: isolate data, indexes and caches per tenant.

> Decision rule: Map the obligation to the control that evidences it. v1.1 names no specific laws: reason from the obligation.

Common traps: ZDR as residency; A disclaimer instead of a control.

## Why it matters

Compliance obligations are satisfied by evidence, not by intentions. An auditor asks: where is the data processed, how long is it kept, who can see whose data, and can you prove who decided what? Each question maps to a different architectural control. The exam checks that you **match the obligation to the control that actually evidences it**, and that you do not confuse controls that sound similar.

## Core concepts

### The five control families named in the guide

1. **Data residency and deployment surface**: *where* data is processed and stored. Satisfied by choosing a deployment surface and region inside the required jurisdiction: the Anthropic API, Amazon Bedrock, Google Vertex AI or Microsoft Foundry, each with its own regional options and data-handling terms (check current docs for availability). If the customer already holds residency attestations in their cloud, deploying through that cloud's surface in the right region is usually the answer, accepting feature lag and runtime ownership as trade-offs.
2. **Retention and zero data retention (ZDR)**: *how long* the provider keeps inputs and outputs. A ZDR arrangement means the provider does not store prompts and completions beyond what is needed to produce the response (exact scope and eligible features: check current terms). ZDR **does not** decide where processing happens.
3. **PII detection and redaction**: minimising personal or sensitive data. Send only the fields the task needs; detect and redact identifiers before content reaches the model, and before traces and transcripts reach logs or observability tools. Note that free text (clinical notes, comments) often still contains identifiers after removing name fields.
4. **Audit logging**: evidencing *who did what, when, with which system version*. For AI-assisted decisions, log the input references, the model and prompt versions, the model's recommendation and the human decision with identity, separately, immutable, with the required retention period.
5. **Tenant isolation**: ensuring one customer's data is never accessible to another in a multi-tenant system. Enforced in every layer that stores or retrieves data: per-tenant filters applied in the backend (not the prompt) for retrieval, separate or partitioned indexes, per-tenant cache keys, per-tenant credentials and encryption keys where required.

### Residency vs retention: the most tested distinction

| Obligation | Evidenced by | NOT evidenced by |
|---|---|---|
| "Data must be processed within jurisdiction X" | Deployment surface/region in X | ZDR, pseudonymisation, contracts allowing transfer |
| "Provider must not keep our data" | ZDR / retention configuration | Choosing a region |
| "Decisions traceable for N years" | Immutable audit log with versions, recommendation, decision, identity, N-year retention | ZDR, CRM record of final decision only |
| "Customers cannot see each other's data" | Tenant isolation in retrieval, cache, storage | Prompt instruction, ZDR, disk encryption |
| "Minimise sensitive data processed and logged" | Field minimisation + PII redaction before model and logs | Prompt telling the model not to repeat data, log deletion schedules |

> Residency is about where; retention is about how long; isolation is about who; audit is about proof. Pick the control whose property matches the obligation's verb.

### Selecting the control set

Obligations often have several parts. The correct answer is the **set** that evidences **all** parts. For example, "data of one tenant never accessible to another, and support transcripts with personal data never stored in observability" needs tenant isolation **and** PII redaction before export. A single control that addresses one part is incomplete.

### Typical obligations behind the regimes

v1.1 no longer names GDPR, HIPAA or FedRAMP, but recognising typical demands speeds up reading:

- Privacy regimes: lawful basis, minimisation, purpose limitation, data subject rights, restrictions on transfers outside a jurisdiction.
- Health data regimes: protecting health information, minimum necessary use, access logging, agreements with processors.
- Government cloud regimes: authorised environments and regions, strict boundary and access control.

On the exam, translate each into the architectural control and ignore legal detail.

### Controls that look like compliance but are not

- Disclaimers and terms-of-use text.
- Prompt instructions ("do not store", "do not mix tenants").
- Encryption at rest as the only measure when the obligation is not to store data at all.
- Deleting logs on a schedule when the obligation is not to log the data in the first place.

## How the exam frames it

Expect a quoted obligation (often a clause from a policy or contract) and four candidate controls or control sets. The official sample in Domain 1 shows the same pattern: ZDR offered as the answer to residency, which is wrong. Multi-select items combine two obligations and expect two different controls. Distractors use the right vocabulary with the wrong property (ZDR for residency, region for retention, ZDR for isolation) or provide partial evidence (final decision without recommendation or versions).

## Decision framework

| Read the obligation for... | Then choose |
|---|---|
| A place (EU, country, cloud boundary) | Surface and region; accept feature lag and runtime ownership |
| A duration at the provider | Retention/ZDR configuration |
| A duration of evidence | Audit log retention matching the period |
| Who may see data | Tenant isolation / permission-aware retrieval |
| Minimisation of sensitive data | Field minimisation + PII redaction before model and logs |
| Traceability of AI-assisted decisions | Audit log separating recommendation, versions, human decision |

## Worked example

```
Obligation (contract with a hospital group):
1. Patient data must stay in the customer's EU cloud tenancy.
2. The model provider must not retain prompts or outputs.
3. Every AI-suggested discharge summary must record which clinician approved it.
Current design: Anthropic API (US), application logs keep full transcripts 1 year.
```

Reasoning:

1. Part 1 is residency: deploy through the customer's cloud surface in an EU region; accept that some new features may arrive later and that the team owns the agent runtime and session state.
2. Part 2 is provider retention: configure retention/ZDR terms available on that surface (verify eligibility in current documentation).
3. Part 3 is audit: immutable record linking summary version, model and prompt versions, and approving clinician identity.
4. Additionally, application logs keeping full transcripts conflict with minimisation: redact identifiers before logging.

Why alternatives fail: ZDR on the US endpoint does not satisfy part 1; an EU region alone does not satisfy part 2; storing the final summary without approver identity fails part 3.

## Exam traps

- **ZDR as residency**: retention is not location.
- **Residency as retention**: a region does not stop the provider keeping data.
- **ZDR as isolation**: provider retention says nothing about your tenants.
- **Prompt-as-guarantee**: "do not mix tenants" in the prompt.
- **Partial evidence**: logging the final decision without recommendation, versions or identity.
- **Partial anonymisation**: removing names but sending free-text notes full of identifiers.
- **Contracting around the obligation**: a clause that permits transfers evades rather than satisfies it.

## Key terms

- **Data residency**: the requirement that data be processed and stored within a defined jurisdiction or boundary.
- **Zero data retention (ZDR)**: an arrangement under which the provider does not retain inputs and outputs after responding.
- **PII redaction**: detecting and masking personal identifiers before data reaches the model or storage.
- **Immutable audit log**: append-only, tamper-evident record of actions and decisions.
- **Tenant isolation**: structural separation of each customer's data across storage, retrieval and caching.
- **Provenance**: the recorded origin of a recommendation or decision, including system versions and human identity.

## Check yourself

- **Q:** Customer data must be processed in the EU; an engineer proposes ZDR on another endpoint. Correct? **A:** No. Use a surface and region in the EU; ZDR governs retention, not location.
- **Q:** An auditor must see that the provider keeps no data. Which control? **A:** A ZDR or retention configuration, documented in the compliance file.
- **Q:** Two controls for "no cross-tenant access" and "no personal data in observability"? **A:** Tenant isolation enforced in retrieval and cache, and PII redaction before traces are exported.
- **Q:** What must an audit record for an AI-assisted credit decision contain? **A:** Input data references, model and prompt versions, the system recommendation, the deciding human's identity and decision, retained for the required period.
