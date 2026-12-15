# Skill 3.2: Authentication and Authorization Posture

**Domain 3: Integration (21% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Analyzing the authentication and authorization posture of an integration design to identify credential exposure and privilege escalation risks, and specifying the mitigation for each.

**One-minute summary**

- Confused deputy: the agent acts with more permissions than the user who invokes it.
- Mitigate: propagate user identity, scoped short-lived credentials, authorization at the tool boundary.
- Secrets out of prompts and context; keep them in a secrets manager.
- Remote MCP: OAuth with minimal scopes; no shared all-powerful service accounts.

> Decision rule: The agent must never be able to do more than the user it serves, enforced at the tool.

Common traps: A service account with admin rights; A prompt instruction not to read other users' data.

## Why it matters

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

If a tool signature is `search_docs(query, tenant_id)` and the model fills `tenant_id` from conversation context, an injection can change it. Anything that defines a security boundary (tenant, user id, role, account) must be **derived server-side from the authenticated session**, not passed as a model-controlled parameter. Remove the parameter from the tool schema.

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
- A tool schema where the model supplies `tenant_id` or `user_id`.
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
