# Get started with Claude

Source: https://platform.claude.com/docs/en/get-started.md

> Get started with Claude

```yaml
title: Get started with Claude
url: https://platform.claude.com/docs/en/get-started
description: Make your first call to the Claude API from your terminal or your own code.
```

By the end of this quickstart, you’ll have sent Claude a question and gotten its answer. You create a Claude Console account and sign in with the `ant` CLI or create an API key. Then, you make one request with cURL, the `ant` CLI, or a short program in Python, TypeScript, C#, Go, Java, PHP, or Ruby.

## Before you begin

<div class="x-steps">

<div class="x-step"><p class="x-label">Create a Claude Console account</p>

[Sign up](https://platform.claude.com/) for a Claude Console account, or sign in to the one you have.

</div>

<div class="x-step"><p class="x-label">Choose how to authenticate</p>

Signing in with the CLI is recommended for local development.

For code that runs in CI or on a server with an identity provider, set up [Workload Identity Federation](https://platform.claude.com/docs/en/manage-claude/workload-identity-federation) instead. For other ways to authenticate, see [Authentication](https://platform.claude.com/docs/en/manage-claude/authentication).

Follow the steps for one of the following options.

</div>

</div>

**CLI**

<div class="x-steps">

<div class="x-step"><p class="x-label">Install the CLI</p>

<div class="x-tabs">

<div class="x-tab"><p class="x-label">Homebrew (macOS)</p>

```bash
brew install anthropics/tap/ant
```

</div>

<div class="x-tab"><p class="x-label">curl (Linux/WSL)</p>

For Linux environments, download the release binary directly.

```bash
VERSION=2.17.0
OS=$(uname -s | tr '[:upper:]' '[:lower:]')
case $(uname -m) in
  x86_64) ARCH=amd64 ;;
  aarch64) ARCH=arm64 ;;
esac
curl -fsSL "https://github.com/anthropics/anthropic-cli/releases/download/v${VERSION}/ant_${VERSION}_${OS}_${ARCH}.tar.gz" \
  | sudo tar -xz -C /usr/local/bin ant
```

You can find all releases on the [GitHub releases page](https://github.com/anthropics/anthropic-cli/releases).

</div>

<div class="x-tab"><p class="x-label">go install</p>

You can also install the CLI from source with `go install`, which requires Go 1.26.10 or later.

```bash
go install github.com/anthropics/anthropic-cli/v2/cmd/ant@latest
```

`go install` places the binary in `$(go env GOPATH)/bin`. Add that directory to your `PATH` if it isn’t already there:

```bash
export PATH="$PATH:$(go env GOPATH)/bin"
```

</div>

</div>

On Windows, you can install the CLI inside [Windows Subsystem for Linux (WSL)](https://learn.microsoft.com/windows/wsl/install) with the Linux steps. If you sign in with the CLI inside WSL, also run your code there so that it finds your sign-in.

</div>

<div class="x-step"><p class="x-label">Sign in</p>

```bash CLI
ant auth login
```

Your browser opens. The first time you sign in, select an organization if you belong to more than one, and then a workspace.

After you sign in, the SDK and the CLI use your credentials automatically unless `ANTHROPIC_API_KEY` is set (see [Which credential is used](https://platform.claude.com/docs/en/manage-claude/authentication#which-credential-is-used)).

</div>

</div>

**API key**

<div class="x-steps">

<div class="x-step"><p class="x-label">Create an API key</p>

Create an API key by following the steps in [Get your Claude API key](https://platform.claude.com/docs/en/get-api-key#create-an-api-key).

</div>

<div class="x-step"><p class="x-label">Set the environment variable</p>

Set the key as an environment variable for your current shell session:

```bash
export ANTHROPIC_API_KEY="sk-ant-..."
```

The SDK and the CLI read `ANTHROPIC_API_KEY` automatically. To set it for every new shell or on Windows, see [API key](https://platform.claude.com/docs/en/cli-sdks-libraries/cli/authentication#api-key) on the CLI authentication options page.

</div>

</div>

## Call the API

<div class="x-tabs">

<div class="x-tab"><p class="x-label">cURL</p>

<div class="x-steps">

<div class="x-step"><p class="x-label">Make your first API call</p>

**CLI**

Send a `POST` request to the Messages API, with [the access token from your CLI sign-in](https://platform.claude.com/docs/en/cli-sdks-libraries/cli/scripting#authenticate-curl-requests-with-cli-credentials) as a bearer token:

```bash cURL
curl https://api.anthropic.com/v1/messages \
  -H "content-type: application/json" \
  -H "Authorization: Bearer $(ant auth print-credentials --access-token)" \
  -H "anthropic-version: 2026-10-21" \
  -d '{
    "model": "claude-opus-5-5",
    "max_tokens": 1000,
    "messages": [
      {
        "role": "user",
        "content": "What should I search for to find the latest developments in renewable energy?"
      }
    ]
  }'
```

**API key**

Send a `POST` request to the Messages API:

```bash cURL
curl https://api.anthropic.com/v1/messages \
  -H "content-type: application/json" \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "anthropic-version: 2026-10-21" \
  -d '{
    "model": "claude-opus-5-5",
    "max_tokens": 1000,
    "messages": [
      {
        "role": "user",
        "content": "What should I search for to find the latest developments in renewable energy?"
      }
    ]
  }'
```

Claude returns a JSON response containing the assistant’s message:

```json Output
{
  "model": "claude-opus-5-5",
  "id": "msg_013mHbppMPd2PrVJzGMZPt2D",
  "type": "message",
  "role": "assistant",
  "content": [
    {
      "type": "text",
      "text": "Here are some effective search strategies to find the latest developments in renewable energy:\n\n## General Search Terms\n- \"Renewable energy news 2025\"\n- ..."
    }
  ],
  "stop_reason": "end_turn",
  "stop_sequence": null,
  "stop_details": null,
  "usage": {
    "input_tokens": 21,
    "output_tokens": 305
  }
}
```

</div>

</div>

</div>

<div class="x-tab"><p class="x-label">CLI</p>

<div class="x-steps">

<div class="x-step"><p class="x-label">Make your first API call</p>

**API key**

If you chose API key earlier, install the CLI first:

<div class="x-tabs">

<div class="x-tab"><p class="x-label">Homebrew (macOS)</p>

```bash
brew install anthropics/tap/ant
```

</div>

<div class="x-tab"><p class="x-label">curl (Linux/WSL)</p>

For Linux environments, download the release binary directly.

```bash
VERSION=2.17.0
OS=$(uname -s | tr '[:upper:]' '[:lower:]')
case $(uname -m) in
  x86_64) ARCH=amd64 ;;
  aarch64) ARCH=arm64 ;;
esac
curl -fsSL "https://github.com/anthropics/anthropic-cli/releases/download/v${VERSION}/ant_${VERSION}_${OS}_${ARCH}.tar.gz" \
  | sudo tar -xz -C /usr/local/bin ant
```

You can find all releases on the [GitHub releases page](https://github.com/anthropics/anthropic-cli/releases).

</div>

<div class="x-tab"><p class="x-label">go install</p>

You can also install the CLI from source with `go install`, which requires Go 1.26.10 or later.

```bash
go install github.com/anthropics/anthropic-cli/v2/cmd/ant@latest
```

`go install` places the binary in `$(go env GOPATH)/bin`. Add that directory to your `PATH` if it isn’t already there:

```bash
export PATH="$PATH:$(go env GOPATH)/bin"
```

</div>

</div>

On Windows, you can install the CLI inside [Windows Subsystem for Linux (WSL)](https://learn.microsoft.com/windows/wsl/install) with the Linux steps. If you sign in with the CLI inside WSL, also run your code there so that it finds your sign-in.

Run `ant messages create` from your terminal:

```bash CLI
ant messages create \
  --model claude-opus-5-5 \
  --max-tokens 1000 \
  --message '{
    role: user,
    content: "What should I search for to find the latest developments in renewable energy?"
  }'
```

The CLI prints the JSON response:

```json Output
{
  "model": "claude-opus-5-5",
  "id": "msg_01N1ycuCkM5Mzd7WhTU4fwST",
  "type": "message",
  "role": "assistant",
  "content": [
    {
      "type": "text",
      "text": "Here are some effective search strategies to find the latest developments in renewable energy:\n\n## General Search Terms\n- \"Renewable energy news 2025\"\n- ..."
    }
  ],
  "stop_reason": "end_turn",
  "stop_sequence": null,
  "stop_details": null,
  "usage": { "input_tokens": 21, "output_tokens": 305 }
}
```

</div>

</div>

</div>

<div class="x-tab"><p class="x-label">Python</p>

<div class="x-steps">

<div class="x-step"><p class="x-label">Create a project and install the SDK</p>

```bash
mkdir claude-quickstart && cd claude-quickstart
python3 -m venv .venv && source .venv/bin/activate
pip install anthropic
```

</div>

<div class="x-step"><p class="x-label">Create your code</p>

Create a file called `quickstart.py`:

```python Python
import anthropic

client = anthropic.Anthropic()

message = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1000,
    messages=[
        {
            "role": "user",
            "content": "What should I search for to find the latest developments in renewable energy?",
        }
    ],
)

for block in message.content:
    if block.type == "text":
        print(block.text)
```

</div>

<div class="x-step"><p class="x-label">Run your code</p>

```bash
python quickstart.py
```

```text Output wrap
Here are some effective search strategies to find the latest developments in renewable energy:

## General Search Terms
- "Renewable energy news 2025"
- ...
```

</div>

</div>

</div>

<div class="x-tab"><p class="x-label">TypeScript</p>

<div class="x-steps">

<div class="x-step"><p class="x-label">Create a project and install the SDK</p>

```bash
mkdir claude-quickstart && cd claude-quickstart
npm init -y
npm pkg set type=module
npm install @anthropic-ai/sdk
```

</div>

<div class="x-step"><p class="x-label">Create your code</p>

Create a file called `quickstart.ts`:

```typescript TypeScript
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const message = await client.messages.create({
  model: "claude-opus-5-5",
  max_tokens: 1000,
  messages: [
    {
      role: "user",
      content: "What should I search for to find the latest developments in renewable energy?"
    }
  ]
});

for (const block of message.content) {
  if (block.type === "text") {
    console.log(block.text);
  }
}
```

</div>

<div class="x-step"><p class="x-label">Run your code</p>

```bash
npx tsx quickstart.ts
```

```text Output wrap
Here are some effective search strategies to find the latest developments in renewable energy:

## General Search Terms
- "Renewable energy news 2025"
- ...
```

</div>

</div>

</div>

<div class="x-tab"><p class="x-label">C#</p>

<div class="x-steps">

<div class="x-step"><p class="x-label">Create a project and install the SDK</p>

Create a new console project and add the Anthropic package:

```bash
dotnet new console -n ClaudeQuickstart
cd ClaudeQuickstart
dotnet add package Anthropic
```

</div>

<div class="x-step"><p class="x-label">Create your code</p>

Replace the contents of `Program.cs`:

```csharp C#
using Anthropic;
using Anthropic.Models.Messages;

var client = new AnthropicClient();

var message = await client.Messages.Create(new MessageCreateParams
{
    Model = Model.ClaudeOpus5_5,
    MaxTokens = 1000,
    Messages =
    [
        new UserMessageParam
        {
            Content = "What should I search for to find the latest developments in renewable energy?",
        },
    ],
});

foreach (var block in message.Content)
{
    if (block.TryPickText(out var textBlock))
    {
        Console.WriteLine(textBlock.Text);
    }
}
```

</div>

<div class="x-step"><p class="x-label">Run your code</p>

```bash
dotnet run
```

```text Output wrap
Here are some effective search strategies to find the latest developments in renewable energy:

## General Search Terms
- "Renewable energy news 2025"
- ...
```

</div>

</div>

</div>

<div class="x-tab"><p class="x-label">Go</p>

<div class="x-steps">

<div class="x-step"><p class="x-label">Create a project and install the SDK</p>

Create a new module and add the Anthropic SDK:

```bash
mkdir claude-quickstart && cd claude-quickstart
go mod init claude-quickstart
go get github.com/anthropics/anthropic-sdk-go/v2
```

</div>

<div class="x-step"><p class="x-label">Create your code</p>

Create a file called `main.go`:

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

	message, err := client.Messages.New(context.Background(), anthropic.MessageNewParams{
		Model:     anthropic.ModelClaudeOpus5_5,
		MaxTokens: 1000,
		Messages: []anthropic.MessageParam{
			anthropic.NewUserMessage(anthropic.NewTextBlock("What should I search for to find the latest developments in renewable energy?")),
		},
	})
	if err != nil {
		log.Fatal(err)
	}

	for _, block := range message.Content {
		if textBlock, ok := block.AsAny().(anthropic.TextBlock); ok {
			fmt.Println(textBlock.Text)
		}
	}
}
```

</div>

<div class="x-step"><p class="x-label">Run your code</p>

```bash
go run .
```

```text Output wrap
Here are some effective search strategies to find the latest developments in renewable energy:

## General Search Terms
- "Renewable energy news 2025"
- ...
```

</div>

</div>

</div>

<div class="x-tab"><p class="x-label">Java</p>

<div class="x-steps">

<div class="x-step"><p class="x-label">Set up your project</p>

You need a JDK (25 or later) and either [Gradle](https://gradle.org/install/) or [Maven](https://maven.apache.org/install.html) on your `PATH`. Create a directory for your project with a Java source directory inside it:

```bash
mkdir -p claude-quickstart/src/main/java && cd claude-quickstart
```

Then add a build file. Find the current SDK version on [Maven Central](https://central.sonatype.com/artifact/com.anthropic/anthropic-java).

<div class="x-tabs">

<div class="x-tab"><p class="x-label">Gradle</p>

Save this as `build.gradle.kts`:

```kotlin
plugins {
    application
}

repositories {
    mavenCentral()
}

java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(25)
    }
}

dependencies {
    implementation("com.anthropic:anthropic-java:3.18.0")
}

application {
    mainClass = "QuickStart"
}
```

</div>

<div class="x-tab"><p class="x-label">Maven</p>

Save this as `pom.xml`:

```xml
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>quickstart</artifactId>
  <version>1.0-SNAPSHOT</version>
  <properties>
    <maven.compiler.release>25</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>
  <dependencies>
    <dependency>
      <groupId>com.anthropic</groupId>
      <artifactId>anthropic-java</artifactId>
      <version>3.18.0</version>
    </dependency>
  </dependencies>
</project>
```

</div>

</div>

</div>

<div class="x-step"><p class="x-label">Create your code</p>

Save this as `QuickStart.java` in your project’s Java source directory (usually `src/main/java/`):

```java Java
import com.anthropic.client.okhttp.AnthropicOkHttpClient;
import com.anthropic.models.messages.Message;
import com.anthropic.models.messages.MessageCreateParams;
import com.anthropic.models.messages.Model;

static void main() {
    var client = AnthropicOkHttpClient.fromEnv();

    var params = MessageCreateParams.builder()
        .model(Model.CLAUDE_OPUS_5_5)
        .maxTokens(1000)
        .addUserMessage(
            "What should I search for to find the latest developments in renewable energy?"
        )
        .build();

    Message message = client.messages().create(params);
    for (var block : message.content()) {
        block.text().ifPresent(textBlock -> IO.println(textBlock.text()));
    }
}
```

</div>

<div class="x-step"><p class="x-label">Run your code</p>

<div class="x-tabs">

<div class="x-tab"><p class="x-label">Gradle</p>

```bash
gradle run
```

</div>

<div class="x-tab"><p class="x-label">Maven</p>

```bash
mvn compile exec:java -Dexec.mainClass=QuickStart
```

</div>

</div>

```text Output wrap
Here are some effective search strategies to find the latest developments in renewable energy:

## General Search Terms
- "Renewable energy news 2025"
- ...
```

</div>

</div>

</div>

<div class="x-tab"><p class="x-label">PHP</p>

<div class="x-steps">

<div class="x-step"><p class="x-label">Create a project and install the SDK</p>

```bash
mkdir claude-quickstart && cd claude-quickstart
composer require "anthropic-ai/sdk" "guzzlehttp/guzzle:^7"
```

</div>

<div class="x-step"><p class="x-label">Create your code</p>

Create a file called `quickstart.php`:

```php PHP
<?php
require 'vendor/autoload.php';

use Anthropic\Client;
use Anthropic\Messages\Model;
use Anthropic\Messages\TextBlock;

$client = new Client();

$message = $client->messages->create(
    model: Model::CLAUDE_OPUS_5_5,
    maxTokens: 1000,
    messages: [
        [
            'role' => 'user',
            'content' => 'What should I search for to find the latest developments in renewable energy?',
        ],
    ],
);

foreach ($message->content as $block) {
    if ($block instanceof TextBlock) {
        echo $block->text . PHP_EOL;
    }
}
```

</div>

<div class="x-step"><p class="x-label">Run your code</p>

```bash
php quickstart.php
```

```text Output wrap
Here are some effective search strategies to find the latest developments in renewable energy:

## General Search Terms
- "Renewable energy news 2025"
- ...
```

</div>

</div>

</div>

<div class="x-tab"><p class="x-label">Ruby</p>

<div class="x-steps">

<div class="x-step"><p class="x-label">Create a project and install the SDK</p>

```bash
mkdir claude-quickstart && cd claude-quickstart
bundle init
bundle add anthropic
```

</div>

<div class="x-step"><p class="x-label">Create your code</p>

Create a file called `quickstart.rb`:

```ruby Ruby
require "anthropic"

client = Anthropic::Client.new

message = client.messages.create(
  model: Anthropic::Model::CLAUDE_OPUS_5_5,
  max_tokens: 1000,
  messages: [
    {
      role: "user",
      content: "What should I search for to find the latest developments in renewable energy?"
    }
  ]
)

message.content.each do |block|
  puts block.text if block.is_a?(Anthropic::Models::TextBlock)
end
```

</div>

<div class="x-step"><p class="x-label">Run your code</p>

```bash
bundle exec ruby quickstart.rb
```

```text Output wrap
Here are some effective search strategies to find the latest developments in renewable energy:

## General Search Terms
- "Renewable energy news 2025"
- ...
```

</div>

</div>

</div>

</div>

## Next steps

You made your first API call. Next, learn the Messages API patterns you’ll use in every Claude integration.

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/build-with-claude/working-with-messages">Using the Messages API</a></p>

  Learn multi-turn conversations, system prompts, stop reasons, and other core patterns.

</div>

Once you’re comfortable with the basics, explore further:

<div class="x-cardgroup">

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/models/overview">Models overview</a></p>

Compare Claude models by capability and cost.

</div>

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/build-with-claude/overview">Features overview</a></p>

Browse all Claude capabilities: tools, context management, structured outputs, and more.

</div>

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/cli-sdks-libraries/overview">Client SDKs</a></p>

Reference documentation for Python, TypeScript, C#, and other client libraries.

</div>

<div class="x-card"><p class="x-label"><a href="https://platform.claude.com/docs/en/manage-claude/authentication">Authentication</a></p>

Compare CLI sign-in, Workload Identity Federation, App Attest, and API keys.

</div>

</div>


