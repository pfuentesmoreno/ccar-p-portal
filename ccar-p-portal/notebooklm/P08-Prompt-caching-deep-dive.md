# Platform: Prompt caching deep dive

Assumed knowledge for the CCAR-P exam (Claude platform reference).


## Why this matters for CCAR-P

Cache Breakpoints and Reusable Packaging, Context Composition and Token Economics (Domain 2) and Cost and Latency Optimization (Domain 4) are prompt-caching questions in disguise. An official sample topic is using caching to cut cost and latency.

## How prompt caching works

When a request marks a point with `cache_control`, the API stores the processed prefix up to that point. A later request with an **identical prefix** reads it from cache instead of reprocessing it: much cheaper and faster for long prefixes.

```
"system": [
  {"type": "text", "text": "You are the support assistant for ACME..."},
  {"type": "text", "text": "<policy_manual> ...30,000 tokens... </policy_manual>",
   "cache_control": {"type": "ephemeral"}}
],
"messages": [ {"role": "user", "content": "Can I return an opened item?"} ]
```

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

- `cache_creation_input_tokens`: written to cache this call.
- `cache_read_input_tokens`: read from cache.
- `input_tokens`: processed normally (after the last breakpoint, or everything on a miss).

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
