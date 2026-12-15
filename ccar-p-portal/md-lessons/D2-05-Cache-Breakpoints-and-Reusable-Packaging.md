# Skill 2.5: Cache Breakpoints and Reusable Packaging

**Domain 2: Claude Models, Prompting, and Context Engineering (13% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Applying cache breakpoints and modular or Skill-based packaging to a repeated prompt sequence so that stable content precedes dynamic content and reuse is maximized across the stated call pattern.

**One-minute summary**

- Prefix order is tools → system → messages; the cache matches exact prefixes.
- Any change before a breakpoint invalidates everything after it (e.g. a date or user ID at the top of the system prompt).
- Place breakpoints where the prefix stops changing; use several for layers that change at different rates.
- Short default TTL with a longer option for spaced traffic; cache reads cost a fraction of base input.

> Decision rule: Stable first, dynamic last. A low hit rate means variable content sits before the breakpoint.

Common traps: A timestamp on the first line of the system prompt; Batch API for interactive traffic.

## Why it matters

Prompt caching can turn a large repeated preamble from the most expensive part of every call into a small fraction of its cost, and it also reduces latency. But caching is unforgiving: it matches **exact prefixes**, so a single dynamic value in the wrong place reduces the hit rate to zero. The second half of this skill is packaging: shared instruction blocks should live in one versioned module (often an Agent Skill) rather than in copies that drift.

## Core concepts

### How prompt caching works

- You mark cache breakpoints with `cache_control` on content blocks. Up to **4 breakpoints** are allowed per request (check current docs).
- The cacheable prefix is built in a fixed order: **tools, then system, then messages**. Everything up to a breakpoint forms the cached prefix.
- Matching is by **exact prefix**. Any change before a breakpoint, even one character, a reordered tool or a timestamp, produces a different prefix. That is a cache miss, and a new write.
- The **default TTL is about 5 minutes** and is refreshed each time the entry is read. An **extended 1-hour TTL** option exists for traffic with longer gaps.
- **Pricing shape**: cache writes cost more than base input tokens, and cache reads cost a small fraction of base input. Caching pays off when a prefix is read repeatedly within its TTL. Check current docs for exact multipliers.
- A **minimum cacheable prefix length** applies and varies by model, so check current docs. Very short prefixes are not cached.
- Measure with the usage fields `cache_creation_input_tokens` (written this call) and `cache_read_input_tokens` (read this call). Persistent high creation with near-zero reads signals a broken prefix or an expiring TTL.

### Ordering: stable before dynamic

Arrange content from **most shared and stable** to **most specific and volatile**:

1. Tool definitions, serialised in a **deterministic order**.
2. Global instructions and policies shared by all users.
3. Tenant or product-specific configuration that changes rarely.
4. Session context.
5. The current user message, timestamps, request IDs and user names, which change on every call.

Place a breakpoint **where each stable layer ends**. Multiple breakpoints allow reuse at different levels. For example, a global layer can be shared by all tenants while a tenant layer is shared only by that tenant's calls.

### Classic causes of a low hit rate

| Cause | Symptom | Fix |
|---|---|---|
| Timestamp, user ID or request ID at the top of the system prompt | Reads near 0 on every call | Move dynamic values after the breakpoint, for example into the user message |
| Non-deterministic tool ordering (dictionary iteration, plugin load order) | Hits on some replicas or deploys, misses on others | Serialise tools in a stable sorted order |
| Traffic gaps longer than the TTL | Mostly writes, few reads, sparse traffic | 1-hour TTL option |
| Breakpoint placed before the stable content ends | Small cached portion | Move the breakpoint to the end of the stable layer |
| Specific content placed before shared content | No reuse across tenants | Reorder from shared to specific |

### Caching versus Batch

The Batch API reduces cost for **asynchronous** work. It is not a substitute for caching in interactive systems, because it would break latency. The two can be combined for offline jobs.

### Reusable packaging: modular prompts and Agent Skills

When several agents or teams use the same instruction block, such as brand voice, compliance checks or a domain procedure, copying it into each prompt causes **drift**: versions diverge and contradict each other.

- **Modular prompts**: assemble prompts from versioned modules in code, so that one source exists per module.
- **Agent Skills**: a folder with a `SKILL.md` file containing **name and description metadata** and instructions, plus optional bundled files and scripts. Skills use **progressive disclosure**. Only the metadata sits in context by default. The body is loaded when the task makes the skill relevant, and bundled files or scripts are read or run only when needed. This gives a single versioned source, lower token use on calls that do not need the skill, and reuse across agents and surfaces.
- Packaging and caching work together: stable modules form stable prefixes that cache well.

## How the exam frames it

Expect a request structure or config excerpt plus usage telemetry, for example high creation tokens, zero reads and a timestamp at the top of the system prompt. Or a per-replica table where some replicas hit and others miss. Or a description of copy-pasted blocks that have diverged. The correct answer identifies the **cause of the prefix change** or the **source of drift**. Distractors add more breakpoints, extend the TTL when the prefix changes on every call, move stable content to the end, use Batch for interactive traffic, or fine-tune.

## Decision framework

| Scenario | Correct action |
|---|---|
| Dynamic values before the breakpoint | Move them after the last stable breakpoint |
| Shared base plus per-tenant config plus conversation | Order base, then tenant, then conversation, with a breakpoint after base and after tenant |
| Intermittent misses across replicas | Make tool and prefix serialisation deterministic |
| Requests every 15 to 25 minutes, 5-minute TTL | Use the 1-hour TTL |
| Identical block copied into many agents | Package it as a versioned Skill or module |
| Large static manual on every interactive call | Cache it (if it is needed) with a breakpoint after it |

## Worked example

A multi-tenant analytics SaaS builds each request like this:

```
tools: [9 tools, built from plugin registry dict]
system:
  "Request-ID: 7f3a-91c2 | Tenant: Contoso"
  [global analysis instructions: 9,000 tokens]
  [tenant metric definitions: 2,500 tokens]
  cache_control at end of system
messages: [conversation]
usage (typical): cache_creation_input_tokens=12,100  cache_read_input_tokens=0
```

Diagnosis:

1. The request ID at the top of the system prompt changes on every call, so the prefix is never identical and every call writes.
2. The tenant name precedes the global instructions, so even without the request ID the global block could not be shared across tenants.
3. The tools come from a dictionary, so their order may vary by process. Serialise them deterministically.

Revision: tools sorted, then the global instructions with breakpoint 1, then the tenant definitions with breakpoint 2, then the messages, with request ID and tenant label moved to the user message or metadata. Expected result: reads of about 9,000 tokens shared across all tenants and about 2,500 more within each tenant.

Why alternatives fail: "Add a breakpoint at the end of messages" leaves the prefix broken at the top. "Use the 1-hour TTL" does not help when every prefix is unique. "Batch API" breaks interactivity.

## Exam traps

- **Dynamic content before the breakpoint**: it is wrong because it invalidates everything after it. Move it to the end.
- **More breakpoints for a broken prefix**: it is wrong because the miss happens before the first breakpoint. Fix the order.
- **Longer TTL for a changing prefix**: it is wrong because nothing identical exists to keep alive. Stabilise the prefix.
- **Non-deterministic prefix**: it is wrong because different replicas build different prefixes. Use deterministic serialisation.
- **Copy-paste prompts**: it is wrong because the copies drift and contradict each other. Use a single versioned Skill or module.
- **Fine-tuning for shared instructions**: it is wrong because it is slow to update and hard to audit. Package the instructions as a Skill.

## Key terms

- **Cache breakpoint**: a `cache_control` marker that ends a cacheable prefix.
- **Prefix order**: tools, then system, then messages.
- **TTL**: the lifetime of a cache entry. It defaults to about 5 minutes and is refreshed on hit, with a 1-hour option.
- **Cache write and read**: creation is priced above base input and reads well below it.
- **Agent Skill**: a packaged capability (`SKILL.md` plus resources) loaded through progressive disclosure.
- **Progressive disclosure**: loading metadata first, the full body when relevant, and bundled files on demand.

## Check yourself

- **Q:** The usage report shows high `cache_creation_input_tokens` and zero reads, and the system prompt begins with the current time. What is the fix? **A:** Move the timestamp after the breakpoint so that stable content comes first.
- **Q:** Some replicas hit and others miss with identical content. What is the likely cause? **A:** Non-deterministic tool or prefix ordering.
- **Q:** Requests arrive every 20 minutes against a 5-minute TTL. What is the fix? **A:** The 1-hour TTL option.
- **Q:** Six agents carry diverging copies of the same compliance block. What is the fix? **A:** One versioned Agent Skill or module loaded on demand.
