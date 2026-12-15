# Platform: Advanced tool use features

Assumed knowledge for the CCAR-P exam (Claude platform reference).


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
