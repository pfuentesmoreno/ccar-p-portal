# Skill 3.5: Retrieval Architecture Selection

**Domain 3: Integration (21% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Selecting among retrieval architectures (pre-built RAG pipeline, agentic search with tools, full-corpus context) based on corpus characteristics, query pattern, and latency and cost limits, and, when indexing is chosen, specifying the contextual-retrieval and fallback configuration that maximizes retrieval quality within those limits.

**One-minute summary**

- Full corpus in context: small and stable; combine with prompt caching.
- Indexed RAG: large corpus, pointed queries, low latency.
- Agentic search (grep, iterative search): code, fast-changing corpora, exploratory questions.
- Contextual retrieval: prepend chunk-specific context before embeddings and BM25; reranking improves it further.

> Decision rule: Size, volatility and question type decide. If you index: sensible chunking, hybrid (embeddings + BM25), contextual retrieval, reranking and fallback.

Common traps: RAG for 30 stable pages; Raising top-k instead of fixing chunking.

## Why it matters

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

```
retrieval_eval (500 labelled queries)
  pipeline: embeddings only, fixed 512-token chunks, top_k=5
  recall@5 overall ................ 71%
  recall@5, queries with codes .... 38%   (e.g. "E-2207", "valve VX-19")
  recall@5, natural language ...... 84%
  sample miss: chunk "Replace the seal before restarting" (no device named)
  p95 latency ..................... 1.4 s
```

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
- **Q:** A legal tool must never answer without a source. What fallback? **A:** Return an explicit not-found answer and escalate, never an unsourced reply.
