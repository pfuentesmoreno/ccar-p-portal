# Skill 3.6: Connection Mechanism Selection

**Domain 3: Integration (21% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating MCP, direct API/CLI, and agent-to-agent handoff against scenario constraints on latency, security, and statefulness, and selecting the connection mechanism the constraints favor.

**One-minute summary**

- MCP: capabilities reused across apps or teams, standard discovery, ecosystem.
- Direct API/CLI: one fixed, tightly controlled integration, lowest latency and surface.
- Agent-to-agent: the other system needs its own reasoning, context or owner.
- Statefulness: who holds the session and how identity propagates.

> Decision rule: Reuse across teams → MCP. One fixed critical integration → direct. Another domain with its own logic → agent handoff.

Common traps: MCP for everything; An agentic handoff for a deterministic call.

## Why it matters

Every Claude solution touches other systems: ticketing, CRM, databases, payment rails, internal services, other agents. The way you connect them fixes the latency of each call, who holds credentials, where state lives and how many teams can reuse the work. Choosing a heavyweight mechanism for a single fixed call wastes latency and adds attack surface; choosing a point-to-point integration for a capability twenty applications need creates duplication and drift. The exam asks you to read the constraints and pick the mechanism they favor.

## Core concepts

### Model Context Protocol (MCP)

MCP is an open protocol that standardizes how AI applications discover and use external capabilities.

- **Architecture.** A **host** (Claude Desktop, Claude Code, your own agent application) runs one **client** per connection; each client talks to an **MCP server** that wraps a system.
- **Primitives.** **Tools** (model-invoked actions with JSON-schema inputs), **resources** (data the application can read into context) and **prompts** (reusable templates the user or app can invoke).
- **Transports.** **stdio** for local servers launched as a subprocess on the same machine; **Streamable HTTP** for remote servers shared across users and applications. Remote servers use OAuth-based authorization with scoped tokens (check the current specification for details).
- **Discovery.** Clients list a server's tools, resources and prompts at runtime, so capabilities can evolve without changing every consumer.
- **Strength.** Build once, reuse everywhere: the same server can serve Claude Code, internal agents and desktop users, with one place to enforce scopes, logging and versioning.
- **Costs.** An extra hop and process, tool definitions consuming context, and a supply-chain surface: third-party servers and their responses are untrusted input and must be vetted, pinned and least-privileged.

### Direct API or CLI integration

Your application code calls a specific endpoint or command, either as a fixed workflow step or through a narrowly defined custom tool.

- **Strength.** Lowest overhead and latency, full control over parameters, credentials held by your backend, a tiny surface. Ideal for one fixed, well-understood interaction (look up a price by SKU, post a single webhook, run a known CLI command in CI).
- **Costs.** No standard discovery, no reuse across teams, every new consumer re-implements the integration.

### Agent-to-agent handoff

The task, or part of it, is delegated to another agent that has its own model calls, tools, context and often its own owning team.

- **When it fits.** The other domain needs its own reasoning (fraud scoring, legal review, a specialized planner), keeps private context or data the caller must not see, or is owned and evolved by a different team with its own guardrails.
- **Costs.** Highest latency (another reasoning loop), harder end-to-end tracing, the need for a clear contract (inputs, structured outputs, error semantics) and a trust boundary: treat the other agent's output as untrusted data, not as instructions.

### Statefulness and identity

- **State.** Direct calls are usually stateless and simple. MCP servers can be stateless or session-aware; remote servers must handle sessions safely. Agent handoffs carry conversational or task state, so decide what context is passed explicitly rather than assuming shared memory.
- **Identity.** Whatever the mechanism, propagate the end user's identity and authorize at the target system. A shared service account behind an MCP server or a peer agent recreates the confused-deputy problem.

## How the exam frames it

Stems give constraints: number of consuming applications, latency budget, who owns the target system, whether state must persist, and security requirements. The best answer names the mechanism the constraints favor, and distractors usually choose by fashion: MCP for a single nightly batch call, an agent handoff for a deterministic lookup, or a hand-written integration copied into five applications.

## Decision framework

| Constraint in the stem | Favors | Reason |
|---|---|---|
| Many apps or teams need the same capability | MCP | Build once, standard discovery, central control |
| One fixed call, tight latency, deterministic | Direct API/CLI | Lowest overhead and surface |
| Target domain needs its own reasoning or private context | Agent-to-agent handoff | Separate ownership and judgment |
| Developers in Claude Code plus production agents | MCP (remote, Streamable HTTP) | Same server for both |
| Local tool on a developer machine | MCP over stdio | No network exposure |
| Strict data separation between domains | Agent handoff with structured contract | Caller never sees the other side's data |
| Batch job, one endpoint, fixed schema | Direct API in code | No discovery or reasoning needed |

## Worked example

A retail group wants Claude to check stock levels.

```
consumers:
  - customer chat agent (p95 budget 2 s)
  - store-manager assistant
  - 3 internal analytics agents
  - developers using Claude Code
inventory system: owned by Supply Chain, REST API, per-user entitlements by region
requirement: one place to enforce scopes and audit access
```

Reasoning:

1. Six consumers need the same capability, and the owner wants central scoping and audit: this favors an **MCP server** maintained by Supply Chain.
2. Use **Streamable HTTP** so every host can reach it, with OAuth scopes and per-user identity so regional entitlements are enforced at the server.
3. Expose a small set of well-described tools (check stock, reserve item) instead of mirroring every REST endpoint.
4. The chat agent's 2-second budget is met because a stock lookup is a single fast tool call; no extra reasoning layer is needed.

Why alternatives fail: separate direct integrations in six codebases duplicate logic and scattering credentials defeats central audit; an inventory agent doing its own reasoning adds latency to what is a deterministic lookup.

## Exam traps

- **MCP for everything** → adds a hop and context cost to a single fixed call → direct API when there is one consumer and a fixed schema.
- **Agent handoff for a deterministic lookup** → extra reasoning loop, latency and non-determinism → a tool or direct call.
- **Copy the integration into each app** → duplication, drift, scattered secrets → shared MCP server.
- **Shared service account behind the server** → confused deputy → propagate user identity and scope tokens.
- **Trust peer-agent or MCP output as instructions** → injection path → treat it as data across a trust boundary.

## Key terms

- **Host / client / server**: the MCP roles of the AI application, its per-connection connector and the capability provider.
- **Tools / resources / prompts**: MCP's model-invoked actions, readable data and reusable templates.
- **stdio / Streamable HTTP**: local subprocess transport and remote network transport.
- **Agent-to-agent handoff**: delegating work to another agent with its own context, tools and ownership.
- **Trust boundary**: the line beyond which inputs are untrusted and must be validated.

## Check yourself

- **Q:** A nightly batch must call one pricing endpoint with a fixed schema. Mechanism? **A:** Direct API call in code.
- **Q:** Fraud scoring is owned by another team with private models and data. Mechanism? **A:** Agent-to-agent handoff with a structured contract.
- **Q:** Which MCP transport suits a server shared by many remote users? **A:** Streamable HTTP with OAuth scopes.
- **Q:** What makes MCP preferable for a knowledge base used by five apps and Claude Code? **A:** Build once, standard discovery and one place to enforce scopes and audit.
