# Platform: Model Context Protocol in depth

Assumed knowledge for the CCAR-P exam (Claude platform reference).


## Why this matters for CCAR-P

Connection Mechanism Selection, Authentication and Authorization Posture, Least-Privilege Tool Configuration and Prompt Injection Surface (Domains 3 and 5) all feature MCP. You must know when MCP is right, how remote MCP is secured, and what can go wrong.

## Architecture

MCP connects AI applications to external capabilities through a standard, JSON-RPC based protocol.

- **Host**: the AI application (Claude apps, Claude Code, your agent).
- **Client**: one per server connection, inside the host.
- **Server**: exposes capabilities; can be local or remote.

### Lifecycle and capability negotiation

1. The client sends **initialize** with its protocol version and capabilities.
2. The server answers with its version and capabilities (which primitives it supports, whether lists can change).
3. Normal operation: list and call tools, read resources, get prompts; notifications for changes.
4. Shutdown.

Negotiation means clients and servers only use features both support.

## Primitives

Server-side:

| Primitive | Control | Example |
|---|---|---|
| **Tools** | Model-invoked | create_ticket, query_inventory |
| **Resources** | Application-attached, read-only, addressed by URI | a schema, a file, a list of documents |
| **Prompts** | User-selected templates | "summarise incident", "draft release notes" |

Client-side (offered by the host to servers):

- **Sampling**: the server asks the host's model to generate text (with user oversight).
- **Roots**: the host tells the server which filesystem or URI boundaries it may operate in.
- **Elicitation**: the server requests information from the user through the host.

## Transports

| Transport | Where | Notes |
|---|---|---|
| **stdio** | Local subprocess | Simple; inherits the user's local privileges; per-user |
| **Streamable HTTP** | Remote service | Shared, scalable; requires authentication, TLS, origin checks; supports streaming responses |

The earlier HTTP+SSE transport is deprecated in favour of Streamable HTTP.

## Authorization for remote servers

Remote MCP servers use **OAuth 2.1**-based authorization:

- The MCP server acts as an OAuth **resource server**; an authorization server issues access tokens. Servers publish metadata so clients can discover where to authorize.
- Clients request tokens with appropriate **scopes** for the specific resource (audience-bound tokens).
- Servers must **validate that tokens were issued for them** (audience) and must **not pass through** a client's token to downstream APIs. If the server calls upstream services, it uses its own separately obtained credentials, scoped appropriately.
- **Per-user identity propagation**: actions should run with the end user's authority, not a shared all-powerful service account.

### Confused deputy

A confused deputy is a component with broad privileges tricked into using them on behalf of someone who lacks them. In MCP terms: a server holding an admin credential serves every user, so any user (or injected instruction) can reach data they should not. Mitigations: per-user tokens, minimal scopes, authorization checks inside the server at the tool boundary, consent for third-party client registration.

> The agent must never be able to do more than the user it serves. Enforce it in the server or tool, not in the prompt.

## MCP connector in the Messages API

The API can connect directly to remote MCP servers: you list servers (URL, name, optional authorization token, tool allow lists) in the request, and the platform calls their tools during the response. Useful when you do not want to run an MCP client yourself. Constraints apply (for example remote HTTP servers only and tool primitives only at the time of writing; check docs). You remain responsible for obtaining and scoping tokens.

## Security considerations

- **Tool poisoning**: malicious or compromised servers can embed instructions in tool descriptions or results. Vet servers, pin versions, review descriptions, and prefer first-party or audited servers.
- **Untrusted responses**: anything a server returns is data that may contain prompt injection. Do not give the same agent context both untrusted input and high-risk tools without controls.
- **Over-broad tool exposure**: expose only needed tools (allow lists); split read and write servers or scopes.
- **Credential storage**: no secrets in configs committed to repos; use environment variables or secret managers; short-lived tokens.
- **Local server risk**: stdio servers run with the user's privileges on the machine; supply-chain risk from installing unknown packages.
- **Rug pulls**: a server's tool definitions can change after approval; monitor and pin.
- **Logging and audit**: log tool calls with user identity for traceability.

## When MCP versus alternatives

| Situation | Mechanism |
|---|---|
| Capability reused by many apps, agents or teams; standard discovery wanted; ecosystem servers exist | **MCP** |
| One fixed, tightly controlled integration in one application; lowest latency and smallest surface | **Direct API or CLI** call wrapped as a client tool |
| The other side needs its own reasoning, context, policies or owner | **Agent-to-agent handoff** |
| Large tool catalogue | MCP plus tool search / progressive discovery, or fewer higher-level tools |

MCP adds a hop and an operational component (a server to run, secure and version). That is worth it for reuse and standardisation, not for a single hard-wired call.

## Key terms

- **JSON-RPC**: message format MCP uses.
- **Capability negotiation**: agreeing on supported features at initialization.
- **Sampling / roots / elicitation**: client-side primitives.
- **Token passthrough**: forwarding a client token to downstream APIs (forbidden).
- **Confused deputy**: privileged intermediary misused on behalf of a less-privileged caller.
- **Tool poisoning**: malicious instructions hidden in tool metadata or results.

## Check yourself

- **Q:** A remote MCP server uses one admin API key for all users of a multi-tenant app. Risk and fix? **A:** Confused deputy and privilege escalation; propagate per-user identity with scoped tokens and authorize at the tool boundary.
- **Q:** Should an MCP server forward the client's access token to the downstream CRM API? **A:** No; token passthrough is prohibited. The server validates tokens issued to it and uses separate, scoped credentials upstream.
- **Q:** One application needs a single, latency-critical call to an internal pricing service. MCP or direct? **A:** A direct API call as a client tool; MCP adds overhead without reuse benefit.
- **Q:** Why pin and review third-party MCP servers? **A:** Their tool descriptions and responses can carry injected instructions or change after approval.
