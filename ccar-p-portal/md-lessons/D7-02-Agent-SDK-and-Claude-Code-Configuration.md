# Skill 7.2: Agent SDK and Claude Code Configuration

**Domain 7: Developer Productivity and Operational Enablement (8% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Configuring the Claude Agent SDK or Claude Code (permission modes such as default, acceptEdits, plan, auto, dontAsk, and bypassPermissions; hooks; subagent definitions; headless or CI operation) to support a team workflow within stated safety and automation guardrails.

**One-minute summary**

- default: asks permission. acceptEdits: auto-approves file edits. plan: read-only planning.
- auto: approves via a safety classifier. dontAsk: denies anything not pre-approved. bypassPermissions: isolated sandboxes only.
- Hooks (PreToolUse, PostToolUse…) enforce rules deterministically; PreToolUse can block.
- Headless (-p) in CI with a tool allowlist and scoped credentials.

> Decision rule: Automate with minimal permissions and deterministic hooks. bypassPermissions only inside an isolated container.

Common traps: bypassPermissions on developer laptops; Relying on CLAUDE.md for a rule a hook should enforce.

## Why it matters

The same agent can be safe or dangerous depending on configuration. A CI job that waits for an approval nobody will give never finishes; a laptop running with every permission bypassed can push to production or read credentials; a reviewer subagent with write access may "fix" the code it was supposed to review. This skill tests whether you can choose the configuration that meets both the automation goal and the safety guardrail stated in the scenario.

## Core concepts

### Permission modes

| Mode | Behavior | Appropriate for |
|---|---|---|
| default | Asks for approval when a tool is used for the first time or is sensitive | Interactive work where a human watches |
| acceptEdits | Auto-approves file edits; other actions (for example shell commands) still follow the rules | Developers who want fewer interruptions without opening shell execution |
| plan | Read-only: explores and proposes a plan, makes no changes | Reviewing an approach before touching files |
| auto | Approvals decided automatically by a safety classifier (check current docs for availability and details) | Long interactive tasks with lower interruption, within guardrails |
| dontAsk | Never prompts; anything not pre-approved by allow rules is denied | CI and other unattended runs with an explicit allowlist |
| bypassPermissions | Skips permission checks entirely | Only isolated, disposable sandboxes or containers with no real credentials |

Managed settings can disable bypass mode for the whole organization (check current docs for the setting name).

### Permission rules

Settings contain `permissions` with **allow**, **ask** and **deny** lists. Rules target tools and patterns, for example allowing `Bash(npm run test:*)`, asking for `Bash(git push:*)` and denying `Read(./.env)`. Deny rules win over allow rules. A good CI configuration is an explicit allowlist (edit files, run lint and tests) with everything else denied.

### Hooks: deterministic enforcement

Hooks run your own commands on lifecycle events:

| Event | Typical use |
|---|---|
| PreToolUse | Inspect a pending tool call and **block** it deterministically (for example rm -rf, force push, writes to production paths) |
| PostToolUse | Run formatters, linters or tests after edits; log actions |
| UserPromptSubmit | Validate or enrich prompts; block prompts containing secrets |
| Stop / SubagentStop | Check completion criteria, record results |
| SessionStart | Load context, check environment |
| Notification, PreCompact, SessionEnd | Alerts, housekeeping (check current docs) |

A PreToolUse hook can deny a call (for example by exiting with a blocking code or returning a deny decision), and the model cannot talk its way around it. That is the difference between a hook and a CLAUDE.md instruction.

### Subagent definitions

A subagent has its own system prompt, its own **tool list**, optionally its own model, and an **isolated context window**; the orchestrator sees only what it returns. Least privilege is applied in the definition: a code-review subagent gets read-only tools (Read, Grep, Glob), not Write or Bash. If a subagent inherits all tools, a prompt instruction "do not modify files" is not a control.

```
---
name: security-reviewer
description: Reviews diffs for security issues. Read-only.
tools: Read, Grep, Glob
model: sonnet
---
You review code for injection, secrets and authz flaws.
Report findings as a list with file, line and severity.
```

### Headless and CI operation

`claude -p "prompt"` runs non-interactively. Useful options include an output format (text, json, stream-json), the allowed tools, the permission mode and a maximum number of turns (check current docs for exact flags). In CI:

- Run in an **ephemeral container** with a minimal, scoped credential (for example a token that can comment on PRs but not push to protected branches).
- Use an **allowlist** and a mode that never waits for approval.
- Keep secrets out of reach with deny rules; do not mount production credentials.
- Use the official GitHub Actions integration or your CI runner; outputs (comments, patches) go through normal review.

### Agent SDK specifics

The Claude Agent SDK exposes the same building blocks programmatically: allowed tools, permission mode, a permission callback to approve or deny each tool call in code, hooks, subagent definitions and MCP servers. Whether filesystem settings and CLAUDE.md are loaded depends on configuration (check current docs). For production agents, prefer explicit configuration in code over implicit local files.

### Choosing for the scenario

- Developers complain about constant approvals: acceptEdits plus a PreToolUse hook that blocks destructive commands.
- Tech lead wants to approve the approach first: plan mode, approve, then switch to acceptEdits or default.
- CI must never block and may only edit files and run lint/tests: headless with dontAsk and an explicit allowlist.
- Reviewer subagent modified code: restrict its tools to read-only.

## How the exam frames it

Stems describe a team workflow with an automation goal and a guardrail, sometimes with a settings or subagent excerpt. You choose the configuration. Distractors: default mode in CI (blocks forever), bypassPermissions on a shared runner or laptop, plan mode for a task that must edit files, removing deny rules to reduce friction, or a CLAUDE.md line instead of a hook.

## Decision framework

| Goal and guardrail | Configuration |
|---|---|
| Unattended, limited actions | Headless, dontAsk, explicit allow rules, scoped credentials |
| Fewer interruptions, no destructive commands | acceptEdits + PreToolUse blocking hook |
| Review approach before changes | plan, then acceptEdits/default |
| Fully autonomous experimentation | bypassPermissions only inside an isolated container without real secrets |
| Reviewer must not change code | Subagent with read-only tools |
| Rule must hold even if the model disagrees | Hook or deny rule, not instructions |

## Worked example

```
CI step (proposed)
  run: claude -p "Fix lint errors in this PR" --permission-mode default
  env: ANTHROPIC_API_KEY, DEPLOY_TOKEN (prod), GITHUB_TOKEN (write)
Requirements: never block; only edit files and run lint/tests.
```

**Step 1 - Check automation.** Default mode asks for approval; in CI nobody answers, so the job hangs.

**Step 2 - Check least privilege.** The production deploy token is exposed, and nothing restricts which commands may run.

**Step 3 - Choose.** Headless with dontAsk, allow rules limited to file edits and the lint and test commands, deny rules for secret files, remove the deploy token, and scope the GitHub token to commenting or pushing to the PR branch only.

**Why the alternatives fail.** bypassPermissions on a runner with secrets removes every control. Plan mode cannot edit files. Leaving default mode blocks the pipeline.

## Exam traps

- **bypassPermissions on dev laptops or shared runners** - real credentials plus no checks.
- **Default mode in CI** - waits for approvals that never come.
- **Plan mode for execution** - read-only cannot complete the task.
- **Prompt as guarantee** - "never force push" in CLAUDE.md instead of a hook.
- **Inherited tools** - subagents with more tools than their role needs.
- **Reactive fixes** - auto-reverting changes after the fact instead of removing the capability.
- **Removing deny rules for speed** - trades a small convenience for real risk.

## Key terms

- **Permission mode**: the policy that decides whether tool calls are asked, auto-approved or denied.
- **Allow / ask / deny rules**: pattern-based permissions; deny takes precedence.
- **Hook**: a deterministic command run on a lifecycle event; PreToolUse can block a tool call.
- **Subagent**: a specialized agent with its own prompt, tools, model and isolated context.
- **Headless mode**: non-interactive execution (`claude -p`) for scripts and CI.
- **Ephemeral container**: a disposable, isolated environment destroyed after the run.

## Check yourself

- **Q:** CI must never block and only edit files and run lint/tests. Configuration? **A:** Headless with dontAsk and allow rules limited to edits and those commands, with scoped credentials.
- **Q:** Developers want fewer prompts but rm -rf and force push must be impossible. **A:** acceptEdits plus a PreToolUse hook that blocks those commands.
- **Q:** When is bypassPermissions acceptable? **A:** Only in an isolated, disposable sandbox or container without real credentials.
- **Q:** A review subagent edited the code it reviewed. Fix? **A:** Define it with read-only tools (Read, Grep, Glob).
