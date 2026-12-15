# Platform: Context window management features

Assumed knowledge for the CCAR-P exam (Claude platform reference).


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
