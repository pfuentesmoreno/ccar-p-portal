# Foundations: Context management and reliability

Assumed knowledge for the CCAR-P exam (Claude Certified Architect – Foundations scope).


## Why this matters for CCAR-P

Long-running agents, multi-agent synthesis and human escalation appear throughout the Professional exam (context lifecycle in Domain 2, root-cause isolation in Domain 4, human-in-the-loop in Domain 5). This lesson covers the reliability habits Foundations assumes.

## The context window is a budget

Everything the model sees on a call consumes the window: system prompt, tool definitions, documents, conversation history, tool results and thinking. As it fills:

- **Cost and latency rise** with input tokens.
- **Quality can fall**: relevant facts get buried among stale tool output ("context rot"), and details in the middle of very long contexts are used less reliably than those at the start or end.
- **Hard limits** are eventually hit, forcing truncation or summarisation.

Treat context as a scarce resource: include what the current step needs, remove what it no longer needs.

## Preserving key facts across long sessions

Progressive summarisation is risky. Each summary pass can drop or blur exact values (amounts, dates, order IDs, the customer's stated expectation). Once lost, the agent cannot recover them.

A robust pattern is a **case facts block**: a structured, persistent section (in the system prompt or pinned at the top of the conversation) holding verified facts extracted from the conversation, such as account ID, disputed amount, dates, promises already made, and current status. It is updated deliberately and never summarised away.

```
<case_facts>
customer_id: C-104233
disputed_charge: 129.00 EUR on 2026-11-28 (invoice INV-88812)
customer_request: refund to original card, not store credit
already_offered: none
status: awaiting refund eligibility check
</case_facts>
```

Other techniques:

- **Trim tool results** to the fields that matter before adding them to context (a 40-field order record often needs 5 fields).
- **Clear stale tool output** once it has been used (the platform's context editing feature automates this).
- **Persist notes outside the window** (a memory file or store) for facts needed across sessions.
- **Start a fresh session with a curated summary** when the old context is polluted, rather than carrying it forward.

## Summarisation risks

Summaries are lossy and can introduce errors: merging two similar entities, converting a hedged statement into a definite one, or dropping a constraint. When you must summarise, preserve exact identifiers and numbers verbatim, keep unresolved items explicit, and keep sources attached to claims.

## Escalation to humans

Good escalation criteria are **explicit and observable**:

- The user explicitly asks for a human.
- The request needs a policy exception or authority the agent does not have.
- The action is irreversible or exceeds a threshold (amount, scope).
- The agent has failed to make progress after a defined number of attempts.
- Required information is unavailable or contradictory.

Poor criteria: the model's self-reported confidence (not calibrated), sentiment alone (an angry customer with a simple request can be served; a calm one asking for an exception cannot), or "whenever unsure" without definition.

> Honour an explicit request for a human immediately. Do not keep trying to resolve the issue first.

When multiple records match an ambiguous request (two customers with the same name), ask for a disambiguating identifier rather than guessing.

### Handing off well

An escalation should carry a structured summary: who the customer is, case facts, what was tried, what the customer wants, and what decision is needed. Humans should not have to reread the transcript.

## Error propagation across agents

In multi-agent systems, errors must travel upward with context.

- A subagent should return a structured outcome: status (success, partial, failed), what was attempted, error category, whether retryable, and any partial results.
- **Do not swallow errors** by returning empty results marked as success; the coordinator will synthesise from missing data and present an incomplete answer as complete.
- **Do not abort the whole workflow** for one recoverable failure either; the coordinator can retry, reroute or proceed with explicitly flagged gaps.
- Record which parts of the final output are affected by failures ("coverage gap: regulatory filings unavailable").

## Provenance and citations

For claims an organisation will act on, keep the link between each claim and its source.

- Ask subagents and retrieval steps to return claims with source identifiers, locations (page, section) and dates.
- Preserve those links through synthesis; a summary that strips sources makes verification impossible.
- Use the platform's citations features where available, so answers point to exact passages.
- Prefer extracting quotes first, then answering from the quotes.

## Conflicting sources

When sources disagree:

- **Do not silently pick one.** Report the conflict with both values and their sources.
- Use metadata to reason about it: publication date (one may be outdated), authority (official filing versus blog), scope (different definitions or time periods).
- Let the downstream human or a defined rule decide when the conflict matters.

## Reliability at the system level

- **Idempotent side effects** so retries cannot double-charge or double-send.
- **Bounded loops and budgets** so failures fail fast.
- **Observability**: log each step's inputs, tool calls, outputs and token usage, so failures can be traced to retrieval, prompt, tool or model.
- **Human review where stakes demand it**, placed by reversibility and impact rather than everywhere.

## Key terms

- **Context rot**: degradation as the window fills with stale or irrelevant content.
- **Case facts block**: persistent structured record of verified facts.
- **Escalation criteria**: explicit triggers for human handoff.
- **Error propagation**: passing structured failure information upward instead of hiding it.
- **Provenance**: the traceable link between a claim and its source.

## Check yourself

- **Q:** After several summarisation passes the agent quotes the wrong refund amount. What pattern prevents this? **A:** A persistent case facts block holding exact values, excluded from summarisation.
- **Q:** A subagent's search times out and it returns an empty list as success. What goes wrong and what is the fix? **A:** The coordinator treats missing data as "nothing found"; return a structured, retryable error with partial results so it can retry or flag the gap.
- **Q:** Two reports give different market sizes. How should the synthesis handle it? **A:** Present both values with sources and dates, explain likely reasons, and not silently choose one.
- **Q:** A customer calmly says "I want to speak to a person." What should the agent do? **A:** Escalate immediately, with a structured handoff summary.
