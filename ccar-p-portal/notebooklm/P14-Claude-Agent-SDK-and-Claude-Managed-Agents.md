# Platform: Claude Agent SDK and Claude Managed Agents

Assumed knowledge for the CCAR-P exam (Claude platform reference).


## Why this matters for CCAR-P

Deployment Surface and Agent Runtime Selection (Domain 1) asks you to choose among a **Messages API loop**, a **self-hosted Agent SDK or headless Claude Code**, and **Claude Managed Agents**, and to justify trade-offs in latency, feature availability, hosting, session state, sandboxing and data custody. Domain 7 asks you to configure the SDK for teams.

## Option 1: your own Messages API loop

You write the loop: call the API, execute tools, manage history, retries, state and storage.

- **Pros**: maximum control and transparency; minimal dependencies; works on any surface that serves the Messages API.
- **Cons**: you build everything an agent harness provides (context management, permissions, tool execution sandbox, session persistence, subagents).
- **Fits**: simple tool-using assistants, workflows, highly bespoke control flow.

## Option 2: Claude Agent SDK (self-hosted)

The Agent SDK is the agent harness that powers Claude Code, packaged as a library (TypeScript and Python). It gives you:

- **Built-in tools**: file read, write and edit, bash, glob and grep search, web fetch and search, and more; plus your **custom tools** (in-process) and **MCP servers**.
- **Permissions**: allowed and disallowed tool lists, permission modes (`default`, `acceptEdits`, `plan`, `dontAsk`, `bypassPermissions`, and `auto` where supported), and a callback to approve or deny individual tool calls programmatically.
- **Hooks**: callbacks on events such as before and after tool use, prompt submission, stop, session start and end, to enforce policy and audit.
- **Subagents**: programmatically defined or loaded from files, each with its own prompt, tools and model.
- **Sessions**: continue, resume or fork conversations; the SDK persists transcripts.
- **Context management**: automatic compaction for long runs.
- **Setting sources**: whether to load filesystem configuration (CLAUDE.md, settings, Skills, commands) from user, project or local scopes; explicit control matters for reproducible server deployments.

### Self-hosting responsibilities

When you run the SDK yourself you own:

- **Sandbox and isolation**: containers or VMs per session, filesystem and network restrictions, especially if bash or code execution is enabled.
- **Session state**: storage of transcripts and working files, resumption, cleanup.
- **Scaling**: concurrency, queueing, rate limits, cost controls.
- **Data custody**: where files, transcripts and logs live; retention and deletion.
- **Security**: credentials scoped per session or user, secrets management, audit logging.
- **Upgrades**: SDK and model version pinning.

The SDK can call Claude through the Anthropic API or cloud surfaces such as Amazon Bedrock, Google Vertex AI and Microsoft Foundry (check docs), so a self-hosted runtime is the usual answer when data must stay inside your cloud boundary.

## Headless Claude Code as a runtime

Claude Code in non-interactive mode (`claude -p`) is itself a runtime for automation: CI jobs, scheduled maintenance, scripted refactors. It reads project configuration (CLAUDE.md, settings, hooks, Skills), supports structured JSON output and tool allow lists, and is governed by the same managed settings as interactive use. It is ideal when the workload is code-centric and the team already standardises on Claude Code configuration.

## Option 3: Claude Managed Agents

Claude Managed Agents is Anthropic's **hosted** agent infrastructure: Anthropic runs the agent loop, sessions and sandboxed execution environments; you define the agent (instructions, tools, Skills, MCP connections) and interact through an API.

- **Pros**: least operational burden; no harness, sandbox or session store to run; scaling handled; new platform capabilities typically arrive first.
- **Cons and trade-offs**: data, files and session state live in Anthropic-managed infrastructure (custody and residency implications); less control over the execution environment; availability depends on the surface (first-party API; check docs for cloud marketplaces and regions).
- **Fits**: teams that want production agents quickly and whose compliance posture allows Anthropic-hosted execution.

## Choosing a runtime

| Constraint | Leans toward |
|---|---|
| Data and model inputs must stay in the customer's cloud boundary | Self-hosted Agent SDK (or own loop) on Bedrock / Vertex AI / Foundry |
| Platform team does not want to own session state or sandboxes | Claude Managed Agents |
| Newest features needed immediately | First-party API, often with Managed Agents |
| Code-centric automation in CI with existing Claude Code config | Headless Claude Code |
| Simple, fully custom control flow | Own Messages API loop |
| Strict control of execution environment and network egress | Self-hosted SDK in your own sandbox |

> Residency usually binds harder than convenience. If inputs must stay in the customer's cloud, accept a self-operated runtime and some feature lag; reject options that claim no trade-off.

## Configuring the SDK for a team workflow

- Restrict tools with allow lists; deny dangerous patterns explicitly.
- Choose the least permissive permission mode that lets the workflow run; reserve `bypassPermissions` for disposable, isolated sandboxes.
- Use hooks for deterministic rules (block writes outside the workspace, redact secrets in tool output, log every tool call with user identity).
- Define subagents with narrow tools for exploration, testing or review.
- Pin model versions and SDK versions; load setting sources explicitly.
- Emit telemetry (token usage, tool errors, cost per run) to your observability stack.

## Key terms

- **Agent harness**: the runtime that manages the loop, tools, context and permissions.
- **Agent SDK**: the library form of Claude Code's harness.
- **Setting sources**: which filesystem configuration scopes the SDK loads.
- **Claude Managed Agents**: Anthropic-hosted agent loop, sessions and sandboxes.
- **Data custody**: who holds and controls data, files and transcripts.

## Check yourself

- **Q:** A bank requires all model inputs to remain in its existing cloud account, and wants an agent with file and bash tools. Runtime? **A:** A self-hosted Agent SDK (or own loop) calling Claude through that cloud's surface, accepting operational ownership and possible feature lag.
- **Q:** What do you take on when self-hosting the SDK? **A:** Sandboxing, session state, scaling, data custody, credentials and upgrades.
- **Q:** When is Claude Managed Agents a strong choice? **A:** When the team wants minimal operations and Anthropic-hosted execution is acceptable for compliance.
- **Q:** Why load setting sources explicitly in a server deployment? **A:** So behaviour does not depend on whatever CLAUDE.md or settings happen to exist on the host.
