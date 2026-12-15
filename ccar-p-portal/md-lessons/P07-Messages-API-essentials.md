# Platform: Messages API essentials

Assumed knowledge for the CCAR-P exam (Claude platform reference).


## Why this matters for CCAR-P

Production reliability controls, observability gaps and cost telemetry questions (Domains 3 and 4) are written by people who expect you to read API traces, error codes and usage fields fluently.

## Request anatomy

```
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
```

| Field | Purpose |
|---|---|
| `model` | The model (pin a version ID in production) |
| `max_tokens` | Upper bound on output tokens; required |
| `system` | Role, rules and stable context (string or content blocks, cacheable) |
| `messages` | Alternating user and assistant turns |
| `tools` / `tool_choice` | Tool definitions and whether or which tool must be called |
| `temperature` | Randomness; lower for deterministic tasks |
| `stop_sequences` | Strings that end generation early |
| `metadata.user_id` | An opaque end-user identifier for abuse detection (never put PII here) |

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
| `end_turn` | Natural completion | Done |
| `tool_use` | Model wants tool calls | Execute and return tool_result blocks |
| `max_tokens` | Output hit the limit (possibly truncated mid-JSON) | Raise max_tokens or continue; do not parse blindly |
| `stop_sequence` | A stop sequence was produced | Expected if you set one |
| `pause_turn` | A long-running server-tool turn was paused | Send the response back as-is to continue |
| `refusal` | The model declined for safety reasons | Handle gracefully; do not loop retries |

Newer models may also report that the context window was exceeded; check current docs.

## Streaming

With `stream: true` the API sends server-sent events: `message_start`, then per block `content_block_start`, many `content_block_delta` (text deltas, tool input JSON deltas, thinking deltas), `content_block_stop`, then `message_delta` (with stop_reason and final usage) and `message_stop`. Streaming improves perceived latency (time to first token) and avoids timeouts on long outputs. It does not reduce total generation time or cost.

## Usage fields

Each response reports token usage:

- `input_tokens`: uncached input processed.
- `output_tokens`: generated tokens (including thinking).
- `cache_creation_input_tokens`: tokens written to cache on this call.
- `cache_read_input_tokens`: tokens served from cache.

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

Responses carry headers describing remaining capacity and reset times, and a 429 includes a `retry-after` header. Good clients honour retry-after, smooth traffic with queues, set per-user quotas, and use batch for bulk work. Usage tiers raise limits as spend grows; enterprise arrangements can reserve capacity.

## Token counting

`POST /v1/messages/count_tokens` returns the input token count for a would-be request (including tools, images, documents) without generating output. Use it to enforce budgets, choose truncation, estimate costs and test whether content fits in context.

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

- **Q:** A JSON response fails to parse and stop_reason is `max_tokens`. Cause and fix? **A:** Output was truncated at the limit; raise max_tokens (or reduce verbosity), and check stop_reason before parsing.
- **Q:** Which errors should a client retry automatically? **A:** 429 (honouring retry-after), 500, 529 and network timeouts, with backoff and jitter; not 400, 401, 403, 404 or 413.
- **Q:** How do you measure cache effectiveness from API data? **A:** From cache_read_input_tokens versus cache_creation_input_tokens and input_tokens, logged per request.
- **Q:** What does streaming improve? **A:** Time to first token and perceived latency; not total cost.
