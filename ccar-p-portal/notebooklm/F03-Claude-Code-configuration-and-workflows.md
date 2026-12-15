# Foundations: Claude Code configuration and workflows

Assumed knowledge for the CCAR-P exam (Claude Certified Architect – Foundations scope).


## Why this matters for CCAR-P

Domain 7 (Developer Productivity) asks you to scale Claude Code across an organisation: plugins, managed settings, permission modes, hooks, CI. That presumes fluency with the single-team basics below.

## CLAUDE.md: persistent instructions

Claude Code loads memory files into context at the start of a session. They hold build commands, conventions, architecture notes and rules.

| Level | Location (typical) | Shared with |
|---|---|---|
| Managed (enterprise policy) | System-wide path set by IT | Everyone on the machine; cannot be overridden by users |
| Project | `./CLAUDE.md` or `./.claude/CLAUDE.md` | The team, via version control |
| User | `~/.claude/CLAUDE.md` | Only you, all projects |
| Subdirectory | `CLAUDE.md` inside a folder | Loaded when Claude works in that folder |

- Files higher in the tree and more specific files combine; more specific instructions win when they conflict.
- **Imports**: a CLAUDE.md can pull in other files with `@path/to/file` syntax, keeping the main file short.
- A common mistake: putting team conventions in your user-level file. New teammates never receive them. Team standards belong in the project file, committed.
- Keep it concise and specific. Long, vague memory files waste context on every turn.

### Path-scoped rules

Rules files under `.claude/rules/` can declare glob patterns in frontmatter (for example tests or a specific package) so they load only when Claude touches matching files. Use them for conventions that apply to file types spread across the repo, instead of duplicating subdirectory CLAUDE.md files.

## Commands, skills and subagents

- **Custom slash commands**: Markdown prompt files (project: `.claude/commands/`; user: `~/.claude/commands/`) invoked as `/name`, with arguments. Good for repeatable prompts like a review checklist.
- **Skills**: folders with a `SKILL.md` (name and description in frontmatter) plus optional scripts and resources, in `.claude/skills/`. Claude loads a skill's body only when its description matches the task (progressive disclosure). Frontmatter can restrict tools or run the skill in a forked context to keep verbose output out of the main conversation.
- **Subagents**: Markdown definitions in `.claude/agents/` with a name, description, tool list and optional model. Each runs in its own context window, so exploration or noisy work does not fill the main session; it returns a summary.

## Plan mode versus direct execution

- **Plan mode** is read-only: Claude explores, reads files and proposes a plan without editing. Use it for large or ambiguous changes, architectural decisions, multi-file refactors, or unfamiliar code.
- **Direct execution** suits small, well-specified changes (a one-file bug fix with a clear stack trace).
- A strong pattern: plan first, review the plan, then execute; for big tasks, have an exploration subagent gather context first.

## Permissions

Claude Code asks before acting unless rules say otherwise. Rules in settings files use `allow`, `ask` and `deny` lists with tool patterns (for example allowing a specific test command, denying reads of secret files). **Deny wins** over allow. Permission modes (default, acceptEdits, plan, auto, dontAsk, bypassPermissions) set the overall posture; see the Claude Code at scale lesson.

## Hooks

Hooks are shell commands (or other handlers) configured in settings that run on lifecycle events: before a tool call, after a tool call, when the user submits a prompt, when Claude stops, at session start, and others. They make behaviour **deterministic**: run the formatter after every edit, block edits to protected paths, inject context at session start. A pre-tool hook that exits with the blocking code stops the call and feeds the reason back to Claude.

## Settings files

| File | Scope |
|---|---|
| Managed settings (system path) | Organisation policy; highest precedence |
| `.claude/settings.local.json` | You, this project; not committed |
| `.claude/settings.json` | Team, this project; committed |
| `~/.claude/settings.json` | You, all projects |

Settings hold permissions, hooks, environment variables, model choice and more. Command-line flags override project and user settings but not managed policy.

## Headless mode and CI/CD

`claude -p "prompt"` runs non-interactively: it processes the prompt, prints the result and exits. Use it in pipelines:

```
claude -p "Review the diff in this PR for security issues. Output JSON findings." --output-format json --allowedTools "Read,Grep,Glob"
```

- Use structured output (`--output-format json`, optionally a JSON schema) so the pipeline can parse results and post inline comments.
- Restrict tools to what the job needs and supply credentials scoped to the job.
- Without the print flag, a CI job may hang waiting for interactive input.
- Official GitHub Actions integration runs Claude Code in workflows (respond to mentions, review PRs).

### Automated code review

- Give the reviewer the project's standards (CLAUDE.md) and explicit criteria: what counts as a bug, what to ignore, severity definitions. Vague instructions ("be thorough") produce noisy reviews.
- A model reviewing its own output in the same session is biased toward its earlier reasoning. Use a separate session or instance for review.
- For large PRs, review per file first, then run a cross-file integration pass.
- When re-reviewing after new commits, include previous findings so it reports only new or unresolved issues.

## Key terms

- **CLAUDE.md**: persistent project, user or managed instructions loaded into context.
- **Path-scoped rules**: rules that load only for matching file globs.
- **Skill**: packaged instructions plus resources, loaded on demand.
- **Subagent**: a specialised agent with its own context window.
- **Plan mode**: read-only exploration and planning.
- **Headless mode**: non-interactive `claude -p` for scripts and CI.

## Check yourself

- **Q:** A new developer does not get the team's coding conventions. Likely cause? **A:** The conventions are in someone's user-level CLAUDE.md instead of the committed project CLAUDE.md.
- **Q:** A CI job running Claude Code hangs. What is the usual fix? **A:** Run it headless with `-p` (and non-interactive permissions), so it does not wait for input.
- **Q:** When should you use plan mode? **A:** For large, ambiguous or multi-file changes where you want exploration and a reviewed plan before any edit.
- **Q:** Why review AI-generated code in a separate session? **A:** The generating session is anchored on its own reasoning; an independent instance catches more issues.
