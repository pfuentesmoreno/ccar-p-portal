# Domain 7: Developer Productivity and Operational Enablement (8%)

Claude Code and the Agent SDK at organization scale: plugins, marketplaces, managed settings, permission modes, hooks, CI and accountability for generated code.

## Domain overview

### What this domain covers

Domain 7, **Developer Productivity and Operational Enablement**, weighs **8%** of the scored items, about **5 of the 60 scored items**. It is the domain where the exam checks that you can take Claude Code and the Claude Agent SDK from one enthusiastic team to a whole organization **safely**: packaged, versioned, centrally governed where it matters, and with humans still accountable for the code that ships.

### Skills at a glance

| Skill | Typical scenario | What wins |
|---|---|---|
| Packaging and Distributing Claude Code Workflows | A workflow proven on one team must reach 40 teams, including unattended nightly jobs | A plugin in an internal marketplace, with mandatory controls in managed settings |
| Agent SDK and Claude Code Configuration | CI pipeline, developer laptops, subagents, hooks, permission modes | Least privilege: right permission mode, allow/deny rules, deterministic hooks, scoped subagent tools |
| Accountability for AI-Generated Code | AI-written PRs approved by AI reviewers; nobody owns an incident | A named human approver who understands the change, with AI review as support |

### How items are framed

Expect configuration artifacts: a `settings.json` excerpt, a hook definition, a subagent definition, a CI step running `claude -p`, or a description of a review process. The question asks which configuration satisfies stated safety and automation guardrails, which control should be central, or which control preserves human ownership.

### Mindset

Treat Claude Code like any other powerful automation in a regulated engineering organization. **Safety controls are enforced centrally and deterministically; preferences are left to teams.** Instructions in `CLAUDE.md` guide behavior but do not enforce anything. Permissions, hooks and managed settings enforce.

### Rules that win most items

> If a control must hold every time, especially when nobody is watching, it goes into managed settings or a deterministic hook, never only into CLAUDE.md or a prompt.

- Package workflows as **plugins** (commands, subagents, skills, hooks, MCP configuration) and distribute them through a **marketplace** with versions and staged rollout.
- **Managed settings** sit above every other settings level and cannot be overridden by projects or individuals.
- In CI there is no human to approve: use headless mode with an allowlist, and a mode that never waits for approval (for example `dontAsk` with explicit allow rules).
- `bypassPermissions` belongs only in isolated, disposable sandboxes or containers, never on laptops or shared runners with real credentials.
- Subagents get only the tools their role needs; a reviewer gets read-only tools.
- AI review complements human review; it never replaces the accountable human approver.

## Skill 7.1: Packaging and Distributing Claude Code Workflows

**Domain 7: Developer Productivity and Operational Enablement (8% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating how to package and distribute a Claude Code workflow proven on one team across an organization, including plugin contents (skills, hooks, subagents, commands, MCP configuration), marketplace, and managed settings, and deciding which controls are enforced centrally versus left to teams so the workflow stays safe when it runs unattended.

**One-minute summary**

- Plugin: bundles commands, subagents, skills, hooks and MCP servers.
- Marketplace: internal catalog to distribute and version plugins.
- Managed settings: central policy teams cannot override (denied permissions, required hooks, allowed marketplaces).
- Whatever protects unattended runs is enforced centrally; preferences stay with teams.

> Decision rule: Central safety, local convenience. If it must always hold, it goes in managed settings.

Common traps: Leaving mandatory controls to each team; Copying files by hand between repos.

#### Why it matters

A team that gets real value from Claude Code usually builds a bundle of customizations: slash commands for recurring tasks, a security-review subagent, a hook that blocks writes to production paths, and an MCP server for an internal system. Copying these files by hand into 40 repositories produces drift, silently removed controls and no way to roll out fixes. When the same workflow runs **unattended** (nightly jobs, CI), a removed control becomes an incident with nobody watching. This skill tests whether you can industrialize the workflow.

#### Core concepts

#### The building blocks of a Claude Code workflow

| Component | What it is | Where it usually lives |
|---|---|---|
| Slash commands | Reusable prompts invoked as /name | `.claude/commands/` or a plugin |
| Subagents | Specialized agents with their own system prompt, tools, model and isolated context | `.claude/agents/` or a plugin |
| Skills | Packaged capabilities (SKILL.md plus scripts and resources) loaded by progressive disclosure | `.claude/skills/` or a plugin |
| Hooks | Commands that run deterministically on lifecycle events (PreToolUse, PostToolUse, ...) | settings files or a plugin |
| MCP configuration | Connections to MCP servers | `.mcp.json`, settings or a plugin |
| CLAUDE.md | Instructions and conventions loaded as memory | repository, user or enterprise level |

#### Plugins

A **plugin** bundles commands, subagents, skills, hooks and MCP server configuration into one versioned unit with a manifest. Installing the plugin gives a team the whole workflow consistently; updating the plugin updates everyone who installed that version line. (Exact directory layout and manifest fields: check current docs.)

#### Marketplaces

A **marketplace** is a catalog of plugins, for example an internal Git repository listing approved plugins and their versions. Teams add the marketplace and install plugins from it. The organization can publish new versions, maintain changelogs and roll out to a **pilot group** before everyone. Managed settings can restrict which marketplaces and plugins are allowed, which limits supply-chain exposure (check current docs for the exact setting names).

#### Settings levels and precedence

| Level | Typical location | Who controls it |
|---|---|---|
| Managed (enterprise policy) | System-level managed settings file deployed by IT | Organization; cannot be overridden |
| Command-line arguments | Flags for a single session | The person or pipeline launching it |
| Local project | `.claude/settings.local.json` (not committed) | Individual developer |
| Shared project | `.claude/settings.json` (committed) | Team, via code review |
| User | `~/.claude/settings.json` | Individual developer |

Precedence runs from top to bottom: **managed > command line > local project > shared project > user**. A control placed in the shared project file can therefore be overridden by a developer's local file. Only managed settings are guaranteed to apply.

#### Central versus team-level controls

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

#### Change management for shared workflows

Treat the plugin like a product: semantic versions, changelog, pilot rollout, ability to pin a version and roll back. Auto-updating everyone from the main branch propagates regressions to the whole organization at once; per-team forks fragment the standard; freezing forever leaves teams with an obsolete workflow.

#### How the exam frames it

Typical stems: "The platform team wants to extend the workflow to 40 teams, including unattended nightly jobs. How should they distribute it?" or "Which two controls must be enforced centrally?" or "A developer disabled the hook in settings.local.json and a job wrote to production. What prevents a recurrence?". The winner combines a **plugin + marketplace** for distribution with **managed settings** for mandatory controls.

#### Decision framework

| Need | Mechanism |
|---|---|
| Distribute the same workflow to many teams | Plugin in an internal marketplace |
| A control nobody may override | Managed settings |
| A team convention | Shared project settings or CLAUDE.md |
| A personal preference | User or local project settings |
| Deterministic block of an action | PreToolUse hook (enforced centrally if mandatory) |
| Safe rollout of a new version | Versioned release, pilot group, changelog, rollback path |
| Limit third-party code and tools | Managed allowlist of marketplaces and MCP servers |

#### Worked example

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

#### Exam traps

- **Prompt as guarantee** - relying on CLAUDE.md instructions for mandatory controls.
- **Overridable control** - putting a mandatory hook in project or user settings.
- **Controls left to teams** - letting each team decide on secrets access or approved MCP servers.
- **Big-bang rollout** - auto-updating everyone from main.
- **Fork per team** - fragments the standard and multiplies maintenance.
- **Code review of local files** - settings.local.json is not committed, so review never sees it.

#### Key terms

- **Plugin**: a versioned bundle of commands, subagents, skills, hooks and MCP configuration.
- **Marketplace**: a catalog from which plugins are discovered, installed and updated.
- **Managed settings**: organization-level policy at the top of the precedence order; cannot be overridden.
- **Unattended run**: execution with no human available to approve or notice problems (nightly jobs, CI).
- **Staged rollout**: releasing a new version to a pilot group before the whole organization.

#### Check yourself

- **Q:** Where must a hook that protects production live if it must hold for every team and every unattended job? **A:** In managed settings (optionally delivered with the plugin, but enforced centrally).
- **Q:** Name two controls to centralize and one to leave to teams. **A:** Central: secret deny rules, approved MCP servers/marketplaces (also destructive-command hooks). Teams: their own slash commands or commit-message format.
- **Q:** A plugin update broke several teams at once. Which practice prevents it? **A:** Versioned releases with changelog and a pilot group before general rollout.
- **Q:** Why does a hook in .claude/settings.json not guarantee protection? **A:** A developer's settings.local.json has higher precedence and can override it.

## Skill 7.2: Agent SDK and Claude Code Configuration

**Domain 7: Developer Productivity and Operational Enablement (8% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Configuring the Claude Agent SDK or Claude Code (permission modes such as default, acceptEdits, plan, auto, dontAsk, and bypassPermissions; hooks; subagent definitions; headless or CI operation) to support a team workflow within stated safety and automation guardrails.

**One-minute summary**

- default: asks permission. acceptEdits: auto-approves file edits. plan: read-only planning.
- auto: approves via a safety classifier. dontAsk: denies anything not pre-approved. bypassPermissions: isolated sandboxes only.
- Hooks (PreToolUse, PostToolUse…) enforce rules deterministically; PreToolUse can block.
- Headless (-p) in CI with a tool allowlist and scoped credentials.

> Decision rule: Automate with minimal permissions and deterministic hooks. bypassPermissions only inside an isolated container.

Common traps: bypassPermissions on developer laptops; Relying on CLAUDE.md for a rule a hook should enforce.

#### Why it matters

The same agent can be safe or dangerous depending on configuration. A CI job that waits for an approval nobody will give never finishes; a laptop running with every permission bypassed can push to production or read credentials; a reviewer subagent with write access may "fix" the code it was supposed to review. This skill tests whether you can choose the configuration that meets both the automation goal and the safety guardrail stated in the scenario.

#### Core concepts

#### Permission modes

| Mode | Behavior | Appropriate for |
|---|---|---|
| default | Asks for approval when a tool is used for the first time or is sensitive | Interactive work where a human watches |
| acceptEdits | Auto-approves file edits; other actions (for example shell commands) still follow the rules | Developers who want fewer interruptions without opening shell execution |
| plan | Read-only: explores and proposes a plan, makes no changes | Reviewing an approach before touching files |
| auto | Approvals decided automatically by a safety classifier (check current docs for availability and details) | Long interactive tasks with lower interruption, within guardrails |
| dontAsk | Never prompts; anything not pre-approved by allow rules is denied | CI and other unattended runs with an explicit allowlist |
| bypassPermissions | Skips permission checks entirely | Only isolated, disposable sandboxes or containers with no real credentials |

Managed settings can disable bypass mode for the whole organization (check current docs for the setting name).

#### Permission rules

Settings contain `permissions` with **allow**, **ask** and **deny** lists. Rules target tools and patterns, for example allowing `Bash(npm run test:*)`, asking for `Bash(git push:*)` and denying `Read(./.env)`. Deny rules win over allow rules. A good CI configuration is an explicit allowlist (edit files, run lint and tests) with everything else denied.

#### Hooks: deterministic enforcement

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

#### Subagent definitions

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

#### Headless and CI operation

`claude -p "prompt"` runs non-interactively. Useful options include an output format (text, json, stream-json), the allowed tools, the permission mode and a maximum number of turns (check current docs for exact flags). In CI:

- Run in an **ephemeral container** with a minimal, scoped credential (for example a token that can comment on PRs but not push to protected branches).
- Use an **allowlist** and a mode that never waits for approval.
- Keep secrets out of reach with deny rules; do not mount production credentials.
- Use the official GitHub Actions integration or your CI runner; outputs (comments, patches) go through normal review.

#### Agent SDK specifics

The Claude Agent SDK exposes the same building blocks programmatically: allowed tools, permission mode, a permission callback to approve or deny each tool call in code, hooks, subagent definitions and MCP servers. Whether filesystem settings and CLAUDE.md are loaded depends on configuration (check current docs). For production agents, prefer explicit configuration in code over implicit local files.

#### Choosing for the scenario

- Developers complain about constant approvals: acceptEdits plus a PreToolUse hook that blocks destructive commands.
- Tech lead wants to approve the approach first: plan mode, approve, then switch to acceptEdits or default.
- CI must never block and may only edit files and run lint/tests: headless with dontAsk and an explicit allowlist.
- Reviewer subagent modified code: restrict its tools to read-only.

#### How the exam frames it

Stems describe a team workflow with an automation goal and a guardrail, sometimes with a settings or subagent excerpt. You choose the configuration. Distractors: default mode in CI (blocks forever), bypassPermissions on a shared runner or laptop, plan mode for a task that must edit files, removing deny rules to reduce friction, or a CLAUDE.md line instead of a hook.

#### Decision framework

| Goal and guardrail | Configuration |
|---|---|
| Unattended, limited actions | Headless, dontAsk, explicit allow rules, scoped credentials |
| Fewer interruptions, no destructive commands | acceptEdits + PreToolUse blocking hook |
| Review approach before changes | plan, then acceptEdits/default |
| Fully autonomous experimentation | bypassPermissions only inside an isolated container without real secrets |
| Reviewer must not change code | Subagent with read-only tools |
| Rule must hold even if the model disagrees | Hook or deny rule, not instructions |

#### Worked example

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

#### Exam traps

- **bypassPermissions on dev laptops or shared runners** - real credentials plus no checks.
- **Default mode in CI** - waits for approvals that never come.
- **Plan mode for execution** - read-only cannot complete the task.
- **Prompt as guarantee** - "never force push" in CLAUDE.md instead of a hook.
- **Inherited tools** - subagents with more tools than their role needs.
- **Reactive fixes** - auto-reverting changes after the fact instead of removing the capability.
- **Removing deny rules for speed** - trades a small convenience for real risk.

#### Key terms

- **Permission mode**: the policy that decides whether tool calls are asked, auto-approved or denied.
- **Allow / ask / deny rules**: pattern-based permissions; deny takes precedence.
- **Hook**: a deterministic command run on a lifecycle event; PreToolUse can block a tool call.
- **Subagent**: a specialized agent with its own prompt, tools, model and isolated context.
- **Headless mode**: non-interactive execution (`claude -p`) for scripts and CI.
- **Ephemeral container**: a disposable, isolated environment destroyed after the run.

#### Check yourself

- **Q:** CI must never block and only edit files and run lint/tests. Configuration? **A:** Headless with dontAsk and allow rules limited to edits and those commands, with scoped credentials.
- **Q:** Developers want fewer prompts but rm -rf and force push must be impossible. **A:** acceptEdits plus a PreToolUse hook that blocks those commands.
- **Q:** When is bypassPermissions acceptable? **A:** Only in an isolated, disposable sandbox or container without real credentials.
- **Q:** A review subagent edited the code it reviewed. Fix? **A:** Define it with read-only tools (Read, Grep, Glob).

## Skill 7.3: Accountability for AI-Generated Code

**Domain 7: Developer Productivity and Operational Enablement (8% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Analyzing the review and accountability process of a team adopting AI-assisted development, and identifying the control that preserves human ownership of AI-generated code.

**One-minute summary**

- A person reviews and approves every change: they are the accountable author.
- Shared standards in version-controlled config (CLAUDE.md, .claude/settings.json).
- AI review complements but never replaces human review.
- Traceability: PRs, tests and CI required exactly as for human code.

> Decision rule: AI-generated code has a human owner who reviews and approves it.

Common traps: AI reviewing AI as the only control; Process exceptions because the code was generated.

#### Why it matters

AI-assisted development multiplies output. Without the right controls it also dilutes ownership: large diffs accepted without understanding, AI reviewers approving AI authors, and incidents where nobody can say who was responsible for a change. Regulators, auditors and incident reviews all expect a **named human** who understood and approved each change. This skill tests whether you can identify the control that keeps that ownership intact while preserving the productivity gain.

#### Core concepts

#### The accountable human

The person who submits AI-assisted code is its **author** and is responsible for it, exactly as if they had typed it. A second person, ideally a code owner for the affected area, approves it. Neither role can be delegated to a model. AI review tools add value (catching defects, enforcing style, spotting security issues) but are **support**, not the approval gate.

#### Controls that preserve ownership

| Control | What it protects |
|---|---|
| Branch protection requiring approval from a human code owner | No change merges without an accountable person |
| Author explains design and tests in the PR | The author understands what they submit |
| Limits on PR size | Reviews stay effective; 2,000-line diffs get rubber-stamped |
| Unchanged CI gates (tests, security scans) for AI code | No exception path for generated code |
| Shared review standards in version-controlled config (CLAUDE.md, review checklist, settings) | Consistent criteria for humans and AI across teams |
| Provenance in PR metadata (AI-assisted flag, approver identity) retained in version control | Audit evidence of assistance and human approval |

#### Anti-patterns

- **AI reviewing AI as the only gate.** Adding more AI reviewers does not create an accountable human.
- **Auto-merge when tests pass.** Removes the human decision entirely.
- **Removing attribution** so reviewers are "not biased". Destroys the traceability that accountability needs.
- **Exempting generated code** from review because "the model is good".
- **Self-attestation.** A comment such as "reviewed" written by the model is not evidence of human review.
- **Volume KPIs.** Measuring lines generated rewards quantity over quality and ownership.
- **Banning the tool.** Throws away the benefit instead of controlling the risk.

#### Shared standards as code

Conventions belong in version-controlled project configuration so they apply equally to people and to Claude: CLAUDE.md with architecture rules and conventions, a review checklist, shared settings with deny rules. Because they are versioned, changes to the standards are themselves reviewed and auditable.

#### Audit evidence

For regulated environments, evidence must be systematic, centralized and retained: PR metadata recording AI assistance, the identity of the human approver, links to CI results, all kept in the version-control platform. Session transcripts stored on individual laptops are scattered and easy to lose or alter; notification emails do not link a change to an approver.

#### Skills of reviewers

Teams adopting AI assistance should train reviewers to read for intent and edge cases, ask authors to explain non-obvious changes, and reject changes the author cannot explain. Junior developers in particular should not accept diffs they do not understand.

#### How the exam frames it

You read a short description of a team's process and an incident or audit requirement. The question asks for the control that preserves human ownership, or for two controls that scale AI-assisted development responsibly. The winner nearly always involves a **human approver who is accountable** and **reviewable, versioned standards or provenance**. Distractors offer more AI, less review, auto-merge, labels without consequences, or bans.

#### Decision framework

| Situation | Control that wins |
|---|---|
| AI PRs approved by an AI reviewer; incident with no owner | Mandatory approval by a human code owner; AI review as support |
| Huge diffs accepted without understanding | PR size limits, author explains design and tests, human review by someone who understands |
| Inconsistent review criteria across teams | Shared standards in version-controlled config |
| Auditors need proof of assistance and approver | PR metadata with AI-assisted flag and mandatory human approval, retained centrally |
| Pressure to go faster | Keep the gates; reduce friction elsewhere (smaller PRs, better tests) |

#### Worked example

```
Team process after adopting Claude Code
1. Claude writes the change from a ticket
2. AI reviewer bot comments and approves
3. Auto-merge when CI is green
Incident: a pricing bug reached production; post-mortem could not
identify who approved the change.
```

**Step 1 - Find the missing control.** No human is accountable at any step: AI authors, AI approves, automation merges.

**Step 2 - Choose the control.** Branch protection requiring approval from a human code owner for the pricing module, the submitting developer named as author and required to describe design and tests, AI review kept as an assistant, provenance recorded in PR metadata.

**Why the alternatives fail.** A second AI reviewer from a different model still leaves nobody accountable. Banning AI removes the benefit. Labeling PRs "AI-generated" informs but changes nothing. Requiring the top model tier does not replace review.

#### Exam traps

- **AI reviewing AI** - more automated reviewers, still no accountable human.
- **Auto-merge** - removes the human decision.
- **Self-attestation** - the model claiming it reviewed the code.
- **Label without control** - tagging PRs as AI-generated and merging anyway.
- **Bigger model** - quality of the generator does not replace accountability.
- **Ban the tool** - controls the risk by discarding the value.

#### Key terms

- **Code owner**: a person or group designated as responsible for reviewing changes to a part of the codebase.
- **Branch protection**: repository rules that block merges until required checks and approvals pass.
- **Provenance**: recorded information about how a change was produced and who approved it.
- **Accountable author**: the human who submits a change and answers for it, regardless of how it was written.
- **Version-controlled standards**: conventions and rules stored in the repository so they are shared, reviewed and auditable.

#### Check yourself

- **Q:** AI writes PRs and an AI bot approves them. Which control preserves ownership? **A:** Mandatory approval by an accountable human code owner, with AI review as support.
- **Q:** Juniors accept huge AI diffs they do not understand. Control that targets the cause? **A:** Limit PR size and require the author to explain design and tests, reviewed by someone who understands the change.
- **Q:** Auditors want to know, per change, whether AI assisted and who approved. Evidence? **A:** PR metadata with AI-assistance flag and mandatory human approval, retained in version control.
- **Q:** Which two controls scale AI-assisted development responsibly? **A:** Branch protection requiring a human code owner, and shared review standards in version-controlled configuration.
