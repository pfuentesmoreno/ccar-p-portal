/* Assumed-knowledge lessons: Foundations review + Claude platform reference. Mini-markdown (see portal renderer). */
window.LREF = [
{id:"f-agentic", group:"Foundations", title:"Agentic architecture and orchestration", md:`
## Why this matters for CCAR-P

The Professional exam assumes you already know how an agent actually runs. Scenarios about decomposition, observability, error recovery and human gates all sit on top of the mechanics below. If you cannot picture the loop, you cannot see where it breaks.

## The agentic loop

An agent is a model called repeatedly in a loop, with tools, until the task is done. With the Messages API the loop is owned by your code (or by a harness such as the Claude Agent SDK, Claude Code or Claude Managed Agents).

1. Send the conversation (system prompt, messages, tool definitions) to the model.
2. Read {{stop_reason}} in the response.
3. If it is {{tool_use}}, the response contains one or more {{tool_use}} blocks, each with an {{id}}, a {{name}} and an {{input}} object. Execute each tool in your code.
4. Append the assistant message unchanged, then append a user message containing one {{tool_result}} block per call, each referencing its {{tool_use_id}}.
5. Call the model again. Repeat until {{stop_reason}} is {{end_turn}} (task finished) or a guard stops you.

~~~
assistant: [text "I'll look up the order", tool_use id=toolu_01 name=get_order input={"order_id":"A-17"}]
user:      [tool_result tool_use_id=toolu_01 content="{status: shipped, eta: 2026-12-09}"]
assistant: [text "Your order shipped and arrives on 9 December."]  stop_reason=end_turn
~~~

> The model never executes anything. It requests a tool call; your code decides whether to run it. That boundary is where permissions, validation, hooks and human approval live.

### Guards every production loop needs

- **Maximum iterations or turns**, so a confused agent cannot loop forever and burn tokens or quota.
- **Token and cost budgets** per task and per user.
- **Timeouts** per tool call and per task.
- **Handling of other stop reasons**: {{max_tokens}} (output truncated; raise the limit or continue), {{pause_turn}} (a long server-tool turn was paused; send the response back to continue), {{refusal}} (the model declined; do not retry blindly).
- **Structured tool errors** returned as {{tool_result}} with {{is_error}} set, so the model can adapt instead of guessing.

## Workflows versus agents

Anthropic distinguishes **workflows**, where code fixes the sequence of LLM calls, from **agents**, where the model decides the next step. Common workflow shapes:

| Pattern | What it does | Use when |
|---|---|---|
| Prompt chaining | Output of step N feeds step N+1, with checks between | Fixed, decomposable sequence |
| Routing | A classifier sends input to a specialised path | Distinct input categories |
| Parallelization | Independent sub-tasks run at once, or the same task runs several times for voting | Speed or confidence |
| Orchestrator-workers | A coordinator splits a task dynamically and delegates | Sub-tasks not known in advance |
| Evaluator-optimizer | One call generates, another critiques, loop until good | Clear quality criteria exist |

Start with the simplest thing that works. Add agency only when the path genuinely cannot be predetermined.

## Coordinator and subagents (hub-and-spoke)

In a multi-agent system a **coordinator** (orchestrator) receives the task, decomposes it, delegates pieces to **subagents**, and synthesises their results.

- Each subagent runs with an **isolated context**. It does not see the coordinator's conversation or other subagents' work. Anything it needs must be passed explicitly in its task prompt: objective, scope, constraints, relevant facts, expected output format.
- The coordinator only sees what subagents **return**. If a subagent returns prose without sources, the coordinator cannot attribute claims. Ask for structured output: findings, sources, confidence notes, and an explicit status such as success, partial or failed.
- Subagents should get **only the tools their task needs**. A research subagent does not need a payment tool.

### Where decompositions fail

- **Task boundaries**: overlapping assignments duplicate work; gaps leave parts uncovered. Narrow decomposition (for example, splitting a broad topic into only one sub-angle) produces incomplete coverage.
- **Control flow**: parallelising sub-tasks that depend on each other; no plan for a failed subagent.
- **Result synthesis**: the coordinator drops sources, merges contradictions silently, or loses the provenance of each claim.
- **Error handling**: a subagent catches an error and returns an empty result that looks like success. Errors must propagate with context (what failed, whether retryable, partial results).

## Task decomposition

Good decomposition produces sub-tasks that are independent where possible, each with a clear definition of done and a verifiable output. For code changes, a common pattern is per-file analysis followed by a cross-file integration pass. For research, split by sub-question, then synthesise with citations.

## Parallel subagents

Independent sub-tasks can run concurrently to cut wall-clock time. Costs: more total tokens, harder tracing, and a synthesis step that must reconcile results. Use when sub-tasks are truly independent and latency matters.

## Session state and resumption

Long tasks outlive a single request. Options:

- **Resume** a saved session (the harness reloads the conversation).
- **Fork** a session to explore an alternative without polluting the original.
- **Start fresh with a summary** when the old context is stale (for example after files changed), passing only verified key facts.

When resuming after the environment changed, tell the agent what changed; otherwise it reasons from outdated tool results.

## Hooks: deterministic enforcement

Prompts are probabilistic. When a rule must hold every time (block refunds above a limit, never write outside a directory, redact PII before logging), enforce it in code at the tool boundary. Harnesses such as Claude Code and the Agent SDK expose **hooks**: callbacks that run before or after a tool call (for example {{PreToolUse}}, {{PostToolUse}}). A pre-tool hook can block or modify a call; a post-tool hook can normalise or redact results.

> If the business rule must hold every time, enforce it in code or a hook, not in the prompt.

## Escalation to humans

Escalate on **explicit, observable criteria**: the customer asks for a human, a policy exception is needed, an action is irreversible or above a threshold, the agent cannot make progress after N attempts. Do not escalate on the model's self-reported confidence or on sentiment alone; neither is a calibrated signal. When escalating, hand over a structured summary: the case facts, what was tried, and what decision is needed.

## Key terms

- **stop_reason**: why the model stopped ({{end_turn}}, {{tool_use}}, {{max_tokens}}, {{stop_sequence}}, {{pause_turn}}, {{refusal}}).
- **tool_result**: the block your code returns with the outcome of a tool call, linked by {{tool_use_id}}.
- **Coordinator / subagent**: hub-and-spoke multi-agent design with isolated subagent contexts.
- **Hook**: code that runs around tool calls to enforce rules deterministically.
- **Explicit context passing**: giving a subagent everything it needs in its prompt, because it shares no memory.

## Check yourself

- **Q:** The model returns {{stop_reason: tool_use}}. What must the next request contain? **A:** The assistant message as returned, followed by a user message with a {{tool_result}} for every {{tool_use}} id.
- **Q:** A research subagent's findings arrive without sources and the final report cannot cite them. Where is the fix? **A:** In the subagent's task prompt and output contract: require structured findings with sources, so the coordinator can preserve provenance.
- **Q:** A refund limit is written in the system prompt but occasionally exceeded. What is the right control? **A:** A deterministic check at the tool boundary (hook or tool-side validation) that blocks refunds above the limit.
- **Q:** Should an agent escalate when it reports low confidence? **A:** Not on that signal alone. Escalate on explicit criteria such as a customer request, policy exceptions, irreversible actions or repeated failure.
`},
{id:"f-tools-mcp", group:"Foundations", title:"Tool design and MCP integration", md:`
## Why this matters for CCAR-P

Domain 3 (Integration, 21%) builds directly on tool design. Least privilege, tool bloat, context-efficient access patterns and connection mechanisms all assume you know how tools are defined, selected and reported back.

## Anatomy of a tool definition

A client tool is declared in the {{tools}} array of a Messages API request:

~~~
{
  "name": "get_customer",
  "description": "Look up one customer by customer ID (format C-123456). Returns profile, plan and open tickets. Use this before any account change. Does not search by name; use search_customers for that.",
  "input_schema": {
    "type": "object",
    "properties": {
      "customer_id": {"type": "string", "description": "Customer ID, e.g. C-104233"}
    },
    "required": ["customer_id"]
  }
}
~~~

- **name**: short, unique, verb-noun.
- **description**: the most important field. The model chooses tools mainly from descriptions. State what the tool does, when to use it, what it returns, input formats, and how it differs from similar tools.
- **input_schema**: JSON Schema for the arguments. Use enums, formats and required fields to constrain inputs. With strict structured outputs enabled on a tool, the model's arguments are guaranteed to match the schema.

### Writing descriptions that differentiate

Tool misselection usually comes from vague or overlapping descriptions (two tools both "get information about orders"). Fixes, in order of preference:

1. Rewrite descriptions to state the boundary between the tools.
2. Rename tools so the names signal the difference.
3. Merge or split tools so each has one clear purpose.
4. Only then add few-shot examples or routing logic.

## Returning results and errors

A tool result goes back as a {{tool_result}} block. For failures, set {{is_error: true}} and return a **structured** message the model can act on:

~~~
{"error_category": "validation", "retryable": false,
 "message": "customer_id must match C-######; got 104233",
 "partial_results": null}
~~~

Useful categories: transient (timeouts, rate limits: retryable), validation (bad input: fix and retry), business rule (policy forbids: do not retry, explain or escalate), permission (not authorised: escalate). Distinguish "the query succeeded and found nothing" from "the query failed"; an empty result disguised as success misleads the agent.

## tool_choice

| Value | Behaviour |
|---|---|
| {{auto}} (default) | The model decides whether to call a tool |
| {{any}} | The model must call some tool |
| {{tool}} with a name | The model must call that specific tool (useful to force structured extraction) |
| {{none}} | The model must not call tools |

Forcing a tool is a classic way to get guaranteed structured output: define an "extract" tool whose schema is the output shape.

## Parallel tool use

The model can return several {{tool_use}} blocks in one response when calls are independent (for example, three lookups). Execute them (concurrently if safe) and return all results in one user message. Parallel calls reduce turns and latency. They can be disabled when order matters.

## Keep tool sets small per agent

Every tool definition costs input tokens on every call, and large overlapping sets degrade selection accuracy. Practical rules:

- Give each agent or subagent only the tools for its role (least privilege also reduces attack surface).
- Prefer a few well-designed, higher-level tools over dozens of thin API wrappers. A tool that does "schedule meeting" beats separate list-calendars, find-slot and create-event tools when the agent always needs all three.
- For very large catalogues, use **progressive discovery**: a tool-search mechanism or deferred loading so definitions enter context only when relevant.
- Return concise, relevant results. Paginate, filter and truncate large outputs; return identifiers the agent can follow up on.

## The Model Context Protocol (MCP)

MCP is an open protocol that standardises how applications expose tools and context to models.

- **Host**: the application the user interacts with (Claude Desktop, Claude Code, your app).
- **Client**: a connector inside the host that keeps a one-to-one connection to a server.
- **Server**: a program exposing capabilities.

### Server primitives

| Primitive | Controlled by | Purpose |
|---|---|---|
| Tools | Model | Actions or queries the model can invoke |
| Resources | Application | Read-only data (files, records, schemas) the host can attach as context |
| Prompts | User | Reusable templates or workflows the user picks |

Resources are a good fit for content catalogues (for example, a list of available documents) so the agent does not need exploratory tool calls just to learn what exists.

### Transports

- **stdio**: the host launches the server as a local subprocess. Simple, local, per-user.
- **Streamable HTTP**: the server runs remotely and is shared; needs authentication (OAuth 2.1) and network security. (The older HTTP+SSE transport is deprecated.)

### Configuration scopes in Claude Code

- **Project scope**: a {{.mcp.json}} file at the repository root, committed to version control, so the whole team shares the same servers.
- **User scope**: personal servers available across all your projects, not shared.
- **Local scope**: personal to you in one project.

Never commit secrets. Reference credentials through environment variable expansion in the config (for example a token read from an environment variable), and keep the actual values in each developer's environment or a secrets manager.

### MCP versus built-in tools

When both an MCP tool and a generic built-in tool (such as a grep tool) could serve, the model picks based on descriptions. If an MCP server's tool is the better path, make its description explicit about when to prefer it.

## Key terms

- **input_schema**: JSON Schema defining a tool's arguments.
- **is_error**: flag on a {{tool_result}} marking a failed call.
- **tool_choice**: control over whether and which tool the model calls.
- **MCP host / client / server**: the three roles of the protocol.
- **Tools / resources / prompts**: MCP's three server primitives.
- **stdio / Streamable HTTP**: local and remote MCP transports.

## Check yourself

- **Q:** Two tools are frequently confused. What is the first fix? **A:** Rewrite their descriptions to state clearly what each does and when to use one over the other.
- **Q:** How do you guarantee a JSON object of a fixed shape from a model call? **A:** Force a specific tool with {{tool_choice}} (or use strict structured outputs) whose schema is the desired shape.
- **Q:** A database tool returns an empty list when the query times out. What is wrong? **A:** It hides a transient failure as a valid empty result; it should return a structured, retryable error with {{is_error}}.
- **Q:** Where should a team's shared MCP server configuration live in Claude Code? **A:** In a project-scoped {{.mcp.json}} committed to the repo, with secrets supplied through environment variables.
`},
{id:"f-claude-code", group:"Foundations", title:"Claude Code configuration and workflows", md:`
## Why this matters for CCAR-P

Domain 7 (Developer Productivity) asks you to scale Claude Code across an organisation: plugins, managed settings, permission modes, hooks, CI. That presumes fluency with the single-team basics below.

## CLAUDE.md: persistent instructions

Claude Code loads memory files into context at the start of a session. They hold build commands, conventions, architecture notes and rules.

| Level | Location (typical) | Shared with |
|---|---|---|
| Managed (enterprise policy) | System-wide path set by IT | Everyone on the machine; cannot be overridden by users |
| Project | {{./CLAUDE.md}} or {{./.claude/CLAUDE.md}} | The team, via version control |
| User | {{~/.claude/CLAUDE.md}} | Only you, all projects |
| Subdirectory | {{CLAUDE.md}} inside a folder | Loaded when Claude works in that folder |

- Files higher in the tree and more specific files combine; more specific instructions win when they conflict.
- **Imports**: a CLAUDE.md can pull in other files with {{@path/to/file}} syntax, keeping the main file short.
- A common mistake: putting team conventions in your user-level file. New teammates never receive them. Team standards belong in the project file, committed.
- Keep it concise and specific. Long, vague memory files waste context on every turn.

### Path-scoped rules

Rules files under {{.claude/rules/}} can declare glob patterns in frontmatter (for example tests or a specific package) so they load only when Claude touches matching files. Use them for conventions that apply to file types spread across the repo, instead of duplicating subdirectory CLAUDE.md files.

## Commands, skills and subagents

- **Custom slash commands**: Markdown prompt files (project: {{.claude/commands/}}; user: {{~/.claude/commands/}}) invoked as {{/name}}, with arguments. Good for repeatable prompts like a review checklist.
- **Skills**: folders with a {{SKILL.md}} (name and description in frontmatter) plus optional scripts and resources, in {{.claude/skills/}}. Claude loads a skill's body only when its description matches the task (progressive disclosure). Frontmatter can restrict tools or run the skill in a forked context to keep verbose output out of the main conversation.
- **Subagents**: Markdown definitions in {{.claude/agents/}} with a name, description, tool list and optional model. Each runs in its own context window, so exploration or noisy work does not fill the main session; it returns a summary.

## Plan mode versus direct execution

- **Plan mode** is read-only: Claude explores, reads files and proposes a plan without editing. Use it for large or ambiguous changes, architectural decisions, multi-file refactors, or unfamiliar code.
- **Direct execution** suits small, well-specified changes (a one-file bug fix with a clear stack trace).
- A strong pattern: plan first, review the plan, then execute; for big tasks, have an exploration subagent gather context first.

## Permissions

Claude Code asks before acting unless rules say otherwise. Rules in settings files use {{allow}}, {{ask}} and {{deny}} lists with tool patterns (for example allowing a specific test command, denying reads of secret files). **Deny wins** over allow. Permission modes (default, acceptEdits, plan, auto, dontAsk, bypassPermissions) set the overall posture; see the Claude Code at scale lesson.

## Hooks

Hooks are shell commands (or other handlers) configured in settings that run on lifecycle events: before a tool call, after a tool call, when the user submits a prompt, when Claude stops, at session start, and others. They make behaviour **deterministic**: run the formatter after every edit, block edits to protected paths, inject context at session start. A pre-tool hook that exits with the blocking code stops the call and feeds the reason back to Claude.

## Settings files

| File | Scope |
|---|---|
| Managed settings (system path) | Organisation policy; highest precedence |
| {{.claude/settings.local.json}} | You, this project; not committed |
| {{.claude/settings.json}} | Team, this project; committed |
| {{~/.claude/settings.json}} | You, all projects |

Settings hold permissions, hooks, environment variables, model choice and more. Command-line flags override project and user settings but not managed policy.

## Headless mode and CI/CD

{{claude -p "prompt"}} runs non-interactively: it processes the prompt, prints the result and exits. Use it in pipelines:

~~~
claude -p "Review the diff in this PR for security issues. Output JSON findings." --output-format json --allowedTools "Read,Grep,Glob"
~~~

- Use structured output ({{--output-format json}}, optionally a JSON schema) so the pipeline can parse results and post inline comments.
- Restrict tools to what the job needs and supply credentials scoped to the job.
- Without the print flag, a CI job may hang waiting for interactive input.
- Official GitHub Actions integration runs Claude Code in workflows (respond to mentions, review PRs).

### Automated code review

- Give the reviewer the project's standards (CLAUDE.md) and explicit criteria: what counts as a bug, what to ignore, severity definitions. Vague instructions ("be thorough") produce noisy reviews.
- A model reviewing its own output in the same session is biased toward its earlier reasoning. Use a separate session or instance for review.
- For large PRs, review per file first, then run a cross-file integration pass.
- When re-reviewing after new commits, include previous findings so it reports only new or unresolved issues.

## Key terms

- **CLAUDE.md**: persistent project, user or managed instructions loaded into context.
- **Path-scoped rules**: rules that load only for matching file globs.
- **Skill**: packaged instructions plus resources, loaded on demand.
- **Subagent**: a specialised agent with its own context window.
- **Plan mode**: read-only exploration and planning.
- **Headless mode**: non-interactive {{claude -p}} for scripts and CI.

## Check yourself

- **Q:** A new developer does not get the team's coding conventions. Likely cause? **A:** The conventions are in someone's user-level CLAUDE.md instead of the committed project CLAUDE.md.
- **Q:** A CI job running Claude Code hangs. What is the usual fix? **A:** Run it headless with {{-p}} (and non-interactive permissions), so it does not wait for input.
- **Q:** When should you use plan mode? **A:** For large, ambiguous or multi-file changes where you want exploration and a reviewed plan before any edit.
- **Q:** Why review AI-generated code in a separate session? **A:** The generating session is anchored on its own reasoning; an independent instance catches more issues.
`},
{id:"f-prompting", group:"Foundations", title:"Prompt engineering and structured output", md:`
## Why this matters for CCAR-P

Domain 2 asks you to diagnose underspecified system prompts and choose the technique that fixes an observed failure with no wasted tokens. You need the full toolbox and, above all, the mapping from symptom to technique.

## Be clear, direct and explicit

Claude follows instructions precisely. Most quality problems are underspecification:

- State the **task, audience, goal and constraints**.
- Give **explicit criteria** instead of vague adjectives. "Flag a comment only if it describes behaviour that contradicts the code" beats "be conservative".
- Explain **why** a rule exists; the model generalises from the reason.
- Say what to do, not only what to avoid, and what to do when uncertain (ask, escalate, mark as unknown).
- Specify the **output format** precisely.

> Fix the cause (missing criteria, scope or format), not the volume. Adding capitals and "IMPORTANT" rarely fixes an underspecified prompt and can over-constrain legitimate cases.

## System prompts and roles

The {{system}} parameter sets role, scope, rules and persistent context. A role ("You are a claims analyst for a property insurer") focuses vocabulary and judgement. Keep task-specific data in user turns and stable instructions in the system prompt (this also helps prompt caching).

## XML tags

Wrap distinct parts of a prompt in tags such as {{<contract>}}, {{<instructions>}}, {{<examples>}}. Tags reduce confusion between instructions and data, make it easy to reference parts ("using the clauses in contract tags"), and make outputs parseable when you ask the model to answer inside tags. Tag names are not magic; consistency matters.

## Few-shot examples

Examples are the most reliable way to fix inconsistent format, tone or judgement.

- Use 3 to 5 **diverse** examples covering edge cases, wrapped in example tags.
- Show the reasoning for ambiguous cases, so the model learns the criterion, not just the label.
- Beware unrepresentative examples: they bias outputs (all examples positive, all from one customer segment).

## Chain of thought versus extended thinking

- **Prompted chain of thought**: ask the model to reason step by step, often in thinking tags, before the answer. Works on any model; visible and controllable; costs output tokens.
- **Extended thinking** (native): the model produces internal thinking blocks before the answer, controlled by a budget or effort setting. Usually better for complex multi-step reasoning, maths, planning and tool-heavy agentic work.
- Neither helps simple tasks (sentiment, routing, extraction from clean text); they add cost and latency. Use evals to decide.

## Prefill

You can start the assistant's response yourself (for example with an opening brace) to force a format or skip preamble. Prefill is not available with every feature (for example, it is incompatible with extended thinking); structured outputs are the more robust way to guarantee JSON.

## Structured output

Options from most to least guaranteed:

1. **Structured outputs** with a JSON schema (strict mode): the response or tool arguments conform to the schema.
2. **Forced tool use**: define a tool whose input schema is the desired shape and set {{tool_choice}} to that tool.
3. **Instructions plus examples** in the prompt, then parse.

Schema design tips: mark truly required fields as required; make fields nullable or optional when the source may not contain them (otherwise the model may invent values to satisfy the schema); use enums with an "other" plus detail field for open categories.

### Validation-and-retry loops

Schema conformance is not semantic correctness. Validate in code (totals add up, dates are plausible, IDs exist). On failure, retry with the specific error fed back ("line items sum to 940 but total is 980; re-extract"). Retries help with format and reasoning errors; they cannot recover information that is not in the source, so escalate or mark missing instead of looping.

## Long documents

- Put long documents at the **top** of the prompt and the question at the end.
- Ask the model to extract relevant **quotes first**, then answer from them; this grounds the answer and reduces hallucination.
- Add document metadata (source, date) inside tags.

## Batch processing

The Message Batches API processes large volumes asynchronously at a discount (about half price), with results within 24 hours (often much sooner). Ideal for nightly reports, bulk classification and evals. Not for anything a user waits on, and not for blocking steps such as a pre-merge check that must answer in minutes. Use a {{custom_id}} per request to match results; resubmit only failed items.

## Symptom to technique

| Symptom | Technique |
|---|---|
| Format varies between runs | Structured outputs or few-shot |
| JSON fails to parse | Structured outputs / forced tool |
| Inconsistent judgement on edge cases | Explicit criteria plus few-shot with reasoning |
| Wrong answers on multi-step problems | Extended thinking or prompted CoT |
| Off-topic or out-of-scope answers | Scope and fallback behaviour in the system prompt |
| Invented facts from documents | Quote extraction, grounding instructions, citations |
| High cost on a simple task | Remove unnecessary reasoning; smaller model |

## Key terms

- **Few-shot**: examples inside the prompt to demonstrate the desired behaviour.
- **Extended thinking**: native reasoning blocks controlled by budget or effort.
- **Prefill**: starting the assistant turn to steer format.
- **Structured outputs**: schema-constrained responses or tool inputs.
- **Validation-and-retry**: code checks plus a retry that includes the specific error.
- **Message Batches API**: asynchronous, discounted bulk processing.

## Check yourself

- **Q:** Outputs have the right content but inconsistent structure. Best fix? **A:** Structured outputs with a schema (or few-shot examples of the exact format).
- **Q:** A three-class sentiment classifier uses step-by-step reasoning and accuracy equals the no-reasoning baseline. What should you do? **A:** Remove the reasoning; it adds cost and latency without benefit.
- **Q:** A required schema field is often absent from source documents and the model fills it with plausible values. Fix? **A:** Make the field nullable or optional and instruct the model to return null when absent.
- **Q:** Can a pre-merge check use the Batch API to save money? **A:** No. Batch is asynchronous with up to 24-hour turnaround, so it does not suit blocking workflows.
`},
{id:"f-context", group:"Foundations", title:"Context management and reliability", md:`
## Why this matters for CCAR-P

Long-running agents, multi-agent synthesis and human escalation appear throughout the Professional exam (context lifecycle in Domain 2, root-cause isolation in Domain 4, human-in-the-loop in Domain 5). This lesson covers the reliability habits Foundations assumes.

## The context window is a budget

Everything the model sees on a call consumes the window: system prompt, tool definitions, documents, conversation history, tool results and thinking. As it fills:

- **Cost and latency rise** with input tokens.
- **Quality can fall**: relevant facts get buried among stale tool output ("context rot"), and details in the middle of very long contexts are used less reliably than those at the start or end.
- **Hard limits** are eventually hit, forcing truncation or summarisation.

Treat context as a scarce resource: include what the current step needs, remove what it no longer needs.

## Preserving key facts across long sessions

Progressive summarisation is risky. Each summary pass can drop or blur exact values (amounts, dates, order IDs, the customer's stated expectation). Once lost, the agent cannot recover them.

A robust pattern is a **case facts block**: a structured, persistent section (in the system prompt or pinned at the top of the conversation) holding verified facts extracted from the conversation, such as account ID, disputed amount, dates, promises already made, and current status. It is updated deliberately and never summarised away.

~~~
<case_facts>
customer_id: C-104233
disputed_charge: 129.00 EUR on 2026-11-28 (invoice INV-88812)
customer_request: refund to original card, not store credit
already_offered: none
status: awaiting refund eligibility check
</case_facts>
~~~

Other techniques:

- **Trim tool results** to the fields that matter before adding them to context (a 40-field order record often needs 5 fields).
- **Clear stale tool output** once it has been used (the platform's context editing feature automates this).
- **Persist notes outside the window** (a memory file or store) for facts needed across sessions.
- **Start a fresh session with a curated summary** when the old context is polluted, rather than carrying it forward.

## Summarisation risks

Summaries are lossy and can introduce errors: merging two similar entities, converting a hedged statement into a definite one, or dropping a constraint. When you must summarise, preserve exact identifiers and numbers verbatim, keep unresolved items explicit, and keep sources attached to claims.

## Escalation to humans

Good escalation criteria are **explicit and observable**:

- The user explicitly asks for a human.
- The request needs a policy exception or authority the agent does not have.
- The action is irreversible or exceeds a threshold (amount, scope).
- The agent has failed to make progress after a defined number of attempts.
- Required information is unavailable or contradictory.

Poor criteria: the model's self-reported confidence (not calibrated), sentiment alone (an angry customer with a simple request can be served; a calm one asking for an exception cannot), or "whenever unsure" without definition.

> Honour an explicit request for a human immediately. Do not keep trying to resolve the issue first.

When multiple records match an ambiguous request (two customers with the same name), ask for a disambiguating identifier rather than guessing.

### Handing off well

An escalation should carry a structured summary: who the customer is, case facts, what was tried, what the customer wants, and what decision is needed. Humans should not have to reread the transcript.

## Error propagation across agents

In multi-agent systems, errors must travel upward with context.

- A subagent should return a structured outcome: status (success, partial, failed), what was attempted, error category, whether retryable, and any partial results.
- **Do not swallow errors** by returning empty results marked as success; the coordinator will synthesise from missing data and present an incomplete answer as complete.
- **Do not abort the whole workflow** for one recoverable failure either; the coordinator can retry, reroute or proceed with explicitly flagged gaps.
- Record which parts of the final output are affected by failures ("coverage gap: regulatory filings unavailable").

## Provenance and citations

For claims an organisation will act on, keep the link between each claim and its source.

- Ask subagents and retrieval steps to return claims with source identifiers, locations (page, section) and dates.
- Preserve those links through synthesis; a summary that strips sources makes verification impossible.
- Use the platform's citations features where available, so answers point to exact passages.
- Prefer extracting quotes first, then answering from the quotes.

## Conflicting sources

When sources disagree:

- **Do not silently pick one.** Report the conflict with both values and their sources.
- Use metadata to reason about it: publication date (one may be outdated), authority (official filing versus blog), scope (different definitions or time periods).
- Let the downstream human or a defined rule decide when the conflict matters.

## Reliability at the system level

- **Idempotent side effects** so retries cannot double-charge or double-send.
- **Bounded loops and budgets** so failures fail fast.
- **Observability**: log each step's inputs, tool calls, outputs and token usage, so failures can be traced to retrieval, prompt, tool or model.
- **Human review where stakes demand it**, placed by reversibility and impact rather than everywhere.

## Key terms

- **Context rot**: degradation as the window fills with stale or irrelevant content.
- **Case facts block**: persistent structured record of verified facts.
- **Escalation criteria**: explicit triggers for human handoff.
- **Error propagation**: passing structured failure information upward instead of hiding it.
- **Provenance**: the traceable link between a claim and its source.

## Check yourself

- **Q:** After several summarisation passes the agent quotes the wrong refund amount. What pattern prevents this? **A:** A persistent case facts block holding exact values, excluded from summarisation.
- **Q:** A subagent's search times out and it returns an empty list as success. What goes wrong and what is the fix? **A:** The coordinator treats missing data as "nothing found"; return a structured, retryable error with partial results so it can retry or flag the gap.
- **Q:** Two reports give different market sizes. How should the synthesis handle it? **A:** Present both values with sources and dates, explain likely reasons, and not silently choose one.
- **Q:** A customer calmly says "I want to speak to a person." What should the agent do? **A:** Escalate immediately, with a structured handoff summary.
`},
{id:"p-models", group:"Platform", title:"Model family and selection", md:`
## Why this matters for CCAR-P

Model Tier Selection (Domain 2), Value-Based Decisions (Domain 1), Cost and Latency Optimization and Model Version Migration (Domain 4) all hinge on knowing how Claude models differ and how they are versioned and retired. Specific model versions change often; the exam reasons in **tiers** and **trade-offs**.

## The three tiers

| Tier | Strengths | Typical use |
|---|---|---|
| **Haiku** | Fastest, cheapest per token | High-volume classification, routing, extraction, moderation, sub-steps in pipelines, real-time UX with tight latency |
| **Sonnet** | Strong capability at moderate cost and latency | Most production assistants and agents, coding, analysis, tool-heavy workflows |
| **Opus** | Most capable reasoning, planning, long and complex tasks | Hard multi-step reasoning, complex agentic coding, research synthesis, high-stakes analysis where quality dominates |

> The right tier is the cheapest one that satisfies every binding constraint (quality floor, latency, cost). Defaulting to the most capable model everywhere is the classic wrong answer.

### Choosing per step

Pipelines rarely need one model throughout. A frequent pattern: a small model classifies or routes, a mid model handles standard cases, and a large model is reserved for the hard path or final synthesis. Measure with evals on representative data before and after any change.

### Reading a tier question

1. List the binding constraints: p95 latency, cost per request or per month, quality floor (often per segment), volume.
2. Eliminate tiers that break any constraint.
3. Among the survivors, pick the cheapest that meets the quality floor, and say why each rejected tier fails (too slow, too costly, below the quality floor).

## Model IDs, aliases and pinning

- Each model has a **versioned ID** (a snapshot with a date or version suffix). A snapshot's behaviour does not change.
- Some models also have **aliases** that point to the latest snapshot of that model; an alias can move to a new snapshot, which can shift behaviour.
- **Production systems should pin a specific version ID**, so behaviour only changes when you deliberately migrate after evaluation.
- Different deployment surfaces (Bedrock, Vertex AI, Foundry) use their own model identifiers and may list versions on different dates.

## Lifecycle: deprecation and retirement

Anthropic publishes model deprecations with advance notice. A deprecated model still works until its **retirement date**, after which requests fail. A sound migration:

1. **Pin** the current version and keep serving.
2. Run your **regression suite** on the candidate model with the same prompts.
3. **Re-tune prompts** where it regresses (newer models can follow instructions more literally, change verbosity or formatting).
4. **Re-baseline** evaluation thresholds and judges for the new model.
5. Roll out gradually (canary, then full), with rollback ready, well before retirement.
6. **Defer** only when the timeline leaves room, with an internal deadline.

> Never plan to switch on retirement day, and never switch blindly to "the latest" without regression results.

## Context windows and output limits

Current models offer large context windows (hundreds of thousands of tokens, with larger windows on some models or tiers) and model-specific maximum output tokens. Long contexts cost more and can dilute attention, so retrieval or progressive loading may still beat stuffing everything. Check current documentation for exact limits per model and surface.

## Pricing structure

Pricing is per million tokens and differs by tier. The structure is what matters for the exam:

| Component | Relative cost |
|---|---|
| Base input tokens | Baseline |
| Output tokens | Several times the input price |
| Cache write (5-minute TTL) | Somewhat above base input |
| Cache write (1-hour TTL) | Higher than the 5-minute write |
| Cache read (hit) | A small fraction of base input |
| Batch API | About half of standard prices, asynchronous |

Consequences:

- **Output-heavy** workloads are dominated by output price and output latency; limiting output length or verbosity pays.
- **Large repeated prefixes** (policies, manuals, tool definitions) should be cached.
- **Non-urgent bulk work** belongs in batch.
- Extended thinking tokens are billed as output tokens.
- Tool definitions and system prompts count as input on every call (unless cached).

## Other levers that interact with model choice

- **Extended thinking and effort**: raise quality on hard problems at the cost of latency and tokens; a mid tier with thinking can sometimes match a higher tier without it, and the reverse.
- **Prompt quality**: many "we need a bigger model" problems are prompt or retrieval problems. Diagnose with traces before upgrading.
- **Latency features**: streaming improves perceived latency; some models offer faster output modes (check docs).
- **Regional and surface availability**: not every model or feature is available on every cloud surface or region at the same time.

## Exam traps on model choice

- "Use the most capable model for everything" ignores cost and latency ceilings.
- "Upgrade the model" as a fix for a retrieval or prompt failure: diagnose first.
- "Switch to the latest alias" in production: pin and evaluate instead.
- Choosing by average quality when the requirement is per segment: a tier can pass overall yet fail one document type.
- Ignoring output cost: verbose answers on a large tier multiply spend.

## Key terms

- **Tier**: Haiku, Sonnet, Opus capability classes.
- **Snapshot / version ID**: an immutable model version.
- **Alias**: a pointer that may move to newer snapshots.
- **Deprecation / retirement**: announced end-of-life, then unavailability.
- **Cache write / cache read**: pricing for storing and reusing a cached prefix.

## Check yourself

- **Q:** A routing step classifies tickets into 8 fixed categories at 200 requests per second with a 300 ms budget. Which tier first? **A:** The smallest tier (Haiku-class), verified on an eval; larger tiers add latency and cost the task does not need.
- **Q:** Why pin a version ID rather than use an alias in production? **A:** An alias can move to a new snapshot and change behaviour without your evaluation.
- **Q:** A model retires in 60 days and the candidate shows regressions on two document types. Best response? **A:** Keep the current version pinned, re-tune prompts for those types, re-baseline evals, then roll out before retirement.
- **Q:** Spend is dominated by a 20,000-token policy prefix sent with every request. Main lever? **A:** Prompt caching of the stable prefix.
`},
{id:"p-messages", group:"Platform", title:"Messages API essentials", md:`
## Why this matters for CCAR-P

Production reliability controls, observability gaps and cost telemetry questions (Domains 3 and 4) are written by people who expect you to read API traces, error codes and usage fields fluently.

## Request anatomy

~~~
POST /v1/messages
{
  "model": "<pinned model id>",
  "max_tokens": 1024,
  "system": "You are a claims triage assistant...",
  "messages": [
    {"role": "user", "content": "Customer says the parcel arrived damaged..."}
  ],
  "tools": [ ... ],
  "tool_choice": {"type": "auto"},
  "temperature": 0.2,
  "stop_sequences": ["</answer>"],
  "metadata": {"user_id": "opaque-hash-123"}
}
~~~

| Field | Purpose |
|---|---|
| {{model}} | The model (pin a version ID in production) |
| {{max_tokens}} | Upper bound on output tokens; required |
| {{system}} | Role, rules and stable context (string or content blocks, cacheable) |
| {{messages}} | Alternating user and assistant turns |
| {{tools}} / {{tool_choice}} | Tool definitions and whether or which tool must be called |
| {{temperature}} | Randomness; lower for deterministic tasks |
| {{stop_sequences}} | Strings that end generation early |
| {{metadata.user_id}} | An opaque end-user identifier for abuse detection (never put PII here) |

The API is **stateless**: you send the full conversation each time (prompt caching makes this efficient).

## Content blocks

Message content is a string or an array of typed blocks:

- **text**
- **image** (base64, URL or file reference)
- **document** (for example PDFs or plain text, optionally with citations enabled)
- **tool_use** (assistant requests a tool call: id, name, input)
- **tool_result** (user returns the result: tool_use_id, content, optional is_error)
- **thinking** / **redacted_thinking** (extended thinking output; must be passed back unmodified when continuing a tool-use turn)
- Server-tool blocks such as web search results.

## stop_reason

| Value | Meaning | Action |
|---|---|---|
| {{end_turn}} | Natural completion | Done |
| {{tool_use}} | Model wants tool calls | Execute and return tool_result blocks |
| {{max_tokens}} | Output hit the limit (possibly truncated mid-JSON) | Raise max_tokens or continue; do not parse blindly |
| {{stop_sequence}} | A stop sequence was produced | Expected if you set one |
| {{pause_turn}} | A long-running server-tool turn was paused | Send the response back as-is to continue |
| {{refusal}} | The model declined for safety reasons | Handle gracefully; do not loop retries |

Newer models may also report that the context window was exceeded; check current docs.

## Streaming

With {{stream: true}} the API sends server-sent events: {{message_start}}, then per block {{content_block_start}}, many {{content_block_delta}} (text deltas, tool input JSON deltas, thinking deltas), {{content_block_stop}}, then {{message_delta}} (with stop_reason and final usage) and {{message_stop}}. Streaming improves perceived latency (time to first token) and avoids timeouts on long outputs. It does not reduce total generation time or cost.

## Usage fields

Each response reports token usage:

- {{input_tokens}}: uncached input processed.
- {{output_tokens}}: generated tokens (including thinking).
- {{cache_creation_input_tokens}}: tokens written to cache on this call.
- {{cache_read_input_tokens}}: tokens served from cache.

These fields are your raw material for cost dashboards and cache hit rate (cache reads divided by total cacheable input). Log them per request, per feature and per tenant.

## Errors

| HTTP | Type | Retry? |
|---|---|---|
| 400 | invalid_request_error (malformed request, bad parameters) | No; fix the request |
| 401 | authentication_error (bad or missing key) | No |
| 403 | permission_error (key lacks access) | No |
| 404 | not_found_error (unknown model or resource) | No |
| 413 | request_too_large | No; shrink the request |
| 429 | rate_limit_error | Yes, after the retry-after interval |
| 500 | api_error (internal) | Yes, with backoff |
| 529 | overloaded_error (temporary capacity) | Yes, with backoff; consider fallback routing |

> Retry only transient errors (429, 500, 529, network timeouts), with exponential backoff plus jitter and a cap. Never retry a side-effecting tool action without idempotency protection.

## Rate limits

Limits are set per organisation and model, typically as:

- **RPM**: requests per minute.
- **ITPM**: input tokens per minute (cached reads may count differently on recent models; check docs).
- **OTPM**: output tokens per minute.

Responses carry headers describing remaining capacity and reset times, and a 429 includes a {{retry-after}} header. Good clients honour retry-after, smooth traffic with queues, set per-user quotas, and use batch for bulk work. Usage tiers raise limits as spend grows; enterprise arrangements can reserve capacity.

## Token counting

{{POST /v1/messages/count_tokens}} returns the input token count for a would-be request (including tools, images, documents) without generating output. Use it to enforce budgets, choose truncation, estimate costs and test whether content fits in context.

## Other useful endpoints and features

- **Models endpoint**: list available models and IDs.
- **Message Batches**: create, poll, retrieve results for asynchronous bulk jobs.
- **Files API**: upload once, reference by file ID in later requests.
- **Request IDs**: every response carries a request ID; log it to correlate with support and traces.

## Reading a trace

When a scenario shows a log, check in order: the HTTP status and error type, the stop_reason, the usage fields (did cache reads appear, did output hit max_tokens), the tool_use and tool_result pairs (was an error returned and ignored, were arguments wrong), and timing (time to first token versus total). Most exam traces point to exactly one of these.

## Key terms

- **Stateless API**: the full conversation is sent on each call.
- **Content block**: typed piece of message content.
- **SSE**: server-sent events used for streaming.
- **retry-after**: header telling the client how long to wait after a 429.
- **ITPM / OTPM / RPM**: token and request rate limits.

## Check yourself

- **Q:** A JSON response fails to parse and stop_reason is {{max_tokens}}. Cause and fix? **A:** Output was truncated at the limit; raise max_tokens (or reduce verbosity), and check stop_reason before parsing.
- **Q:** Which errors should a client retry automatically? **A:** 429 (honouring retry-after), 500, 529 and network timeouts, with backoff and jitter; not 400, 401, 403, 404 or 413.
- **Q:** How do you measure cache effectiveness from API data? **A:** From cache_read_input_tokens versus cache_creation_input_tokens and input_tokens, logged per request.
- **Q:** What does streaming improve? **A:** Time to first token and perceived latency; not total cost.
`},
{id:"p-caching", group:"Platform", title:"Prompt caching deep dive", md:`
## Why this matters for CCAR-P

Cache Breakpoints and Reusable Packaging, Context Composition and Token Economics (Domain 2) and Cost and Latency Optimization (Domain 4) are prompt-caching questions in disguise. An official sample topic is using caching to cut cost and latency.

## How prompt caching works

When a request marks a point with {{cache_control}}, the API stores the processed prefix up to that point. A later request with an **identical prefix** reads it from cache instead of reprocessing it: much cheaper and faster for long prefixes.

~~~
"system": [
  {"type": "text", "text": "You are the support assistant for ACME..."},
  {"type": "text", "text": "<policy_manual> ...30,000 tokens... </policy_manual>",
   "cache_control": {"type": "ephemeral"}}
],
"messages": [ {"role": "user", "content": "Can I return an opened item?"} ]
~~~

### The prefix order

The cacheable prefix is assembled in a fixed order:

1. **tools**
2. **system**
3. **messages**

A breakpoint caches everything before and including the marked block in that order. A change anywhere earlier in the order invalidates the cache for everything after it. Changing a tool definition, for example, invalidates the system and message cache too.

> Stable content first, dynamic content last. Put the breakpoint where the prefix stops changing.

## Breakpoints

- Up to **4 breakpoints** per request.
- Use several when layers change at different rates: tools (rarely), system instructions (per release), a large document (per session), conversation history (per turn).
- In multi-turn conversations, moving a breakpoint to the latest turn lets each call reuse the previous turns. The system checks back a limited number of blocks for a previous cache hit, so very long gaps between breakpoints can miss.

### What can be cached

Tool definitions, system prompt blocks, message content (text, images, documents), and tool use and tool result blocks. Thinking blocks are carried in cached context in multi-turn tool use. Some request changes, such as altering images, tool choice or thinking settings, invalidate the relevant parts.

## Lifetime (TTL)

- Default TTL is about **5 minutes**, refreshed each time the entry is used.
- A **1-hour** TTL option exists for traffic that recurs less often than every few minutes (batch-like flows, agents with long tool calls, users who pause).
- If requests for a prefix arrive less often than the TTL, you pay for writes without getting reads: hit rate collapses.

## Pricing relative to base input

| Operation | Approximate multiplier on base input price |
|---|---|
| Cache write, 5-minute TTL | 1.25x |
| Cache write, 1-hour TTL | 2x |
| Cache read | 0.1x |

So caching pays off after very few reuses. Check current pricing for exact values per model.

## Minimum cacheable length

Prefixes shorter than a model-specific minimum (on the order of one to a few thousand tokens) are not cached even if marked. A tiny prompt with a breakpoint shows zero cache activity. Check the docs for each model.

## Measuring

The response usage shows:

- {{cache_creation_input_tokens}}: written to cache this call.
- {{cache_read_input_tokens}}: read from cache.
- {{input_tokens}}: processed normally (after the last breakpoint, or everything on a miss).

Cache hit rate is roughly cache reads divided by (reads + writes + uncached input) for the cacheable portion. A healthy high-volume assistant with a stable preamble should show most of its input as cache reads.

## Common mistakes

| Mistake | Effect | Fix |
|---|---|---|
| Timestamp, request ID or user name at the top of the system prompt | Prefix differs on every call: zero hits | Move dynamic values after the breakpoint (into the user turn) |
| Reordering or regenerating tool definitions per request | Tools change, invalidating everything | Emit tools in a stable, sorted order |
| Per-user personalisation inside the shared preamble | Each user gets a separate cache entry | Shared part first, per-user part later with its own breakpoint |
| Breakpoint placed before the large document | The document is reprocessed every time | Place the breakpoint after the last stable block |
| Low traffic per prefix with 5-minute TTL | Writes without reads | Use the 1-hour TTL or consolidate prefixes |
| Prefix below minimum length | No caching | Accept it, or cache a larger stable block |
| Expecting Batch to replace caching for interactive use | Batch is asynchronous | Use caching for interactive, batch for offline |

## Designing for cache hits

1. Inventory the prompt: what is identical across all requests, across a tenant, across a session, per turn.
2. Order those layers from most to least stable.
3. Place breakpoints at the end of each stable layer (up to 4).
4. Keep tool definitions deterministic.
5. Measure hit rate per feature; investigate drops after deployments (a small template change can break the prefix).

## Caching, multi-tenancy and privacy

Caches are isolated per organisation, and an entry is only hit by an exactly matching prefix. For multi-tenant SaaS, avoid putting one tenant's data in a prefix layer shared across tenants; give tenant data its own layer after the shared instructions.

## Reusable packaging

Caching rewards modular prompts: a fixed instructions module, a fixed tool set, a fixed knowledge module. Agent Skills complement this by loading capability content only when needed (progressive disclosure), keeping the always-present prefix small and stable.

## Key terms

- **cache_control**: marker that sets a cache breakpoint.
- **Prefix**: everything up to a breakpoint, in tools, system, messages order.
- **TTL**: how long a cache entry lives without use (about 5 minutes, or 1 hour).
- **Cache hit rate**: share of cacheable input served from cache.

## Check yourself

- **Q:** A 25,000-token preamble is identical across calls but cache reads are zero. The first line of the system prompt is "Current time: ...". Fix? **A:** Move the timestamp after the breakpoint (for example into the user message) so the prefix is identical.
- **Q:** Why might updating one tool description lower the hit rate for the system prompt? **A:** Tools come first in the prefix order; any change there invalidates everything after it.
- **Q:** Requests for each customer's long contract arrive every 20 minutes. Default caching shows writes but almost no reads. What helps? **A:** The 1-hour TTL, so the entry survives between requests.
- **Q:** How many breakpoints can one request use, and why use more than one? **A:** Up to four; to cache layers that change at different rates independently.
`},
{id:"p-thinking", group:"Platform", title:"Extended thinking and effort", md:`
## Why this matters for CCAR-P

The Domain 2 skill "Reasoning Effort and Context Lifecycle" and the technique choice "prompted reasoning versus native thinking" test when to spend reasoning tokens and when not to. Over-spending is as wrong as under-spending.

## What extended thinking is

With extended thinking enabled, the model produces **thinking blocks** (its internal reasoning) before the final text. You control how much reasoning it may do through a **budget** (a maximum number of thinking tokens) or, on models that support it, an **effort** setting (for example low, medium, high) that tunes how much the model thinks and how thoroughly it works. Recent models can also decide adaptively how much to think. Exact parameter names and support vary by model; check current docs.

~~~
"thinking": {"type": "enabled", "budget_tokens": 8000},
"max_tokens": 16000
~~~

- The thinking budget must fit inside {{max_tokens}}.
- Thinking tokens are **billed as output tokens** and add latency before the answer begins.
- Some models return a **summarised** form of the thinking rather than the full raw reasoning; billing still reflects the full thinking.
- Some features do not combine with thinking (for example response prefill, and certain sampling settings). Check docs.

## When thinking helps

| Helps | Rarely helps |
|---|---|
| Multi-step maths, logic, planning | Short classification or routing |
| Complex coding and debugging | Extraction from clean, structured text |
| Agentic tasks with many tool decisions | Rewriting, formatting, translation of short text |
| Analysis weighing many constraints | Simple FAQ answering with retrieved context |
| Hard cases where evals show a gap | Tasks already at the quality ceiling |

> Allocate reasoning where evals show it moves the metric that matters, and only there. If accuracy is the same with and without thinking, remove it.

## Effort as a dial

Effort (where available) trades quality for speed and tokens across the whole response, including tool calls and text, not only the visible thinking. Patterns:

- **Low effort** for high-volume, latency-sensitive sub-steps.
- **Medium** as a default for standard agent work.
- **High** for the hard path: final synthesis, complex debugging, planning steps.
- Combine with tiering: a mid-tier model at higher effort versus a top-tier model at lower effort is a legitimate trade to evaluate.

## Interleaved thinking with tools

In agentic loops the model can think **between** tool calls: reason about a tool result before choosing the next action. This improves multi-step tool use (deciding what to search next, catching a bad result). On some models it requires a specific setting or is the default; check docs.

### Rules for thinking blocks in tool use

- When the model calls a tool after thinking, you must pass the **thinking blocks back unmodified** (they carry a signature) in the assistant message along with the tool_use block, then send tool results. Altering or dropping them breaks the turn.
- In ordinary multi-turn conversation, thinking from earlier completed turns can be stripped by the API to save context; within an active tool-use cycle it must be preserved.
- Redacted thinking blocks (encrypted for safety reasons) must also be passed back as received.

## Prompted chain of thought versus native thinking

| Aspect | Prompted CoT | Native thinking |
|---|---|---|
| How | Instruct "think step by step in thinking tags" | Enable thinking or set effort |
| Availability | Any model | Models that support it |
| Control | You shape the reasoning structure | Model-driven, budget or effort bounded |
| Visibility | Fully visible, parseable | Thinking blocks, possibly summarised |
| Typical quality on hard problems | Good | Usually better |
| Use when | Thinking unavailable, or you need a specific visible structure (for example an audit trail you parse) | Complex reasoning and agentic work |

Prompting tips with native thinking: give high-level guidance ("consider edge cases, verify the result") rather than rigid step-by-step scripts; let the model choose its approach; ask it to check its work.

## Cost and latency implications

- Time to first visible token grows with thinking length; streaming the thinking or a status indicator helps UX.
- Long thinking on every request in a high-volume path can dominate the bill.
- For batch workloads latency matters less, so higher effort can be cheap insurance on quality.
- Cache stable prefixes; thinking changes can affect cache reuse of message content in some cases.

## Diagnosing with evals

1. Run the eval set with thinking off, low and high (or prompted CoT).
2. Compare accuracy per segment, latency p50 and p95, and cost per task.
3. Choose the lowest setting that meets the quality floor on every segment.
4. Re-check after model migrations: newer models may need less (or different) reasoning configuration.

## Exam traps on reasoning

- Turning on maximum thinking for a simple classification "to be safe".
- Treating visible chain of thought as a guarantee of correctness: reasoning can still be wrong; validate outputs.
- Assuming thinking fixes a retrieval failure: if the right document is not in context, more reasoning will not find it.
- Forgetting that thinking tokens count against max_tokens and are billed as output.

## Key terms

- **Thinking block**: reasoning content produced before the answer.
- **Budget tokens**: upper bound on thinking tokens.
- **Effort**: setting that scales how much the model reasons and works.
- **Interleaved thinking**: reasoning between tool calls.
- **Prompted CoT**: reasoning requested through instructions.

## Check yourself

- **Q:** A ticket router uses high thinking budget; accuracy equals the no-thinking run and latency triples. What do you change? **A:** Disable thinking (or use the lowest effort) for that step.
- **Q:** An agent loop errors after you strip thinking blocks from the assistant message before returning tool results. Why? **A:** Within a tool-use cycle, thinking blocks must be passed back unmodified.
- **Q:** When would you prefer prompted CoT over native thinking? **A:** When native thinking is unavailable, or when you need a specific visible reasoning structure you can parse or audit.
- **Q:** How are thinking tokens billed? **A:** As output tokens.
`},
{id:"p-context-tools", group:"Platform", title:"Context window management features", md:`
## Why this matters for CCAR-P

The guide names three context lifecycle strategies explicitly: **context editing, the memory tool and compaction**. Expect scenarios where a long-running agent degrades or forgets, and you must pick the right one.

## The problem

Agents accumulate context: every tool call adds a request and a result, often large (file contents, search results, logs). Over a long session:

- Old tool results become irrelevant but keep consuming tokens and attention.
- The window approaches its limit.
- Information needed across sessions (user preferences, project decisions, progress) disappears when a session ends.

## Context editing

**What**: server-side automatic clearing of stale content from the conversation as it grows, typically old **tool results** (and their tool call inputs if configured), and optionally old **thinking** blocks. You configure triggers (for example when input exceeds a threshold), how many recent tool uses to keep, and which tools to exclude.

**Effect**: the agent keeps working on the same task with a leaner context; stale outputs are replaced by placeholders so the model knows something was removed.

**Use when**: the context is filling with bulky, already-consumed tool output (file reads, search dumps) during a long task.

**Watch out**: clearing invalidates cached prefixes after the cleared point, so tune thresholds to avoid clearing too often; important facts should be captured elsewhere (case facts, memory) before their source result is cleared.

## Memory tool

**What**: a tool the model can call to create, read, update and delete files in a memory directory. It is **client-side**: your application implements the storage (filesystem, database, object store), which means you control where data lives, retention and access.

**Effect**: information persists **outside the context window and across sessions**. The model can check memory at the start of a task, write progress notes, and recall learnings later.

**Use when**: the agent must remember across sessions (user preferences, project conventions, partial progress of multi-day work), or must offload notes it will need after context is cleared.

**Watch out**: memory is a persistence and security surface. Scope it per user or tenant, prevent path traversal, validate what gets written, consider PII and retention obligations, and treat memory contents as potentially untrusted when they originated from external data.

## Compaction

**What**: summarising the conversation history when the context approaches its limit, replacing older turns with a condensed summary so the session can continue. Claude Code compacts automatically and offers a manual command; the API offers server-side compaction on supported models (check docs); you can also implement it yourself.

**Effect**: an effectively longer session within the same task.

**Use when**: a single long session (for example hours of agentic coding) is about to overflow, and continuity of the same task matters.

**Watch out**: summaries are lossy. Preserve exact identifiers, numbers, decisions and open items; combine with a case facts block or memory for critical details.

## Choosing among them

| Symptom | Strategy |
|---|---|
| Window filling with old, bulky tool results mid-task | Context editing |
| Agent forgets preferences or progress between sessions | Memory tool |
| One very long session nearing the limit | Compaction |
| The same large preamble resent on every call (cost, not capacity) | Prompt caching |
| Hundreds of tool definitions or documents loaded but rarely used | Progressive discovery (tool search, Skills, retrieval) |

> Noise from tools: context editing. Persistence across sessions: memory tool. Long session overflowing: compaction. They combine well.

## Token counting

The token counting endpoint returns the input token count of a candidate request (including tools, images and documents). Use it to:

- decide when to trigger your own compaction or truncation,
- enforce per-request budgets,
- predict cost before sending,
- verify that a document fits before choosing full-context over retrieval.

## Long-context prompting tips

- Put long documents **at the top**, instructions and the question **at the end**; this measurably improves quality on long inputs.
- Wrap each document in tags with metadata (source, date, type).
- Ask the model to **extract relevant quotes first**, then answer from them.
- Remove boilerplate and duplicates before sending.
- Prefer retrieving the relevant sections over sending everything when the corpus is large or mostly irrelevant to the query.

## Context rot and attention

Even within the limit, quality degrades as context fills with irrelevant material: retrieval of specific facts from the middle of long inputs is less reliable, and stale tool results can mislead. Good context engineering curates the **smallest set of high-signal tokens** that lets the model do the next step: clear instructions, the right tools, just-in-time retrieval, and lean results.

## Subagents as a context strategy

Delegating noisy exploration to a subagent keeps the main context clean: the subagent reads many files or pages in its own window and returns only a condensed result. This is often the best fix when a main agent's context is being consumed by exploration.

## Combining the strategies

A realistic long-running agent often uses all of them: prompt caching for the stable preamble and tools, context editing to clear consumed tool results, a memory directory for cross-session notes and progress, compaction as a safety net when a session runs very long, and subagents for noisy exploration. The exam usually asks for the single strategy that addresses the stated symptom, so match the symptom precisely.

## Key terms

- **Context editing**: automatic clearing of stale tool results or thinking.
- **Memory tool**: client-side persistent store the model reads and writes.
- **Compaction**: summarising history to continue a long session.
- **Token counting**: endpoint returning the input token count.
- **Context rot**: quality loss as irrelevant context accumulates.

## Check yourself

- **Q:** A coding agent reads dozens of large files; after an hour, answers degrade though the task is unchanged. Best first strategy? **A:** Context editing to clear old tool results (and delegate exploration to subagents).
- **Q:** An assistant must remember each user's formatting preferences next week. Which feature? **A:** The memory tool, with storage scoped per user.
- **Q:** Why is the memory tool considered client-side? **A:** Your application implements and controls the storage behind the tool calls.
- **Q:** What risk does compaction carry and how do you mitigate it? **A:** Loss of exact details; keep critical facts in a case facts block or memory, and preserve identifiers verbatim.
`},
{id:"p-tools-advanced", group:"Platform", title:"Advanced tool use features", md:`
## Why this matters for CCAR-P

Integration questions offer options like "replace 60 tools with a context-efficient access pattern", "use batch during surges", or "use structured outputs". You need to know what each platform feature actually does and its limits.

## Client tools versus server tools

| Kind | Who executes | Examples |
|---|---|---|
| **Client tools** | Your application, after the model returns tool_use | Your APIs, databases, internal services, MCP tools via your host |
| **Server tools** | Anthropic's platform, inside the same API call | Web search, web fetch, code execution |

Server tools return their results within the response (no round trip to your code), are billed per use in addition to tokens, and run in Anthropic's environment, which matters for data-handling and availability on each surface (check docs for which surfaces support which server tools).

### Web search and web fetch

- **Web search** lets the model issue searches and receive results with citations. You can restrict domains (allow or block lists) and limit the number of searches.
- **Web fetch** retrieves the content of specific URLs (pages, PDFs) for analysis.
- Both bring **untrusted content** into context: treat them as prompt-injection surfaces.

### Code execution

A sandboxed environment where the model writes and runs code (for example Python) to analyse data, create files and do precise calculations. It is also the substrate for running Agent Skills via the API.

## Tool search and deferred loading

With large tool catalogues (dozens to thousands of tools), loading every definition on every call wastes tokens and degrades selection. A **tool search** capability lets you mark tools as deferred: only a search tool and a few core tools are loaded up front; the model searches the catalogue and the matching definitions are loaded on demand. This is the platform form of **progressive discovery** for tools.

## Programmatic and parallel tool calling

- **Parallel tool use**: several independent tool calls in a single response, executed together.
- **Programmatic tool calling**: the model writes code (in code execution) that calls your tools in loops or batches and processes results, returning only the final output to the context. This avoids pushing many large intermediate results through the model, cutting tokens and latency for data-heavy workflows. Check docs for availability.

## Fine-grained tool streaming

Streams tool input parameters as they are generated, without waiting for complete JSON validation, reducing latency for large tool inputs. Your code must tolerate partial or invalid JSON until the block completes.

## Computer use and text editor

- **Computer use**: the model operates a desktop through screenshots, mouse and keyboard actions in an environment you provide. Powerful for legacy UIs without APIs; slow, and high-risk: run in an isolated VM or container, restrict network and credentials, require human confirmation for consequential actions, and beware injected instructions on screen.
- **Text editor tool**: lets the model view and edit files with structured commands (view, create, string replace, insert); you implement the file operations.
- **Bash tool**: run shell commands in an environment you control.

## Structured outputs

Constrain responses to a JSON schema, or tool inputs to their input schema with strict mode. Guarantees syntactic conformance (valid JSON, required fields, types, enums). It does not guarantee the values are correct: keep semantic validation in code. Schema features have limits (some JSON Schema keywords are unsupported); check docs.

## Citations and search results

- Enable **citations** on documents (PDF, text, custom chunked content). Answers then include citation blocks pointing to exact passages (page ranges, character ranges, or chunks).
- **Search result** content blocks let you pass your own retrieval results (from a RAG system) with source and title, so the model cites them like web search.
- Citations make outputs verifiable and support provenance requirements; cited text is not charged as output tokens.

## Files API

Upload a file once and reference it by file ID across requests (documents, images, data for code execution), instead of re-sending large base64 payloads. Files are stored in your organisation's workspace; manage retention and deletion according to your obligations.

## Message Batches API

| Property | Value |
|---|---|
| Processing | Asynchronous |
| Cost | About 50% off standard prices |
| Turnaround | Most batches finish within an hour; up to 24 hours |
| Size | Large batches of requests (check docs for limits) |
| Matching | Each request has a custom_id |
| Results | Retrievable for a limited period after completion |

Use for evals, nightly classification, bulk extraction, offline enrichment. Do not use for interactive or blocking flows, or for synchronous side-effecting actions (batch does nothing for duplicate semantics). Prompt caching can be combined with batches.

## Choosing among features

| Need | Feature |
|---|---|
| Hundreds of tools, few used per task | Tool search / deferred loading |
| Many large intermediate results the model need not read | Programmatic tool calling or code execution |
| Guaranteed JSON shape | Structured outputs / strict tools |
| Verifiable answers from documents | Citations / search result blocks |
| Fresh public web information | Web search (plus domain restrictions) |
| Reuse large files across calls | Files API |
| Cheap bulk offline processing | Batch API |
| Legacy UI automation with no API | Computer use, sandboxed, with human gates |

## Key terms

- **Server tool**: executed by the platform inside the API call.
- **Tool search**: on-demand loading of deferred tool definitions.
- **Programmatic tool calling**: tools invoked from model-written code.
- **Citations**: references from answer text to source passages.
- **Batch API**: asynchronous, discounted processing.

## Check yourself

- **Q:** An agent has 300 internal API tools; most calls use 3 to 5. Selection accuracy is poor and input costs are high. Feature? **A:** Tool search with deferred loading (progressive discovery), or consolidating into fewer higher-level tools.
- **Q:** Does structured output guarantee extracted totals are correct? **A:** No; it guarantees schema conformance. Validate values in code.
- **Q:** During a traffic surge, can routing payment tool calls through the Batch API prevent duplicates? **A:** No; batch is asynchronous and does not provide idempotency. Use idempotency keys.
- **Q:** Why is web fetch a security consideration? **A:** It brings untrusted content into context that may contain injected instructions.
`},
{id:"p-mcp", group:"Platform", title:"Model Context Protocol in depth", md:`
## Why this matters for CCAR-P

Connection Mechanism Selection, Authentication and Authorization Posture, Least-Privilege Tool Configuration and Prompt Injection Surface (Domains 3 and 5) all feature MCP. You must know when MCP is right, how remote MCP is secured, and what can go wrong.

## Architecture

MCP connects AI applications to external capabilities through a standard, JSON-RPC based protocol.

- **Host**: the AI application (Claude apps, Claude Code, your agent).
- **Client**: one per server connection, inside the host.
- **Server**: exposes capabilities; can be local or remote.

### Lifecycle and capability negotiation

1. The client sends **initialize** with its protocol version and capabilities.
2. The server answers with its version and capabilities (which primitives it supports, whether lists can change).
3. Normal operation: list and call tools, read resources, get prompts; notifications for changes.
4. Shutdown.

Negotiation means clients and servers only use features both support.

## Primitives

Server-side:

| Primitive | Control | Example |
|---|---|---|
| **Tools** | Model-invoked | create_ticket, query_inventory |
| **Resources** | Application-attached, read-only, addressed by URI | a schema, a file, a list of documents |
| **Prompts** | User-selected templates | "summarise incident", "draft release notes" |

Client-side (offered by the host to servers):

- **Sampling**: the server asks the host's model to generate text (with user oversight).
- **Roots**: the host tells the server which filesystem or URI boundaries it may operate in.
- **Elicitation**: the server requests information from the user through the host.

## Transports

| Transport | Where | Notes |
|---|---|---|
| **stdio** | Local subprocess | Simple; inherits the user's local privileges; per-user |
| **Streamable HTTP** | Remote service | Shared, scalable; requires authentication, TLS, origin checks; supports streaming responses |

The earlier HTTP+SSE transport is deprecated in favour of Streamable HTTP.

## Authorization for remote servers

Remote MCP servers use **OAuth 2.1**-based authorization:

- The MCP server acts as an OAuth **resource server**; an authorization server issues access tokens. Servers publish metadata so clients can discover where to authorize.
- Clients request tokens with appropriate **scopes** for the specific resource (audience-bound tokens).
- Servers must **validate that tokens were issued for them** (audience) and must **not pass through** a client's token to downstream APIs. If the server calls upstream services, it uses its own separately obtained credentials, scoped appropriately.
- **Per-user identity propagation**: actions should run with the end user's authority, not a shared all-powerful service account.

### Confused deputy

A confused deputy is a component with broad privileges tricked into using them on behalf of someone who lacks them. In MCP terms: a server holding an admin credential serves every user, so any user (or injected instruction) can reach data they should not. Mitigations: per-user tokens, minimal scopes, authorization checks inside the server at the tool boundary, consent for third-party client registration.

> The agent must never be able to do more than the user it serves. Enforce it in the server or tool, not in the prompt.

## MCP connector in the Messages API

The API can connect directly to remote MCP servers: you list servers (URL, name, optional authorization token, tool allow lists) in the request, and the platform calls their tools during the response. Useful when you do not want to run an MCP client yourself. Constraints apply (for example remote HTTP servers only and tool primitives only at the time of writing; check docs). You remain responsible for obtaining and scoping tokens.

## Security considerations

- **Tool poisoning**: malicious or compromised servers can embed instructions in tool descriptions or results. Vet servers, pin versions, review descriptions, and prefer first-party or audited servers.
- **Untrusted responses**: anything a server returns is data that may contain prompt injection. Do not give the same agent context both untrusted input and high-risk tools without controls.
- **Over-broad tool exposure**: expose only needed tools (allow lists); split read and write servers or scopes.
- **Credential storage**: no secrets in configs committed to repos; use environment variables or secret managers; short-lived tokens.
- **Local server risk**: stdio servers run with the user's privileges on the machine; supply-chain risk from installing unknown packages.
- **Rug pulls**: a server's tool definitions can change after approval; monitor and pin.
- **Logging and audit**: log tool calls with user identity for traceability.

## When MCP versus alternatives

| Situation | Mechanism |
|---|---|
| Capability reused by many apps, agents or teams; standard discovery wanted; ecosystem servers exist | **MCP** |
| One fixed, tightly controlled integration in one application; lowest latency and smallest surface | **Direct API or CLI** call wrapped as a client tool |
| The other side needs its own reasoning, context, policies or owner | **Agent-to-agent handoff** |
| Large tool catalogue | MCP plus tool search / progressive discovery, or fewer higher-level tools |

MCP adds a hop and an operational component (a server to run, secure and version). That is worth it for reuse and standardisation, not for a single hard-wired call.

## Key terms

- **JSON-RPC**: message format MCP uses.
- **Capability negotiation**: agreeing on supported features at initialization.
- **Sampling / roots / elicitation**: client-side primitives.
- **Token passthrough**: forwarding a client token to downstream APIs (forbidden).
- **Confused deputy**: privileged intermediary misused on behalf of a less-privileged caller.
- **Tool poisoning**: malicious instructions hidden in tool metadata or results.

## Check yourself

- **Q:** A remote MCP server uses one admin API key for all users of a multi-tenant app. Risk and fix? **A:** Confused deputy and privilege escalation; propagate per-user identity with scoped tokens and authorize at the tool boundary.
- **Q:** Should an MCP server forward the client's access token to the downstream CRM API? **A:** No; token passthrough is prohibited. The server validates tokens issued to it and uses separate, scoped credentials upstream.
- **Q:** One application needs a single, latency-critical call to an internal pricing service. MCP or direct? **A:** A direct API call as a client tool; MCP adds overhead without reuse benefit.
- **Q:** Why pin and review third-party MCP servers? **A:** Their tool descriptions and responses can carry injected instructions or change after approval.
`},
{id:"p-skills", group:"Platform", title:"Agent Skills", md:`
## Why this matters for CCAR-P

The guide lists **Skills-based** as one of four architectural patterns (Domain 1), Skill-based packaging for cache reuse (Domain 2), progressive discovery (Domain 3), third-party Skills as an injection surface (Domain 5) and Skills inside Claude Code plugins (Domain 7). Skills appear in five of seven domains.

## What a Skill is

A Skill is a folder that packages a capability: instructions, plus optional scripts, templates and reference files. Its entry point is {{SKILL.md}}:

~~~
---
name: invoice-extraction
description: Extract supplier, dates, line items and totals from supplier invoices (PDF or scans) into the finance JSON schema. Use when the user provides invoices or asks to process accounts payable documents.
---
# Invoice extraction
1. Read the invoice with the pdf helper script in scripts/extract_text.py.
2. Map fields using reference/schema.md ...
~~~

- **name** and **description** live in YAML frontmatter. The description says what the Skill does **and when to use it**; it is what the model reads to decide whether the Skill is relevant.
- The body holds the procedure. Additional files (reference docs, examples, scripts) are referenced from the body.

## Progressive disclosure

Skills load in levels, so many Skills can be installed without filling the context:

| Level | What loads | When |
|---|---|---|
| 1. Metadata | name + description of every installed Skill | Always (small) |
| 2. Body | the SKILL.md instructions | When the model judges the Skill relevant |
| 3. Resources | referenced files, or script output | Only when the task needs them |

Scripts can be **executed** rather than read: their code never enters context, only their output. This makes deterministic operations (parsing, validation, file generation) reliable and cheap.

> Skills are the progressive-discovery answer for procedural knowledge: hundreds of capabilities available, only the relevant one in context.

## Where Skills run

- **Claude apps** (web, desktop): built-in and custom Skills (for example document creation).
- **Claude Code**: Skills in project ({{.claude/skills/}}), user, or plugin scope; also invocable as slash commands; frontmatter can limit tools or run in a forked context.
- **Claude API**: Skills attached to requests that use the code execution tool (Anthropic-provided Skills for documents and spreadsheets, plus your custom uploaded Skills).
- **Claude Agent SDK**: loaded from the filesystem like Claude Code.

Because Skills rely on a code execution environment for scripts, their availability depends on that environment on each surface (check docs).

## Designing good Skills

- One coherent capability per Skill; a precise description with trigger conditions.
- Keep SKILL.md focused; move long reference material into separate files loaded on demand.
- Put deterministic steps in scripts with clear inputs and outputs.
- Include examples of correct output and known pitfalls.
- Version Skills and test them with evals like any prompt.

## Governance of third-party Skills

A Skill is code plus instructions that run with the agent's privileges. Treat third-party Skills like software dependencies:

- **Review** instructions and scripts before installing; look for hidden instructions, network calls, data exfiltration, unexpected file access.
- **Pin versions** and re-review on update.
- Prefer trusted sources; distribute approved Skills through an internal marketplace or plugin catalogue.
- Run in sandboxed environments with limited network and credentials.
- In regulated contexts, control centrally which Skills are allowed (managed settings, approved marketplaces).

Third-party Skills are explicitly named in the guide as a **prompt injection surface**.

## Skills versus other mechanisms

| Mechanism | Best for | Loaded |
|---|---|---|
| **CLAUDE.md / system prompt** | Always-on project rules and context | Every session |
| **Skill** | Reusable procedures and expertise, with optional scripts | On demand |
| **MCP server** | Connectivity to external systems and data (tools, resources) | Tool definitions per session (or via tool search) |
| **Subagent** | Isolated work in a separate context window, returning a summary | When delegated |
| **Slash command** | A user-triggered prompt template | When the user invokes it |
| **Hook** | Deterministic enforcement around tool calls | On events |

Common combinations: a Skill that teaches how to use an MCP server's tools well; a subagent that loads a Skill; a plugin that bundles Skills, hooks, subagents, commands and MCP configuration.

## Skills as an architectural pattern

Choose a Skills-based architecture when:

- the same capability must be **reused** across teams, agents or products;
- **governance** matters (central review, versioning, distribution);
- you want to keep the base agent general and add expertise modularly;
- procedures are stable enough to package but too specialised to keep in every prompt.

Prefer a workflow when the sequence is fixed and auditable end to end; an agent when the path is open; an augmented LLM when one enriched call suffices.

## Exam traps on Skills

- Putting a long, rarely used procedure in the always-loaded system prompt instead of a Skill.
- Installing third-party Skills without review because "they are only instructions": they can contain scripts and injected instructions.
- Using a Skill where connectivity is needed: Skills teach procedures; MCP servers provide access to systems.
- Vague descriptions: a Skill whose description does not state when to use it is rarely triggered.

## Key terms

- **SKILL.md**: the Skill's entry file with name and description frontmatter.
- **Progressive disclosure**: metadata, then body, then resources, loaded as needed.
- **Bundled script**: code executed by the Skill whose source need not enter context.
- **Skill governance**: review, pinning and central distribution of Skills.

## Check yourself

- **Q:** Fifty Skills are installed. Why does that not fill the context? **A:** Only each Skill's metadata loads up front; bodies and resources load when relevant.
- **Q:** What decides whether the model uses a Skill? **A:** Mainly its description in the frontmatter, matched against the task.
- **Q:** A team wants to adopt a popular community Skill in a regulated environment. Key controls? **A:** Review its instructions and scripts, pin the version, distribute through an approved catalogue, and run it sandboxed.
- **Q:** Skill or MCP server for "how we write incident postmortems"? **A:** A Skill: it is procedural know-how, not connectivity to an external system.
`},
{id:"p-agent-sdk", group:"Platform", title:"Claude Agent SDK and Claude Managed Agents", md:`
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
- **Permissions**: allowed and disallowed tool lists, permission modes ({{default}}, {{acceptEdits}}, {{plan}}, {{dontAsk}}, {{bypassPermissions}}, and {{auto}} where supported), and a callback to approve or deny individual tool calls programmatically.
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

Claude Code in non-interactive mode ({{claude -p}}) is itself a runtime for automation: CI jobs, scheduled maintenance, scripted refactors. It reads project configuration (CLAUDE.md, settings, hooks, Skills), supports structured JSON output and tool allow lists, and is governed by the same managed settings as interactive use. It is ideal when the workload is code-centric and the team already standardises on Claude Code configuration.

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
- Choose the least permissive permission mode that lets the workflow run; reserve {{bypassPermissions}} for disposable, isolated sandboxes.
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
`},
{id:"p-claude-code-teams", group:"Platform", title:"Claude Code at organisation scale", md:`
## Why this matters for CCAR-P

Domain 7 skills: packaging and distributing workflows (plugins, marketplaces, managed settings), configuring Claude Code and the Agent SDK (permission modes, hooks, subagents, headless or CI), and accountability for AI-generated code.

## Settings precedence

From highest to lowest:

1. **Managed settings** (deployed by IT or admins; cannot be overridden)
2. **Command-line arguments** (for the current session)
3. **Local project settings** ({{.claude/settings.local.json}}, personal, not committed)
4. **Shared project settings** ({{.claude/settings.json}}, committed for the team)
5. **User settings** ({{~/.claude/settings.json}})

Permission rules merge across levels, and a **deny** at any level wins over an allow.

## Managed settings

Admins deploy a managed settings file through system locations (device management, configuration management) or through server-delivered settings for organisations. Typical uses:

- Deny rules for sensitive paths and commands (secrets, production credentials, destructive commands).
- Forcing or forbidding permission modes (for example disabling bypass mode).
- Allowing only managed hooks, or only managed permission rules.
- Restricting which plugin marketplaces are allowed.
- Model restrictions, telemetry configuration, API routing (for example through a cloud surface or gateway).

> Central for safety, local for convenience. Anything that must hold when Claude runs unattended belongs in managed settings, not in each team's configuration.

## Permission rules

Rules use tool patterns in {{allow}}, {{ask}} and {{deny}} lists, for example allowing a specific test command, asking before network fetches, denying reads of environment files. Additional working directories can be granted explicitly.

## Permission modes

| Mode | Behaviour | Typical use |
|---|---|---|
| {{default}} | Prompts for permission on first use of each sensitive tool | Interactive work |
| {{acceptEdits}} | Auto-accepts file edits (and common filesystem commands) in the working directory | Trusted iterative coding |
| {{plan}} | Read-only analysis and planning; no edits or commands | Exploration, design, review |
| {{auto}} | Proceeds without prompts while a safety classifier checks actions; risky actions are blocked or escalated | Longer autonomous runs with guardrails |
| {{dontAsk}} | Denies any tool not pre-approved by rules, without prompting | Non-interactive pipelines with explicit allow lists |
| {{bypassPermissions}} | Skips permission checks entirely | Only isolated, disposable containers or VMs |

Availability of some modes depends on plan and settings; admins can disable modes centrally.

## Hooks

Hooks run commands (or prompts and other handlers) on lifecycle events. Common events:

| Event | Fires | Typical use |
|---|---|---|
| {{PreToolUse}} | Before a tool call | Block or modify dangerous calls; enforce paths |
| {{PostToolUse}} | After a tool call | Format code, run linters, redact output, audit |
| {{UserPromptSubmit}} | When a prompt is submitted | Add context, block sensitive prompts |
| {{PermissionRequest}} | When a permission dialog would appear | Auto-approve or deny by policy |
| {{Stop}} / {{SubagentStop}} | When Claude or a subagent finishes | Verify tests passed; force continuation |
| {{SessionStart}} / {{SessionEnd}} | Session boundaries | Load context; clean up |
| {{PreCompact}} | Before compaction | Preserve key context |
| {{Notification}} | When Claude notifies | Alerts |

Exit code semantics for command hooks: **0** means success (some events add stdout to context); **2** means a **blocking** error, where stderr is fed back to Claude and the action is prevented (for {{PreToolUse}}, the tool call is blocked); other codes are non-blocking errors. Hooks can also return structured JSON decisions. Hooks run with the user's permissions, so review them like code.

## Plugins and marketplaces

A **plugin** bundles: slash commands, subagents, Skills, hooks and MCP server configuration (and other extension types), described by a plugin manifest. A **marketplace** is a catalogue (for example a git repository with a marketplace manifest) from which users install and update plugins.

Scaling a workflow proven on one team:

1. Package it as a plugin (commands, Skills, subagents, hooks, MCP config).
2. Publish it in an internal marketplace with versioning.
3. Use managed settings to allow only approved marketplaces, enable required plugins, and enforce safety controls centrally.
4. Leave preferences (styles, optional commands) to teams.

## Sandboxing

Claude Code can sandbox its bash tool with filesystem and network isolation (restricting writes to the workspace and network access to allowed domains), reducing permission prompts while containing damage from mistakes or prompt injection. For fully unattended runs, use containers or dev containers in addition.

## CI/CD and GitHub Actions

- Run headless ({{claude -p}}) with explicit tool allow lists and a non-interactive permission posture.
- Use structured JSON output for machine-readable results.
- Official GitHub Actions integration supports PR review, mention-triggered tasks and automation.
- Scope credentials to the job (read-only tokens for review jobs); never expose production secrets.

## Monitoring and cost control

- **OpenTelemetry** export of metrics and events (sessions, tokens, cost, tool decisions, lines changed) to your observability stack.
- Usage analytics and spend limits for organisations; per-user or per-team budgets.
- Model defaults and restrictions in settings (smaller models for routine tasks).
- Track adoption and quality metrics, not only cost.

## Accountability for AI-generated code

- A **human author** reviews and approves every change; the person who merges owns it.
- Same gates as human code: PR review, tests, CI, security scanning, branch protection.
- AI review (for example an automated reviewer) **complements** human review; it does not replace it, and a model should not be the sole reviewer of its own output.
- Shared standards live in version-controlled configuration (CLAUDE.md, {{.claude/settings.json}}, hooks), so every developer's Claude follows the same rules.
- Traceability: commits and PRs indicate AI assistance where policy requires.

## Key terms

- **Managed settings**: organisation-enforced configuration with top precedence.
- **Permission mode**: overall approval posture for tool use.
- **Blocking hook**: a hook that exits with code 2 to stop an action.
- **Plugin / marketplace**: bundle of extensions and its distribution catalogue.
- **Sandboxed bash**: filesystem and network isolation for shell commands.

## Check yourself

- **Q:** A security team requires that no team can disable the hook that blocks commands touching production credentials. Where does it go? **A:** In managed settings (optionally with only managed hooks allowed).
- **Q:** Which permission mode suits a CI job that should run only pre-approved tools without prompts? **A:** {{dontAsk}} with explicit allow rules (or a tightly scoped allow list in headless mode).
- **Q:** What does exit code 2 from a PreToolUse hook do? **A:** Blocks the tool call and feeds stderr back to Claude.
- **Q:** What control preserves human ownership of AI-generated code? **A:** Mandatory human review and approval of every change through the normal PR process, with shared standards in version-controlled config.
`},
{id:"p-surfaces", group:"Platform", title:"Deployment surfaces and data handling", md:`
## Why this matters for CCAR-P

Official sample 1 is a surface question: residency is binding, so the firm deploys through its cloud marketplace surface and accepts feature lag and runtime ownership; zero data retention does not satisfy residency. Compliance controls in Domain 5 build on the same distinctions.

## The four surfaces

| Surface | Who operates inference | Billing and identity | Typical reason to choose |
|---|---|---|---|
| **Anthropic API** (Claude Developer Platform) | Anthropic | Anthropic account, API keys, workspaces | Newest models and features first; Managed Agents; full platform tooling |
| **Amazon Bedrock** | Claude served within AWS | AWS billing, IAM, VPC endpoints | Data and governance inside AWS; existing AWS commitments and controls |
| **Google Vertex AI** | Claude served within Google Cloud | GCP billing, IAM | Data and governance inside Google Cloud |
| **Microsoft Foundry** | Claude served within Azure | Azure billing and identity | Data and governance inside Azure |

## What changes across surfaces

- **Data boundary**: on a cloud surface, requests are handled within that provider's environment under the customer's cloud agreements, which is how firms extend existing residency attestations and audit controls to Claude.
- **Regions and residency**: each surface offers regional or geographic endpoints; options differ per surface and model.
- **Feature availability**: new API features (and sometimes models or betas) typically arrive on the first-party API first and on cloud surfaces later, or with differences. Server tools, Managed Agents, some beta features and certain Skills capabilities may be unavailable or behave differently. Always check the current feature matrix.
- **Model identifiers**: each surface uses its own model IDs and version listings.
- **Quotas and rate limits**: managed by the cloud provider (quota requests, provisioned throughput options) rather than Anthropic usage tiers.
- **Identity and access**: cloud IAM roles and policies instead of Anthropic API keys; integrates with enterprise identity, private networking and key management.
- **Observability and logging**: native cloud logging and monitoring.
- **Agent runtime**: hosted options available first-party (Managed Agents) may not exist on a cloud surface, so the customer typically runs the agent loop (own code, Agent SDK, headless Claude Code) and owns session state.

> Residency backed by existing cloud attestations is a hard constraint. It selects the surface, and the surface imposes trade-offs (feature lag, runtime ownership). Do not trade it for convenience.

## Retention versus residency

These are different obligations and different controls:

| Concept | Question it answers | Control |
|---|---|---|
| **Residency / data location** | Where is data processed and stored? | Surface and region selection; in-boundary runtime and storage |
| **Retention** | How long is data kept after processing? | Provider retention policy, zero data retention (ZDR) arrangement, your own log and storage retention |
| **Access** | Who can see it? | IAM, tenant isolation, encryption, audit logging |

**Zero data retention** means inputs and outputs are not stored after the response (beyond what is needed to process and screen the request, per the agreement). It reduces exposure but **does not move processing into a jurisdiction**. A residency requirement is not met by ZDR. ZDR also does not cover data you store yourself (your logs, vector stores, memory files, Files API uploads, batch results), and some features need to retain data to work (for example files, batches, stored sessions), so they may be excluded from ZDR. Check current terms.

Default API retention policies and feedback or safety-flag exceptions are defined by Anthropic's commercial terms and privacy documentation; commercial API data is not used to train models by default. Check current policy text for exact durations.

## Designing compliant architectures

| Obligation (generic) | Controls that evidence it |
|---|---|
| Data must stay in a jurisdiction | Surface and region in that jurisdiction; in-region storage for logs, indexes, memory, files |
| Minimise retention | ZDR or shortest retention; your own retention limits; no prompts in long-lived logs |
| Protect personal data | PII detection and redaction before the model and before logging; field-level access control |
| Traceability of decisions | Audit logs of inputs, tool calls, outputs, model version, user identity, human approvals |
| Multi-tenant separation | Tenant isolation in data stores, vector indexes, caches and memory; per-tenant credentials |
| Restrict access | Enterprise SSO, role-based access, least-privilege service identities |

## Enterprise identity and secrets

- **SSO and SCIM** for user provisioning in Claude apps and consoles; role-based access to workspaces.
- **Workspaces** in the Anthropic Console to separate projects, keys, limits and spend.
- **Secrets management**: API keys and downstream credentials in a vault or cloud secret manager, rotated, never in prompts, repos or client-side code.
- **Per-user identity propagation** through agents to downstream systems, rather than shared admin credentials.
- **Gateways**: some organisations route traffic through an internal LLM gateway for logging, quotas and policy (Claude Code and SDKs support custom endpoints and cloud credentials).

## Key terms

- **Deployment surface**: where Claude is consumed (Anthropic API, Bedrock, Vertex AI, Foundry).
- **Residency**: where data is processed and stored.
- **Retention / ZDR**: how long data is kept; zero data retention arrangement.
- **Feature lag**: delay or gaps in feature availability on cloud surfaces.
- **Workspace**: Console unit separating keys, limits and spend.

## Check yourself

- **Q:** A firm's legal team requires all model inputs to stay in its AWS environment where it holds residency attestations. Product wants new features day one. What decides, and what is the trade-off? **A:** Residency decides: deploy via Amazon Bedrock, accepting feature lag and owning the agent runtime and session state.
- **Q:** Does a ZDR agreement satisfy an EU data residency requirement? **A:** No. ZDR limits retention; residency requires processing and storage in the jurisdiction (surface and region).
- **Q:** Which data does ZDR with the model provider not cover? **A:** Data your system stores itself (logs, vector indexes, memory, uploaded files, batch outputs) and features that inherently retain data.
- **Q:** Why might a cloud surface require running your own agent loop? **A:** Hosted agent runtimes available first-party may not be offered there, so session state and orchestration fall to the customer.
`}
];
