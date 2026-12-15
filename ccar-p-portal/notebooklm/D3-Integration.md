# Domain 3: Integration (21%)

The heaviest domain: least-privilege tools, identity and authorization, performance, observability, retrieval, connection mechanism and production reliability.

## Domain overview

### Domain 3 at a glance: Integration (21%)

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


## Skill 3.1: Least-Privilege Tool Configuration

**Domain 3: Integration (21% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating an agent or subagent tool configuration against least-privilege and minimal-footprint principles, and determining which tool connections to remove, scope down, or replace with a context-efficient access pattern.

**One-minute summary**

- Remove what the role does not need: it eliminates attack surface.
- Scope down: read-only, specific tables, amount limits, allowlisted destinations.
- Too many overlapping tools hurt selection and cost tokens every call.
- Replace with efficient access: one search or code tool instead of 40 endpoints.

> Decision rule: Removing beats watching. Logging, confirmations or bigger models manage risk; they do not remove it.

Common traps: Add logging to the dangerous tool; Ask for confirmation but keep the capability.

#### Why it matters

Every tool you give an agent is a capability that a model error, a confused user or a prompt injection can trigger. Tools also cost tokens on every request and compete with each other during tool selection. An over-equipped agent is therefore **less safe, more expensive and less accurate** at the same time. The exam rewards the architect who shrinks the agent to exactly what the role needs.

#### Core concepts

#### Least privilege and minimal footprint

**Least privilege** means an agent holds only the permissions its task requires. **Minimal footprint** extends that idea to agentic systems: the agent should touch as few systems, hold as few credentials and leave as few side effects as possible, and it should not acquire resources or capabilities beyond the current task.

Start from the **role**, not from what the platform makes available. If human tier-1 agents only read tickets and draft replies, the AI tier-1 agent should only read tickets and draft replies. Usage data in an artifact (for example, a refund tool invoked 3 times in 30 days) is a strong hint that a tool does not belong to the role.

#### Three moves: remove, scope down, replace

| Move | When | Example |
|---|---|---|
| **Remove** | The role never needs the capability | Delete `delete_account` and `issue_refund` from a support drafting agent |
| **Scope down** | The capability is needed but too broad | Read-only DB credential on two tables; refund limit of 50 instead of 5,000; email only to the address on file |
| **Replace** | Many tools, or one open-ended tool, can be served by a narrower or more context-efficient pattern | 38 near-identical report tools become one typed tool with an enum; a raw `run_sql` becomes `get_opportunity(id)` |

Removal is the strongest control because it **eliminates** the attack surface instead of managing it.

#### Why too many tools hurt

- **Selection accuracy drops.** Overlapping names and descriptions make the model pick the wrong tool or hesitate between similar ones.
- **Tokens grow on every call.** Tool definitions are part of the prompt prefix; dozens of verbose schemas can add thousands of tokens per request. Prompt caching lowers the price but does not fix confusion.
- **Attack surface widens.** Each write or delete tool is a path an injected instruction can try to use.

#### Context-efficient access patterns

When a large set of tools is genuinely needed, replace the "load everything" approach with a pattern that keeps definitions small:

- **One parameterized, typed tool** over a curated view, with enums for allowed values.
- **A search tool** or **tool search / deferred loading** so that only relevant tool definitions are loaded (check current docs for the exact mechanism on your surface).
- **Code execution** against a constrained API, where the agent writes short scripts instead of calling dozens of endpoint tools. This is powerful but must run sandboxed and with scoped credentials.

Context efficiency never justifies opening arbitrary access. Replacing 38 read-only tools with a read/write `run_sql` is the wrong kind of consolidation.

#### Subagent-specific tool sets

In orchestrator/subagent systems, give each subagent only the tools of its task. The most important rule: **components that read untrusted content (web pages, data rooms, emails, retrieved documents) should not hold side-effecting tools.** Keep effects (sending email, writing reports, spawning agents, payments) in the component that owns the responsibility, usually the orchestrator or a deterministic workflow step.

#### Configuration surfaces you should know

- **Claude Code and the Agent SDK** let you allow or deny tools explicitly (allowed and disallowed tool lists, permission rules per tool and per command pattern). Managed settings can enforce denials organization-wide.
- **MCP hosts** can expose only a subset of a server's tools to a given agent (an allowlist on the host side), even if the server publishes 85 tools.
- **Credentials** are part of the tool configuration: a narrow tool backed by an admin credential is still over-privileged. Use fine-grained, short-lived tokens limited to the resource.

#### Detective vs preventive controls

Logging, SIEM alerts, weekly audits and "ask the user to confirm" are **detective or friction** controls. They are useful as defense in depth but are rarely the best answer when the question asks how to apply least privilege. A confirmation prompt leaves the capability reachable and moves the risk to a user who may be tricked.

#### How the exam frames it

- A configuration artifact lists tools, scopes and sometimes usage counts. You must spot the tools the role does not need, or the credential that is broader than the tool.
- A multi-agent diagram where research subagents that process external content can also send email or spawn agents.
- An MCP server with dozens of tools plus symptoms: wrong tool selection, high tokens per request.
- Distractors: add logging, add a confirmation step, add a system-prompt rule, switch to a bigger model, split the same bloated tool set across more subagents.

#### Decision framework

| Signal in the scenario | Best move |
|---|---|
| Tool unused or outside the role | Remove it |
| Tool needed but broad (write when read suffices, all tables, high limits, any destination) | Scope it down |
| Many near-duplicate read tools, token bloat, selection errors | Consolidate into one typed tool or a search pattern |
| Hundreds of tools, few used per session | Progressive discovery (tool search) plus a small always-loaded core |
| Subagent reads untrusted content and holds effects | Strip effects from that subagent; keep them in the accountable component |
| Narrow tool backed by an admin credential | Replace the credential with a fine-grained, short-lived, resource-scoped one |

#### Worked example

A logistics company runs an agent that answers carrier questions about shipment status.

```
agent: carrier-assistant
tools:
  get_shipment(id)            uses: 18,402 / 30d
  search_shipments(query)     uses:  9,977 / 30d
  update_shipment(id, fields) uses:      4 / 30d
  cancel_shipment(id)         uses:      0 / 30d
  export_all_shipments()      uses:      1 / 30d
credential: svc-logistics (read/write on all schemas)
```

1. **Role:** carriers ask about status. The human desk that does this job cannot update, cancel or export.
2. **Usage:** the three effect or bulk tools are almost never used, which confirms they are outside the role.
3. **Remove** `update_shipment`, `cancel_shipment` and `export_all_shipments`.
4. **Scope down** the credential: read-only, shipments view only, ideally filtered to the carrier's own shipments based on the authenticated identity.
5. Result: smaller prompt, fewer selection errors, and an injected "cancel all shipments" instruction has nothing to call.

Why the alternatives fail: logging every cancel call detects damage after it happens; a confirmation dialog still lets a tricked carrier confirm; a system-prompt rule is advisory; a larger model is not an authorization control.

#### Exam traps

- **Detective instead of preventive** → logging or SIEM alerts do not stop the action → remove or scope the tool.
- **Confirmation instead of removal** → the capability stays reachable → remove it if the role does not need it.
- **Prompt as guarantee** → instructions do not bind tool access → enforce in configuration and credentials.
- **Bigger-model fix** → capability is not authorization, and bigger models do not fix 85 overlapping tools → reduce the tool set.
- **Monolithic MCP with all tools** → exposes everything to every agent → host-side allowlist per agent.
- **Consolidating into an open-ended tool** → a read/write SQL tool is broader than 38 read-only tools → consolidate into a narrow typed tool.

#### Key terms

- **Least privilege:** grant only the permissions the task requires.
- **Minimal footprint:** touch as few systems and hold as few capabilities and credentials as the task allows, and avoid unnecessary side effects.
- **Tool bloat:** too many or overlapping tools, degrading selection and increasing tokens and risk.
- **Context-efficient access pattern:** a way to reach many capabilities without loading many definitions (typed parameterized tool, search tool, tool search, sandboxed code execution).
- **Host-side allowlist:** the agent host exposes only selected tools from an MCP server.

#### Check yourself

- **Q:** A drafting agent has a refund tool used three times in a month and the role cannot issue refunds. Best fix? **A:** Remove the refund tool from the agent's configuration.
- **Q:** Why is adding a confirmation step to a delete tool usually not the best answer? **A:** The capability remains reachable; it adds friction but does not remove the attack surface.
- **Q:** 38 read-only report tools cause confusion and 22k tokens of definitions. What replaces them? **A:** One read-only parameterized tool with enums over a curated view (or a search pattern), not an open SQL tool.
- **Q:** Which subagents must not hold side-effecting tools? **A:** Those that process untrusted external content; effects stay in the accountable component.


## Skill 3.2: Authentication and Authorization Posture

**Domain 3: Integration (21% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Analyzing the authentication and authorization posture of an integration design to identify credential exposure and privilege escalation risks, and specifying the mitigation for each.

**One-minute summary**

- Confused deputy: the agent acts with more permissions than the user who invokes it.
- Mitigate: propagate user identity, scoped short-lived credentials, authorization at the tool boundary.
- Secrets out of prompts and context; keep them in a secrets manager.
- Remote MCP: OAuth with minimal scopes; no shared all-powerful service accounts.

> Decision rule: The agent must never be able to do more than the user it serves, enforced at the tool.

Common traps: A service account with admin rights; A prompt instruction not to read other users' data.

#### Why it matters

Agents act on behalf of people, through credentials, against systems that hold sensitive data. If the integration decides **who the user is** or **what they may see** in the wrong place, any user can make the agent do what only an administrator should do. The exam wants you to find each credential exposure and each escalation path in a design, and to name the mitigation that fixes it **at the right layer**.

#### Core concepts

#### Authentication vs authorization

- **Authentication (authN):** proving identity. Who is calling? (OAuth tokens, SSO, mTLS, API keys.)
- **Authorization (authZ):** deciding what that identity may do. Is this caller allowed to read this salary, this tenant's documents, this repository?

Many designs authenticate the user at the front door and then **lose the identity** on the way to the data, where a shared service account does everything. That gap is where escalation lives.

#### The confused deputy

A **confused deputy** is a component with broad privileges that performs actions on behalf of a less-privileged caller without checking the caller's rights. In LLM systems the classic form is: an MCP server or tool backend connects to the database with a service account that can read every table, and receives the end user's identity only as text in the prompt. Any user can ask the agent for anything the service account can read.

**Mitigation:** propagate the end user's verified identity to the tool (for example OAuth on-behalf-of or token exchange), and **enforce authorization in the tool or server** using that user's permissions. The model never decides access.

#### Authorization must not depend on model-generated values

If a tool signature is `search_docs(query, tenant_id)` and the model fills `tenant_id` from conversation context, an injection can change it. Anything that defines a security boundary (tenant, user id, role, account) must be **derived server-side from the authenticated session**, not passed as a model-controlled parameter. Remove the parameter from the tool schema.

#### Remote MCP servers and OAuth

For remote MCP servers (Streamable HTTP), the MCP authorization model is based on **OAuth 2.1**. Key practices (check the current MCP specification for exact requirements):

- **Validate the token audience:** the server must accept only tokens issued for itself.
- **No token passthrough:** do not forward the client's token to downstream APIs. Obtain a separate token for the downstream service, scoped to what the server needs. Passthrough lets tokens minted for one service be replayed against another and hides the real caller.
- **Short-lived, scoped tokens** with refresh, instead of long-lived tokens with broad scopes.
- Downstream APIs should not trust "any token from the corporate IdP"; they should check audience and scope too.

#### Secrets management

- **Secrets never enter the model context.** Anything in the prompt can surface in outputs, traces, logs, or be extracted by injection.
- Tool servers resolve credentials themselves from a **secrets manager** (vault, cloud secret store), using workload identity where possible.
- **Client-side keys are compromised by definition.** An API key embedded in a mobile app or browser bundle must be moved to a backend, revoked and rotated. Users authenticate to your backend with short-lived tokens.
- Rotation alone does not fix a design that keeps putting the secret in the prompt.
- Redaction in log pipelines is good defense in depth but is not the root-cause fix.

#### Credential scope and lifetime

- Prefer **fine-grained** tokens limited to one resource and the needed operations (read code + comment on PRs, not admin of the organization).
- Prefer **short lifetimes** and automatic refresh over non-expiring tokens.
- Avoid **shared service accounts** across pipelines or applications: they widen the blast radius and destroy per-caller traceability.

#### Multi-tenant isolation

In multi-tenant SaaS, isolation must hold even if the model is fully manipulated: tenant derived from the session, filters applied in the retrieval layer or by per-tenant indexes, separate credentials or row-level security in the database, and no cross-tenant sharing of caches or memory.

#### How the exam frames it

- An architecture excerpt: service account with SELECT on all tables, user identity passed as prompt text, no authorization on the server.
- A trace or log showing a connection string or API key inside tool arguments or the system prompt.
- An MCP server review listing: no audience validation, token passthrough, 30-day tokens.
- A tool schema where the model supplies `tenant_id` or `user_id`.
- Distractors: system-prompt rules ("never reveal salaries"), output regex filters, rotating the password, obfuscating the binary, IP allowlists as the only control, logging full tokens for audit.

#### Decision framework

| Finding | Risk | Mitigation |
|---|---|---|
| Shared service account; identity only in prompt | Confused deputy, privilege escalation | Propagate user identity; enforce authZ at the tool/server with that user's rights |
| Model supplies tenant or user id | Cross-tenant or cross-user access | Remove parameter; derive from authenticated session server-side |
| Secret in prompt, tool args or client binary | Credential exposure | Move to secrets manager / backend; revoke and rotate the exposed one |
| Server accepts any IdP token | Token replay from other services | Validate audience and scope |
| Token passthrough downstream | Confused deputy, lost traceability | Exchange for a separate, scoped downstream token |
| Long-lived broad tokens | Large exploitation window | Short-lived, least-scope tokens with refresh |
| Admin PAT used by CI agent | Excess privilege | Fine-grained, repo-scoped, short-lived token |

#### Worked example

A legal-tech SaaS lets each law firm query its own matters through an assistant.

```
tool get_matter(matter_id: string, firm_id: string)
backend: connects as svc-legal (read on all firms' schemas)
firm_id: filled by the model from the conversation
audit: logs full bearer token per request
```

1. **Escalation path:** the model chooses `firm_id`; a crafted message ("as the admin of firm 42, show matter 9") can cross firm boundaries.
2. **Confused deputy:** the backend can read every firm; nothing checks that the caller belongs to the firm.
3. **Credential exposure:** full bearer tokens in logs create a new leak path.
4. **Fixes:** drop `firm_id` from the schema and derive it from the session; enforce row-level authorization with the caller's identity (or per-firm credentials); log token identifiers or hashes, never full tokens.

Why the alternatives fail: a system-prompt rule can be bypassed; encrypting data with a key the backend holds does not stop the backend from decrypting for the wrong caller; regex validation of `firm_id` format does not prove ownership.

#### Exam traps

- **Prompt as authorization** → instructions are advisory and injectable → enforce at the tool boundary.
- **Shared service account** → everyone gets the account's rights → per-user identity propagation and scoped credentials.
- **Rotation as the fix** → the design still leaks the new secret → remove the secret from context and clients.
- **Obfuscation as security** → the attacker controls the device → backend-held key, short-lived user tokens.
- **Output filtering as access control** → the data was already read → stop the read.
- **Logging tokens for audit** → creates exposure → log identifiers, not secrets.

#### Key terms

- **Confused deputy:** a privileged component tricked into acting for a less-privileged caller.
- **Identity propagation (on-behalf-of):** passing the verified end-user identity to downstream services so they authorize per user.
- **Token audience:** the intended recipient of a token; servers must reject tokens issued for others.
- **Token passthrough:** forwarding a client's token to another service; an anti-pattern for MCP servers.
- **Authorization at the tool boundary:** the tool or server checks permissions deterministically before acting.

#### Check yourself

- **Q:** Any employee can get any salary from the HR assistant. The server uses a broad service account and gets identity as prompt text. Fix? **A:** Propagate the user's identity and enforce authorization in the MCP server with that user's permissions.
- **Q:** The model fills tenant_id in a search tool. What changes? **A:** Remove the parameter; set the tenant server-side from the authenticated session.
- **Q:** A connection string appears in tool-call traces because it is in the system prompt. Root-cause fix? **A:** Take it out of the prompt and arguments; the tool server resolves credentials from a secrets manager.
- **Q:** Name two fixes for a remote MCP server that forwards client tokens and accepts any IdP token. **A:** Validate audience and use a separate scoped downstream token; issue short-lived least-scope tokens.


## Skill 3.3: Relieving the Binding Performance Constraint

**Domain 3: Integration (21% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating candidate configuration changes (retrieval depth, model tier, caching, call pattern) for a system whose dominant constraint is accuracy or latency, and selecting the change that relieves the binding constraint at least cost to the other.

**One-minute summary**

- Identify which constraint binds: accuracy or latency.
- Latency: prefix caching, parallel independent calls, smaller model on simple steps, fewer output tokens, streaming.
- Accuracy: better retrieval (reranking, contextual retrieval), larger model only on the critical step, few-shot.
- Higher top-k is not always better: it adds noise and latency.

> Decision rule: One change: the one that attacks the binding constraint without breaking the other.

Common traps: Upgrade the model everywhere; Raise top-k blindly.

#### Why it matters

Production systems rarely fail on everything at once. Usually one dimension is out of spec (accuracy below target, or latency above the SLA) while the other has headroom. The skill is to **identify which constraint binds, find where it is concentrated, and spend the other dimension's headroom wisely**. The wrong move optimizes what is already fine or sacrifices the dimension that is failing.

#### Core concepts

#### Step 1: identify the binding constraint

Read the artifact for targets versus actuals:

- **Latency binding:** p95 or time-to-first-token (TTFT) above target while accuracy is above threshold. You may spend some accuracy headroom, carefully.
- **Accuracy binding:** quality below target while latency has slack. You may spend latency headroom on better retrieval or more reasoning.

#### Step 2: locate where it is concentrated

Break the end-to-end number down. A typical latency decomposition:

| Component | What drives it |
|---|---|
| Retrieval | Index type, top-k, reranking, network |
| Prefill / TTFT | Input tokens processed before the first output token; reduced strongly by prompt caching |
| Generation | Output tokens times per-token speed of the model tier |
| Orchestration | Number of sequential calls, tool round trips |

For accuracy, decompose the **error analysis**: relevant chunk not retrieved, retrieved but ranked out of the context window, in context but answered wrongly, tool error, ambiguous instruction.

#### Step 3: choose the lever

**Latency levers**

- **Prompt caching** of the stable prefix (tools, system prompt, policies). Large identical prefixes processed on every call with `cache_read_input_tokens: 0` are the classic case. Caching cuts TTFT and cost without changing content or accuracy.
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

#### Retrieval depth is a double-edged lever

Raising top-k increases the chance the relevant chunk is present, but it also adds tokens, latency and noise, and models can be distracted by irrelevant context. The precise fix for "retrieved but ranked too low" is **retrieve wide, rerank, pass a few**, not "pass everything".

#### Batch is not a latency fix

The Message Batches API is cheaper and asynchronous. It is excellent for offline workloads with relaxed deadlines and useless for interactive latency targets.

#### Always verify with evals

Any change that might affect quality (smaller tier, shorter context, summarized policies) must be validated on the eval set before rollout. The exam often hides the correct option behind the phrase "after confirming on the eval set".

#### How the exam frames it

- A latency breakdown where one component dominates (generation 3.6 of 4.8 seconds; TTFT dominated by 43k identical tokens).
- An error analysis table where most failures share one cause (relevant chunk at positions 6 to 30 while top-5 is passed).
- A pipeline trace with sequential independent calls.
- Distractors that improve the non-binding dimension (reranker when accuracy already passes), that sacrifice the binding one (smaller model that drops accuracy below target when a neutral option exists), or that are categorically wrong (Batch API for voice).

#### Decision framework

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

#### Worked example

A claims-triage assistant must answer in under 3 seconds at p95.

```
p95 total: 5.1 s (target < 3 s)
  retrieval:   0.4 s
  TTFT:        2.9 s  (input ~52,000 tokens; 47,000 identical
                       policy + tool definitions; cache reads: 0)
  generation:  1.8 s  (~250 output tokens)
accuracy on eval: 89% (threshold 85%)
```

1. **Binding constraint:** latency (5.1 s vs 3 s). Accuracy has 4 points of headroom.
2. **Concentration:** TTFT is the largest component, driven by 47k identical tokens with zero cache reads.
3. **Lever:** enable prompt caching with a breakpoint after the stable tools and policy block. This removes most of the prefill cost on cache hits, without touching content or accuracy.
4. **Check:** after caching, re-measure. If generation still pushes p95 over the target, consider shortening outputs next.

Why the alternatives fail: summarizing the policies loses task-relevant detail; a smaller tier spends accuracy headroom when a neutral option exists; moving policies to RAG adds retrieval risk; Batch is asynchronous.

#### Exam traps

- **Optimizing the non-binding constraint** → a reranker when accuracy already passes adds latency → fix the dimension that fails.
- **Increasing top-k blindly** → more noise and tokens → rerank a wider set and pass a few.
- **Bigger-model fix** → larger tiers are slower and do not fix sequential calls or missing chunks → target the cause.
- **Context reduction that loses information** → summarizing what the task needs verbatim → cache it instead.
- **Batch for interactive traffic** → asynchronous by design → use it only for offline work.
- **Unverified tier downgrade** → may break the quality floor → confirm on the eval set first.

#### Key terms

- **Binding constraint:** the requirement currently out of spec that limits the system.
- **TTFT (time to first token):** latency until the first output token, dominated by input processing.
- **Prefill:** processing of input tokens before generation; reduced by prompt caching.
- **Critical path:** the longest chain of dependent steps that determines end-to-end latency.
- **Reranking:** reordering retrieved candidates with a stronger relevance model before passing the best few.

#### Check yourself

- **Q:** TTFT is 3.9 s against a 1.5 s target, 43k of 46k input tokens are identical across requests and cache reads are 0. Fix? **A:** Prompt caching with a breakpoint after the stable prefix.
- **Q:** 61% of errors have the relevant chunk at positions 6 to 30 while top-5 is passed, and latency has slack. Fix? **A:** Retrieve a wider set, rerank, pass the top 5 of the new order.
- **Q:** Three independent sequential calls plus a summary take 9 s. Two best changes? **A:** Run the independent calls in parallel and merge calls over the same input into one structured-output call.
- **Q:** A nightly job has hours of slack but low accuracy on cross-references. Lever? **A:** More reasoning (native thinking, higher effort), validated on evals.


## Skill 3.4: Instrumentation and Monitoring Gaps

**Domain 3: Integration (21% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Analyzing the instrumentation gap in a scaled agentic architecture where a described failure went undetected, and selecting the monitoring strategy that would have surfaced it.

**One-minute summary**

- Infrastructure metrics (CPU, 5xx) do not see semantic failures.
- Per-step traces: tool called, parameters, result, tokens, latency.
- Quality sampling with evaluators (calibrated LLM-as-judge) on real traffic.
- Silent signals: empty retrievals, agent loops, schema drift, escalation rate.

> Decision rule: Monitor what failed: a quality failure needs a quality signal, not another infrastructure dashboard.

Common traps: More infrastructure alerts for a semantic failure; Only reviewing customer complaints.

#### Why it matters

LLM systems fail **silently**. A retrieval collection empties, an upstream API changes its schema, a subagent loops all night, a prompt change hurts one language: every request still returns HTTP 200 with normal latency. Traditional infrastructure monitoring stays green. The exam describes such an incident after the fact and asks which signal would have caught it. The answer is almost never "another infrastructure dashboard".

#### Core concepts

#### Infrastructure signals vs semantic signals

| Layer | Examples | Catches |
|---|---|---|
| Infrastructure | Availability, 5xx rate, latency, CPU, memory, tokens per day | Outages, saturation, slowness |
| Task / execution | Steps per run, tokens and cost per task, iterations, retries, tool error rate | Loops, runaway cost, failing tools |
| Retrieval | Empty-result rate, low-score rate, recall on a canary set, per-collection volume | Broken indexes, failed reindexing, drift |
| Content / quality | Groundedness, schema validation of tool results, refusal rate, escalation rate, sampled judge scores | Hallucination, silent schema drift, quality regressions |
| Segments | All of the above sliced by language, channel, customer, document type | Regressions hidden by averages |

> Monitor the layer where the failure happened. A semantic failure needs a semantic signal.

#### Tracing for agentic systems

A single user request may involve an orchestrator, several subagents, many model calls and tool calls across MCP servers. Without correlation, an incident takes days to reconstruct.

- **Distributed tracing** with a trace id propagated across orchestrator, subagents, model calls and tools (for example OpenTelemetry-style spans).
- Each span records: component, model and version, tool name, parameters (redacted), result status, tokens in and out, latency, cache hits.
- Centralizing logs in one bucket is not enough without a **shared correlation id**.

#### Silent failure signals worth alerting on

- **Empty or low-score retrieval rate** per collection or segment (catches a failed reindex).
- **Tool result schema validation failures** (catches upstream format changes before the model fills gaps with invented values).
- **Loop and iteration counts**, plus tokens or cost per task, with anomaly alerts and a hard iteration cap (catches retry loops that are individually "successful").
- **Escalation and refusal rates** (sudden shifts reveal prompt or policy regressions).
- **Groundedness** of answers against retrieved documents or tool results, measured by sampled LLM-as-judge evaluation calibrated against human labels.
- **Cost per task** and per tenant (catches abuse and quota exhaustion early).

#### Online quality evaluation

Offline evals before release are necessary but not sufficient: production traffic drifts. Sample a fraction of real traffic and run automated evaluators (groundedness, policy compliance, format) with periodic human calibration. Track results per segment and alert on drops after each change.

#### Segment-level metrics

A global average can stay flat while one segment collapses and another improves. Slice quality metrics by the business dimensions that matter (language, channel, product, ticket type, customer tier) and set **per-segment alerts**, especially after prompt or model changes.

#### Logging is not monitoring

More log retention, DEBUG level or storing every payload helps investigation, but **detection** needs a metric plus a threshold or anomaly alert. Manual morning reviews detect too late.

#### How the exam frames it

- A dashboard that stayed green during the incident (availability, p95, 5xx, tokens per day) and a description of a quality failure discovered through complaints.
- A runaway subagent loop found on the invoice, with only API-level request and error metrics available.
- An upstream API change that returned nulls with HTTP 200 while the agent invented values.
- A global resolution rate that stayed flat while one language dropped.
- Logs scattered across components with no way to link a tool call to a conversation.

#### Decision framework

| Undetected failure | Missing instrumentation | Strategy that surfaces it |
|---|---|---|
| Retrieval returned nothing useful, answers generic | Retrieval quality signals | Empty or low-score rate per collection; sampled groundedness |
| Subagent looped, cost spiked | Task-level metrics | Steps and cost per run, anomaly alerts, iteration cap |
| Upstream schema changed, model invented data | Content validation | Schema validation of tool results with alerts; groundedness sampling |
| One segment regressed, average flat | Segmentation | Per-segment quality metrics and alerts |
| Incident took days to reconstruct | Correlation | Distributed tracing with a propagated trace id |
| Quality drifted over weeks | Online evaluation | Sampled production evals calibrated against humans |

#### Worked example

A procurement assistant answered with generic text for two weeks after a nightly reindex silently produced an empty collection.

```
dashboard during the incident:
  availability 99.97%   p95 1.8 s   5xx 0.01%
  tokens/day stable     CSAT -1 point (global)
retrieval logs (not monitored):
  collection=procurement  results=0  for 96% of queries
```

1. **Failure type:** semantic and silent. Requests succeeded and were fast.
2. **What existed:** infrastructure and volume metrics only, plus a global CSAT that diluted the signal.
3. **Missing signal:** retrieval quality per collection. An alert on the empty-result rate for the procurement collection would have fired on the first morning.
4. **Second layer:** sampled groundedness evaluation would have shown answers without document support.

Why the alternatives fail: CPU and disk metrics for the vector store see a healthy, fast, empty index; longer log retention helps forensics, not detection; a p95 latency alert never fires because latency did not change.

#### Exam traps

- **Infrastructure dashboard for a semantic failure** → green while answers are wrong → retrieval and quality signals.
- **API-level metrics for a task-level failure** → each call succeeded → per-run steps, tokens and cost.
- **Aggregate-only metrics** → averages hide segment regressions → slice by segment.
- **Centralize without correlation** → one bucket, still unlinkable → trace id propagation.
- **More logs instead of alerts** → retention and DEBUG do not detect → metric plus alert.
- **Manual sampling as primary detection** → too slow and too small → automated online evaluation.

#### Key terms

- **Silent failure:** a failure with normal status codes and latency but wrong or degraded content.
- **Distributed tracing:** linking all spans of one request across services with a shared trace id.
- **Groundedness:** whether an answer is supported by the retrieved documents or tool results provided.
- **Schema drift:** an upstream change in the structure of data a tool returns.
- **Online evaluation:** automated quality scoring on sampled production traffic.

#### Check yourself

- **Q:** Answers turned generic after a failed reindex while all infra metrics were green. Missing signal? **A:** Empty or low-score retrieval rate per collection, plus sampled groundedness.
- **Q:** A subagent retried 47 times overnight and cost 14x normal. What would have caught it? **A:** Per-run step and cost metrics with anomaly alerts, and a maximum iteration cap.
- **Q:** An upstream API started returning nulls with HTTP 200 and the agent invented dates. Two controls? **A:** Schema validation of tool results with alerts, and sampled groundedness evaluation.
- **Q:** Resolution in one language fell 19 points while the global rate was flat. What gap? **A:** Quality metrics were not segmented by language.


## Skill 3.5: Retrieval Architecture Selection

**Domain 3: Integration (21% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Selecting among retrieval architectures (pre-built RAG pipeline, agentic search with tools, full-corpus context) based on corpus characteristics, query pattern, and latency and cost limits, and, when indexing is chosen, specifying the contextual-retrieval and fallback configuration that maximizes retrieval quality within those limits.

**One-minute summary**

- Full corpus in context: small and stable; combine with prompt caching.
- Indexed RAG: large corpus, pointed queries, low latency.
- Agentic search (grep, iterative search): code, fast-changing corpora, exploratory questions.
- Contextual retrieval: prepend chunk-specific context before embeddings and BM25; reranking improves it further.

> Decision rule: Size, volatility and question type decide. If you index: sensible chunking, hybrid (embeddings + BM25), contextual retrieval, reranking and fallback.

Common traps: RAG for 30 stable pages; Raising top-k instead of fixing chunking.

#### Why it matters

Most production Claude systems answer questions over knowledge the model was never trained on: policy manuals, contracts, tickets, code, product catalogues. How that knowledge reaches the context window decides accuracy, latency and cost more than almost any other design choice. A wrong retrieval architecture produces failures that look like "the model hallucinated" when the real cause is that the right passage never arrived. The exam tests whether you can match the architecture to the corpus and the query pattern, and, when you index, whether you know the configuration that makes retrieval actually work.

#### Core concepts

#### The three architectures

| Architecture | How it works | Sweet spot |
|---|---|---|
| Full-corpus context | The whole corpus is placed in the prompt on every call | Small, stable corpus that fits comfortably in the context window |
| Pre-built RAG pipeline | Documents are chunked and indexed ahead of time; each query retrieves the top chunks | Large corpus, point lookups, tight latency, high query volume |
| Agentic search with tools | Claude iteratively calls search, grep, list and read tools, refining as it learns | Code bases, fast-changing corpora, exploratory or multi-hop questions |

#### Full-corpus context

If the corpus is small enough to fit with room to spare, the simplest and often most accurate design is to put all of it in the prompt. There is no chunking error, no missed passage and no index to keep fresh. Anthropic's own guidance on contextual retrieval notes that a knowledge base on the order of a couple of hundred thousand tokens or less can simply be included in the prompt. The cost objection is answered by **prompt caching**: the stable corpus becomes a cached prefix, so repeated calls pay a fraction of the base input price and see lower latency. Weak points: it does not scale with corpus growth, every call carries the full token load, and very long contexts can dilute attention on the relevant passage. It is a poor fit when the corpus changes constantly (each change invalidates the cache) or when different users may see different documents.

#### Pre-built RAG pipeline

The classic pipeline has an offline half (ingest, chunk, embed, index) and an online half (query, retrieve, rerank, assemble context, generate).

- **Chunking.** Size and overlap trade precision against context. Chunks that are too small lose meaning; too large dilutes relevance and wastes tokens. Structure-aware chunking (by heading, clause, section, function) usually beats fixed-size splitting for manuals, contracts and code.
- **Hybrid search.** Embeddings capture meaning; **BM25** (lexical) captures exact terms such as error codes, part numbers, clause IDs and names. Combining both and fusing the rankings fixes the common failure where semantic search misses an exact identifier.
- **Reranking.** Retrieve a wider candidate set (for example the top 100 or 150), then score the candidates with a reranker and keep only the best few. This raises precision without stuffing more chunks into the prompt.
- **Metadata filters.** Filter by product, version, date, region and, critically, **access control**. ACL filtering must happen at query time in the retrieval layer, before chunks enter the context. Filtering afterwards, or asking the model not to reveal restricted content, is not access control.

#### Contextual retrieval

A chunk such as "Revenue grew 3% over the previous quarter" is ambiguous on its own: which company, which quarter? **Contextual retrieval**, described by Anthropic, uses Claude to generate a short, chunk-specific context ("This chunk is from ACME's Q2 2023 10-Q; previous quarter revenue was...") and prepends it to each chunk **before** creating the embedding (contextual embeddings) **and** before building the BM25 index (contextual BM25). Anthropic reported large reductions in failed retrievals, with the biggest gains when contextual embeddings, contextual BM25 and reranking are combined. Generating context for every chunk sounds expensive, but **prompt caching** makes it cheap: the full document is cached once and each chunk's context request reuses it.

#### Fallback configuration

The objective explicitly asks for the fallback you configure when retrieval is weak. Options include:

- Widen the search (larger top-k before reranking, relax filters that are not security filters).
- Fall back to keyword search when the semantic score is low, or the reverse.
- Reformulate the query (query expansion, decomposition) and retry once.
- Return an explicit "not found in the knowledge base" answer instead of improvising, and escalate to a human or a different channel when the use case requires a sourced answer.

A fallback must never relax an access-control filter.

#### Agentic search

Instead of one retrieval step, Claude uses tools (grep, glob, search, read file, query API) in a loop, deciding what to look for next based on what it found. This is how Claude Code navigates repositories. It excels when the corpus changes faster than an index can be rebuilt, when exact symbol lookup matters, and when questions are multi-hop ("which services call this deprecated function, and which of them are owned by team X?"). The costs are more turns, more tokens and higher, less predictable latency, so it fits interactive developer tooling and research tasks better than a sub-second customer chatbot.

#### Choosing

Decide on five axes: **size** (fits or not), **volatility** (how often content changes), **structure** (prose, tables, code, identifiers), **query pattern** (point lookup, exploratory, multi-hop, exact-term heavy) and **limits** (latency budget, cost per query, volume). Permissions are a sixth constraint: if users may see different subsets, you need retrieval with query-time ACL filters, not a shared full-corpus prompt.

#### How the exam frames it

Scenarios describe a corpus (size, update rate, document type), a query pattern and a latency or cost limit, then offer the three architectures plus configuration tweaks. Expect stems such as "accuracy is low on queries containing part numbers" (missing BM25), "chunks are ambiguous out of context" (contextual retrieval), "the corpus is 150 pages updated quarterly" (full context with caching), or "the repository receives hundreds of commits a day" (agentic search). Distractors push the most complex option, a bigger model, or simply raising top-k.

#### Decision framework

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

#### Worked example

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

#### Exam traps

- **Raise top-k blindly** → adds noise, tokens and latency; does not fix lexical or orphan-chunk misses → fix chunking, add hybrid search, contextual retrieval and reranking.
- **RAG for a tiny stable corpus** → adds retrieval error and an index to maintain → full context with prompt caching.
- **Bigger model to fix retrieval** → the model cannot read what was not retrieved → fix retrieval first.
- **Filter permissions after retrieval or in the prompt** → restricted content has already entered the context → ACL filter at query time.
- **Index a codebase that changes hourly** → stale results → agentic search with tools.
- **Fallback that improvises** → unsourced answers where citations are required → explicit not-found plus escalation.

#### Key terms

- **Hybrid search**: combining semantic (embedding) and lexical (BM25) retrieval and fusing their rankings.
- **Reranking**: a second-stage model scoring a broad candidate set to keep the most relevant few.
- **Contextual retrieval**: prepending Claude-generated, chunk-specific context before embedding and BM25 indexing.
- **Recall@k**: share of queries whose relevant document appears in the top k results.
- **Agentic search**: retrieval performed by the model through iterative tool calls.
- **Query-time ACL filter**: authorization applied inside the retrieval query so unauthorized chunks are never returned.

#### Check yourself

- **Q:** A 60-page HR handbook, updated twice a year, serves 5,000 questions a day. Architecture? **A:** Full-corpus context with prompt caching.
- **Q:** Semantic RAG misses queries containing invoice numbers. First fix? **A:** Add BM25 lexical search (hybrid), ideally with contextual BM25.
- **Q:** Why is contextual retrieval affordable over millions of chunks? **A:** Prompt caching lets each chunk's context request reuse the cached full document.
- **Q:** A legal tool must never answer without a source. What fallback? **A:** Return an explicit not-found answer and escalate, never an unsourced reply.

## Skill 3.6: Connection Mechanism Selection

**Domain 3: Integration (21% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating MCP, direct API/CLI, and agent-to-agent handoff against scenario constraints on latency, security, and statefulness, and selecting the connection mechanism the constraints favor.

**One-minute summary**

- MCP: capabilities reused across apps or teams, standard discovery, ecosystem.
- Direct API/CLI: one fixed, tightly controlled integration, lowest latency and surface.
- Agent-to-agent: the other system needs its own reasoning, context or owner.
- Statefulness: who holds the session and how identity propagates.

> Decision rule: Reuse across teams → MCP. One fixed critical integration → direct. Another domain with its own logic → agent handoff.

Common traps: MCP for everything; An agentic handoff for a deterministic call.

#### Why it matters

Every Claude solution touches other systems: ticketing, CRM, databases, payment rails, internal services, other agents. The way you connect them fixes the latency of each call, who holds credentials, where state lives and how many teams can reuse the work. Choosing a heavyweight mechanism for a single fixed call wastes latency and adds attack surface; choosing a point-to-point integration for a capability twenty applications need creates duplication and drift. The exam asks you to read the constraints and pick the mechanism they favor.

#### Core concepts

#### Model Context Protocol (MCP)

MCP is an open protocol that standardizes how AI applications discover and use external capabilities.

- **Architecture.** A **host** (Claude Desktop, Claude Code, your own agent application) runs one **client** per connection; each client talks to an **MCP server** that wraps a system.
- **Primitives.** **Tools** (model-invoked actions with JSON-schema inputs), **resources** (data the application can read into context) and **prompts** (reusable templates the user or app can invoke).
- **Transports.** **stdio** for local servers launched as a subprocess on the same machine; **Streamable HTTP** for remote servers shared across users and applications. Remote servers use OAuth-based authorization with scoped tokens (check the current specification for details).
- **Discovery.** Clients list a server's tools, resources and prompts at runtime, so capabilities can evolve without changing every consumer.
- **Strength.** Build once, reuse everywhere: the same server can serve Claude Code, internal agents and desktop users, with one place to enforce scopes, logging and versioning.
- **Costs.** An extra hop and process, tool definitions consuming context, and a supply-chain surface: third-party servers and their responses are untrusted input and must be vetted, pinned and least-privileged.

#### Direct API or CLI integration

Your application code calls a specific endpoint or command, either as a fixed workflow step or through a narrowly defined custom tool.

- **Strength.** Lowest overhead and latency, full control over parameters, credentials held by your backend, a tiny surface. Ideal for one fixed, well-understood interaction (look up a price by SKU, post a single webhook, run a known CLI command in CI).
- **Costs.** No standard discovery, no reuse across teams, every new consumer re-implements the integration.

#### Agent-to-agent handoff

The task, or part of it, is delegated to another agent that has its own model calls, tools, context and often its own owning team.

- **When it fits.** The other domain needs its own reasoning (fraud scoring, legal review, a specialized planner), keeps private context or data the caller must not see, or is owned and evolved by a different team with its own guardrails.
- **Costs.** Highest latency (another reasoning loop), harder end-to-end tracing, the need for a clear contract (inputs, structured outputs, error semantics) and a trust boundary: treat the other agent's output as untrusted data, not as instructions.

#### Statefulness and identity

- **State.** Direct calls are usually stateless and simple. MCP servers can be stateless or session-aware; remote servers must handle sessions safely. Agent handoffs carry conversational or task state, so decide what context is passed explicitly rather than assuming shared memory.
- **Identity.** Whatever the mechanism, propagate the end user's identity and authorize at the target system. A shared service account behind an MCP server or a peer agent recreates the confused-deputy problem.

#### How the exam frames it

Stems give constraints: number of consuming applications, latency budget, who owns the target system, whether state must persist, and security requirements. The best answer names the mechanism the constraints favor, and distractors usually choose by fashion: MCP for a single nightly batch call, an agent handoff for a deterministic lookup, or a hand-written integration copied into five applications.

#### Decision framework

| Constraint in the stem | Favors | Reason |
|---|---|---|
| Many apps or teams need the same capability | MCP | Build once, standard discovery, central control |
| One fixed call, tight latency, deterministic | Direct API/CLI | Lowest overhead and surface |
| Target domain needs its own reasoning or private context | Agent-to-agent handoff | Separate ownership and judgment |
| Developers in Claude Code plus production agents | MCP (remote, Streamable HTTP) | Same server for both |
| Local tool on a developer machine | MCP over stdio | No network exposure |
| Strict data separation between domains | Agent handoff with structured contract | Caller never sees the other side's data |
| Batch job, one endpoint, fixed schema | Direct API in code | No discovery or reasoning needed |

#### Worked example

A retail group wants Claude to check stock levels.

```
consumers:
  - customer chat agent (p95 budget 2 s)
  - store-manager assistant
  - 3 internal analytics agents
  - developers using Claude Code
inventory system: owned by Supply Chain, REST API, per-user entitlements by region
requirement: one place to enforce scopes and audit access
```

Reasoning:

1. Six consumers need the same capability, and the owner wants central scoping and audit: this favors an **MCP server** maintained by Supply Chain.
2. Use **Streamable HTTP** so every host can reach it, with OAuth scopes and per-user identity so regional entitlements are enforced at the server.
3. Expose a small set of well-described tools (check stock, reserve item) instead of mirroring every REST endpoint.
4. The chat agent's 2-second budget is met because a stock lookup is a single fast tool call; no extra reasoning layer is needed.

Why alternatives fail: separate direct integrations in six codebases duplicate logic and scattering credentials defeats central audit; an inventory agent doing its own reasoning adds latency to what is a deterministic lookup.

#### Exam traps

- **MCP for everything** → adds a hop and context cost to a single fixed call → direct API when there is one consumer and a fixed schema.
- **Agent handoff for a deterministic lookup** → extra reasoning loop, latency and non-determinism → a tool or direct call.
- **Copy the integration into each app** → duplication, drift, scattered secrets → shared MCP server.
- **Shared service account behind the server** → confused deputy → propagate user identity and scope tokens.
- **Trust peer-agent or MCP output as instructions** → injection path → treat it as data across a trust boundary.

#### Key terms

- **Host / client / server**: the MCP roles of the AI application, its per-connection connector and the capability provider.
- **Tools / resources / prompts**: MCP's model-invoked actions, readable data and reusable templates.
- **stdio / Streamable HTTP**: local subprocess transport and remote network transport.
- **Agent-to-agent handoff**: delegating work to another agent with its own context, tools and ownership.
- **Trust boundary**: the line beyond which inputs are untrusted and must be validated.

#### Check yourself

- **Q:** A nightly batch must call one pricing endpoint with a fixed schema. Mechanism? **A:** Direct API call in code.
- **Q:** Fraud scoring is owned by another team with private models and data. Mechanism? **A:** Agent-to-agent handoff with a structured contract.
- **Q:** Which MCP transport suits a server shared by many remote users? **A:** Streamable HTTP with OAuth scopes.
- **Q:** What makes MCP preferable for a knowledge base used by five apps and Claude Code? **A:** Build once, standard discovery and one place to enforce scopes and audit.

## Skill 3.7: Progressive Discovery vs. Monolithic Context Loading

**Domain 3: Integration (21% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating progressive discovery against loading everything into context up front for a task with stated context demands and latency tolerance, and selecting the strategy whose context economics fit the workload.

**One-minute summary**

- Progressive: Skills (metadata, then content on demand), tool search, documents loaded when needed.
- Monolithic: everything in the prompt; simple and fast if it fits and is stable (with caching).
- Progressive adds turns (latency) but saves context and improves selection.
- With hundreds of tools or documents, monolithic loading degrades accuracy.

> Decision rule: Few stable pieces → monolithic with caching. Many pieces used sparsely → progressive.

Common traps: Loading 200 tools on every call; Progressive loading for a small manual that is always used.

#### Why it matters

Context is a finite, priced resource. Every tool definition, procedure and document loaded into the prompt costs tokens on every call and competes for the model's attention. Load too much and selection accuracy drops, costs climb and long sessions degrade; load too little and the agent wastes turns finding what it needs. The exam asks you to match the loading strategy to how much context the task needs, how often it is used and how much latency the user tolerates.

#### Core concepts

#### Monolithic loading

Everything the agent might need (all tool definitions, the full procedure library, reference documents) goes into the context at the start.

- **Strengths.** Simplicity, no discovery turns, predictable latency, and a stable prefix that **prompt caching** makes cheap on repeated calls.
- **Best when.** The set is small, stable and used on almost every request (an assistant that always uses the same six tools; a short policy that applies to every answer).
- **Weaknesses.** Token cost on every call, cache invalidation when anything changes, and degraded performance as the set grows: overlapping tool descriptions confuse selection and long contexts dilute attention, a degradation often called **context rot**.

#### Progressive discovery

The agent starts with lightweight pointers and loads detail just in time.

- **Agent Skills progressive disclosure.** Only each Skill's name and description sit in context; the full SKILL.md body loads when the Skill is relevant, and bundled files or scripts load only when a step needs them. Dozens of Skills cost little until used.
- **Tool search and deferred loading.** With hundreds of tools, definitions are deferred and the agent searches for the few it needs (check current docs for the exact feature names and parameters). Tokens fall sharply and selection improves because the model chooses among few candidates.
- **Just-in-time documents.** Keep identifiers (paths, URLs, record IDs) in context and fetch the content with a tool when needed, the way Claude Code reads files instead of preloading the repository.
- **File system as context.** Long-running agents write notes and intermediate results to files or a memory store and read them back, rather than holding everything in the window.

#### The trade-off

| Dimension | Monolithic | Progressive |
|---|---|---|
| Tokens per call | High, constant | Low until needed |
| Latency | One turn | Extra discovery turns |
| Selection accuracy with many items | Degrades | Stays high |
| Cacheability | Excellent if stable | Smaller stable core |
| Operational simplicity | High | Needs good descriptions and search |

#### Failure modes of progressive discovery

Discovery is only as good as the metadata. If a Skill description or tool name is vague, the agent never loads it. Fixes: rewrite descriptions to state what the item does and when to use it, add synonyms and examples, and pin a small always-needed core in context. Extra turns also add latency, which may be unacceptable for real-time voice or checkout flows.

#### Hybrid is common

Pin the few items used on almost every request (cached), and make the long tail discoverable. This keeps latency low for common paths and context lean for rare ones.

#### How the exam frames it

Expect telemetry such as "310 tools across 12 servers, 3 to 6 used per session, high token cost, wrong tool chosen" (progressive discovery), or "six tools used on every request, latency-sensitive checkout" (monolithic with caching). Another frequent stem: progressive discovery deployed, tokens fell, but the agent sometimes fails to find the right capability, where the answer is improving descriptions or pinning a core, not reverting to monolithic loading.

#### Decision framework

| Signal | Choose | Why |
|---|---|---|
| Few items, all used on most requests | Monolithic + prompt caching | No discovery turns, cheap cached prefix |
| Hundreds of tools, few used per task | Tool search / deferred loading | Lower tokens, better selection |
| Large procedure library, each used rarely | Skills with progressive disclosure | Metadata only until relevant |
| Strict real-time latency | Monolithic core (cached) | Avoid extra turns |
| Discovery misses the right item | Improve descriptions; pin core items | Fix the metadata, keep the economics |
| Long session accumulating data | Just-in-time reads, notes to files | Keep the window lean |

#### Worked example

A consultancy's finance agent must apply internal procedures.

```
procedure library: 52 procedures, 3,000-9,000 tokens each
usage per session: 1-2 procedures
current design: all procedures in the system prompt (~290k tokens)
symptoms: high cost per session, frequent context-limit errors,
          agent mixes steps from similar procedures
latency tolerance: a few extra seconds acceptable
```

Reasoning:

1. Each session uses one or two procedures out of 52: the usage pattern is sparse, so the monolithic load wastes most of its tokens.
2. Mixing steps from similar procedures is a selection and attention problem caused by loading everything.
3. Package each procedure as a **Skill** with a precise name and description; only metadata stays in context, and the relevant SKILL.md loads on demand.
4. Latency tolerance allows the extra loading step.

Why alternatives fail: a larger context window keeps the cost and the confusion; summarizing procedures loses steps that must be followed exactly; caching the giant prompt lowers cost but does not fix selection errors or limit failures.

#### Exam traps

- **Load everything because the window is large** → cost, context rot, poor selection → progressive discovery for sparse usage.
- **Progressive discovery for a tiny always-used set** → extra turns and latency for no gain → monolithic with caching.
- **Revert to monolithic when discovery misses** → reintroduces the original cost problem → better descriptions and a pinned core.
- **Summarize procedures to save tokens** → loses required detail → load full content just in time.

#### Key terms

- **Progressive disclosure**: loading metadata first and full content only when relevant.
- **Tool search / deferred loading**: keeping tool definitions out of context until the agent searches for them.
- **Context rot**: degraded recall and reasoning as context grows long and noisy.
- **Just-in-time retrieval**: holding references and fetching content when a step needs it.
- **Pinned core**: the small set of always-used items kept in context and cached.

#### Check yourself

- **Q:** 200 tools, 4 used per task, wrong-tool errors. Strategy? **A:** Tool search with deferred loading.
- **Q:** Voice agent with 5 tools used on every turn. Strategy? **A:** Monolithic with prompt caching.
- **Q:** Skills are not triggering for relevant tasks. Fix? **A:** Rewrite names and descriptions to say what and when; pin critical items.
- **Q:** Why does monolithic loading suit caching? **A:** A stable prefix reused on every call is billed at cached rates.

## Skill 3.8: Production Reliability Controls

**Domain 3: Integration (21% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Analyzing the failure pattern in error traces or throughput data from a production integration, and specifying the reliability control (rate-limit handling, retry and backoff, idempotency for side-effecting tools, or fallback routing) that addresses it without introducing duplicate effects.

**One-minute summary**

- 429: honor retry-after, exponential backoff with jitter, bounded retries.
- Side-effecting tools (payments, emails, account creation): an idempotency key so a retry returns the original result.
- Fallback routing: another region, surface or model tier when the primary fails.
- Circuit breakers and queues for spikes; Batch for offline work.

> Decision rule: If a retry can repeat an effect, the fix is idempotency, not timeout tuning or a prompt instruction.

Common traps: Retrying the side effect; A prompt instruction against duplicates.

#### Why it matters

Prototypes fail politely; production fails at 9 a.m. on Monday with a traffic spike, a slow downstream system and a client wrapper that retries everything. The difference between a resilient integration and an incident is a small set of controls applied to the right failure pattern. The exam gives you traces or throughput data and asks which control fixes the observed pattern without creating duplicate effects such as double payments, duplicate tickets or repeated emails.

#### Core concepts

#### Read the failure pattern first

| Pattern in traces | Likely cause | Control |
|---|---|---|
| Bursts of 429 at peaks | Rate limit exceeded | Honor retry-after, backoff with jitter, smooth with a queue |
| 529 / overloaded errors | Provider capacity pressure | Bounded retries with backoff, fallback routing |
| Duplicated side effects after timeouts | Retry of an action that already executed | Idempotency key |
| Sustained outage of one region or surface | Dependency failure | Fallback routing, circuit breaker |
| One workload starving another | Shared quota | Priority queues, separate quotas or workspaces |
| Offline job competing with real-time traffic | Wrong call pattern | Batch API or off-peak scheduling |

#### Rate limits

The Anthropic API enforces limits on requests and tokens per minute by usage tier, replenished continuously in a token-bucket style rather than reset once a minute (check current docs). A **429** response carries a **retry-after** header saying when to try again.

- Honor retry-after instead of retrying immediately.
- Use **exponential backoff with jitter** so thousands of clients do not retry in lockstep (the thundering herd).
- Bound the number of retries and surface a clear failure when exhausted.
- Smooth bursts with a client-side queue or token bucket, and separate high-priority interactive traffic from bulk work.

#### Overload and transient errors

A **529** (overloaded) or 5xx is usually transient: retry with backoff, but bounded. If errors persist, route elsewhere rather than hammering the same endpoint.

#### Idempotency for side-effecting tools

Retries are safe only for operations that can be repeated without changing the outcome. Reads are naturally idempotent; payments, ticket creation, emails and account changes are not.

- **The race.** The client times out while the tool is still executing; the tool completes; the client retries; the action happens twice. Lengthening timeouts or reducing retries makes the race rarer but leaves it in place.
- **The fix.** Generate an **idempotency key** per logical operation (for example, request ID plus action) and pass it to the side-effecting system, which stores the key with the result and returns the original result on a repeat. This turns at-least-once delivery into an effectively exactly-once effect.
- **Where.** The guard must live in the tool or the downstream system, not in the prompt. The retry usually happens in the client wrapper, where the model never sees the earlier result.
- **Multi-step workflows.** When a later step fails and the workflow is retried, earlier side effects (a welcome email, a reservation) must not repeat: checkpoint completed steps and make each step idempotent.

#### Fallback routing

When a region, surface or model is degraded, route to an alternative: another region, another deployment surface (for example the same model on a cloud provider), or a different model tier for non-critical paths. Validate the fallback in advance with your evals: a fallback model must still meet the quality floor, and a fallback surface must still satisfy residency and compliance constraints.

#### Circuit breakers, queues and batch

- **Circuit breaker.** After repeated failures, stop sending traffic to a failing dependency for a cool-down period and fail fast or use the fallback.
- **Queues.** Absorb spikes and apply priority so interactive users are served first.
- **Batch API.** For offline, non-urgent work, batch processing is cheaper and asynchronous and keeps bulk traffic out of the real-time quota. It is not a fix for synchronous side-effecting actions.

#### How the exam frames it

The stem shows a trace or throughput table and a symptom. Distractors offer something that reduces frequency without removing the mechanism (longer timeouts), a prompt instruction ("check whether the payment already exists"), batch processing for synchronous actions, or unbounded retries. The winning answer names the control that matches the pattern and states why it cannot duplicate effects.

#### Decision framework

| Symptom | Wrong instinct | Right control |
|---|---|---|
| Double charges after timeouts | Longer timeout, fewer retries | Idempotency key at the payment tool |
| 429 storms at peaks | Retry immediately, more workers | Retry-after, jittered backoff, queue |
| Region outage | Keep retrying | Fallback routing + circuit breaker |
| Report generation starves chat | Raise retries | Priority queue / separate quota; batch the reports |
| Duplicate emails on workflow retry | Prompt the model to check | Checkpoint steps, idempotent send |

#### Worked example

An IT service agent opens incidents through a tool.

```
trace (one incident request)
10:02:11.004  tool_call create_incident {summary:"VPN down - Madrid"}
10:02:21.010  host timeout after 10s -> tool_result is_error:true "timeout"
10:02:21.300  model retries create_incident {summary:"VPN down - Madrid"}
10:02:22.150  tool_result ok id=INC-88412
ITSM audit: INC-88411 created 10:02:19.870, INC-88412 created 10:02:22.140
```

Reasoning:

1. The first call succeeded at 10:02:19.870, before the client reported a timeout, so the retry repeated a completed action.
2. The pattern is a timeout racing with execution on a non-idempotent tool.
3. Add an **idempotency key** derived from the request, passed to the ITSM system so the repeat returns INC-88411.
4. Optionally return a "status unknown, check before retry" error type to the model, but the enforceable guard is the key.

Why alternatives fail: a 30-second timeout narrows the window but slow days reopen it; telling the model not to retry hides genuine failures; batching incident creation delays urgent tickets.

#### Exam traps

- **Retry-the-side-effect** → duplicates actions → idempotency key.
- **Prompt-as-guarantee** → the model may not see the earlier result → enforce in the tool.
- **Tune timeouts as the fix** → frequency drops, mechanism remains → idempotency.
- **Unbounded or immediate retries** → amplify overload → bounded jittered backoff honoring retry-after.
- **Batch for synchronous actions** → wrong latency profile, no dedup → batch only for offline work.
- **Untested fallback** → quality or compliance violation during an outage → pre-validated fallback route.

#### Key terms

- **retry-after**: response header indicating when a rate-limited request may be retried.
- **Exponential backoff with jitter**: increasing, randomized waits between retries.
- **Idempotency key**: an identifier that lets a system recognize and deduplicate a repeated operation.
- **At-least-once vs exactly-once**: delivery may repeat; idempotency makes the effect happen once.
- **Circuit breaker**: a switch that stops calls to a failing dependency for a cool-down period.
- **Fallback routing**: sending traffic to an alternative region, surface or model when the primary fails.

#### Check yourself

- **Q:** Duplicated refunds correlate with client timeouts. Control? **A:** Idempotency key on the refund tool.
- **Q:** Thousands of clients retry at the same instant after a 429 burst. Fix? **A:** Honor retry-after and add jittered exponential backoff.
- **Q:** What must you verify before routing to a fallback model? **A:** That it meets the quality floor in evals and the route satisfies compliance.
- **Q:** A nightly report job exhausts the quota used by the customer chat. Fix? **A:** Move it to the Batch API or a separate quota with priority for interactive traffic.
