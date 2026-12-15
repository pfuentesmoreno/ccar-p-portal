# Foundations: Tool design and MCP integration

Assumed knowledge for the CCAR-P exam (Claude Certified Architect – Foundations scope).


## Why this matters for CCAR-P

Domain 3 (Integration, 21%) builds directly on tool design. Least privilege, tool bloat, context-efficient access patterns and connection mechanisms all assume you know how tools are defined, selected and reported back.

## Anatomy of a tool definition

A client tool is declared in the `tools` array of a Messages API request:

```
{
  "name": "get_customer",
  "description": "Look up one customer by customer ID (format C-123456). Returns profile, plan and open tickets. Use this before any account change. Does not search by name; use search_customers for that.",
  "input_schema": {
    "type": "object",
    "properties": {
      "customer_id": {"type": "string", "description": "Customer ID, e.g. C-104233"}
    },
    "required": ["customer_id"]
  }
}
```

- **name**: short, unique, verb-noun.
- **description**: the most important field. The model chooses tools mainly from descriptions. State what the tool does, when to use it, what it returns, input formats, and how it differs from similar tools.
- **input_schema**: JSON Schema for the arguments. Use enums, formats and required fields to constrain inputs. With strict structured outputs enabled on a tool, the model's arguments are guaranteed to match the schema.

### Writing descriptions that differentiate

Tool misselection usually comes from vague or overlapping descriptions (two tools both "get information about orders"). Fixes, in order of preference:

1. Rewrite descriptions to state the boundary between the tools.
2. Rename tools so the names signal the difference.
3. Merge or split tools so each has one clear purpose.
4. Only then add few-shot examples or routing logic.

## Returning results and errors

A tool result goes back as a `tool_result` block. For failures, set `is_error: true` and return a **structured** message the model can act on:

```
{"error_category": "validation", "retryable": false,
 "message": "customer_id must match C-######; got 104233",
 "partial_results": null}
```

Useful categories: transient (timeouts, rate limits: retryable), validation (bad input: fix and retry), business rule (policy forbids: do not retry, explain or escalate), permission (not authorised: escalate). Distinguish "the query succeeded and found nothing" from "the query failed"; an empty result disguised as success misleads the agent.

## tool_choice

| Value | Behaviour |
|---|---|
| `auto` (default) | The model decides whether to call a tool |
| `any` | The model must call some tool |
| `tool` with a name | The model must call that specific tool (useful to force structured extraction) |
| `none` | The model must not call tools |

Forcing a tool is a classic way to get guaranteed structured output: define an "extract" tool whose schema is the output shape.

## Parallel tool use

The model can return several `tool_use` blocks in one response when calls are independent (for example, three lookups). Execute them (concurrently if safe) and return all results in one user message. Parallel calls reduce turns and latency. They can be disabled when order matters.

## Keep tool sets small per agent

Every tool definition costs input tokens on every call, and large overlapping sets degrade selection accuracy. Practical rules:

- Give each agent or subagent only the tools for its role (least privilege also reduces attack surface).
- Prefer a few well-designed, higher-level tools over dozens of thin API wrappers. A tool that does "schedule meeting" beats separate list-calendars, find-slot and create-event tools when the agent always needs all three.
- For very large catalogues, use **progressive discovery**: a tool-search mechanism or deferred loading so definitions enter context only when relevant.
- Return concise, relevant results. Paginate, filter and truncate large outputs; return identifiers the agent can follow up on.

## The Model Context Protocol (MCP)

MCP is an open protocol that standardises how applications expose tools and context to models.

- **Host**: the application the user interacts with (Claude Desktop, Claude Code, your app).
- **Client**: a connector inside the host that keeps a one-to-one connection to a server.
- **Server**: a program exposing capabilities.

### Server primitives

| Primitive | Controlled by | Purpose |
|---|---|---|
| Tools | Model | Actions or queries the model can invoke |
| Resources | Application | Read-only data (files, records, schemas) the host can attach as context |
| Prompts | User | Reusable templates or workflows the user picks |

Resources are a good fit for content catalogues (for example, a list of available documents) so the agent does not need exploratory tool calls just to learn what exists.

### Transports

- **stdio**: the host launches the server as a local subprocess. Simple, local, per-user.
- **Streamable HTTP**: the server runs remotely and is shared; needs authentication (OAuth 2.1) and network security. (The older HTTP+SSE transport is deprecated.)

### Configuration scopes in Claude Code

- **Project scope**: a `.mcp.json` file at the repository root, committed to version control, so the whole team shares the same servers.
- **User scope**: personal servers available across all your projects, not shared.
- **Local scope**: personal to you in one project.

Never commit secrets. Reference credentials through environment variable expansion in the config (for example a token read from an environment variable), and keep the actual values in each developer's environment or a secrets manager.

### MCP versus built-in tools

When both an MCP tool and a generic built-in tool (such as a grep tool) could serve, the model picks based on descriptions. If an MCP server's tool is the better path, make its description explicit about when to prefer it.

## Key terms

- **input_schema**: JSON Schema defining a tool's arguments.
- **is_error**: flag on a `tool_result` marking a failed call.
- **tool_choice**: control over whether and which tool the model calls.
- **MCP host / client / server**: the three roles of the protocol.
- **Tools / resources / prompts**: MCP's three server primitives.
- **stdio / Streamable HTTP**: local and remote MCP transports.

## Check yourself

- **Q:** Two tools are frequently confused. What is the first fix? **A:** Rewrite their descriptions to state clearly what each does and when to use one over the other.
- **Q:** How do you guarantee a JSON object of a fixed shape from a model call? **A:** Force a specific tool with `tool_choice` (or use strict structured outputs) whose schema is the desired shape.
- **Q:** A database tool returns an empty list when the query times out. What is wrong? **A:** It hides a transient failure as a valid empty result; it should return a structured, retryable error with `is_error`.
- **Q:** Where should a team's shared MCP server configuration live in Claude Code? **A:** In a project-scoped `.mcp.json` committed to the repo, with secrets supplied through environment variables.
