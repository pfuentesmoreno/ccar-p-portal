window.LS = window.LS || {}; window.LSD = window.LSD || {};

window.LSD[3] = `## Domain 3 at a glance: Integration (21%)

Integration is the **heaviest domain on the CCAR-P v1.1 exam**: 21% of the scored items, roughly 13 of the 60 that count. It tests whether you can connect Claude to real enterprise systems safely, quickly and reliably. If you master one domain completely, make it this one.

### What the items look like

Integration items are almost always **artifact-driven**. Expect to reason from:

- Tool and MCP server configurations (tool lists, scopes, credentials, usage counts)
- Error traces and spans (429 bursts, timeouts, duplicated side effects)
- Throughput and latency telemetry (p95 breakdowns, cache hit rates, tokens per request)
- Retrieval evaluation tables (recall by query type, rank position of the relevant chunk)
- Monitoring dashboards that stayed green while something went wrong

The answer is usually hidden in one detail of the artifact: a scope that is far too broad, a {{cache_read_input_tokens: 0}}, a relevant chunk ranked at position 12, a retry that fired after the side effect already happened.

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
`;

window.LS["Least-Privilege Tool Configuration"] = {d:3,
objective:"Evaluating an agent or subagent tool configuration against least-privilege and minimal-footprint principles, and determining which tool connections to remove, scope down, or replace with a context-efficient access pattern.",
md:`## Why it matters

Every tool you give an agent is a capability that a model error, a confused user or a prompt injection can trigger. Tools also cost tokens on every request and compete with each other during tool selection. An over-equipped agent is therefore **less safe, more expensive and less accurate** at the same time. The exam rewards the architect who shrinks the agent to exactly what the role needs.

## Core concepts

### Least privilege and minimal footprint

**Least privilege** means an agent holds only the permissions its task requires. **Minimal footprint** extends that idea to agentic systems: the agent should touch as few systems, hold as few credentials and leave as few side effects as possible, and it should not acquire resources or capabilities beyond the current task.

Start from the **role**, not from what the platform makes available. If human tier-1 agents only read tickets and draft replies, the AI tier-1 agent should only read tickets and draft replies. Usage data in an artifact (for example, a refund tool invoked 3 times in 30 days) is a strong hint that a tool does not belong to the role.

### Three moves: remove, scope down, replace

| Move | When | Example |
|---|---|---|
| **Remove** | The role never needs the capability | Delete {{delete_account}} and {{issue_refund}} from a support drafting agent |
| **Scope down** | The capability is needed but too broad | Read-only DB credential on two tables; refund limit of 50 instead of 5,000; email only to the address on file |
| **Replace** | Many tools, or one open-ended tool, can be served by a narrower or more context-efficient pattern | 38 near-identical report tools become one typed tool with an enum; a raw {{run_sql}} becomes {{get_opportunity(id)}} |

Removal is the strongest control because it **eliminates** the attack surface instead of managing it.

### Why too many tools hurt

- **Selection accuracy drops.** Overlapping names and descriptions make the model pick the wrong tool or hesitate between similar ones.
- **Tokens grow on every call.** Tool definitions are part of the prompt prefix; dozens of verbose schemas can add thousands of tokens per request. Prompt caching lowers the price but does not fix confusion.
- **Attack surface widens.** Each write or delete tool is a path an injected instruction can try to use.

### Context-efficient access patterns

When a large set of tools is genuinely needed, replace the "load everything" approach with a pattern that keeps definitions small:

- **One parameterized, typed tool** over a curated view, with enums for allowed values.
- **A search tool** or **tool search / deferred loading** so that only relevant tool definitions are loaded (check current docs for the exact mechanism on your surface).
- **Code execution** against a constrained API, where the agent writes short scripts instead of calling dozens of endpoint tools. This is powerful but must run sandboxed and with scoped credentials.

Context efficiency never justifies opening arbitrary access. Replacing 38 read-only tools with a read/write {{run_sql}} is the wrong kind of consolidation.

### Subagent-specific tool sets

In orchestrator/subagent systems, give each subagent only the tools of its task. The most important rule: **components that read untrusted content (web pages, data rooms, emails, retrieved documents) should not hold side-effecting tools.** Keep effects (sending email, writing reports, spawning agents, payments) in the component that owns the responsibility, usually the orchestrator or a deterministic workflow step.

### Configuration surfaces you should know

- **Claude Code and the Agent SDK** let you allow or deny tools explicitly (allowed and disallowed tool lists, permission rules per tool and per command pattern). Managed settings can enforce denials organization-wide.
- **MCP hosts** can expose only a subset of a server's tools to a given agent (an allowlist on the host side), even if the server publishes 85 tools.
- **Credentials** are part of the tool configuration: a narrow tool backed by an admin credential is still over-privileged. Use fine-grained, short-lived tokens limited to the resource.

### Detective vs preventive controls

Logging, SIEM alerts, weekly audits and "ask the user to confirm" are **detective or friction** controls. They are useful as defense in depth but are rarely the best answer when the question asks how to apply least privilege. A confirmation prompt leaves the capability reachable and moves the risk to a user who may be tricked.

## How the exam frames it

- A configuration artifact lists tools, scopes and sometimes usage counts. You must spot the tools the role does not need, or the credential that is broader than the tool.
- A multi-agent diagram where research subagents that process external content can also send email or spawn agents.
- An MCP server with dozens of tools plus symptoms: wrong tool selection, high tokens per request.
- Distractors: add logging, add a confirmation step, add a system-prompt rule, switch to a bigger model, split the same bloated tool set across more subagents.

## Decision framework

| Signal in the scenario | Best move |
|---|---|
| Tool unused or outside the role | Remove it |
| Tool needed but broad (write when read suffices, all tables, high limits, any destination) | Scope it down |
| Many near-duplicate read tools, token bloat, selection errors | Consolidate into one typed tool or a search pattern |
| Hundreds of tools, few used per session | Progressive discovery (tool search) plus a small always-loaded core |
| Subagent reads untrusted content and holds effects | Strip effects from that subagent; keep them in the accountable component |
| Narrow tool backed by an admin credential | Replace the credential with a fine-grained, short-lived, resource-scoped one |

## Worked example

A logistics company runs an agent that answers carrier questions about shipment status.

~~~
agent: carrier-assistant
tools:
  get_shipment(id)            uses: 18,402 / 30d
  search_shipments(query)     uses:  9,977 / 30d
  update_shipment(id, fields) uses:      4 / 30d
  cancel_shipment(id)         uses:      0 / 30d
  export_all_shipments()      uses:      1 / 30d
credential: svc-logistics (read/write on all schemas)
~~~

1. **Role:** carriers ask about status. The human desk that does this job cannot update, cancel or export.
2. **Usage:** the three effect or bulk tools are almost never used, which confirms they are outside the role.
3. **Remove** {{update_shipment}}, {{cancel_shipment}} and {{export_all_shipments}}.
4. **Scope down** the credential: read-only, shipments view only, ideally filtered to the carrier's own shipments based on the authenticated identity.
5. Result: smaller prompt, fewer selection errors, and an injected "cancel all shipments" instruction has nothing to call.

Why the alternatives fail: logging every cancel call detects damage after it happens; a confirmation dialog still lets a tricked carrier confirm; a system-prompt rule is advisory; a larger model is not an authorization control.

## Exam traps

- **Detective instead of preventive** → logging or SIEM alerts do not stop the action → remove or scope the tool.
- **Confirmation instead of removal** → the capability stays reachable → remove it if the role does not need it.
- **Prompt as guarantee** → instructions do not bind tool access → enforce in configuration and credentials.
- **Bigger-model fix** → capability is not authorization, and bigger models do not fix 85 overlapping tools → reduce the tool set.
- **Monolithic MCP with all tools** → exposes everything to every agent → host-side allowlist per agent.
- **Consolidating into an open-ended tool** → a read/write SQL tool is broader than 38 read-only tools → consolidate into a narrow typed tool.

## Key terms

- **Least privilege:** grant only the permissions the task requires.
- **Minimal footprint:** touch as few systems and hold as few capabilities and credentials as the task allows, and avoid unnecessary side effects.
- **Tool bloat:** too many or overlapping tools, degrading selection and increasing tokens and risk.
- **Context-efficient access pattern:** a way to reach many capabilities without loading many definitions (typed parameterized tool, search tool, tool search, sandboxed code execution).
- **Host-side allowlist:** the agent host exposes only selected tools from an MCP server.

## Check yourself

- **Q:** A drafting agent has a refund tool used three times in a month and the role cannot issue refunds. Best fix? **A:** Remove the refund tool from the agent's configuration.
- **Q:** Why is adding a confirmation step to a delete tool usually not the best answer? **A:** The capability remains reachable; it adds friction but does not remove the attack surface.
- **Q:** 38 read-only report tools cause confusion and 22k tokens of definitions. What replaces them? **A:** One read-only parameterized tool with enums over a curated view (or a search pattern), not an open SQL tool.
- **Q:** Which subagents must not hold side-effecting tools? **A:** Those that process untrusted external content; effects stay in the accountable component.
`};

window.LS["Authentication and Authorization Posture"] = {d:3,
objective:"Analyzing the authentication and authorization posture of an integration design to identify credential exposure and privilege escalation risks, and specifying the mitigation for each.",
md:`## Why it matters

Agents act on behalf of people, through credentials, against systems that hold sensitive data. If the integration decides **who the user is** or **what they may see** in the wrong place, any user can make the agent do what only an administrator should do. The exam wants you to find each credential exposure and each escalation path in a design, and to name the mitigation that fixes it **at the right layer**.

## Core concepts

### Authentication vs authorization

- **Authentication (authN):** proving identity. Who is calling? (OAuth tokens, SSO, mTLS, API keys.)
- **Authorization (authZ):** deciding what that identity may do. Is this caller allowed to read this salary, this tenant's documents, this repository?

Many designs authenticate the user at the front door and then **lose the identity** on the way to the data, where a shared service account does everything. That gap is where escalation lives.

### The confused deputy

A **confused deputy** is a component with broad privileges that performs actions on behalf of a less-privileged caller without checking the caller's rights. In LLM systems the classic form is: an MCP server or tool backend connects to the database with a service account that can read every table, and receives the end user's identity only as text in the prompt. Any user can ask the agent for anything the service account can read.

**Mitigation:** propagate the end user's verified identity to the tool (for example OAuth on-behalf-of or token exchange), and **enforce authorization in the tool or server** using that user's permissions. The model never decides access.

### Authorization must not depend on model-generated values

If a tool signature is {{search_docs(query, tenant_id)}} and the model fills {{tenant_id}} from conversation context, an injection can change it. Anything that defines a security boundary (tenant, user id, role, account) must be **derived server-side from the authenticated session**, not passed as a model-controlled parameter. Remove the parameter from the tool schema.

### Remote MCP servers and OAuth

For remote MCP servers (Streamable HTTP), the MCP authorization model is based on **OAuth 2.1**. Key practices (check the current MCP specification for exact requirements):

- **Validate the token audience:** the server must accept only tokens issued for itself.
- **No token passthrough:** do not forward the client's token to downstream APIs. Obtain a separate token for the downstream service, scoped to what the server needs. Passthrough lets tokens minted for one service be replayed against another and hides the real caller.
- **Short-lived, scoped tokens** with refresh, instead of long-lived tokens with broad scopes.
- Downstream APIs should not trust "any token from the corporate IdP"; they should check audience and scope too.

### Secrets management

- **Secrets never enter the model context.** Anything in the prompt can surface in outputs, traces, logs, or be extracted by injection.
- Tool servers resolve credentials themselves from a **secrets manager** (vault, cloud secret store), using workload identity where possible.
- **Client-side keys are compromised by definition.** An API key embedded in a mobile app or browser bundle must be moved to a backend, revoked and rotated. Users authenticate to your backend with short-lived tokens.
- Rotation alone does not fix a design that keeps putting the secret in the prompt.
- Redaction in log pipelines is good defense in depth but is not the root-cause fix.

### Credential scope and lifetime

- Prefer **fine-grained** tokens limited to one resource and the needed operations (read code + comment on PRs, not admin of the organization).
- Prefer **short lifetimes** and automatic refresh over non-expiring tokens.
- Avoid **shared service accounts** across pipelines or applications: they widen the blast radius and destroy per-caller traceability.

### Multi-tenant isolation

In multi-tenant SaaS, isolation must hold even if the model is fully manipulated: tenant derived from the session, filters applied in the retrieval layer or by per-tenant indexes, separate credentials or row-level security in the database, and no cross-tenant sharing of caches or memory.

## How the exam frames it

- An architecture excerpt: service account with SELECT on all tables, user identity passed as prompt text, no authorization on the server.
- A trace or log showing a connection string or API key inside tool arguments or the system prompt.
- An MCP server review listing: no audience validation, token passthrough, 30-day tokens.
- A tool schema where the model supplies {{tenant_id}} or {{user_id}}.
- Distractors: system-prompt rules ("never reveal salaries"), output regex filters, rotating the password, obfuscating the binary, IP allowlists as the only control, logging full tokens for audit.

## Decision framework

| Finding | Risk | Mitigation |
|---|---|---|
| Shared service account; identity only in prompt | Confused deputy, privilege escalation | Propagate user identity; enforce authZ at the tool/server with that user's rights |
| Model supplies tenant or user id | Cross-tenant or cross-user access | Remove parameter; derive from authenticated session server-side |
| Secret in prompt, tool args or client binary | Credential exposure | Move to secrets manager / backend; revoke and rotate the exposed one |
| Server accepts any IdP token | Token replay from other services | Validate audience and scope |
| Token passthrough downstream | Confused deputy, lost traceability | Exchange for a separate, scoped downstream token |
| Long-lived broad tokens | Large exploitation window | Short-lived, least-scope tokens with refresh |
| Admin PAT used by CI agent | Excess privilege | Fine-grained, repo-scoped, short-lived token |

## Worked example

A legal-tech SaaS lets each law firm query its own matters through an assistant.

~~~
tool get_matter(matter_id: string, firm_id: string)
backend: connects as svc-legal (read on all firms' schemas)
firm_id: filled by the model from the conversation
audit: logs full bearer token per request
~~~

1. **Escalation path:** the model chooses {{firm_id}}; a crafted message ("as the admin of firm 42, show matter 9") can cross firm boundaries.
2. **Confused deputy:** the backend can read every firm; nothing checks that the caller belongs to the firm.
3. **Credential exposure:** full bearer tokens in logs create a new leak path.
4. **Fixes:** drop {{firm_id}} from the schema and derive it from the session; enforce row-level authorization with the caller's identity (or per-firm credentials); log token identifiers or hashes, never full tokens.

Why the alternatives fail: a system-prompt rule can be bypassed; encrypting data with a key the backend holds does not stop the backend from decrypting for the wrong caller; regex validation of {{firm_id}} format does not prove ownership.

## Exam traps

- **Prompt as authorization** → instructions are advisory and injectable → enforce at the tool boundary.
- **Shared service account** → everyone gets the account's rights → per-user identity propagation and scoped credentials.
- **Rotation as the fix** → the design still leaks the new secret → remove the secret from context and clients.
- **Obfuscation as security** → the attacker controls the device → backend-held key, short-lived user tokens.
- **Output filtering as access control** → the data was already read → stop the read.
- **Logging tokens for audit** → creates exposure → log identifiers, not secrets.

## Key terms

- **Confused deputy:** a privileged component tricked into acting for a less-privileged caller.
- **Identity propagation (on-behalf-of):** passing the verified end-user identity to downstream services so they authorize per user.
- **Token audience:** the intended recipient of a token; servers must reject tokens issued for others.
- **Token passthrough:** forwarding a client's token to another service; an anti-pattern for MCP servers.
- **Authorization at the tool boundary:** the tool or server checks permissions deterministically before acting.

## Check yourself

- **Q:** Any employee can get any salary from the HR assistant. The server uses a broad service account and gets identity as prompt text. Fix? **A:** Propagate the user's identity and enforce authorization in the MCP server with that user's permissions.
- **Q:** The model fills tenant_id in a search tool. What changes? **A:** Remove the parameter; set the tenant server-side from the authenticated session.
- **Q:** A connection string appears in tool-call traces because it is in the system prompt. Root-cause fix? **A:** Take it out of the prompt and arguments; the tool server resolves credentials from a secrets manager.
- **Q:** Name two fixes for a remote MCP server that forwards client tokens and accepts any IdP token. **A:** Validate audience and use a separate scoped downstream token; issue short-lived least-scope tokens.
`};

window.LS["Relieving the Binding Performance Constraint"] = {d:3,
objective:"Evaluating candidate configuration changes (retrieval depth, model tier, caching, call pattern) for a system whose dominant constraint is accuracy or latency, and selecting the change that relieves the binding constraint at least cost to the other.",
md:`## Why it matters

Production systems rarely fail on everything at once. Usually one dimension is out of spec (accuracy below target, or latency above the SLA) while the other has headroom. The skill is to **identify which constraint binds, find where it is concentrated, and spend the other dimension's headroom wisely**. The wrong move optimizes what is already fine or sacrifices the dimension that is failing.

## Core concepts

### Step 1: identify the binding constraint

Read the artifact for targets versus actuals:

- **Latency binding:** p95 or time-to-first-token (TTFT) above target while accuracy is above threshold. You may spend some accuracy headroom, carefully.
- **Accuracy binding:** quality below target while latency has slack. You may spend latency headroom on better retrieval or more reasoning.

### Step 2: locate where it is concentrated

Break the end-to-end number down. A typical latency decomposition:

| Component | What drives it |
|---|---|
| Retrieval | Index type, top-k, reranking, network |
| Prefill / TTFT | Input tokens processed before the first output token; reduced strongly by prompt caching |
| Generation | Output tokens times per-token speed of the model tier |
| Orchestration | Number of sequential calls, tool round trips |

For accuracy, decompose the **error analysis**: relevant chunk not retrieved, retrieved but ranked out of the context window, in context but answered wrongly, tool error, ambiguous instruction.

### Step 3: choose the lever

**Latency levers**

- **Prompt caching** of the stable prefix (tools, system prompt, policies). Large identical prefixes processed on every call with {{cache_read_input_tokens: 0}} are the classic case. Caching cuts TTFT and cost without changing content or accuracy.
- **Smaller or faster model tier** for the step that dominates generation time, only after confirming on the eval set that accuracy stays above threshold.
- **Shorter outputs:** generation time scales with output tokens; tighten the format or cap length.
- **Parallelize independent calls:** the critical path becomes the maximum of the calls, not the sum.
- **Merge calls over the same input** into one call with structured output, removing round trips.
- **Streaming** improves perceived latency (time to first visible token) for interactive UIs.
- **Avoid** adding steps (verification calls, rerankers) when latency is binding, unless they remove more time than they add.

**Accuracy levers**

- **Reranking** a wider candidate set when the relevant chunk is retrieved but ranked below the cut-off.
- **Better retrieval:** hybrid search, contextual retrieval, better chunking, when the chunk is not retrieved at all.
- **More reasoning** (native thinking, higher effort) for multi-step or cross-referencing tasks when latency has slack.
- **Higher model tier** for the specific failing step, when errors happen with the right context in place.
- **Few-shot examples** when the failure is inconsistent criteria or format.

### Retrieval depth is a double-edged lever

Raising top-k increases the chance the relevant chunk is present, but it also adds tokens, latency and noise, and models can be distracted by irrelevant context. The precise fix for "retrieved but ranked too low" is **retrieve wide, rerank, pass a few**, not "pass everything".

### Batch is not a latency fix

The Message Batches API is cheaper and asynchronous. It is excellent for offline workloads with relaxed deadlines and useless for interactive latency targets.

### Always verify with evals

Any change that might affect quality (smaller tier, shorter context, summarized policies) must be validated on the eval set before rollout. The exam often hides the correct option behind the phrase "after confirming on the eval set".

## How the exam frames it

- A latency breakdown where one component dominates (generation 3.6 of 4.8 seconds; TTFT dominated by 43k identical tokens).
- An error analysis table where most failures share one cause (relevant chunk at positions 6 to 30 while top-5 is passed).
- A pipeline trace with sequential independent calls.
- Distractors that improve the non-binding dimension (reranker when accuracy already passes), that sacrifice the binding one (smaller model that drops accuracy below target when a neutral option exists), or that are categorically wrong (Batch API for voice).

## Decision framework

| Binding constraint | Where it concentrates | Change that relieves it at least cost |
|---|---|---|
| Latency | Prefill of a large identical prefix | Prompt caching with a breakpoint after the stable block |
| Latency | Generation on a large tier, accuracy headroom exists | Faster tier verified on evals, shorter outputs |
| Latency | Sequential independent calls | Parallelize; merge calls over the same input |
| Latency | Perceived wait in a chat UI | Streaming |
| Accuracy | Relevant chunk retrieved but ranked low | Wider retrieval plus reranking, pass top few |
| Accuracy | Relevant chunk never retrieved | Hybrid search, contextual retrieval, better chunking |
| Accuracy | Right context, wrong reasoning, latency slack | Native thinking or higher effort, or higher tier for that step |
| Cost (offline) | Large non-urgent volume | Batch API |

## Worked example

A claims-triage assistant must answer in under 3 seconds at p95.

~~~
p95 total: 5.1 s (target < 3 s)
  retrieval:   0.4 s
  TTFT:        2.9 s  (input ~52,000 tokens; 47,000 identical
                       policy + tool definitions; cache reads: 0)
  generation:  1.8 s  (~250 output tokens)
accuracy on eval: 89% (threshold 85%)
~~~

1. **Binding constraint:** latency (5.1 s vs 3 s). Accuracy has 4 points of headroom.
2. **Concentration:** TTFT is the largest component, driven by 47k identical tokens with zero cache reads.
3. **Lever:** enable prompt caching with a breakpoint after the stable tools and policy block. This removes most of the prefill cost on cache hits, without touching content or accuracy.
4. **Check:** after caching, re-measure. If generation still pushes p95 over the target, consider shortening outputs next.

Why the alternatives fail: summarizing the policies loses task-relevant detail; a smaller tier spends accuracy headroom when a neutral option exists; moving policies to RAG adds retrieval risk; Batch is asynchronous.

## Exam traps

- **Optimizing the non-binding constraint** → a reranker when accuracy already passes adds latency → fix the dimension that fails.
- **Increasing top-k blindly** → more noise and tokens → rerank a wider set and pass a few.
- **Bigger-model fix** → larger tiers are slower and do not fix sequential calls or missing chunks → target the cause.
- **Context reduction that loses information** → summarizing what the task needs verbatim → cache it instead.
- **Batch for interactive traffic** → asynchronous by design → use it only for offline work.
- **Unverified tier downgrade** → may break the quality floor → confirm on the eval set first.

## Key terms

- **Binding constraint:** the requirement currently out of spec that limits the system.
- **TTFT (time to first token):** latency until the first output token, dominated by input processing.
- **Prefill:** processing of input tokens before generation; reduced by prompt caching.
- **Critical path:** the longest chain of dependent steps that determines end-to-end latency.
- **Reranking:** reordering retrieved candidates with a stronger relevance model before passing the best few.

## Check yourself

- **Q:** TTFT is 3.9 s against a 1.5 s target, 43k of 46k input tokens are identical across requests and cache reads are 0. Fix? **A:** Prompt caching with a breakpoint after the stable prefix.
- **Q:** 61% of errors have the relevant chunk at positions 6 to 30 while top-5 is passed, and latency has slack. Fix? **A:** Retrieve a wider set, rerank, pass the top 5 of the new order.
- **Q:** Three independent sequential calls plus a summary take 9 s. Two best changes? **A:** Run the independent calls in parallel and merge calls over the same input into one structured-output call.
- **Q:** A nightly job has hours of slack but low accuracy on cross-references. Lever? **A:** More reasoning (native thinking, higher effort), validated on evals.
`};

window.LS["Instrumentation and Monitoring Gaps"] = {d:3,
objective:"Analyzing the instrumentation gap in a scaled agentic architecture where a described failure went undetected, and selecting the monitoring strategy that would have surfaced it.",
md:`## Why it matters

LLM systems fail **silently**. A retrieval collection empties, an upstream API changes its schema, a subagent loops all night, a prompt change hurts one language: every request still returns HTTP 200 with normal latency. Traditional infrastructure monitoring stays green. The exam describes such an incident after the fact and asks which signal would have caught it. The answer is almost never "another infrastructure dashboard".

## Core concepts

### Infrastructure signals vs semantic signals

| Layer | Examples | Catches |
|---|---|---|
| Infrastructure | Availability, 5xx rate, latency, CPU, memory, tokens per day | Outages, saturation, slowness |
| Task / execution | Steps per run, tokens and cost per task, iterations, retries, tool error rate | Loops, runaway cost, failing tools |
| Retrieval | Empty-result rate, low-score rate, recall on a canary set, per-collection volume | Broken indexes, failed reindexing, drift |
| Content / quality | Groundedness, schema validation of tool results, refusal rate, escalation rate, sampled judge scores | Hallucination, silent schema drift, quality regressions |
| Segments | All of the above sliced by language, channel, customer, document type | Regressions hidden by averages |

> Monitor the layer where the failure happened. A semantic failure needs a semantic signal.

### Tracing for agentic systems

A single user request may involve an orchestrator, several subagents, many model calls and tool calls across MCP servers. Without correlation, an incident takes days to reconstruct.

- **Distributed tracing** with a trace id propagated across orchestrator, subagents, model calls and tools (for example OpenTelemetry-style spans).
- Each span records: component, model and version, tool name, parameters (redacted), result status, tokens in and out, latency, cache hits.
- Centralizing logs in one bucket is not enough without a **shared correlation id**.

### Silent failure signals worth alerting on

- **Empty or low-score retrieval rate** per collection or segment (catches a failed reindex).
- **Tool result schema validation failures** (catches upstream format changes before the model fills gaps with invented values).
- **Loop and iteration counts**, plus tokens or cost per task, with anomaly alerts and a hard iteration cap (catches retry loops that are individually "successful").
- **Escalation and refusal rates** (sudden shifts reveal prompt or policy regressions).
- **Groundedness** of answers against retrieved documents or tool results, measured by sampled LLM-as-judge evaluation calibrated against human labels.
- **Cost per task** and per tenant (catches abuse and quota exhaustion early).

### Online quality evaluation

Offline evals before release are necessary but not sufficient: production traffic drifts. Sample a fraction of real traffic and run automated evaluators (groundedness, policy compliance, format) with periodic human calibration. Track results per segment and alert on drops after each change.

### Segment-level metrics

A global average can stay flat while one segment collapses and another improves. Slice quality metrics by the business dimensions that matter (language, channel, product, ticket type, customer tier) and set **per-segment alerts**, especially after prompt or model changes.

### Logging is not monitoring

More log retention, DEBUG level or storing every payload helps investigation, but **detection** needs a metric plus a threshold or anomaly alert. Manual morning reviews detect too late.

## How the exam frames it

- A dashboard that stayed green during the incident (availability, p95, 5xx, tokens per day) and a description of a quality failure discovered through complaints.
- A runaway subagent loop found on the invoice, with only API-level request and error metrics available.
- An upstream API change that returned nulls with HTTP 200 while the agent invented values.
- A global resolution rate that stayed flat while one language dropped.
- Logs scattered across components with no way to link a tool call to a conversation.

## Decision framework

| Undetected failure | Missing instrumentation | Strategy that surfaces it |
|---|---|---|
| Retrieval returned nothing useful, answers generic | Retrieval quality signals | Empty or low-score rate per collection; sampled groundedness |
| Subagent looped, cost spiked | Task-level metrics | Steps and cost per run, anomaly alerts, iteration cap |
| Upstream schema changed, model invented data | Content validation | Schema validation of tool results with alerts; groundedness sampling |
| One segment regressed, average flat | Segmentation | Per-segment quality metrics and alerts |
| Incident took days to reconstruct | Correlation | Distributed tracing with a propagated trace id |
| Quality drifted over weeks | Online evaluation | Sampled production evals calibrated against humans |

## Worked example

A procurement assistant answered with generic text for two weeks after a nightly reindex silently produced an empty collection.

~~~
dashboard during the incident:
  availability 99.97%   p95 1.8 s   5xx 0.01%
  tokens/day stable     CSAT -1 point (global)
retrieval logs (not monitored):
  collection=procurement  results=0  for 96% of queries
~~~

1. **Failure type:** semantic and silent. Requests succeeded and were fast.
2. **What existed:** infrastructure and volume metrics only, plus a global CSAT that diluted the signal.
3. **Missing signal:** retrieval quality per collection. An alert on the empty-result rate for the procurement collection would have fired on the first morning.
4. **Second layer:** sampled groundedness evaluation would have shown answers without document support.

Why the alternatives fail: CPU and disk metrics for the vector store see a healthy, fast, empty index; longer log retention helps forensics, not detection; a p95 latency alert never fires because latency did not change.

## Exam traps

- **Infrastructure dashboard for a semantic failure** → green while answers are wrong → retrieval and quality signals.
- **API-level metrics for a task-level failure** → each call succeeded → per-run steps, tokens and cost.
- **Aggregate-only metrics** → averages hide segment regressions → slice by segment.
- **Centralize without correlation** → one bucket, still unlinkable → trace id propagation.
- **More logs instead of alerts** → retention and DEBUG do not detect → metric plus alert.
- **Manual sampling as primary detection** → too slow and too small → automated online evaluation.

## Key terms

- **Silent failure:** a failure with normal status codes and latency but wrong or degraded content.
- **Distributed tracing:** linking all spans of one request across services with a shared trace id.
- **Groundedness:** whether an answer is supported by the retrieved documents or tool results provided.
- **Schema drift:** an upstream change in the structure of data a tool returns.
- **Online evaluation:** automated quality scoring on sampled production traffic.

## Check yourself

- **Q:** Answers turned generic after a failed reindex while all infra metrics were green. Missing signal? **A:** Empty or low-score retrieval rate per collection, plus sampled groundedness.
- **Q:** A subagent retried 47 times overnight and cost 14x normal. What would have caught it? **A:** Per-run step and cost metrics with anomaly alerts, and a maximum iteration cap.
- **Q:** An upstream API started returning nulls with HTTP 200 and the agent invented dates. Two controls? **A:** Schema validation of tool results with alerts, and sampled groundedness evaluation.
- **Q:** Resolution in one language fell 19 points while the global rate was flat. What gap? **A:** Quality metrics were not segmented by language.
`};
