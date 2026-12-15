# Skill 2.6: Reasoning Effort and Context Lifecycle

**Domain 2: Claude Models, Prompting, and Context Engineering (13% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Allocating reasoning effort and selecting a context lifecycle strategy (context editing, memory tool, compaction) that sustains task performance across the stated session length for a long-running agent workload with stated latency and accuracy requirements.

**One-minute summary**

- High effort/thinking only where accuracy requires it; it costs latency and tokens.
- Context editing: clears stale tool results.
- Memory tool: stores information outside the window and retrieves it across sessions.
- Compaction: summarizes history when the context fills, to keep going on the same task.

> Decision rule: Tool noise → context editing. Cross-session persistence → memory tool. Long session filling the window → compaction.

Common traps: A bigger window as the only fix; Compacting when what you need is persistence.

## Why it matters

Long-running agents, such as coding sessions of several hours, multi-day research or long support cases, fail in predictable ways. The context fills with stale tool output, quality drifts as the window grows, facts are lost across sessions, and summaries distort exact identifiers. They also waste latency when every step reasons at maximum effort. This skill tests whether you can allocate reasoning effort where it pays and choose the right context lifecycle tool for each failure.

## Core concepts

### Reasoning effort allocation

- Extended thinking and effort settings let the model reason more before answering. Higher effort usually improves accuracy on complex steps and costs latency and tokens.
- Allocate effort **per step**: low for classification, routing, extraction and formatting, high for planning, complex debugging, multi-constraint decisions and safety-critical analysis.
- Uniform high effort risks breaking latency SLAs. Uniform low effort sacrifices the steps that matter. Let an eval tell you where effort improves outcomes.
- Effort does **not** create memory or remove noise. It is not a fix for context problems.

### Context rot and long-context degradation

As context grows, especially with irrelevant or outdated material, models attend less precisely to what matters. More window is not automatically better. Curating what stays in context is part of the architecture.

### The three lifecycle tools

**Context editing**

- It automatically clears **stale content**, typically old tool results and, in some configurations, older thinking blocks, once thresholds are reached. Recent results and core instructions stay.
- Use it when the window fills with consumed tool outputs, such as file reads, test runs or search results, while the session's core decisions remain relevant.
- It **removes** content and does not persist it for later sessions.

**Memory tool**

- It gives the agent a **file-like store outside the context window**: the agent can create, read, update and delete memory entries through tool calls. Your application controls where that store lives.
- Use it for **persistence across sessions** and for facts that must survive any pruning or summarisation, such as validated findings, user preferences, project state and **exact identifiers** like order numbers and transaction references.
- It pairs well with context editing: important information is saved to memory before stale context is cleared.

**Compaction**

- It **summarises the conversation history** when the context approaches its limit, so the agent can keep working on the same task in a long session. Depending on the platform this happens server-side or SDK-side; check current docs.
- Use it when a single session would otherwise overflow the window.
- Risk: summaries are lossy. Exact values may be dropped or altered. Keep critical exact data in memory or structured external state, not only in the summarisable text.

### Choosing among them

| Problem | Tool |
|---|---|
| Window filled with old, already-consumed tool results | Context editing |
| Must remember across days or sessions | Memory tool |
| One long session approaching the window limit | Compaction |
| Exact identifiers corrupted after summarisation | Memory tool or structured state for those facts |
| Quality drop from noise, not length | Context editing plus tool-result shaping |

Combinations are common. A multi-day research agent may use memory for findings and preferences, compaction within long sessions and context editing for bulky search results.

### What not to do

- **Restart sessions** to clean context: it loses decisions and state.
- **Rely on a bigger window**: it postpones degradation and raises cost.
- **Copy everything into the system prompt** each day: it is manual and fragile and recreates the bloat.
- **Raise effort to "remember better"**: effort affects reasoning depth, not retention.

## How the exam frames it

Scenarios describe session length, latency and accuracy requirements, and a symptom. Examples: "after the second hour quality drops and the context is full of old test output", "must recall analyst preferences next week", or "after compaction it cites wrong order numbers". Multi-response items often pair two needs, such as cross-session memory and an in-session overflow, and expect one tool per need. Effort items present a pipeline with simple and complex steps and a latency SLA.

## Decision framework

| Requirement | Choose | Reject |
|---|---|---|
| Latency SLA plus one critical planning step | High effort only on that step | Uniform high effort; uniform low effort |
| Stale tool output degrading a 6-hour session | Context editing | Restart; bigger model; maximum effort |
| Cross-session recall | Memory tool | Context editing alone; pasting into the system prompt |
| Session overflow | Compaction | Disabling compaction; a bigger window only |
| Exact facts lost after compaction | Persist them in memory or state | Higher effort; no compaction |

## Worked example

A procurement agent negotiates supplier renewals over two weeks. Each daily session runs about four hours, with many supplier catalogue lookups of around 25,000 tokens each. Requirements: recall agreed terms and buyer preferences across days, never misquote contract IDs, and keep responses under 10 seconds for routine steps.

```
Observed issues (pilot)
- Day 2: agent re-asks buyer preferences already given on day 1
- Hour 3 each day: responses slow, quality drops; context mostly old catalogue results
- After auto-summary: contract ID CT-48213 quoted as CT-48231 twice
- All steps run with high effort; routine steps average 14 s
```

Reasoning:

1. Cross-day recall requires the **memory tool**, which stores preferences and agreed terms outside the window.
2. Old catalogue results crowding context call for **context editing**, which clears consumed tool results.
3. Corrupted contract IDs after summary mean exact identifiers should be stored in memory or structured state and read back when needed.
4. The 14-second routine steps call for **low effort on routine steps** and high effort only on negotiation strategy, which meets the latency target.

Why alternatives fail: "Use a model with a larger window" postpones the overflow and does not create cross-day memory. "Disable summarisation" makes the session overflow. "Raise effort everywhere" breaks latency and still does not persist anything.

## Exam traps

- **Context editing as memory**: it is wrong because it deletes and does not persist. Use the memory tool for cross-session needs.
- **Compaction loses exact facts**: it is wrong to trust a summary with identifiers. Persist them in memory or state.
- **Restart loses state**: it is wrong because decisions disappear. Use context editing to remove only stale content.
- **Uniform effort**: it is wrong because it either breaks the SLA or starves the critical step. Allocate effort per step.
- **Bigger window**: it is wrong because rot and cost still grow. Curate the context.

## Key terms

- **Reasoning effort**: a control over how much the model thinks before answering, trading latency and tokens for accuracy.
- **Context editing**: automatic removal of stale tool results or thinking from context.
- **Memory tool**: a tool-based, file-like store outside the context window that persists across sessions.
- **Compaction**: summarisation of conversation history near the context limit so a session can continue.
- **Context rot**: degradation of attention and quality as context grows long and noisy.

## Check yourself

- **Q:** A 6-hour coding session fills with old test output and early design decisions still matter. Which tool? **A:** Context editing.
- **Q:** The agent must recall validated findings next week. Which tool? **A:** The memory tool.
- **Q:** After compaction, order numbers are wrong. What is the fix? **A:** Store exact identifiers in memory or structured state, outside the summary.
- **Q:** A pipeline with classify, plan and format steps has a latency SLA. Where does high effort go? **A:** Only on the planning step.
