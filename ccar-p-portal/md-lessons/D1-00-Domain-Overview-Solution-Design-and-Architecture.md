# Domain 1 overview: Solution Design and Architecture (18%)

## What this domain covers

Domain 1, **Solution Design and Architecture**, is worth **18%** of the scored items, roughly **11 of the 60** that count. It tests whether you can turn a business problem into a Claude architecture that is safe, scalable, affordable and operable, and whether you can defend each choice against the constraints the scenario states.

Almost every item gives you a business context (a bank, a hospital, a retailer, a SaaS vendor, a public agency), a proposed or partial design, and a set of constraints. Some constraints are binding (data residency backed by attestations, a hard cost ceiling, a latency SLA, legal accountability) and some are preferences (the product team would like new features early, the platform team would prefer not to own session state). Your job is to tell them apart and pick the option that satisfies every binding constraint while accepting an explicit trade-off on the preferences.

## The architect's mindset

- **Start from the simplest thing that works.** A single well-prompted call, then a fixed workflow, then an agent, then multiple agents. Move up only when a stated requirement forces you to.
- **Enforce what must always hold in code, permissions or infrastructure,** never only in a prompt.
- **Reversibility, stakes and accountability decide who does what.** Claude prepares; humans keep irreversible, high-stakes and legally accountable decisions.
- **Every surface and runtime choice has a cost.** An answer that claims "no trade-off" is almost always wrong.
- **Measure value against the pillars the business declared,** inside the stated ceiling.

## The six skills at a glance

| Skill | The question it asks |
|---|---|
| Task Delegation Between Claude and Humans | Who should do each step, and why? |
| End-to-End Architecture Evaluation | Does the design meet scalability, maintainability and access control, and what breaks first? |
| Architectural Pattern Selection | Workflow, agentic, augmented LLM or Skills-based? |
| Orchestrator and Subagent Decomposition | Where will task boundaries, control flow or synthesis fail? |
| Value-Based Architectural Decisions | Which option maximizes measurable outcome under the ceiling? |
| Deployment Surface and Agent Runtime Selection | Which surface and runtime, and what trade-off do we accept? |

## Top decision rules

> Identify the binding constraint first; it usually eliminates half the options before you compare the rest.

- Residency backed by existing attestations beats feature freshness and hosting preferences.
- Zero data retention governs how long data is kept, not where it is processed.
- Well-defined steps favor a workflow over an agent on cost, latency and auditability.
- A decomposition fails at its contracts: overlapping tasks, free-text results, missing error states.
- A higher aggregate accuracy does not change the nature of an irreversible action.
- Options that break a stated ceiling are invalid, however attractive their quality numbers.
