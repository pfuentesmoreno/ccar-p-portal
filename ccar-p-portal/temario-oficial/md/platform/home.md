# Start building with Claude

Source: https://platform.claude.com/docs/en/home.md

> Build with Claude models through the Messages API or Claude Managed Agents.

```yaml
title: Start building with Claude
url: https://platform.claude.com/docs/en/home
description: Build with Claude models through the Messages API or Claude Managed Agents.
```



<div class="x-other" data-tag="HomePage">

  # Start building with Claude

  Claude Platform gives you programmatic access to the same Claude models used in claude.ai and Claude Code.

<div class="x-other" data-tag="HomeQuickChip">

Quickstart

</div>

<div class="x-other" data-tag="HomeQuickChip">

Get API key

</div>

<div class="x-other" data-tag="HomePrompt">

</div>

<div class="x-other" data-tag="HomePrompt">

</div>

<div class="x-other" data-tag="HomePrompt">

</div>

<div class="x-other" data-tag="HomePrompt">

</div>

  ## Explore Claude models

  If you’re unsure which model to use, start with [Claude Opus 5.5](https://platform.claude.com/docs/en/models/opus-5-5/overview) for most workloads. Use [Claude Fable 5.2](https://platform.claude.com/docs/en/models/fable-5-2/overview) for demanding reasoning and long-horizon agentic work, or when your evals on Claude Opus 5.5 at higher effort still fall short. All current models support text and image input, text output, multilingual capabilities, vision, and tool use.

  * [Claude Fable 5.2](https://platform.claude.com/docs/en/models/fable-5-2/overview) (`claude-fable-5-2`) — Most capable — *For demanding reasoning and long-horizon agentic work* — $8 / input MTok, $40 / output MTok
  * [Claude Opus 5.5](https://platform.claude.com/docs/en/models/opus-5-5/overview) (`claude-opus-5-5`) — Complex projects — *For long-running agentic coding and knowledge work* — $4 / input MTok, $20 / output MTok
  * [Claude Sonnet 5.5](https://platform.claude.com/docs/en/models/sonnet-5-5/overview) (`claude-sonnet-5-5`) — Everyday tasks — *The best combination of speed and intelligence* — $2 / input MTok, $10 / output MTok
  * [Claude Haiku 5.5](https://platform.claude.com/docs/en/models/haiku-5-5/overview) (`claude-haiku-5-5`) — Fastest — *For high-volume, latency-sensitive tasks* — From $0.10 / input MTok, From $0.50 / output MTok

  [Compare models](https://platform.claude.com/docs/en/models/overview)

  ## Choose how you build

  Run your own agent loop on the [Messages API](https://platform.claude.com/docs/en/build-with-claude/working-with-messages), or let [Claude Managed Agents](https://platform.claude.com/docs/en/managed-agents/overview) run the loop, tools, and sandbox for you.

  |  | Messages API | Claude Managed Agents |
  | ----- | ----- | ----- |
  | What it is | Direct access to Claude models | A prebuilt agent harness that runs on managed infrastructure |
  | Best for | Single-turn responses and low-level control | Complex, long-running agents |
  | Agent loop | You write the tool loop | Anthropic runs the tool loop and multiagent orchestration |
  | State | You manage the conversation history | Sessions keep history and files for you |
  | Sandbox | Bring your own | Linux container [hosted by Anthropic](https://platform.claude.com/docs/en/managed-agents/environments), or a [self-hosted sandbox](https://platform.claude.com/docs/en/managed-agents/self-hosted-sandboxes) |

  [Messages API quickstart](https://platform.claude.com/docs/en/get-started), [Managed Agents quickstart](https://platform.claude.com/docs/en/managed-agents/quickstart)

  ## Install an SDK

  Anthropic offers [client SDKs](https://platform.claude.com/docs/en/cli-sdks-libraries/overview) in many popular languages, with built-in streaming, retries, and error handling.

  ### Python

  * [Python SDK docs](https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/python)
  * [PyPI](https://pypi.org/project/anthropic/)

```bash
pip install anthropic
```

```python Python
import anthropic

client = anthropic.Anthropic()
message = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Hello, Claude"}],
)
print(message.content)
```

  ### TypeScript

  * [TypeScript SDK docs](https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/typescript)
  * [npm](https://www.npmjs.com/package/@anthropic-ai/sdk)

```bash
npm install @anthropic-ai/sdk
```

```typescript TypeScript
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();
const message = await client.messages.create({
  model: "claude-opus-5-5",
  max_tokens: 1024,
  messages: [{ role: "user", content: "Hello, Claude" }]
});
console.log(message.content);
```

  ### C\#

  * [C# SDK docs](https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/csharp)
  * [NuGet](https://www.nuget.org/packages/Anthropic)

```bash
dotnet add package Anthropic
```

```csharp C#
using Anthropic;
using Anthropic.Models.Messages;

var client = new AnthropicClient();
var message = await client.Messages.Create(new()
{
    Model = Model.ClaudeOpus5_5,
    MaxTokens = 1024,
    Messages = [new UserMessageParam { Content = "Hello, Claude" }]
});
Console.WriteLine(message);
```

  ### Go

  * [Go SDK docs](https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/go)
  * [pkg.go.dev](https://pkg.go.dev/github.com/anthropics/anthropic-sdk-go/v2)

```bash
go get github.com/anthropics/anthropic-sdk-go/v2
```

```go Go
package main

import (
	"context"
	"fmt"
	"log"

	"github.com/anthropics/anthropic-sdk-go/v2"
)

func main() {
	client := anthropic.NewClient()
	hello := anthropic.NewTextBlock("Hello, Claude")
	params := anthropic.MessageNewParams{
		Model:     anthropic.ModelClaudeOpus5_5,
		MaxTokens: 1024,
		Messages:  []anthropic.MessageParam{anthropic.NewUserMessage(hello)},
	}
	message, err := client.Messages.New(context.TODO(), params)
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(message.Content)
}
```

  ### Java

  * [Java SDK docs](https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/java)
  * [Maven Central](https://central.sonatype.com/artifact/com.anthropic/anthropic-java)

```kotlin
implementation("com.anthropic:anthropic-java:3.18.0")
```

```java Java
import com.anthropic.client.okhttp.AnthropicOkHttpClient;
import com.anthropic.models.messages.MessageCreateParams;
import com.anthropic.models.messages.Model;

static void main() {
    var client = AnthropicOkHttpClient.fromEnv();
    var message = client.messages().create(MessageCreateParams.builder()
        .model(Model.CLAUDE_OPUS_5_5)
        .maxTokens(1024)
        .addUserMessage("Hello, Claude")
        .build());
    IO.println(message.content());
}
```

  ### PHP

  * [PHP SDK docs](https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/php)
  * [Packagist](https://packagist.org/packages/anthropic-ai/sdk)

```bash
composer require "anthropic-ai/sdk" "guzzlehttp/guzzle:^7"
```

```php PHP
<?php

require 'vendor/autoload.php';

use Anthropic\Client;
use Anthropic\Messages\Model;

$client = new Client();
$message = $client->messages->create(
    model: Model::CLAUDE_OPUS_5_5,
    maxTokens: 1024,
    messages: [['role' => 'user', 'content' => 'Hello, Claude']],
);
print_r($message->content);
```

  ### Ruby

  * [Ruby SDK docs](https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/ruby)
  * [RubyGems](https://rubygems.org/gems/anthropic)

```bash
bundle add anthropic
```

```ruby Ruby
require "anthropic"

client = Anthropic::Client.new
message = client.messages.create(
  model: Anthropic::Model::CLAUDE_OPUS_5_5,
  max_tokens: 1024,
  messages: [{ role: "user", content: "Hello, Claude" }]
)
puts(message.content)
```

  ### CLI

  * [CLI docs](https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart)
  * [Releases](https://github.com/anthropics/anthropic-cli/releases)

```bash
brew install anthropics/tap/ant
```

```bash CLI
ant messages create \
  --model claude-opus-5-5 \
  --max-tokens 1024 \
  --message '{role: user, content: "Hello, Claude"}'
```

  ### cURL

  * [API reference](https://platform.claude.com/docs/en/api/overview)

```bash cURL
curl https://api.anthropic.com/v1/messages \
  -H "Authorization: Bearer $(ant auth print-credentials --access-token)" \
  -H "anthropic-version: 2026-10-21" \
  -H "content-type: application/json" \
  -d '{
    "model": "claude-opus-5-5",
    "max_tokens": 1024,
    "messages": [{"role": "user", "content": "Hello, Claude"}]
  }'
```

  ## Explore features

  Connect Claude to your tools and data, and control how it responds. See the [features overview](https://platform.claude.com/docs/en/build-with-claude/overview) for the full list.

<div class="x-other" data-tag="HomeFeatures">

<div class="x-other" data-tag="HomeFeature">

Claude asks to call them; your code runs them and returns the result.

</div>

<div class="x-other" data-tag="HomeFeature">

Constrains Claude’s response to a JSON schema that you give, so the output is valid and parseable.

</div>

<div class="x-other" data-tag="HomeFeature">

Controls how many tokens Claude spends on a response, trading thoroughness for token efficiency.

</div>

<div class="x-other" data-tag="HomeFeature">

Claude can read and analyze images that you send to it.

</div>

<div class="x-other" data-tag="HomeFeature">

Connect Claude to remote MCP servers so it can call their tools, without running your own MCP client.

</div>

<div class="x-other" data-tag="HomeFeature">

</div>

<div class="x-other" data-tag="HomeFeature">

</div>

<div class="x-other" data-tag="HomeFeature">

</div>

<div class="x-other" data-tag="HomeFeature">

</div>

</div>

  ## Use Claude on your cloud

  Keep the account and billing you already have.

  * [Amazon Bedrock](https://platform.claude.com/docs/en/build-with-claude/claude-in-amazon-bedrock): Operated by AWS, inside the AWS security boundary.
  * [Claude Platform on AWS](https://platform.claude.com/docs/en/build-with-claude/claude-platform-on-aws): Operated by Anthropic and billed through AWS Marketplace.
  * [Claude Models on Google Cloud](https://platform.claude.com/docs/en/build-with-claude/claude-models-on-google-cloud/overview): Operated by Anthropic or Google and billed through Google Cloud.
  * [Microsoft Foundry](https://platform.claude.com/docs/en/build-with-claude/claude-in-microsoft-foundry): Azure-native endpoints, billed through the Azure Marketplace.

  ## Get started

  1. **Make your first API call:** Set up your environment, install an SDK, and send your first message to Claude. [Go to the quickstart](https://platform.claude.com/docs/en/get-started)
  2. **Choose how to authenticate:** Pick a credential by where your code runs. On your own machine, sign in with the CLI. In CI or on a server with an identity provider, use Workload Identity Federation. Use a Developer API key where neither works, such as with a tool that needs a key. [Read the authentication guide](https://platform.claude.com/docs/en/manage-claude/authentication)
  3. **Understand the Messages API:** Learn the core request and response structure, including multi-turn conversations, system prompts, and stop reasons. [Read the Messages API guide](https://platform.claude.com/docs/en/build-with-claude/working-with-messages)
  4. **Choose the right model:** Compare Claude models by capability and cost to pick the best fit for your use case. [See the models overview](https://platform.claude.com/docs/en/models/overview)
  5. **Explore features and tools:** Discover what Claude can do: thinking, web search, file handling, structured outputs, and more. [Browse the features overview](https://platform.claude.com/docs/en/build-with-claude/overview)

  ## What’s new

  * December 8, 2026: [Centralized Management](https://platform.claude.com/docs/en/release-notes/overview#centralized-management) — Centralized Management is out of beta.
  * December 8, 2026: [Compliance API sign-in and security setting activities for each organization](https://platform.claude.com/docs/en/release-notes/overview#compliance-organization-activity-copies) — Compliance API keys restricted to one organization can read more of the Activity Feed.
  * December 8, 2026: [Workload authorization grants in Claude Managed Agents](https://platform.claude.com/docs/en/release-notes/overview#managed-agents-workload-authorization-grants) — We’ve launched workload authorization grants in beta for Claude Managed Agents on the Claude API, as part of agent identity.
  * December 4, 2026: [File checks for Inference hooks](https://platform.claude.com/docs/en/release-notes/overview#inference-hooks-file-checks) — File checks for Inference hooks are in beta for Claude Enterprise organizations.
  * December 3, 2026: [Terraform provider](https://platform.claude.com/docs/en/release-notes/overview#terraform-provider) — We’ve launched the Terraform provider in beta, so you can manage Claude Platform resources as code.

  [Release notes](https://platform.claude.com/docs/en/release-notes/overview)

  ## Additional resources

  * [Claude Cookbook](https://platform.claude.com/cookbook): Code samples and patterns
  * [Starter apps](https://github.com/anthropics/claude-quickstarts): Deployable projects to build on
  * [Courses](https://academy.claude.com/courses): Interactive courses to master Claude
  * [Claude Code](https://code.claude.com/docs): An agentic coding assistant

  ## Next steps

  * [Quickstart](https://platform.claude.com/docs/en/get-started): Make your first API call to Claude.
  * [Features overview](https://platform.claude.com/docs/en/build-with-claude/overview): Explore Claude’s advanced features and capabilities.
  * [API reference](https://platform.claude.com/docs/en/api/overview): Look up endpoints, headers, and rate limits.
  * [Pricing](https://platform.claude.com/docs/en/about-claude/pricing): See prices for models and features.

</div>


