# Platform: Claude Code at organisation scale

Assumed knowledge for the CCAR-P exam (Claude platform reference).


## Why this matters for CCAR-P

Domain 7 skills: packaging and distributing workflows (plugins, marketplaces, managed settings), configuring Claude Code and the Agent SDK (permission modes, hooks, subagents, headless or CI), and accountability for AI-generated code.

## Settings precedence

From highest to lowest:

1. **Managed settings** (deployed by IT or admins; cannot be overridden)
2. **Command-line arguments** (for the current session)
3. **Local project settings** (`.claude/settings.local.json`, personal, not committed)
4. **Shared project settings** (`.claude/settings.json`, committed for the team)
5. **User settings** (`~/.claude/settings.json`)

Permission rules merge across levels, and a **deny** at any level wins over an allow.

## Managed settings

Admins deploy a managed settings file through system locations (device management, configuration management) or through server-delivered settings for organisations. Typical uses:

- Deny rules for sensitive paths and commands (secrets, production credentials, destructive commands).
- Forcing or forbidding permission modes (for example disabling bypass mode).
- Allowing only managed hooks, or only managed permission rules.
- Restricting which plugin marketplaces are allowed.
- Model restrictions, telemetry configuration, API routing (for example through a cloud surface or gateway).

> Central for safety, local for convenience. Anything that must hold when Claude runs unattended belongs in managed settings, not in each team's configuration.

## Permission rules

Rules use tool patterns in `allow`, `ask` and `deny` lists, for example allowing a specific test command, asking before network fetches, denying reads of environment files. Additional working directories can be granted explicitly.

## Permission modes

| Mode | Behaviour | Typical use |
|---|---|---|
| `default` | Prompts for permission on first use of each sensitive tool | Interactive work |
| `acceptEdits` | Auto-accepts file edits (and common filesystem commands) in the working directory | Trusted iterative coding |
| `plan` | Read-only analysis and planning; no edits or commands | Exploration, design, review |
| `auto` | Proceeds without prompts while a safety classifier checks actions; risky actions are blocked or escalated | Longer autonomous runs with guardrails |
| `dontAsk` | Denies any tool not pre-approved by rules, without prompting | Non-interactive pipelines with explicit allow lists |
| `bypassPermissions` | Skips permission checks entirely | Only isolated, disposable containers or VMs |

Availability of some modes depends on plan and settings; admins can disable modes centrally.

## Hooks

Hooks run commands (or prompts and other handlers) on lifecycle events. Common events:

| Event | Fires | Typical use |
|---|---|---|
| `PreToolUse` | Before a tool call | Block or modify dangerous calls; enforce paths |
| `PostToolUse` | After a tool call | Format code, run linters, redact output, audit |
| `UserPromptSubmit` | When a prompt is submitted | Add context, block sensitive prompts |
| `PermissionRequest` | When a permission dialog would appear | Auto-approve or deny by policy |
| `Stop` / `SubagentStop` | When Claude or a subagent finishes | Verify tests passed; force continuation |
| `SessionStart` / `SessionEnd` | Session boundaries | Load context; clean up |
| `PreCompact` | Before compaction | Preserve key context |
| `Notification` | When Claude notifies | Alerts |

Exit code semantics for command hooks: **0** means success (some events add stdout to context); **2** means a **blocking** error, where stderr is fed back to Claude and the action is prevented (for `PreToolUse`, the tool call is blocked); other codes are non-blocking errors. Hooks can also return structured JSON decisions. Hooks run with the user's permissions, so review them like code.

## Plugins and marketplaces

A **plugin** bundles: slash commands, subagents, Skills, hooks and MCP server configuration (and other extension types), described by a plugin manifest. A **marketplace** is a catalogue (for example a git repository with a marketplace manifest) from which users install and update plugins.

Scaling a workflow proven on one team:

1. Package it as a plugin (commands, Skills, subagents, hooks, MCP config).
2. Publish it in an internal marketplace with versioning.
3. Use managed settings to allow only approved marketplaces, enable required plugins, and enforce safety controls centrally.
4. Leave preferences (styles, optional commands) to teams.

## Sandboxing

Claude Code can sandbox its bash tool with filesystem and network isolation (restricting writes to the workspace and network access to allowed domains), reducing permission prompts while containing damage from mistakes or prompt injection. For fully unattended runs, use containers or dev containers in addition.

## CI/CD and GitHub Actions

- Run headless (`claude -p`) with explicit tool allow lists and a non-interactive permission posture.
- Use structured JSON output for machine-readable results.
- Official GitHub Actions integration supports PR review, mention-triggered tasks and automation.
- Scope credentials to the job (read-only tokens for review jobs); never expose production secrets.

## Monitoring and cost control

- **OpenTelemetry** export of metrics and events (sessions, tokens, cost, tool decisions, lines changed) to your observability stack.
- Usage analytics and spend limits for organisations; per-user or per-team budgets.
- Model defaults and restrictions in settings (smaller models for routine tasks).
- Track adoption and quality metrics, not only cost.

## Accountability for AI-generated code

- A **human author** reviews and approves every change; the person who merges owns it.
- Same gates as human code: PR review, tests, CI, security scanning, branch protection.
- AI review (for example an automated reviewer) **complements** human review; it does not replace it, and a model should not be the sole reviewer of its own output.
- Shared standards live in version-controlled configuration (CLAUDE.md, `.claude/settings.json`, hooks), so every developer's Claude follows the same rules.
- Traceability: commits and PRs indicate AI assistance where policy requires.

## Key terms

- **Managed settings**: organisation-enforced configuration with top precedence.
- **Permission mode**: overall approval posture for tool use.
- **Blocking hook**: a hook that exits with code 2 to stop an action.
- **Plugin / marketplace**: bundle of extensions and its distribution catalogue.
- **Sandboxed bash**: filesystem and network isolation for shell commands.

## Check yourself

- **Q:** A security team requires that no team can disable the hook that blocks commands touching production credentials. Where does it go? **A:** In managed settings (optionally with only managed hooks allowed).
- **Q:** Which permission mode suits a CI job that should run only pre-approved tools without prompts? **A:** `dontAsk` with explicit allow rules (or a tightly scoped allow list in headless mode).
- **Q:** What does exit code 2 from a PreToolUse hook do? **A:** Blocks the tool call and feeds stderr back to Claude.
- **Q:** What control preserves human ownership of AI-generated code? **A:** Mandatory human review and approval of every change through the normal PR process, with shared standards in version-controlled config.
