# Skill 1.3: Architectural Pattern Selection

**Domain 1: Solution Design and Architecture (18% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Selecting among workflow, agentic, augmented-LLM, and Skills-based architectural patterns for a use case with stated reuse, governance, and risk-profile constraints, and justifying the delegation boundary the selected pattern establishes.

**One-minute summary**

- Augmented LLM: one call enriched with retrieval, tools or memory.
- Workflow: predefined steps in code (prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer).
- Agentic: the model chooses its own steps in a tool loop; for paths you cannot predict.
- Skills: packaged reusable capabilities (instructions + scripts + resources) with progressive disclosure.

> Decision rule: Start with the simplest thing that works. When steps are well defined, a workflow wins on cost, latency and auditability.

Common traps: Agentic by default; Multi-agent for a fixed classification problem.

## Why it matters

Pattern selection is where architects most often over-engineer. Anthropic's guidance in "Building effective agents" is explicit: find the simplest solution possible and increase complexity only when needed. Agentic systems trade latency and cost for flexibility; that trade is worth it only when the task genuinely requires model-driven control flow. The exam rewards candidates who match the pattern to the stated reuse, governance and risk constraints, and who can say where the pattern draws the line between what the model decides and what the code enforces.

## Core concepts

### Augmented LLM

The building block: a single model call enhanced with **retrieval, tools and memory**. Use it when one well-informed response answers the need (for example "what does my policy cover?" with retrieval of the policy wording and a read-only status lookup). It is fast, cheap and easy to reason about. The delegation boundary is narrow: the model answers; it takes no autonomous multi-step actions.

### Workflows

Systems where LLM calls and tools are orchestrated through **predefined code paths**. Anthropic describes five common workflow patterns:

- **Prompt chaining:** a task split into fixed sequential steps, each processing the previous output, with programmatic checks (gates) between steps.
- **Routing:** classify an input and direct it to a specialized prompt, tool or model tier.
- **Parallelization:** sectioning (independent subtasks in parallel) or voting (the same task several times for confidence).
- **Orchestrator-workers:** a central LLM breaks down a task dynamically and delegates to workers, then synthesizes. Subtasks are not predefined.
- **Evaluator-optimizer:** one call generates, another evaluates against criteria, iterating until acceptable.

Workflows win when steps are known: they offer predictability, auditability, lower latency and lower cost. Deterministic validations stay in code.

### Agents

Systems where the **model dynamically directs its own process and tool usage**, operating in a loop: act, observe tool results, decide the next step, until a stop condition. Use agents for open-ended problems where the number and order of steps cannot be predicted (incident diagnosis, research, coding tasks). Agents need:

- Clear, well-documented tools (the agent-computer interface).
- Iteration or budget limits to bound cost.
- Ground truth from the environment at each step (tool results).
- Guardrails: the tools and their permissions define the space of possible actions; hard limits live in code.
- Human checkpoints before irreversible actions.

### Skills-based

**Agent Skills** package instructions, scripts and resources into a folder with a SKILL.md. Their metadata is loaded up front, and the full content loads only when relevant (**progressive disclosure**), so many skills can be available without bloating context. Skills are the pattern for **reuse and governance**: one owner, versioning, central review, consistent behavior across many agents or teams. They fit when the same capability (brand formatting, a credit-risk methodology, a regulated document template) is needed in multiple places.

### The delegation boundary each pattern establishes

| Pattern | Who decides the steps | Where hard limits live |
|---|---|---|
| Augmented LLM | Code (one call) | Tool scope, retrieval filters |
| Workflow | Code | Code between steps (gates, validators) |
| Agentic | Model, within tool space | Tool permissions, limits validated in code, approval gates |
| Skills-based | Packaged capability, invoked by agent or workflow | Skill content governance, plus the host's permissions |

A recurring exam point: in an agentic pattern the model chooses the sequence, but **the tools and their permissions are the boundary**. A refund agent may decide when to call the refund tool, but the maximum amount and eligibility must be validated in the tool, not in the model's reasoning or a later log review.

### Constraints that drive the choice

- **Reuse across teams + governance** → Skills.
- **Fixed, auditable steps + regulatory audit** → workflow, model only where it adds value (narrative, extraction).
- **Unpredictable path + read-only exploration** → agent with iteration limit; gate write actions.
- **Single answer + low latency + no actions** → augmented LLM.
- **High-risk actions** → whatever the pattern, keep them behind deterministic gates.

## How the exam frames it

Stems state reuse ("nine teams need the same capability"), governance ("single owner, versioned, centrally reviewed"), risk ("remediation tools affect production") and predictability ("each incident is different"). Distractors: an autonomous agent for a fixed monthly report, a multi-agent system for simple Q&A, a mega-agent replacing nine agents, copying instructions into every prompt, fine-tuning per team, or loading a month of logs into one call.

## Decision framework

| Stated constraint | Pattern | Delegation boundary |
|---|---|---|
| Steps known, audit required | Workflow | Model drafts; code validates; human reviews |
| Steps unknown, read-only tools | Agentic with iteration cap | Model chooses tools; writes need approval |
| One answer, low latency, no actions | Augmented LLM | Read-only tools scoped to the user |
| Same capability across teams, governance | Skills-based | Versioned skill, single owner |
| Inputs of distinct types | Workflow with routing | Classifier routes; specialists handle |
| Quality needs iteration against criteria | Evaluator-optimizer | Evaluator criteria fixed in code or rubric |

## Worked example

**Scenario.** A logistics company wants to automate customs declarations. Every shipment follows the same steps: extract invoice fields, map goods to tariff codes from a reference table, compute duties with fixed rules, generate the declaration, and submit to the customs authority. Submissions are legally binding. The authority audits the process yearly.

**Reasoning.** The steps are known and identical every time. Duty computation is deterministic and must not be left to the model. Tariff mapping benefits from the model (fuzzy product descriptions) but must be checked against the reference table. Submission is binding.

**Answer.** A workflow: Claude extracts fields and proposes tariff codes with justifications; code validates codes against the reference table and computes duties; a declarant approves the submission. An agent would add cost and unpredictability; a multi-agent system would add failure points with no benefit.

**Why alternatives fail.** "An autonomous agent with access to the customs API" gives the model control over a binding action and an unpredictable path. "One augmented call that also submits" mixes a binding action into a single model step. "A multi-agent system with one agent per field" fragments a simple sequential task.

## Exam traps

- **Agentic by default** → autonomy adds cost, latency and risk → workflow when steps are known.
- **Mega-agent** → one agent with all capabilities mixes contexts → separate scoped agents or Skills.
- **Copy-paste instructions** → divergence, no owner → Skills.
- **Fine-tune per team** → expensive, hard to govern → Skills or shared prompts.
- **Context stuffing** → loading everything into one call → retrieval or agentic search.
- **Logs as limits** → logging is not a boundary → validate limits in the tool.

## Key terms

- **Augmented LLM:** a model call enhanced with retrieval, tools and memory.
- **Workflow:** LLM calls orchestrated through predefined code paths.
- **Agent:** a model that dynamically directs its own process and tool use in a loop.
- **Prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer:** the canonical workflow patterns.
- **Agent Skill:** a packaged, versioned capability loaded via progressive disclosure.
- **Delegation boundary:** the line between what the model decides and what code, permissions or humans enforce.

## Check yourself

- **Q:** A monthly regulatory report with fixed steps and a full audit requirement: which pattern? **A:** A workflow with deterministic validation; the model only drafts the narrative.
- **Q:** Incidents vary and diagnostic tools are read-only; remediation affects production. **A:** Agentic with an iteration limit for diagnosis; remediation behind human approval.
- **Q:** Nine teams need the same methodology with a single owner. **A:** Package it as a versioned Skill.
- **Q:** In an agentic refund flow, where does the maximum refund limit belong? **A:** In the tool's code validation, not in the prompt or audit log.
