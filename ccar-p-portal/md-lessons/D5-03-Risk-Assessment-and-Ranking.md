# Skill 5.3: Risk Assessment and Ranking

**Domain 5: Governance, Safety, and Risk Management (16% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Analyzing a proposed deployment for risk categories (attack surface, failure modes, token and quota exhaustion, dependency and supply-chain risk) and ranking them by exposure.

**One-minute summary**

- Exposure = likelihood × impact × reach.
- Token or quota exhaustion: agent loops, abuse → budgets, max iterations, per-user rate limits.
- Supply chain: unreviewed MCP servers, Skills, third-party packages.
- Failure modes: hallucination in decisions, irreversible actions.

> Decision rule: Rank by real exposure in this scenario, not by how dramatic the risk sounds.

Common traps: Prioritizing the most headline-grabbing risk; Ignoring the cost of an unbounded loop.

## Why it matters

Security, legal and executive stakeholders do not want a list of everything that could go wrong; they want to know **what to fix first**. An architect who ranks a dramatic but contained risk above a mundane one that any anonymous user can trigger will misallocate the remediation budget. The exam presents risk registers and deployment descriptions and asks you to identify the categories involved and pick the top risk by **exposure**.

## Core concepts

### The four risk categories named in the guide

1. **Attack surface**: every way an adversary can interact with or influence the system: public endpoints, unauthenticated access, tools with write permissions, injection channels, integrations with broad credentials. Grows with every tool, channel and permission.
2. **Failure modes**: how the system produces wrong outcomes without an attacker: hallucinated values, silent extraction errors, wrong tool parameters, loops, partial failures swallowed by an orchestrator. The most dangerous are **silent and plausible** failures feeding **irreversible** actions.
3. **Token and quota exhaustion**: runaway cost or capacity loss: agent loops without iteration limits, recursive subagent spawning, abusive users generating huge workloads, a quota shared across products so one runaway feature starves the others.
4. **Dependency and supply-chain risk**: reliance on components you do not control: model provider availability and deprecation, vector databases, MCP servers, Skills, packages pulled from public registries, unreviewed automatic updates.

### Exposure, not drama

Rank by **exposure**, which combines:

- **Likelihood**: how often it will happen given current controls.
- **Impact**: how bad one occurrence is (money, data, safety, legal, reputation), and whether it is reversible.
- **Reach**: who can trigger it (anonymous internet users, any customer, employees, three admins) and how far the effect spreads (one session, one tenant, the whole company).
- **Existing mitigations**: a risk with a tested fallback or a hard limit has lower residual exposure.

A frequent, low-impact, visible failure (stale opening hours) ranks below a rare, silent failure that sends money to the wrong account. A prompt-injection risk in a read-only internal tool used by three administrators can rank below an unbounded loop any anonymous user can trigger against a shared quota.

> Rank by residual exposure: likelihood x impact x reach, after the controls that already exist. Novelty, frequency or how "AI-specific" a risk is do not decide the order.

### Typical controls per category

| Category | Controls |
|---|---|
| Attack surface | Authentication, least privilege, fewer tools, privilege separation, egress restrictions |
| Failure modes | Validation against sources of truth, structured outputs with checks, human gates on irreversible steps, evaluation per segment |
| Token and quota exhaustion | Max iterations, max subagent depth and count, per-task and per-user token budgets, per-user rate limits, separate quotas per product, spend alerts, circuit breakers |
| Dependency and supply chain | Version pinning and review, vendor assessment, fallback providers or regions, deprecation tracking, graceful degradation (e.g. keyword search fallback) |

Limits must be **enforced by the orchestrator or platform**, not requested in a prompt: a bug or a loop does not obey instructions.

### Silent vs loud failures

A failure that is detected and routed to a human (a model refusing an unusual invoice) is a *safe* failure. A failure that passes validation and flows into an action (an invented IBAN with a valid format) is a *silent* failure. Silent failures feeding irreversible actions sit at the top of most rankings, even at very low rates.

### Changes that move risks up the ranking

Watch for proposals that quietly increase exposure: auto-updating MCP servers and Skills from public registries while the agent has production write access; removing authentication "for the pilot"; sharing one API quota between an experimental public feature and core products; giving a reader agent new write tools.

## How the exam frames it

Items show a risk register with three to five entries (probability, impact, notes about mitigations and who can trigger them) and ask for the top risk, or describe a change and ask which two categories rise most. Distractors tempt you with the most frequent risk, the most "LLM-specific" risk (prompt injection always first), single-vendor dependency regardless of fallback, or cheapest-to-fix ordering.

## Decision framework

| Question to ask | Raises exposure if... |
|---|---|
| Who can trigger it? | Anonymous or any external user |
| Is it silent? | Output looks valid and is not checked |
| Is the impact reversible? | Money moves, data leaks, contracts are sent |
| How far does it spread? | Shared quota, shared credentials, all tenants |
| What mitigates it today? | Nothing, or only a prompt instruction |
| Does it inherit privileges? | Compromised component runs with write access |

## Worked example

```
Risk register: public FAQ agent (no login, ~40k sessions/day)
R1 Outdated answers about delivery times. Likely; low impact; page links to source.
R2 Model provider outage. Unlikely; medium impact; fallback region configured.
R3 Agent can call the order-lookup tool with any order number; responses
   include customer name and address. Any anonymous user can try numbers.
R4 Prompt injection via the FAQ CMS. Only 2 editors can publish; reviewed workflow.
```

Reasoning:

1. R3: anonymous reach, personal data impact, trivially repeatable (enumerate order numbers), no mitigation. Highest exposure.
2. R1 is frequent but low impact and visible. R2 is mitigated by fallback. R4 has tiny reach and a review workflow.
3. Remediation: bind order lookup to a verified session (order number plus email or a login), return minimal fields, rate-limit per client.

Why alternatives fail: R1 confuses frequency with exposure; R4 assumes injection is always worst; R2 ignores the existing fallback.

## Exam traps

- **Frequency over impact**: the most common failure is rarely the top risk.
- **LLM-specific risk always first**: injection with minimal reach and read-only tools can rank low.
- **Ignoring existing mitigations**: a dependency with a tested fallback has lower residual exposure.
- **Prompt as quota control**: "be economical" does not stop a loop.
- **Cost-of-fix ordering**: cheap fixes first is project management, not risk ranking.
- **Treat everything equally**: not a prioritisation at all.

## Key terms

- **Exposure**: the practical risk level combining likelihood, impact and reach, net of existing controls.
- **Residual risk**: risk remaining after current mitigations.
- **Token/quota exhaustion**: loss of budget or capacity through runaway or abusive consumption.
- **Supply-chain risk**: compromise or failure introduced by third-party components and their updates.
- **Silent failure**: an error that produces plausible output and is not detected before it has effect.
- **Blast radius**: how far the damage of one failure or compromise spreads.

## Check yourself

- **Q:** A rare invented bank account number passes format validation and reaches payments; a frequent timeout auto-retries. Which ranks first? **A:** The silent invented account number: plausible, undetected, irreversible.
- **Q:** Best control for recursive subagent spawning that burned the monthly budget? **A:** Hard limits in the orchestrator: max depth, max subagents, iterations and token budget per task, with alerts.
- **Q:** Nightly unreviewed updates of an MCP server for an agent with production write access raise which two categories? **A:** Supply-chain risk and attack surface (a compromised component inherits write privileges).
- **Q:** What three factors define exposure? **A:** Likelihood, impact and reach, after existing mitigations.
