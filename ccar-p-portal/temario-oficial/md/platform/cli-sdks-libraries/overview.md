# SDKs, CLI, and libraries

Source: https://platform.claude.com/docs/en/cli-sdks-libraries/overview.md

> SDKs, CLI, and libraries

```yaml
title: SDKs, CLI, and libraries
url: https://platform.claude.com/docs/en/cli-sdks-libraries/overview
description: "Official tools for building with the Claude API: client SDKs in seven languages, the ant CLI, the Terraform provider, and framework-specific libraries."
```

Anthropic provides four kinds of official tooling for building with the Claude API:

* **CLI:** The `ant` command-line tool for shell scripting and interactive use.
* **Client SDKs:** General-purpose Messages API clients for Python, TypeScript, C#, Go, Java, PHP, and Ruby. They also cover [Claude Managed Agents](https://platform.claude.com/docs/en/managed-agents/overview) and most of the [Admin API](https://platform.claude.com/docs/en/manage-claude/admin-api). Each SDK provides idiomatic interfaces, type safety, and built-in support for streaming, retries, error handling, and [OpenTelemetry tracing](https://platform.claude.com/docs/en/manage-claude/opentelemetry/sdk).
* **Terraform provider:** The `anthropics/anthropic` [Terraform provider](https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/terraform) for managing Claude Platform resources, such as workspaces and agents, as code.
* **Libraries and integrations:** Packages and compatibility layers that expose Claude inside another framework’s API surface rather than the Messages API directly.

<div class="callout c-info">

  For the full API specification, see the [API reference](https://platform.claude.com/docs/en/api/overview).

</div>

## CLI and Terraform

<div class="x-cardgroup">

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart">ant CLI</a></p>

Shell scripting, typed flags, response transforms

</div>

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/terraform">Terraform</a></p>

Declarative management of Claude Platform resources

</div>

</div>

## Client SDKs

<div class="x-cardgroup">

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/python">Python</a></p>

Sync and async clients, Pydantic models

</div>

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/typescript">TypeScript</a></p>

Node.js, Deno, Bun, and browser support

</div>

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/csharp">C#</a></p>

.NET Standard 2.0+, IChatClient integration

</div>

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/go">Go</a></p>

Context-based cancellation, functional options

</div>

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/java">Java</a></p>

Builder pattern, CompletableFuture async

</div>

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/php">PHP</a></p>

Value objects, builder pattern

</div>

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/ruby">Ruby</a></p>

Sorbet types, streaming helpers

</div>

</div>

Each major version of a client SDK sends one [API version](https://platform.claude.com/docs/en/api/versioning) by default. To move to a new API version, upgrade to a new major version. For `2026-10-21`, see [Switch to 2026-10-21](https://platform.claude.com/docs/en/api/migration-2026-10-21#upgrade).

## Latest versions

| Tool | Latest version | Package |
| ----- | ----- | ----- |
| ant CLI | `2.17.0` | [`github.com/anthropics/anthropic-cli`](https://github.com/anthropics/anthropic-cli/releases) |
| Python | `2.18.0` | [`anthropic` on PyPI](https://pypi.org/project/anthropic/) |
| TypeScript | `1.18.0` | [`@anthropic-ai/sdk`](https://www.npmjs.com/package/@anthropic-ai/sdk) |
| C# | `13.18.0` | [`Anthropic`](https://www.nuget.org/packages/Anthropic) |
| Go | `2.19.0` | [`github.com/anthropics/anthropic-sdk-go/v2`](https://pkg.go.dev/github.com/anthropics/anthropic-sdk-go/v2) |
| Java | `3.18.0` | [`com.anthropic:anthropic-java`](https://central.sonatype.com/artifact/com.anthropic/anthropic-java) |
| PHP | `1.18.0` | [`anthropic-ai/sdk`](https://packagist.org/packages/anthropic-ai/sdk) |
| Ruby | `2.18.0` | [`anthropic` on RubyGems](https://rubygems.org/gems/anthropic) |

The same versions are available as JSON at `https://platform.claude.com/docs/sdk-versions.json`.

## Libraries and integrations

Libraries and integrations expose Claude through another framework’s API surface. They are not general-purpose Messages API clients.

<div class="x-cardgroup">

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/cli-sdks-libraries/libraries/apple-foundation-models">Apple Foundation Models</a></p>

Swift package for Apple’s `LanguageModelSession` API

</div>

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/cli-sdks-libraries/libraries/openai-sdk">OpenAI SDK compatibility</a></p>

Use Claude through the OpenAI SDK surface

</div>

</div>

## Building agents or using Claude Code?

The CLI, client SDKs, and libraries are for calling the Claude API yourself. You send each request and handle each response. Claude Code, the Claude Agent SDK, and Claude Managed Agents work at a higher level, providing the agent loop, tool execution, and runtime.

<div class="x-cardgroup">

<div class="x-card"><p class="x-label"><a href="https://code.claude.com/docs/en/overview">Claude Code</a></p>

Agentic coding tool for delegating coding tasks to Claude

</div>

<div class="x-card"><p class="x-label"><a href="https://code.claude.com/docs/en/agent-sdk/overview">Claude Agent SDK</a></p>

Build agents that run in a process you operate

</div>

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/managed-agents/overview">Claude Managed Agents</a></p>

Run agents in Anthropic’s managed infrastructure

</div>

</div>


