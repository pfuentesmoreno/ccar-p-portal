# Foundations: Agentic architecture and orchestration

Assumed knowledge for the CCAR-P exam (Claude Certified Architect – Foundations scope).


## Why this matters for CCAR-P

The Professional exam assumes you already know how an agent actually runs. Scenarios about decomposition, observability, error recovery and human gates all sit on top of the mechanics below. If you cannot picture the loop, you cannot see where it breaks.

## The agentic loop

An agent is a model called repeatedly in a loop, with tools, until the task is done. With the Messages API the loop is owned by your code (or by a harness such as the Claude Agent SDK, Claude Code or Claude Managed Agents).

1. Send the conversation (system prompt, messages, tool definitions) to the model.
2. Read `stop_reason` in the response.
3. If it is `tool_use`, the response contains one or more `tool_use` blocks, each with an `id`, a `name` and an `input` object. Execute each tool in your code.
4. Append the assistant message unchanged, then append a user message containing one `tool_result` block per call, each referencing its `tool_use_id`.
5. Call the model again. Repeat until `stop_reason` is `end_turn` (task finished) or a guard stops you.

```
assistant: [text "I'll look up the order", tool_use id=toolu_01 name=get_order input={"order_id":"A-17"}]
user:      [tool_result tool_use_id=toolu_01 content="{status: shipped, eta: 2026-12-09}"]
assistant: [text "Your order shipped and arrives on 9 December."]  stop_reason=end_turn
```

> The model never executes anything. It requests a tool call; your code decides whether to run it. That boundary is where permissions, validation, hooks and human approval live.

### Guards every production loop needs

- **Maximum iterations or turns**, so a confused agent cannot loop forever and burn tokens or quota.
- **Token and cost budgets** per task and per user.
- **Timeouts** per tool call and per task.
- **Handling of other stop reasons**: `max_tokens` (output truncated; raise the limit or continue), `pause_turn` (a long server-tool turn was paused; send the response back to continue), `refusal` (the model declined; do not retry blindly).
- **Structured tool errors** returned as `tool_result` with `is_error` set, so the model can adapt instead of guessing.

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

Prompts are probabilistic. When a rule must hold every time (block refunds above a limit, never write outside a directory, redact PII before logging), enforce it in code at the tool boundary. Harnesses such as Claude Code and the Agent SDK expose **hooks**: callbacks that run before or after a tool call (for example `PreToolUse`, `PostToolUse`). A pre-tool hook can block or modify a call; a post-tool hook can normalise or redact results.

> If the business rule must hold every time, enforce it in code or a hook, not in the prompt.

## Escalation to humans

Escalate on **explicit, observable criteria**: the customer asks for a human, a policy exception is needed, an action is irreversible or above a threshold, the agent cannot make progress after N attempts. Do not escalate on the model's self-reported confidence or on sentiment alone; neither is a calibrated signal. When escalating, hand over a structured summary: the case facts, what was tried, and what decision is needed.

## Key terms

- **stop_reason**: why the model stopped (`end_turn`, `tool_use`, `max_tokens`, `stop_sequence`, `pause_turn`, `refusal`).
- **tool_result**: the block your code returns with the outcome of a tool call, linked by `tool_use_id`.
- **Coordinator / subagent**: hub-and-spoke multi-agent design with isolated subagent contexts.
- **Hook**: code that runs around tool calls to enforce rules deterministically.
- **Explicit context passing**: giving a subagent everything it needs in its prompt, because it shares no memory.

## Check yourself

- **Q:** The model returns `stop_reason: tool_use`. What must the next request contain? **A:** The assistant message as returned, followed by a user message with a `tool_result` for every `tool_use` id.
- **Q:** A research subagent's findings arrive without sources and the final report cannot cite them. Where is the fix? **A:** In the subagent's task prompt and output contract: require structured findings with sources, so the coordinator can preserve provenance.
- **Q:** A refund limit is written in the system prompt but occasionally exceeded. What is the right control? **A:** A deterministic check at the tool boundary (hook or tool-side validation) that blocks refunds above the limit.
- **Q:** Should an agent escalate when it reports low confidence? **A:** Not on that signal alone. Escalate on explicit criteria such as a customer request, policy exceptions, irreversible actions or repeated failure.
