# Skill 3.1: Least-Privilege Tool Configuration

**Domain 3: Integration (21% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating an agent or subagent tool configuration against least-privilege and minimal-footprint principles, and determining which tool connections to remove, scope down, or replace with a context-efficient access pattern.

**One-minute summary**

- Remove what the role does not need: it eliminates attack surface.
- Scope down: read-only, specific tables, amount limits, allowlisted destinations.
- Too many overlapping tools hurt selection and cost tokens every call.
- Replace with efficient access: one search or code tool instead of 40 endpoints.

> Decision rule: Removing beats watching. Logging, confirmations or bigger models manage risk; they do not remove it.

Common traps: Add logging to the dangerous tool; Ask for confirmation but keep the capability.

## Why it matters

Every tool you give an agent is a capability that a model error, a confused user or a prompt injection can trigger. Tools also cost tokens on every request and compete with each other during tool selection. An over-equipped agent is therefore **less safe, more expensive and less accurate** at the same time. The exam rewards the architect who shrinks the agent to exactly what the role needs.

## Core concepts

### Least privilege and minimal footprint

**Least privilege** means an agent holds only the permissions its task requires. **Minimal footprint** extends that idea to agentic systems: the agent should touch as few systems, hold as few credentials and leave as few side effects as possible, and it should not acquire resources or capabilities beyond the current task.

Start from the **role**, not from what the platform makes available. If human tier-1 agents only read tickets and draft replies, the AI tier-1 agent should only read tickets and draft replies. Usage data in an artifact (for example, a refund tool invoked 3 times in 30 days) is a strong hint that a tool does not belong to the role.

### Three moves: remove, scope down, replace

| Move | When | Example |
|---|---|---|
| **Remove** | The role never needs the capability | Delete `delete_account` and `issue_refund` from a support drafting agent |
| **Scope down** | The capability is needed but too broad | Read-only DB credential on two tables; refund limit of 50 instead of 5,000; email only to the address on file |
| **Replace** | Many tools, or one open-ended tool, can be served by a narrower or more context-efficient pattern | 38 near-identical report tools become one typed tool with an enum; a raw `run_sql` becomes `get_opportunity(id)` |

Removal is the strongest control because it **eliminates** the attack surface instead of managing it.

### Why too many tools hurt

- **Selection accuracy drops.** Overlapping names and descriptions make the model pick the wrong tool or hesitate between similar ones.
- **Tokens grow on every call.** Tool definitions are part of the prompt prefix; dozens of verbose schemas can add thousands of tokens per request. Prompt caching lowers the price but does not fix confusion.
- **Attack surface widens.** Each write or delete tool is a path an injected instruction can try to use.

### Context-efficient access patterns

When a large set of tools is genuinely needed, replace the "load everything" approach with a pattern that keeps definitions small:

- **One parameterized, typed tool** over a curated view, with enums for allowed values.
- **A search tool** or **tool search / deferred loading** so that only relevant tool definitions are loaded (check current docs for the exact mechanism on your surface).
- **Code execution** against a constrained API, where the agent writes short scripts instead of calling dozens of endpoint tools. This is powerful but must run sandboxed and with scoped credentials.

Context efficiency never justifies opening arbitrary access. Replacing 38 read-only tools with a read/write `run_sql` is the wrong kind of consolidation.

### Subagent-specific tool sets

In orchestrator/subagent systems, give each subagent only the tools of its task. The most important rule: **components that read untrusted content (web pages, data rooms, emails, retrieved documents) should not hold side-effecting tools.** Keep effects (sending email, writing reports, spawning agents, payments) in the component that owns the responsibility, usually the orchestrator or a deterministic workflow step.

### Configuration surfaces you should know

- **Claude Code and the Agent SDK** let you allow or deny tools explicitly (allowed and disallowed tool lists, permission rules per tool and per command pattern). Managed settings can enforce denials organization-wide.
- **MCP hosts** can expose only a subset of a server's tools to a given agent (an allowlist on the host side), even if the server publishes 85 tools.
- **Credentials** are part of the tool configuration: a narrow tool backed by an admin credential is still over-privileged. Use fine-grained, short-lived tokens limited to the resource.

### Detective vs preventive controls

Logging, SIEM alerts, weekly audits and "ask the user to confirm" are **detective or friction** controls. They are useful as defense in depth but are rarely the best answer when the question asks how to apply least privilege. A confirmation prompt leaves the capability reachable and moves the risk to a user who may be tricked.

## How the exam frames it

- A configuration artifact lists tools, scopes and sometimes usage counts. You must spot the tools the role does not need, or the credential that is broader than the tool.
- A multi-agent diagram where research subagents that process external content can also send email or spawn agents.
- An MCP server with dozens of tools plus symptoms: wrong tool selection, high tokens per request.
- Distractors: add logging, add a confirmation step, add a system-prompt rule, switch to a bigger model, split the same bloated tool set across more subagents.

## Decision framework

| Signal in the scenario | Best move |
|---|---|
| Tool unused or outside the role | Remove it |
| Tool needed but broad (write when read suffices, all tables, high limits, any destination) | Scope it down |
| Many near-duplicate read tools, token bloat, selection errors | Consolidate into one typed tool or a search pattern |
| Hundreds of tools, few used per session | Progressive discovery (tool search) plus a small always-loaded core |
| Subagent reads untrusted content and holds effects | Strip effects from that subagent; keep them in the accountable component |
| Narrow tool backed by an admin credential | Replace the credential with a fine-grained, short-lived, resource-scoped one |

## Worked example

A logistics company runs an agent that answers carrier questions about shipment status.

```
agent: carrier-assistant
tools:
  get_shipment(id)            uses: 18,402 / 30d
  search_shipments(query)     uses:  9,977 / 30d
  update_shipment(id, fields) uses:      4 / 30d
  cancel_shipment(id)         uses:      0 / 30d
  export_all_shipments()      uses:      1 / 30d
credential: svc-logistics (read/write on all schemas)
```

1. **Role:** carriers ask about status. The human desk that does this job cannot update, cancel or export.
2. **Usage:** the three effect or bulk tools are almost never used, which confirms they are outside the role.
3. **Remove** `update_shipment`, `cancel_shipment` and `export_all_shipments`.
4. **Scope down** the credential: read-only, shipments view only, ideally filtered to the carrier's own shipments based on the authenticated identity.
5. Result: smaller prompt, fewer selection errors, and an injected "cancel all shipments" instruction has nothing to call.

Why the alternatives fail: logging every cancel call detects damage after it happens; a confirmation dialog still lets a tricked carrier confirm; a system-prompt rule is advisory; a larger model is not an authorization control.

## Exam traps

- **Detective instead of preventive** → logging or SIEM alerts do not stop the action → remove or scope the tool.
- **Confirmation instead of removal** → the capability stays reachable → remove it if the role does not need it.
- **Prompt as guarantee** → instructions do not bind tool access → enforce in configuration and credentials.
- **Bigger-model fix** → capability is not authorization, and bigger models do not fix 85 overlapping tools → reduce the tool set.
- **Monolithic MCP with all tools** → exposes everything to every agent → host-side allowlist per agent.
- **Consolidating into an open-ended tool** → a read/write SQL tool is broader than 38 read-only tools → consolidate into a narrow typed tool.

## Key terms

- **Least privilege:** grant only the permissions the task requires.
- **Minimal footprint:** touch as few systems and hold as few capabilities and credentials as the task allows, and avoid unnecessary side effects.
- **Tool bloat:** too many or overlapping tools, degrading selection and increasing tokens and risk.
- **Context-efficient access pattern:** a way to reach many capabilities without loading many definitions (typed parameterized tool, search tool, tool search, sandboxed code execution).
- **Host-side allowlist:** the agent host exposes only selected tools from an MCP server.

## Check yourself

- **Q:** A drafting agent has a refund tool used three times in a month and the role cannot issue refunds. Best fix? **A:** Remove the refund tool from the agent's configuration.
- **Q:** Why is adding a confirmation step to a delete tool usually not the best answer? **A:** The capability remains reachable; it adds friction but does not remove the attack surface.
- **Q:** 38 read-only report tools cause confusion and 22k tokens of definitions. What replaces them? **A:** One read-only parameterized tool with enums over a curated view (or a search pattern), not an open SQL tool.
- **Q:** Which subagents must not hold side-effecting tools? **A:** Those that process untrusted external content; effects stay in the accountable component.
