# Domain 7 overview: Developer Productivity and Operational Enablement (8%)

## What this domain covers

Domain 7, **Developer Productivity and Operational Enablement**, weighs **8%** of the scored items, about **5 of the 60 scored items**. It is the domain where the exam checks that you can take Claude Code and the Claude Agent SDK from one enthusiastic team to a whole organization **safely**: packaged, versioned, centrally governed where it matters, and with humans still accountable for the code that ships.

## Skills at a glance

| Skill | Typical scenario | What wins |
|---|---|---|
| Packaging and Distributing Claude Code Workflows | A workflow proven on one team must reach 40 teams, including unattended nightly jobs | A plugin in an internal marketplace, with mandatory controls in managed settings |
| Agent SDK and Claude Code Configuration | CI pipeline, developer laptops, subagents, hooks, permission modes | Least privilege: right permission mode, allow/deny rules, deterministic hooks, scoped subagent tools |
| Accountability for AI-Generated Code | AI-written PRs approved by AI reviewers; nobody owns an incident | A named human approver who understands the change, with AI review as support |

## How items are framed

Expect configuration artifacts: a `settings.json` excerpt, a hook definition, a subagent definition, a CI step running `claude -p`, or a description of a review process. The question asks which configuration satisfies stated safety and automation guardrails, which control should be central, or which control preserves human ownership.

## Mindset

Treat Claude Code like any other powerful automation in a regulated engineering organization. **Safety controls are enforced centrally and deterministically; preferences are left to teams.** Instructions in `CLAUDE.md` guide behavior but do not enforce anything. Permissions, hooks and managed settings enforce.

## Rules that win most items

> If a control must hold every time, especially when nobody is watching, it goes into managed settings or a deterministic hook, never only into CLAUDE.md or a prompt.

- Package workflows as **plugins** (commands, subagents, skills, hooks, MCP configuration) and distribute them through a **marketplace** with versions and staged rollout.
- **Managed settings** sit above every other settings level and cannot be overridden by projects or individuals.
- In CI there is no human to approve: use headless mode with an allowlist, and a mode that never waits for approval (for example `dontAsk` with explicit allow rules).
- `bypassPermissions` belongs only in isolated, disposable sandboxes or containers, never on laptops or shared runners with real credentials.
- Subagents get only the tools their role needs; a reviewer gets read-only tools.
- AI review complements human review; it never replaces the accountable human approver.
