# Domain 3 overview: Integration (21%)

## Domain 3 at a glance: Integration (21%)

Integration is the **heaviest domain on the CCAR-P v1.1 exam**: 21% of the scored items, roughly 13 of the 60 that count. It tests whether you can connect Claude to real enterprise systems safely, quickly and reliably. If you master one domain completely, make it this one.

### What the items look like

Integration items are almost always **artifact-driven**. Expect to reason from:

- Tool and MCP server configurations (tool lists, scopes, credentials, usage counts)
- Error traces and spans (429 bursts, timeouts, duplicated side effects)
- Throughput and latency telemetry (p95 breakdowns, cache hit rates, tokens per request)
- Retrieval evaluation tables (recall by query type, rank position of the relevant chunk)
- Monitoring dashboards that stayed green while something went wrong

The answer is usually hidden in one detail of the artifact: a scope that is far too broad, a `cache_read_input_tokens: 0`, a relevant chunk ranked at position 12, a retry that fired after the side effect already happened.

### The eight skills

| Skill | One-line summary |
|---|---|
| Least-Privilege Tool Configuration | Remove, scope down or replace tools the role does not need |
| Authentication and Authorization Posture | Find credential exposure and privilege escalation; fix each one at the tool boundary |
| Relieving the Binding Performance Constraint | Pick the one change that fixes accuracy or latency at least cost to the other |
| Instrumentation and Monitoring Gaps | Choose the signal that would have caught a silent failure |
| Retrieval Architecture Selection | Full-corpus context vs pre-built RAG vs agentic search, plus contextual retrieval and fallback |
| Connection Mechanism Selection | MCP vs direct API/CLI vs agent-to-agent handoff |
| Progressive Discovery vs. Monolithic Context Loading | Load everything up front or discover on demand |
| Production Reliability Controls | Rate limits, backoff, idempotency, fallback routing |

### Mindset

Think like the architect who will be paged at 3 a.m. Every integration answer is judged on three questions: **Can it do more than it should? Will it hold under load? Will we know when it breaks?** Prefer controls that are **deterministic and enforced in code or infrastructure** over anything that depends on the model behaving well.

### Top rules for the domain

> Removing a capability beats watching it. Logging, alerts and confirmations manage risk; they do not eliminate it.

> Authorization belongs at the tool boundary, derived from the authenticated user, never from a value the model generates.

> Fix the binding constraint with one targeted change; do not spend the dimension that is already failing.

> Monitor what failed: a semantic failure needs a semantic signal, not another infrastructure dashboard.

> If a retry can repeat a side effect, the fix is idempotency, not timeouts and not a prompt instruction.

> MCP for capabilities shared across hosts and teams; direct calls for one fixed integration; handoff when the other side must reason with its own context.
