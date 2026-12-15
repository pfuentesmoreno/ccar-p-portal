# Skill 1.6: Deployment Surface and Agent Runtime Selection

**Domain 1: Solution Design and Architecture (18% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Selecting a deployment surface (Anthropic API, Amazon Bedrock, Google Vertex AI, Microsoft Foundry) and an agent runtime (Messages API loop, self-hosted Agent SDK or headless Claude Code, Claude Managed Agents) under data residency, compliance, model-availability, and operational-ownership constraints, and justifying the trade-offs the selection imposes on latency, feature availability, hosting, session state, sandboxing, and data custody.

**One-minute summary**

- Anthropic API: first to receive new features.
- Customer cloud (Bedrock, Vertex AI, Foundry): data stays in their boundary and attestations; trade-off is feature lag.
- Managed Agents: Anthropic hosts loop, session and sandbox; less operations, less custody control.
- Self-hosted Agent SDK / headless Claude Code: full control of session, sandbox and data; you operate it.

> Decision rule: Residency backed by existing attestations is binding. Accept feature lag and runtime ownership. Reject any option claiming no trade-off.

Common traps: ZDR as a residency solution; Assuming every feature exists on every surface.

## Why it matters

This is the newest and most product-specific skill in Domain 1, and it appears in the official sample question. Enterprises rarely start on a blank slate: they have a cloud provider, residency attestations, procurement channels, security teams and operations capacity. Choosing where Claude runs (surface) and what runs the agent loop (runtime) determines feature availability, who operates what, where data lives and which compliance claims you can make.

## Core concepts

### Deployment surfaces

- **Anthropic API (first-party):** the Claude Developer Platform. Typically the first place new models, features and beta tools appear. Data is processed by Anthropic under its commercial terms; retention options such as zero data retention can be arranged for eligible use cases.
- **Amazon Bedrock:** Claude through AWS, inside the customer's AWS account boundary and regions, billed through AWS, integrated with AWS identity, networking and logging.
- **Google Vertex AI:** Claude through Google Cloud, in chosen Google Cloud regions, with Google Cloud identity and procurement.
- **Microsoft Foundry:** Claude through Microsoft's AI platform on Azure, aligned with Microsoft identity and procurement.

Cloud surfaces let a firm keep model inputs inside an existing provider boundary where it already holds **residency attestations**, use existing **procurement commitments**, and plug into its identity, networking and audit tooling. The common trade-off is **feature lag**: models and features may arrive later or differ by surface and region. Always verify model and feature availability per surface and region; check current docs for availability rather than assuming parity.

### Agent runtimes

- **Messages API loop (build your own):** your code calls the model, executes tools, appends results and loops. Maximum control and portability across surfaces; you own everything: tool execution, retries, session state, sandboxing, scaling.
- **Self-hosted Claude Agent SDK or headless Claude Code:** the same agent harness that powers Claude Code (tools, permissions, hooks, subagents, context management), running on your infrastructure: a VPC, a container platform or a CI runner. You control hosting, data custody, credentials and sandbox; you operate it. Headless Claude Code fits unattended automation in CI pipelines.
- **Claude Managed Agents:** Anthropic hosts the agent loop, sandboxed execution environment and session state. Least operational burden and fastest access to new agent capabilities; less control over hosting location, sandbox internals and data custody. Availability may be limited to particular surfaces; do not assume a hosted runtime exists everywhere.

### The trade-off dimensions named by the objective

| Dimension | What changes with the choice |
|---|---|
| Latency | Network path (in-cloud vs external), region proximity, runtime overhead |
| Feature availability | First-party API usually first; cloud surfaces may lag |
| Hosting | Who runs the loop and tools: you or Anthropic |
| Session state | Who stores conversation and agent state, and where |
| Sandboxing | Who provides and secures code execution environments |
| Data custody | Where data rests and is processed, and under whose control |

### Residency vs retention

- **Data residency** is about **where** data is stored and processed (a jurisdiction, a cloud boundary, a region).
- **Retention / zero data retention (ZDR)** is about **how long** data is kept after processing.

ZDR does not satisfy a residency obligation. Mirroring documents into the firm's cloud while sending model inputs to an external endpoint does not satisfy it either: the inputs still leave the boundary. An isolated sandbox outside the required boundary is isolated, but it is not inside the boundary.

### Binding constraints vs preferences

The official sample illustrates the pattern: legal requires inputs to stay inside the firm's cloud boundary (binding, backed by attestations); product wants new features immediately (preference); platform prefers that Anthropic host the loop (preference). The residency constraint decides: deploy through the firm's cloud surface and accept feature lag plus ownership of the runtime and its session state. Any option claiming all three are satisfied with no trade-off should be rejected.

### Typical pairings

| Situation | Surface | Runtime |
|---|---|---|
| Residency inside existing cloud, attestations held | That cloud's surface | Self-hosted loop or Agent SDK in the firm's environment |
| No residency constraint, no ops team, wants new features | Anthropic API | Claude Managed Agents |
| Unattended code migrations in CI with CI secrets | Any approved surface | Headless Claude Code or Agent SDK on the CI runner |
| Data and code execution must stay inside a VPC | Approved cloud surface | Self-hosted Agent SDK in the VPC |
| Procurement through a cloud commitment | That cloud's surface | Depends on ops capacity and custody |

## How the exam frames it

Stems list three or four stakeholder statements and ask which constraint decides and what trade-off is accepted. Distractors: ZDR offered as a residency solution; mirroring data; a hosted runtime on a surface where it may not exist; "all requirements satisfied, no trade-off"; personal credentials or laptops for production automation; self-hosting by default for a team with no operations capacity.

## Decision framework

1. Identify binding constraints: residency with attestations, compliance scope, procurement, custody of data and code execution.
2. Choose the surface that satisfies them.
3. Check model and feature availability on that surface and region.
4. Choose the runtime by operational ownership: managed if allowed and no ops capacity; self-hosted if custody or sandbox location is binding.
5. State the trade-offs: feature lag, runtime ownership, session state, sandboxing.

## Worked example

**Scenario.** A European insurer runs everything on Azure and holds residency attestations for an EU region. It wants an agent that reads claim files, runs Python analysis on them and keeps multi-day session context. The innovation team wants the newest agent features; security requires that claim files and code execution never leave the insurer's Azure tenancy.

**Reasoning.** Two binding constraints: model inputs inside the Azure boundary, and execution inside the tenancy. The newest features are a preference. A managed runtime hosted elsewhere fails custody. ZDR on the first-party API fails residency.

**Answer.** Claude through Microsoft Foundry in the attested EU region, with a self-hosted Agent SDK runtime inside the insurer's tenancy providing the sandbox and session store. Accept possible feature lag and the operational burden of hosting the loop, sandbox and state.

**Why alternatives fail.** "Anthropic API with ZDR" confuses retention with residency. "Managed Agents with an isolated sandbox" places execution outside the tenancy. "Foundry plus a hosted runtime, no trade-off" assumes availability and ignores the constraint conflict.

## Exam traps

- **ZDR as residency** → governs retention, not location → choose the surface and region in the jurisdiction.
- **No-trade-off answer** → surfaces constrain runtimes and features → name the trade-off.
- **Isolation equals location** → a sandbox elsewhere is still elsewhere → self-host inside the boundary.
- **Mirroring data** → inputs still leave the boundary → process inside it.
- **Personal credentials or laptops** → violates least privilege and secrets management → CI runner with CI secrets.
- **Self-host by default** → teams without ops capacity → managed runtime when constraints allow.

## Key terms

- **Deployment surface:** where the model is accessed: Anthropic API, Amazon Bedrock, Google Vertex AI, Microsoft Foundry.
- **Agent runtime:** what executes the agent loop, tools and state.
- **Claude Agent SDK:** the agent harness behind Claude Code, usable programmatically and self-hosted.
- **Headless Claude Code:** non-interactive Claude Code for scripts and CI.
- **Claude Managed Agents:** Anthropic-hosted agent loop, sandbox and session state.
- **Data custody:** who controls where data rests and is processed.
- **Feature lag:** delay or difference in model and feature availability on a surface.

## Check yourself

- **Q:** Does zero data retention satisfy an EU residency obligation? **A:** No; it limits retention, not processing location.
- **Q:** A startup with no ops team and no residency needs wants long-running sandboxed agents and the newest features. **A:** Claude Managed Agents on the Anthropic API, accepting less control over custody.
- **Q:** Nightly migrations across 200 repos using CI secrets? **A:** Headless Claude Code or the Agent SDK on the CI runner with scoped tools.
- **Q:** What two trade-offs come with moving to a cloud surface for residency? **A:** Possible feature lag and owning the agent runtime and session state when a hosted runtime is unavailable there.
