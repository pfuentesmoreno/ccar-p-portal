window.LS = window.LS || {};

window.LS["Retrieval Architecture Selection"] = {d:3,
objective:"Selecting among retrieval architectures (pre-built RAG pipeline, agentic search with tools, full-corpus context) based on corpus characteristics, query pattern, and latency and cost limits, and, when indexing is chosen, specifying the contextual-retrieval and fallback configuration that maximizes retrieval quality within those limits.",
md:`## Why it matters

Most production Claude systems answer questions over knowledge the model was never trained on: policy manuals, contracts, tickets, code, product catalogues. How that knowledge reaches the context window decides accuracy, latency and cost more than almost any other design choice. A wrong retrieval architecture produces failures that look like "the model hallucinated" when the real cause is that the right passage never arrived. The exam tests whether you can match the architecture to the corpus and the query pattern, and, when you index, whether you know the configuration that makes retrieval actually work.

## Core concepts

### The three architectures

| Architecture | How it works | Sweet spot |
|---|---|---|
| Full-corpus context | The whole corpus is placed in the prompt on every call | Small, stable corpus that fits comfortably in the context window |
| Pre-built RAG pipeline | Documents are chunked and indexed ahead of time; each query retrieves the top chunks | Large corpus, point lookups, tight latency, high query volume |
| Agentic search with tools | Claude iteratively calls search, grep, list and read tools, refining as it learns | Code bases, fast-changing corpora, exploratory or multi-hop questions |

### Full-corpus context

If the corpus is small enough to fit with room to spare, the simplest and often most accurate design is to put all of it in the prompt. There is no chunking error, no missed passage and no index to keep fresh. Anthropic's own guidance on contextual retrieval notes that a knowledge base on the order of a couple of hundred thousand tokens or less can simply be included in the prompt. The cost objection is answered by **prompt caching**: the stable corpus becomes a cached prefix, so repeated calls pay a fraction of the base input price and see lower latency. Weak points: it does not scale with corpus growth, every call carries the full token load, and very long contexts can dilute attention on the relevant passage. It is a poor fit when the corpus changes constantly (each change invalidates the cache) or when different users may see different documents.

### Pre-built RAG pipeline

The classic pipeline has an offline half (ingest, chunk, embed, index) and an online half (query, retrieve, rerank, assemble context, generate).

- **Chunking.** Size and overlap trade precision against context. Chunks that are too small lose meaning; too large dilutes relevance and wastes tokens. Structure-aware chunking (by heading, clause, section, function) usually beats fixed-size splitting for manuals, contracts and code.
- **Hybrid search.** Embeddings capture meaning; **BM25** (lexical) captures exact terms such as error codes, part numbers, clause IDs and names. Combining both and fusing the rankings fixes the common failure where semantic search misses an exact identifier.
- **Reranking.** Retrieve a wider candidate set (for example the top 100 or 150), then score the candidates with a reranker and keep only the best few. This raises precision without stuffing more chunks into the prompt.
- **Metadata filters.** Filter by product, version, date, region and, critically, **access control**. ACL filtering must happen at query time in the retrieval layer, before chunks enter the context. Filtering afterwards, or asking the model not to reveal restricted content, is not access control.

### Contextual retrieval

A chunk such as "Revenue grew 3% over the previous quarter" is ambiguous on its own: which company, which quarter? **Contextual retrieval**, described by Anthropic, uses Claude to generate a short, chunk-specific context ("This chunk is from ACME's Q2 2023 10-Q; previous quarter revenue was...") and prepends it to each chunk **before** creating the embedding (contextual embeddings) **and** before building the BM25 index (contextual BM25). Anthropic reported large reductions in failed retrievals, with the biggest gains when contextual embeddings, contextual BM25 and reranking are combined. Generating context for every chunk sounds expensive, but **prompt caching** makes it cheap: the full document is cached once and each chunk's context request reuses it.

### Fallback configuration

The objective explicitly asks for the fallback you configure when retrieval is weak. Options include:

- Widen the search (larger top-k before reranking, relax filters that are not security filters).
- Fall back to keyword search when the semantic score is low, or the reverse.
- Reformulate the query (query expansion, decomposition) and retry once.
- Return an explicit "not found in the knowledge base" answer instead of improvising, and escalate to a human or a different channel when the use case requires a sourced answer.

A fallback must never relax an access-control filter.

### Agentic search

Instead of one retrieval step, Claude uses tools (grep, glob, search, read file, query API) in a loop, deciding what to look for next based on what it found. This is how Claude Code navigates repositories. It excels when the corpus changes faster than an index can be rebuilt, when exact symbol lookup matters, and when questions are multi-hop ("which services call this deprecated function, and which of them are owned by team X?"). The costs are more turns, more tokens and higher, less predictable latency, so it fits interactive developer tooling and research tasks better than a sub-second customer chatbot.

### Choosing

Decide on five axes: **size** (fits or not), **volatility** (how often content changes), **structure** (prose, tables, code, identifiers), **query pattern** (point lookup, exploratory, multi-hop, exact-term heavy) and **limits** (latency budget, cost per query, volume). Permissions are a sixth constraint: if users may see different subsets, you need retrieval with query-time ACL filters, not a shared full-corpus prompt.

## How the exam frames it

Scenarios describe a corpus (size, update rate, document type), a query pattern and a latency or cost limit, then offer the three architectures plus configuration tweaks. Expect stems such as "accuracy is low on queries containing part numbers" (missing BM25), "chunks are ambiguous out of context" (contextual retrieval), "the corpus is 150 pages updated quarterly" (full context with caching), or "the repository receives hundreds of commits a day" (agentic search). Distractors push the most complex option, a bigger model, or simply raising top-k.

## Decision framework

| Signal in the stem | Choose | Why |
|---|---|---|
| Small, stable, always relevant | Full-corpus context + prompt caching | No retrieval error; caching handles cost |
| Large corpus, point lookups, low latency | Pre-built RAG with hybrid search and reranking | Fast, cheap per query, scales |
| Exact codes, IDs, names missed | Add BM25 to embeddings (hybrid) | Lexical matching catches exact terms |
| Chunks meaningless out of context | Contextual retrieval (embeddings + BM25) | Restores document context per chunk |
| Relevant chunk retrieved but ranked low | Reranking over a wider candidate set | Precision without context stuffing |
| Code or rapidly changing corpus, multi-hop | Agentic search with tools | Always current, iterative |
| Users see different documents | RAG with query-time ACL filters | Authorization before context |
| Must cite or refuse | Fallback to explicit not-found / escalation | No unsourced answers |

## Worked example

A medical-device manufacturer runs a technician assistant over 1.8 million service documents. Answers must arrive in under 3 seconds. Technicians complain that the assistant misses obvious documents.

~~~
retrieval_eval (500 labelled queries)
  pipeline: embeddings only, fixed 512-token chunks, top_k=5
  recall@5 overall ................ 71%
  recall@5, queries with codes .... 38%   (e.g. "E-2207", "valve VX-19")
  recall@5, natural language ...... 84%
  sample miss: chunk "Replace the seal before restarting" (no device named)
  p95 latency ..................... 1.4 s
~~~

Reasoning:

1. The corpus is far too large for full context, and the latency budget rules out open-ended agentic search for every query. Keep RAG.
2. The failure concentrates on queries with exact codes: embeddings alone miss lexical identifiers. Add **BM25** for hybrid search.
3. The sample miss is an orphaned chunk with no device named: apply **contextual retrieval** so each chunk carries its document context in both the embedding and the BM25 index.
4. Retrieve a wider candidate set and **rerank** to keep precision high while still passing only a handful of chunks.
5. Latency headroom (1.4 s against 3 s) absorbs the reranking step.

Why alternatives fail: raising top-k to 30 adds noise and tokens without fixing lexical misses; a larger generation model cannot use a document that was never retrieved; moving the whole corpus into context is impossible at this size.

## Exam traps

- **Raise top-k blindly** → adds noise, tokens and latency; does not fix lexical or orphan-chunk misses → fix chunking, add hybrid search, contextual retrieval and reranking.
- **RAG for a tiny stable corpus** → adds retrieval error and an index to maintain → full context with prompt caching.
- **Bigger model to fix retrieval** → the model cannot read what was not retrieved → fix retrieval first.
- **Filter permissions after retrieval or in the prompt** → restricted content has already entered the context → ACL filter at query time.
- **Index a codebase that changes hourly** → stale results → agentic search with tools.
- **Fallback that improvises** → unsourced answers where citations are required → explicit not-found plus escalation.

## Key terms

- **Hybrid search**: combining semantic (embedding) and lexical (BM25) retrieval and fusing their rankings.
- **Reranking**: a second-stage model scoring a broad candidate set to keep the most relevant few.
- **Contextual retrieval**: prepending Claude-generated, chunk-specific context before embedding and BM25 indexing.
- **Recall@k**: share of queries whose relevant document appears in the top k results.
- **Agentic search**: retrieval performed by the model through iterative tool calls.
- **Query-time ACL filter**: authorization applied inside the retrieval query so unauthorized chunks are never returned.

## Check yourself

- **Q:** A 60-page HR handbook, updated twice a year, serves 5,000 questions a day. Architecture? **A:** Full-corpus context with prompt caching.
- **Q:** Semantic RAG misses queries containing invoice numbers. First fix? **A:** Add BM25 lexical search (hybrid), ideally with contextual BM25.
- **Q:** Why is contextual retrieval affordable over millions of chunks? **A:** Prompt caching lets each chunk's context request reuse the cached full document.
- **Q:** A legal tool must never answer without a source. What fallback? **A:** Return an explicit not-found answer and escalate, never an unsourced reply.`};

window.LS["Connection Mechanism Selection"] = {d:3,
objective:"Evaluating MCP, direct API/CLI, and agent-to-agent handoff against scenario constraints on latency, security, and statefulness, and selecting the connection mechanism the constraints favor.",
md:`## Why it matters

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

~~~
consumers:
  - customer chat agent (p95 budget 2 s)
  - store-manager assistant
  - 3 internal analytics agents
  - developers using Claude Code
inventory system: owned by Supply Chain, REST API, per-user entitlements by region
requirement: one place to enforce scopes and audit access
~~~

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
- **Q:** What makes MCP preferable for a knowledge base used by five apps and Claude Code? **A:** Build once, standard discovery and one place to enforce scopes and audit.`};

window.LS["Progressive Discovery vs. Monolithic Context Loading"] = {d:3,
objective:"Evaluating progressive discovery against loading everything into context up front for a task with stated context demands and latency tolerance, and selecting the strategy whose context economics fit the workload.",
md:`## Why it matters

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

~~~
procedure library: 52 procedures, 3,000-9,000 tokens each
usage per session: 1-2 procedures
current design: all procedures in the system prompt (~290k tokens)
symptoms: high cost per session, frequent context-limit errors,
          agent mixes steps from similar procedures
latency tolerance: a few extra seconds acceptable
~~~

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
- **Q:** Why does monolithic loading suit caching? **A:** A stable prefix reused on every call is billed at cached rates.`};

window.LS["Production Reliability Controls"] = {d:3,
objective:"Analyzing the failure pattern in error traces or throughput data from a production integration, and specifying the reliability control (rate-limit handling, retry and backoff, idempotency for side-effecting tools, or fallback routing) that addresses it without introducing duplicate effects.",
md:`## Why it matters

Prototypes fail politely; production fails at 9 a.m. on Monday with a traffic spike, a slow downstream system and a client wrapper that retries everything. The difference between a resilient integration and an incident is a small set of controls applied to the right failure pattern. The exam gives you traces or throughput data and asks which control fixes the observed pattern without creating duplicate effects such as double payments, duplicate tickets or repeated emails.

## Core concepts

### Read the failure pattern first

| Pattern in traces | Likely cause | Control |
|---|---|---|
| Bursts of 429 at peaks | Rate limit exceeded | Honor retry-after, backoff with jitter, smooth with a queue |
| 529 / overloaded errors | Provider capacity pressure | Bounded retries with backoff, fallback routing |
| Duplicated side effects after timeouts | Retry of an action that already executed | Idempotency key |
| Sustained outage of one region or surface | Dependency failure | Fallback routing, circuit breaker |
| One workload starving another | Shared quota | Priority queues, separate quotas or workspaces |
| Offline job competing with real-time traffic | Wrong call pattern | Batch API or off-peak scheduling |

### Rate limits

The Anthropic API enforces limits on requests and tokens per minute by usage tier, replenished continuously in a token-bucket style rather than reset once a minute (check current docs). A **429** response carries a **retry-after** header saying when to try again.

- Honor retry-after instead of retrying immediately.
- Use **exponential backoff with jitter** so thousands of clients do not retry in lockstep (the thundering herd).
- Bound the number of retries and surface a clear failure when exhausted.
- Smooth bursts with a client-side queue or token bucket, and separate high-priority interactive traffic from bulk work.

### Overload and transient errors

A **529** (overloaded) or 5xx is usually transient: retry with backoff, but bounded. If errors persist, route elsewhere rather than hammering the same endpoint.

### Idempotency for side-effecting tools

Retries are safe only for operations that can be repeated without changing the outcome. Reads are naturally idempotent; payments, ticket creation, emails and account changes are not.

- **The race.** The client times out while the tool is still executing; the tool completes; the client retries; the action happens twice. Lengthening timeouts or reducing retries makes the race rarer but leaves it in place.
- **The fix.** Generate an **idempotency key** per logical operation (for example, request ID plus action) and pass it to the side-effecting system, which stores the key with the result and returns the original result on a repeat. This turns at-least-once delivery into an effectively exactly-once effect.
- **Where.** The guard must live in the tool or the downstream system, not in the prompt. The retry usually happens in the client wrapper, where the model never sees the earlier result.
- **Multi-step workflows.** When a later step fails and the workflow is retried, earlier side effects (a welcome email, a reservation) must not repeat: checkpoint completed steps and make each step idempotent.

### Fallback routing

When a region, surface or model is degraded, route to an alternative: another region, another deployment surface (for example the same model on a cloud provider), or a different model tier for non-critical paths. Validate the fallback in advance with your evals: a fallback model must still meet the quality floor, and a fallback surface must still satisfy residency and compliance constraints.

### Circuit breakers, queues and batch

- **Circuit breaker.** After repeated failures, stop sending traffic to a failing dependency for a cool-down period and fail fast or use the fallback.
- **Queues.** Absorb spikes and apply priority so interactive users are served first.
- **Batch API.** For offline, non-urgent work, batch processing is cheaper and asynchronous and keeps bulk traffic out of the real-time quota. It is not a fix for synchronous side-effecting actions.

## How the exam frames it

The stem shows a trace or throughput table and a symptom. Distractors offer something that reduces frequency without removing the mechanism (longer timeouts), a prompt instruction ("check whether the payment already exists"), batch processing for synchronous actions, or unbounded retries. The winning answer names the control that matches the pattern and states why it cannot duplicate effects.

## Decision framework

| Symptom | Wrong instinct | Right control |
|---|---|---|
| Double charges after timeouts | Longer timeout, fewer retries | Idempotency key at the payment tool |
| 429 storms at peaks | Retry immediately, more workers | Retry-after, jittered backoff, queue |
| Region outage | Keep retrying | Fallback routing + circuit breaker |
| Report generation starves chat | Raise retries | Priority queue / separate quota; batch the reports |
| Duplicate emails on workflow retry | Prompt the model to check | Checkpoint steps, idempotent send |

## Worked example

An IT service agent opens incidents through a tool.

~~~
trace (one incident request)
10:02:11.004  tool_call create_incident {summary:"VPN down - Madrid"}
10:02:21.010  host timeout after 10s -> tool_result is_error:true "timeout"
10:02:21.300  model retries create_incident {summary:"VPN down - Madrid"}
10:02:22.150  tool_result ok id=INC-88412
ITSM audit: INC-88411 created 10:02:19.870, INC-88412 created 10:02:22.140
~~~

Reasoning:

1. The first call succeeded at 10:02:19.870, before the client reported a timeout, so the retry repeated a completed action.
2. The pattern is a timeout racing with execution on a non-idempotent tool.
3. Add an **idempotency key** derived from the request, passed to the ITSM system so the repeat returns INC-88411.
4. Optionally return a "status unknown, check before retry" error type to the model, but the enforceable guard is the key.

Why alternatives fail: a 30-second timeout narrows the window but slow days reopen it; telling the model not to retry hides genuine failures; batching incident creation delays urgent tickets.

## Exam traps

- **Retry-the-side-effect** → duplicates actions → idempotency key.
- **Prompt-as-guarantee** → the model may not see the earlier result → enforce in the tool.
- **Tune timeouts as the fix** → frequency drops, mechanism remains → idempotency.
- **Unbounded or immediate retries** → amplify overload → bounded jittered backoff honoring retry-after.
- **Batch for synchronous actions** → wrong latency profile, no dedup → batch only for offline work.
- **Untested fallback** → quality or compliance violation during an outage → pre-validated fallback route.

## Key terms

- **retry-after**: response header indicating when a rate-limited request may be retried.
- **Exponential backoff with jitter**: increasing, randomized waits between retries.
- **Idempotency key**: an identifier that lets a system recognize and deduplicate a repeated operation.
- **At-least-once vs exactly-once**: delivery may repeat; idempotency makes the effect happen once.
- **Circuit breaker**: a switch that stops calls to a failing dependency for a cool-down period.
- **Fallback routing**: sending traffic to an alternative region, surface or model when the primary fails.

## Check yourself

- **Q:** Duplicated refunds correlate with client timeouts. Control? **A:** Idempotency key on the refund tool.
- **Q:** Thousands of clients retry at the same instant after a 429 burst. Fix? **A:** Honor retry-after and add jittered exponential backoff.
- **Q:** What must you verify before routing to a fallback model? **A:** That it meets the quality floor in evals and the route satisfies compliance.
- **Q:** A nightly report job exhausts the quota used by the customer chat. Fix? **A:** Move it to the Batch API or a separate quota with priority for interactive traffic.`};
