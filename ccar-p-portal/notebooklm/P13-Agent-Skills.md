# Platform: Agent Skills

Assumed knowledge for the CCAR-P exam (Claude platform reference).


## Why this matters for CCAR-P

The guide lists **Skills-based** as one of four architectural patterns (Domain 1), Skill-based packaging for cache reuse (Domain 2), progressive discovery (Domain 3), third-party Skills as an injection surface (Domain 5) and Skills inside Claude Code plugins (Domain 7). Skills appear in five of seven domains.

## What a Skill is

A Skill is a folder that packages a capability: instructions, plus optional scripts, templates and reference files. Its entry point is `SKILL.md`:

```
---
name: invoice-extraction
description: Extract supplier, dates, line items and totals from supplier invoices (PDF or scans) into the finance JSON schema. Use when the user provides invoices or asks to process accounts payable documents.
---
# Invoice extraction
1. Read the invoice with the pdf helper script in scripts/extract_text.py.
2. Map fields using reference/schema.md ...
```

- **name** and **description** live in YAML frontmatter. The description says what the Skill does **and when to use it**; it is what the model reads to decide whether the Skill is relevant.
- The body holds the procedure. Additional files (reference docs, examples, scripts) are referenced from the body.

## Progressive disclosure

Skills load in levels, so many Skills can be installed without filling the context:

| Level | What loads | When |
|---|---|---|
| 1. Metadata | name + description of every installed Skill | Always (small) |
| 2. Body | the SKILL.md instructions | When the model judges the Skill relevant |
| 3. Resources | referenced files, or script output | Only when the task needs them |

Scripts can be **executed** rather than read: their code never enters context, only their output. This makes deterministic operations (parsing, validation, file generation) reliable and cheap.

> Skills are the progressive-discovery answer for procedural knowledge: hundreds of capabilities available, only the relevant one in context.

## Where Skills run

- **Claude apps** (web, desktop): built-in and custom Skills (for example document creation).
- **Claude Code**: Skills in project (`.claude/skills/`), user, or plugin scope; also invocable as slash commands; frontmatter can limit tools or run in a forked context.
- **Claude API**: Skills attached to requests that use the code execution tool (Anthropic-provided Skills for documents and spreadsheets, plus your custom uploaded Skills).
- **Claude Agent SDK**: loaded from the filesystem like Claude Code.

Because Skills rely on a code execution environment for scripts, their availability depends on that environment on each surface (check docs).

## Designing good Skills

- One coherent capability per Skill; a precise description with trigger conditions.
- Keep SKILL.md focused; move long reference material into separate files loaded on demand.
- Put deterministic steps in scripts with clear inputs and outputs.
- Include examples of correct output and known pitfalls.
- Version Skills and test them with evals like any prompt.

## Governance of third-party Skills

A Skill is code plus instructions that run with the agent's privileges. Treat third-party Skills like software dependencies:

- **Review** instructions and scripts before installing; look for hidden instructions, network calls, data exfiltration, unexpected file access.
- **Pin versions** and re-review on update.
- Prefer trusted sources; distribute approved Skills through an internal marketplace or plugin catalogue.
- Run in sandboxed environments with limited network and credentials.
- In regulated contexts, control centrally which Skills are allowed (managed settings, approved marketplaces).

Third-party Skills are explicitly named in the guide as a **prompt injection surface**.

## Skills versus other mechanisms

| Mechanism | Best for | Loaded |
|---|---|---|
| **CLAUDE.md / system prompt** | Always-on project rules and context | Every session |
| **Skill** | Reusable procedures and expertise, with optional scripts | On demand |
| **MCP server** | Connectivity to external systems and data (tools, resources) | Tool definitions per session (or via tool search) |
| **Subagent** | Isolated work in a separate context window, returning a summary | When delegated |
| **Slash command** | A user-triggered prompt template | When the user invokes it |
| **Hook** | Deterministic enforcement around tool calls | On events |

Common combinations: a Skill that teaches how to use an MCP server's tools well; a subagent that loads a Skill; a plugin that bundles Skills, hooks, subagents, commands and MCP configuration.

## Skills as an architectural pattern

Choose a Skills-based architecture when:

- the same capability must be **reused** across teams, agents or products;
- **governance** matters (central review, versioning, distribution);
- you want to keep the base agent general and add expertise modularly;
- procedures are stable enough to package but too specialised to keep in every prompt.

Prefer a workflow when the sequence is fixed and auditable end to end; an agent when the path is open; an augmented LLM when one enriched call suffices.

## Exam traps on Skills

- Putting a long, rarely used procedure in the always-loaded system prompt instead of a Skill.
- Installing third-party Skills without review because "they are only instructions": they can contain scripts and injected instructions.
- Using a Skill where connectivity is needed: Skills teach procedures; MCP servers provide access to systems.
- Vague descriptions: a Skill whose description does not state when to use it is rarely triggered.

## Key terms

- **SKILL.md**: the Skill's entry file with name and description frontmatter.
- **Progressive disclosure**: metadata, then body, then resources, loaded as needed.
- **Bundled script**: code executed by the Skill whose source need not enter context.
- **Skill governance**: review, pinning and central distribution of Skills.

## Check yourself

- **Q:** Fifty Skills are installed. Why does that not fill the context? **A:** Only each Skill's metadata loads up front; bodies and resources load when relevant.
- **Q:** What decides whether the model uses a Skill? **A:** Mainly its description in the frontmatter, matched against the task.
- **Q:** A team wants to adopt a popular community Skill in a regulated environment. Key controls? **A:** Review its instructions and scripts, pin the version, distribute through an approved catalogue, and run it sandboxed.
- **Q:** Skill or MCP server for "how we write incident postmortems"? **A:** A Skill: it is procedural know-how, not connectivity to an external system.
