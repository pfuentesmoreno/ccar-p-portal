# Skill 7.1: Packaging and Distributing Claude Code Workflows

**Domain 7: Developer Productivity and Operational Enablement (8% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating how to package and distribute a Claude Code workflow proven on one team across an organization, including plugin contents (skills, hooks, subagents, commands, MCP configuration), marketplace, and managed settings, and deciding which controls are enforced centrally versus left to teams so the workflow stays safe when it runs unattended.

**One-minute summary**

- Plugin: bundles commands, subagents, skills, hooks and MCP servers.
- Marketplace: internal catalog to distribute and version plugins.
- Managed settings: central policy teams cannot override (denied permissions, required hooks, allowed marketplaces).
- Whatever protects unattended runs is enforced centrally; preferences stay with teams.

> Decision rule: Central safety, local convenience. If it must always hold, it goes in managed settings.

Common traps: Leaving mandatory controls to each team; Copying files by hand between repos.

## Why it matters

A team that gets real value from Claude Code usually builds a bundle of customizations: slash commands for recurring tasks, a security-review subagent, a hook that blocks writes to production paths, and an MCP server for an internal system. Copying these files by hand into 40 repositories produces drift, silently removed controls and no way to roll out fixes. When the same workflow runs **unattended** (nightly jobs, CI), a removed control becomes an incident with nobody watching. This skill tests whether you can industrialize the workflow.

## Core concepts

### The building blocks of a Claude Code workflow

| Component | What it is | Where it usually lives |
|---|---|---|
| Slash commands | Reusable prompts invoked as /name | `.claude/commands/` or a plugin |
| Subagents | Specialized agents with their own system prompt, tools, model and isolated context | `.claude/agents/` or a plugin |
| Skills | Packaged capabilities (SKILL.md plus scripts and resources) loaded by progressive disclosure | `.claude/skills/` or a plugin |
| Hooks | Commands that run deterministically on lifecycle events (PreToolUse, PostToolUse, ...) | settings files or a plugin |
| MCP configuration | Connections to MCP servers | `.mcp.json`, settings or a plugin |
| CLAUDE.md | Instructions and conventions loaded as memory | repository, user or enterprise level |

### Plugins

A **plugin** bundles commands, subagents, skills, hooks and MCP server configuration into one versioned unit with a manifest. Installing the plugin gives a team the whole workflow consistently; updating the plugin updates everyone who installed that version line. (Exact directory layout and manifest fields: check current docs.)

### Marketplaces

A **marketplace** is a catalog of plugins, for example an internal Git repository listing approved plugins and their versions. Teams add the marketplace and install plugins from it. The organization can publish new versions, maintain changelogs and roll out to a **pilot group** before everyone. Managed settings can restrict which marketplaces and plugins are allowed, which limits supply-chain exposure (check current docs for the exact setting names).

### Settings levels and precedence

| Level | Typical location | Who controls it |
|---|---|---|
| Managed (enterprise policy) | System-level managed settings file deployed by IT | Organization; cannot be overridden |
| Command-line arguments | Flags for a single session | The person or pipeline launching it |
| Local project | `.claude/settings.local.json` (not committed) | Individual developer |
| Shared project | `.claude/settings.json` (committed) | Team, via code review |
| User | `~/.claude/settings.json` | Individual developer |

Precedence runs from top to bottom: **managed > command line > local project > shared project > user**. A control placed in the shared project file can therefore be overridden by a developer's local file. Only managed settings are guaranteed to apply.

### Central versus team-level controls

Centralize what protects the organization when nobody is watching:

- Deny rules for secrets (`.env`, credential files, key stores).
- Hooks that block destructive operations or writes to production paths.
- The list of approved MCP servers and marketplaces.
- Disabling `bypassPermissions` outside sandboxes.
- Telemetry and audit settings required by policy.

Leave to teams what only affects productivity:

- Their own slash commands and style conventions.
- Model choice for interactive exploration (within approved models).
- Commit-message format and local workflow preferences.

### Change management for shared workflows

Treat the plugin like a product: semantic versions, changelog, pilot rollout, ability to pin a version and roll back. Auto-updating everyone from the main branch propagates regressions to the whole organization at once; per-team forks fragment the standard; freezing forever leaves teams with an obsolete workflow.

## How the exam frames it

Typical stems: "The platform team wants to extend the workflow to 40 teams, including unattended nightly jobs. How should they distribute it?" or "Which two controls must be enforced centrally?" or "A developer disabled the hook in settings.local.json and a job wrote to production. What prevents a recurrence?". The winner combines a **plugin + marketplace** for distribution with **managed settings** for mandatory controls.

## Decision framework

| Need | Mechanism |
|---|---|
| Distribute the same workflow to many teams | Plugin in an internal marketplace |
| A control nobody may override | Managed settings |
| A team convention | Shared project settings or CLAUDE.md |
| A personal preference | User or local project settings |
| Deterministic block of an action | PreToolUse hook (enforced centrally if mandatory) |
| Safe rollout of a new version | Versioned release, pilot group, changelog, rollback path |
| Limit third-party code and tools | Managed allowlist of marketplaces and MCP servers |

## Worked example

```
Platform team proposal
- Wiki page: "copy these 5 commands, the security-review subagent,
  hooks.json and .mcp.json into your repo"
- Hook blocks writes to /infra/prod (in .claude/settings.json)
- Nightly unattended job runs the workflow on every repository
```

**Step 1 - Identify the distribution problem.** Manual copies drift and can be edited or removed per repository.

**Step 2 - Identify the control problem.** The production-protection hook sits in shared project settings, which a local file can override. In unattended runs, nobody would notice.

**Step 3 - Choose the design.** Package commands, subagent, hooks and MCP configuration as a plugin published in an internal marketplace with versions and a pilot group. Enforce the production hook, secret deny rules and the approved MCP server list through managed settings. Leave team-specific commands to teams.

**Why the alternatives fail.** A CLAUDE.md line ("never modify /infra/prod") is guidance, not enforcement. A giant shared CLAUDE.md repository does not package hooks or MCP configuration and enforces nothing. Moving the hook to user settings lowers its precedence and lets each user edit it.

## Exam traps

- **Prompt as guarantee** - relying on CLAUDE.md instructions for mandatory controls.
- **Overridable control** - putting a mandatory hook in project or user settings.
- **Controls left to teams** - letting each team decide on secrets access or approved MCP servers.
- **Big-bang rollout** - auto-updating everyone from main.
- **Fork per team** - fragments the standard and multiplies maintenance.
- **Code review of local files** - settings.local.json is not committed, so review never sees it.

## Key terms

- **Plugin**: a versioned bundle of commands, subagents, skills, hooks and MCP configuration.
- **Marketplace**: a catalog from which plugins are discovered, installed and updated.
- **Managed settings**: organization-level policy at the top of the precedence order; cannot be overridden.
- **Unattended run**: execution with no human available to approve or notice problems (nightly jobs, CI).
- **Staged rollout**: releasing a new version to a pilot group before the whole organization.

## Check yourself

- **Q:** Where must a hook that protects production live if it must hold for every team and every unattended job? **A:** In managed settings (optionally delivered with the plugin, but enforced centrally).
- **Q:** Name two controls to centralize and one to leave to teams. **A:** Central: secret deny rules, approved MCP servers/marketplaces (also destructive-command hooks). Teams: their own slash commands or commit-message format.
- **Q:** A plugin update broke several teams at once. Which practice prevents it? **A:** Versioned releases with changelog and a pilot group before general rollout.
- **Q:** Why does a hook in .claude/settings.json not guarantee protection? **A:** A developer's settings.local.json has higher precedence and can override it.
