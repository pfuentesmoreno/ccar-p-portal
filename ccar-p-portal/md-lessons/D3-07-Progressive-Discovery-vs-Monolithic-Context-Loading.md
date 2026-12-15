# Skill 3.7: Progressive Discovery vs. Monolithic Context Loading

**Domain 3: Integration (21% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating progressive discovery against loading everything into context up front for a task with stated context demands and latency tolerance, and selecting the strategy whose context economics fit the workload.

**One-minute summary**

- Progressive: Skills (metadata, then content on demand), tool search, documents loaded when needed.
- Monolithic: everything in the prompt; simple and fast if it fits and is stable (with caching).
- Progressive adds turns (latency) but saves context and improves selection.
- With hundreds of tools or documents, monolithic loading degrades accuracy.

> Decision rule: Few stable pieces → monolithic with caching. Many pieces used sparsely → progressive.

Common traps: Loading 200 tools on every call; Progressive loading for a small manual that is always used.

## Why it matters

Context is a finite, priced resource. Every tool definition, procedure and document loaded into the prompt costs tokens on every call and competes for the model's attention. Load too much and selection accuracy drops, costs climb and long sessions degrade; load too little and the agent wastes turns finding what it needs. The exam asks you to match the loading strategy to how much context the task needs, how often it is used and how much latency the user tolerates.

## Core concepts

### Monolithic loading

Everything the agent might need (all tool definitions, the full procedure library, reference documents) goes into the context at the start.

- **Strengths.** Simplicity, no discovery turns, predictable latency, and a stable prefix that **prompt caching** makes cheap on repeated calls.
- **Best when.** The set is small, stable and used on almost every request (an assistant that always uses the same six tools; a short policy that applies to every answer).
- **Weaknesses.** Token cost on every call, cache invalidation when anything changes, and degraded performance as the set grows: overlapping tool descriptions confuse selection and long contexts dilute attention, a degradation often called **context rot**.

### Progressive discovery

The agent starts with lightweight pointers and loads detail just in time.

- **Agent Skills progressive disclosure.** Only each Skill's name and description sit in context; the full SKILL.md body loads when the Skill is relevant, and bundled files or scripts load only when a step needs them. Dozens of Skills cost little until used.
- **Tool search and deferred loading.** With hundreds of tools, definitions are deferred and the agent searches for the few it needs (check current docs for the exact feature names and parameters). Tokens fall sharply and selection improves because the model chooses among few candidates.
- **Just-in-time documents.** Keep identifiers (paths, URLs, record IDs) in context and fetch the content with a tool when needed, the way Claude Code reads files instead of preloading the repository.
- **File system as context.** Long-running agents write notes and intermediate results to files or a memory store and read them back, rather than holding everything in the window.

### The trade-off

| Dimension | Monolithic | Progressive |
|---|---|---|
| Tokens per call | High, constant | Low until needed |
| Latency | One turn | Extra discovery turns |
| Selection accuracy with many items | Degrades | Stays high |
| Cacheability | Excellent if stable | Smaller stable core |
| Operational simplicity | High | Needs good descriptions and search |

### Failure modes of progressive discovery

Discovery is only as good as the metadata. If a Skill description or tool name is vague, the agent never loads it. Fixes: rewrite descriptions to state what the item does and when to use it, add synonyms and examples, and pin a small always-needed core in context. Extra turns also add latency, which may be unacceptable for real-time voice or checkout flows.

### Hybrid is common

Pin the few items used on almost every request (cached), and make the long tail discoverable. This keeps latency low for common paths and context lean for rare ones.

## How the exam frames it

Expect telemetry such as "310 tools across 12 servers, 3 to 6 used per session, high token cost, wrong tool chosen" (progressive discovery), or "six tools used on every request, latency-sensitive checkout" (monolithic with caching). Another frequent stem: progressive discovery deployed, tokens fell, but the agent sometimes fails to find the right capability, where the answer is improving descriptions or pinning a core, not reverting to monolithic loading.

## Decision framework

| Signal | Choose | Why |
|---|---|---|
| Few items, all used on most requests | Monolithic + prompt caching | No discovery turns, cheap cached prefix |
| Hundreds of tools, few used per task | Tool search / deferred loading | Lower tokens, better selection |
| Large procedure library, each used rarely | Skills with progressive disclosure | Metadata only until relevant |
| Strict real-time latency | Monolithic core (cached) | Avoid extra turns |
| Discovery misses the right item | Improve descriptions; pin core items | Fix the metadata, keep the economics |
| Long session accumulating data | Just-in-time reads, notes to files | Keep the window lean |

## Worked example

A consultancy's finance agent must apply internal procedures.

```
procedure library: 52 procedures, 3,000-9,000 tokens each
usage per session: 1-2 procedures
current design: all procedures in the system prompt (~290k tokens)
symptoms: high cost per session, frequent context-limit errors,
          agent mixes steps from similar procedures
latency tolerance: a few extra seconds acceptable
```

Reasoning:

1. Each session uses one or two procedures out of 52: the usage pattern is sparse, so the monolithic load wastes most of its tokens.
2. Mixing steps from similar procedures is a selection and attention problem caused by loading everything.
3. Package each procedure as a **Skill** with a precise name and description; only metadata stays in context, and the relevant SKILL.md loads on demand.
4. Latency tolerance allows the extra loading step.

Why alternatives fail: a larger context window keeps the cost and the confusion; summarizing procedures loses steps that must be followed exactly; caching the giant prompt lowers cost but does not fix selection errors or limit failures.

## Exam traps

- **Load everything because the window is large** → cost, context rot, poor selection → progressive discovery for sparse usage.
- **Progressive discovery for a tiny always-used set** → extra turns and latency for no gain → monolithic with caching.
- **Revert to monolithic when discovery misses** → reintroduces the original cost problem → better descriptions and a pinned core.
- **Summarize procedures to save tokens** → loses required detail → load full content just in time.

## Key terms

- **Progressive disclosure**: loading metadata first and full content only when relevant.
- **Tool search / deferred loading**: keeping tool definitions out of context until the agent searches for them.
- **Context rot**: degraded recall and reasoning as context grows long and noisy.
- **Just-in-time retrieval**: holding references and fetching content when a step needs it.
- **Pinned core**: the small set of always-used items kept in context and cached.

## Check yourself

- **Q:** 200 tools, 4 used per task, wrong-tool errors. Strategy? **A:** Tool search with deferred loading.
- **Q:** Voice agent with 5 tools used on every turn. Strategy? **A:** Monolithic with prompt caching.
- **Q:** Skills are not triggering for relevant tasks. Fix? **A:** Rewrite names and descriptions to say what and when; pin critical items.
- **Q:** Why does monolithic loading suit caching? **A:** A stable prefix reused on every call is billed at cached rates.
