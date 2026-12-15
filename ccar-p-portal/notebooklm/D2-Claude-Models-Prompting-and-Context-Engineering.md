# Domain 2: Claude Models, Prompting, and Context Engineering (13%)

Pick the right model, fix underspecified prompts, apply the right technique and manage tokens, caching, reasoning effort and the context lifecycle.

## Domain overview

### What this domain covers

Domain 2, **Claude Models, Prompting, and Context Engineering**, carries **13%** of the scored items, which is roughly **8 of the 60 scored questions**. It is the domain closest to the model itself: which model tier to run, how to write and fix the instructions it receives, which prompting technique fixes an observed failure, and how to manage what goes into the context window over time and across calls.

The Professional exam does not ask you to recite API parameters. It gives you a **workload profile, a telemetry table, a system prompt excerpt or a usage report**, and asks you to choose the change that satisfies every binding constraint at the lowest cost. Expect artifacts: eval tables by tier, `cache_creation_input_tokens` versus `cache_read_input_tokens`, token composition breakdowns, contradictory system prompts.

### The six skills at a glance

| Skill | What you must be able to do |
|---|---|
| Model Tier Selection | Pick the cheapest tier that meets every latency, cost and quality constraint, and say why each alternative fails |
| System Prompt Diagnosis and Revision | Find the missing specification behind inconsistent output and fix it without over-constraining |
| Prompting Technique Selection | Match zero-shot, few-shot, thinking or structured output to the observed failure pattern |
| Context Composition and Token Economics | Find where tokens go and cut what carries no task-relevant information |
| Cache Breakpoints and Reusable Packaging | Order stable before dynamic content, place breakpoints, package reusable modules as Skills |
| Reasoning Effort and Context Lifecycle | Allocate reasoning effort per step and choose context editing, memory tool or compaction for long-running agents |

### The mindset the exam rewards

- **Constraints first, capability second.** A binding constraint (p95 latency, cost ceiling, quality floor) eliminates options before anything else is weighed.
- **Evidence over habit.** If an eval shows no gain from reasoning, a bigger model or more context, the extra cost is waste.
- **Fix the cause, not the symptom.** Inconsistent output is usually a missing specification, not a model that is too small.
- **Stable before dynamic.** Caching rewards exact, unchanging prefixes; one timestamp in the wrong place destroys it.
- **Right tool for the context problem.** Stale tool results, cross-session memory and a full window are three different problems with three different tools.

> Rule of thumb for this domain: the correct answer is the smallest change that fixes the observed failure while keeping every stated constraint. Answers that default to the flagship model, add more text to the prompt or stuff more into context are usually traps.


## Skill 2.1: Model Tier Selection

**Domain 2: Claude Models, Prompting, and Context Engineering (13% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Selecting the Claude model tier that satisfies all binding latency, cost, and quality constraints for a stated workload profile, and identifying why each rejected alternative fails.

**One-minute summary**

- Haiku: low latency and cost, high volume, bounded tasks (classification, extraction, routing).
- Sonnet: the balanced default for most production workloads and agents.
- Opus: maximum capability for complex reasoning, planning and long tasks.
- Mix tiers per step: a small model to route, a large model only where needed.

> Decision rule: The right tier is the cheapest one that satisfies every binding constraint. Defaulting to the strongest model is junior thinking.

Common traps: Flagship everywhere; Choosing on quality while ignoring p95 latency.

#### Why it matters

Model choice is the single biggest lever on cost and latency in a Claude system. Choosing a tier that is too large multiplies spend and response time for no business benefit; choosing one that is too small silently degrades quality. Architects are expected to choose deliberately, per workload and often per step, and to defend the choice with evidence. The exam treats "use the most capable model everywhere" as a junior reflex.

#### Core concepts

#### The three tiers as a trade-off space

Claude models come in tiers that trade capability against speed and price:

- **Haiku class**: the fastest and cheapest tier. Built for high volume, low latency and well-bounded tasks such as classification, extraction, routing, moderation, short summaries and sub-steps inside larger pipelines.
- **Sonnet class**: the balanced tier. Strong reasoning, coding and agentic capability at moderate cost and latency. It is the common default for production agents, but a default is not a justification.
- **Opus class**: the most capable tier. It is best for complex multi-step reasoning, hard coding and planning, long-horizon agentic work and tasks where quality dominates. It is slower and more expensive per token.

Model versions change over time, so the exam reasons in **tiers and measured results**, not version numbers. Always check current docs for specific model names, context windows, pricing and feature support.

#### Binding constraints eliminate options

A workload profile states constraints such as p95 latency, time-to-first-token (TTFT), cost per request or per month, and a quality floor measured on an eval set. A constraint is **binding** when violating it makes the solution unacceptable. The selection procedure is mechanical:

1. List every binding constraint from the scenario.
2. For each tier, check measured results against each constraint.
3. Eliminate any tier that violates any binding constraint, even by a small margin. "Close to 500 ms" does not meet 500 ms.
4. Among the survivors, choose the cheapest, or the one with the best margin if cost is equal.

Quality above the floor is not a requirement. If Haiku scores 97% against a 95% floor, Opus scoring 98.3% is not a reason to pay several times more.

#### Latency levers and their limits

- **Streaming** delivers tokens as they are generated. It improves perceived responsiveness after the first token, but it does **not** reduce TTFT.
- **Extended thinking** adds reasoning tokens before the answer, which increases TTFT and total latency.
- **Output length** often dominates total latency. Shorter required outputs speed up every tier.
- **Batch API** is asynchronous and cheaper, roughly half the price, but results can take hours. It suits offline workloads and fails any interactive latency requirement.

#### Mixing tiers per step and per segment

Real workloads are heterogeneous. Common patterns:

- **Routing**: a small model classifies the request and sends simple traffic to a cheap tier and complex traffic to a capable one.
- **Per-step tiers in a pipeline**: Haiku extracts or classifies, Opus plans, Haiku formats.
- **Orchestrator and workers**: a capable orchestrator delegates bounded subtasks to cheaper workers.

Any move to a cheaper tier must be validated with a **per-segment eval**. An overall average can hide a segment that falls below its floor.

#### What does not turn a small model into a big one

Few-shot examples, longer prompts or more `max_tokens` can improve formatting and consistency, but they do not give a smaller tier reasoning capability the eval shows it lacks. If the eval says only the top tier reaches the quality floor, the answer is the top tier, made cheaper by other means such as Batch for offline work, prompt caching for repeated context, or shorter outputs.

#### How the exam frames it

Items present a workload profile and often an eval table with accuracy, p95 latency, TTFT and relative cost per tier, plus configurations such as "Sonnet with thinking". You must pick the tier or configuration that satisfies all constraints. Strong distractors include the most accurate option that breaks latency, a configuration that is "close" to the threshold, streaming presented as a fix for TTFT, and Batch presented as a cost fix for an interactive workload. Some items ask why each rejected option fails, so practise naming the violated constraint for every alternative.

#### Decision framework

| Situation | Choose | Why the alternatives fail |
|---|---|---|
| High volume, simple bounded task, strict latency | Haiku class | Larger tiers break latency or cost without a quality requirement for them |
| General production agent, moderate latency, solid reasoning | Sonnet class, validated by eval | Opus is often unnecessary cost; Haiku may miss the quality floor |
| Hard multi-step reasoning where only the top tier passes the eval | Opus class | Prompting does not close a capability gap |
| Top-tier quality needed, latency not binding (overnight) | Opus class through Batch API | Interactive pricing is wasted spend |
| Heterogeneous traffic | Route per segment, each validated by eval | One tier for all either overpays or misses a segment floor |
| TTFT is binding | Smallest passing tier, no thinking | Streaming does not reduce TTFT; thinking increases it |

#### Worked example

A retail bank runs a chat assistant on Opus for every request. Finance wants a 50% cost reduction. Product insists that the quality floors still hold.

```
Segment            Share  Floor   Haiku   Sonnet  Opus
Balance/FAQ        65%    95%     97.4%   98.1%   98.3%
Card disputes      25%    92%     84.0%   93.5%   95.2%
Mortgage planning  10%    90%     71.2%   86.0%   93.1%
p95 latency target: 2.5 s   (Haiku 0.6 s, Sonnet 1.4 s, Opus 2.3 s)
```

Reasoning:

1. Constraints: per-segment floors and 2.5 s p95. All tiers meet the latency target here.
2. Balance and FAQ: Haiku passes (97.4% against 95%), so it should be the cheapest tier for 65% of traffic.
3. Card disputes: Haiku fails (84% against 92%) but Sonnet passes (93.5%), so Sonnet is the cheapest passing tier.
4. Mortgage planning: only Opus passes (93.1% against 90%), so it stays on Opus.
5. Add a lightweight router, itself evaluated for routing accuracy, so that misroutes do not leak complex questions to Haiku.

Why the alternatives fail: "Move everything to Sonnet" breaks the mortgage floor (86% against 90%). "Move everything to Haiku" breaks two floors. "Keep Opus and use Batch" breaks interactivity. "Haiku with more few-shot examples for mortgages" ignores the eval evidence of a capability gap.

#### Exam traps

- **Flagship everywhere**: it is wrong because quality beyond the floor is not a requirement and cost and latency usually are. The cheapest tier that passes every constraint wins.
- **"Close enough" to the threshold**: it is wrong because a binding constraint is pass or fail. Only options that meet it survive.
- **Streaming hides latency**: it is wrong because streaming does not reduce TTFT. A faster tier or a configuration without thinking wins.
- **Batch for interactive work**: it is wrong because Batch is asynchronous. Use Batch only when latency is not binding.
- **Cheaper tier plus prompting**: it is wrong because examples do not create missing capability. Use the tier the eval proves sufficient.
- **One tier for heterogeneous traffic**: it is wrong because an average hides segments. Route per segment and validate each one with an eval.

#### Key terms

- **Binding constraint**: a requirement whose violation makes the solution unacceptable, such as p95 latency, a cost ceiling or a quality floor.
- **Quality floor**: the minimum acceptable score on a representative eval set, often defined per segment.
- **TTFT (time to first token)**: the delay before the first output token. Streaming does not change it.
- **p95 latency**: the latency below which 95% of requests complete.
- **Routing**: classifying requests so each one goes to the cheapest tier able to handle it.
- **Batch API**: an asynchronous, discounted processing mode for workloads with no latency requirement.

#### Check yourself

- **Q:** Haiku meets the 95% floor and the latency SLA; Opus is two points more accurate. Which tier do you choose? **A:** Haiku, because extra quality above the floor does not justify the cost and latency.
- **Q:** Your TTFT target is 500 ms and the best-quality configuration has a TTFT of 1.4 s. Does streaming fix it? **A:** No. Streaming does not reduce TTFT, so choose a configuration that meets it.
- **Q:** Overnight legal analysis needs top-tier quality. How do you cut cost? **A:** Use the top tier through the Batch API, because latency is not binding.
- **Q:** 70% of traffic is simple and 30% is complex. What is the pattern? **A:** Route per segment and validate each tier with a per-segment eval.


## Skill 2.2: System Prompt Diagnosis and Revision

**Domain 2: Claude Models, Prompting, and Context Engineering (13% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Diagnosing the underspecification in a system prompt that produces degraded or inconsistent output, and selecting the revision that constrains scope, format, and behavior without over-constraining legitimate variation.

**One-minute summary**

- Symptoms: varying formats, inconsistent tone, drifting out of scope, invented policies.
- Fixes: explicit role and scope, decision criteria, output format, what to do when unsure (escalate, ask).
- Explain why a rule exists: the model generalizes better.
- Avoid all-caps prohibition lists that block valid cases.

> Decision rule: Fix the cause (missing criteria, scope or format), not the emphasis.

Common traps: Over-constraining and breaking legitimate cases; Treating the prompt as a compliance guarantee.

#### Why it matters

Most production quality problems that look like "the model is unreliable" are really **specification problems**. When a system prompt leaves scope, audience, format or edge-case behaviour undefined, the model fills the gap differently on each call, and that is inconsistency by design. Architects must read a prompt, map each symptom to the missing specification, and choose a revision that fixes it without swinging to the opposite failure: rules so rigid that legitimate requests break.

#### Core concepts

#### Anatomy of a production system prompt

A robust system prompt usually specifies:

- **Role and context**: who the assistant is, who it serves and what business it operates in.
- **Scope**: what is in bounds, what is out of bounds and how to handle out-of-scope requests (redirect, decline politely or escalate).
- **Audience**: who reads the output and at what expertise level, which drives tone and vocabulary.
- **Decision criteria**: the rules for judgement calls, such as when to approve, when to ask and when to escalate.
- **Output format**: structure, sections, length guidance and required fields.
- **Uncertainty and escalation behaviour**: what to do when information is missing or a request is risky.
- **The why**: brief reasons behind rules. Claude generalises better from a rule plus its rationale than from a bare command, because it can apply the intent to cases the author did not foresee.

Use **XML tags** to separate instructions from data, for example `<policies>`, `<document>` and `<examples>`. This reduces confusion between what to do and what to read, and it is also a first defence against injected instructions inside documents.

#### Underspecification: symptoms and causes

| Symptom | Likely missing specification |
|---|---|
| Answers drift into unrelated topics or competitors | Scope and out-of-scope handling |
| Tone alternates between jargon and casual language | Audience definition |
| Structure differs from call to call | Output format or template |
| Length varies wildly | Length guidance tied to content |
| Invents policy or gives legal or medical advice | Decision criteria and escalation rules |
| Ignores one of two rules at random | Conflicting instructions without priority |

#### Over-constraint: the opposite failure

Over-constraint shows up as legitimate requests being refused, required content being omitted to satisfy a rigid format, or brittle behaviour on inputs the author did not foresee. Typical causes include long CAPITALISED blacklists, allowlists of "approved questions", fixed counts such as "exactly 3 bullets of 10 words" applied to inputs of very different complexity, and absolute words such as ALWAYS and NEVER on rules that need judgement.

The fix is to **constrain what matters** (required content, scope and safety boundaries) and **leave legitimate variation free** (length adapting to complexity, phrasing adapting to context).

#### Conflicting instructions

When a prompt says "under 50 words", "always include the full policy citation" and "be exhaustive", the model cannot satisfy all three. It will resolve the conflict differently on different calls. The revision must establish an **explicit priority**: which requirement is mandatory and which limit applies to which part.

#### What does not fix a specification gap

- **Emphasis** (IMPORTANT, capitals, repetition) adds no information.
- **Temperature 0** reduces sampling randomness, but it does not tell the model which tone or structure you want.
- **A bigger model** cannot guess business rules nobody wrote down.
- **Moving the same vague text** to another position or into user messages changes nothing.
- **Prompt instructions as guarantees**: a prompt is guidance. If a rule must hold every time, such as never exposing account numbers or never executing a payment without approval, enforce it in code, tool permissions or a hook. Use the prompt for behaviour, not for hard compliance.

#### How the exam frames it

Expect an artifact containing a short system prompt excerpt plus a list of observed symptoms. Options typically include a precise revision, a giant blacklist, "be consistent and professional", a model upgrade, and a temperature change. Look for the option that **addresses every observed symptom** with a specific specification and keeps legitimate variation possible. When the prompt contains contradictions, the correct answer establishes priority instead of deleting a business requirement.

#### Decision framework

| If you observe | Revise by | Avoid |
|---|---|---|
| Off-topic or out-of-scope answers | Define scope and the redirect or escalation path | Exhaustive blacklists |
| Inconsistent tone | Define audience and register | Temperature tweaks |
| Inconsistent structure | Provide a template or example | "Be consistent" |
| Missing critical content in complex cases | Specify required elements and let length scale | Fixed counts and lengths |
| Random violation of one of two rules | State priority and scope of each rule | Deleting a requirement |
| Risky advice | Add decision criteria and escalation, enforced in code if mandatory | Relying on "do not" alone |

#### Worked example

An HR assistant answers employee questions. Complaints: it sometimes speculates about salary bands it does not know, some answers are one line and others a full page, and managers and staff receive the same detail level.

```
Current system prompt:
"You are HelpHR, a friendly HR assistant for Northwind. Answer employee
questions accurately. NEVER discuss anything confidential."
```

Diagnosis:

1. Speculation about salary bands means there are no decision criteria for missing information and no escalation path.
2. Wildly varying length means there is no format or length guidance tied to question type.
3. The same detail for managers and staff means there is no audience definition. The role arrives in metadata, but the prompt never uses it.
4. "NEVER discuss anything confidential" is vague, and if it is mandatory it is a guarantee placed in the wrong layer.

Best revision: define scope (Northwind HR policies in `<policies>`). When the answer is not in the policies, say so and route to an HR ticket. Do not estimate figures. Adapt detail to the `role` field: managers receive process steps and staff receive plain-language answers. Use a short answer plus "next steps" format. Enforce confidential data access through tool permissions, not the prompt.

Why alternatives fail: a 60-item list of forbidden topics would block legitimate questions. "Be accurate and consistent" adds nothing. Upgrading the model does not create the missing escalation rule.

#### Exam traps

- **Over-constraining blacklist**: it is wrong because it refuses legitimate requests and still fails to fix format. Define scope and how to handle what is out of scope.
- **Emphasis as a fix**: it is wrong because capitals add no specification. Add the missing information.
- **Temperature as a fix**: it is wrong because it changes randomness, not intent. Specify audience and format.
- **Bigger model**: it is wrong because the model cannot infer unwritten rules. Write the rule.
- **Removing a requirement to resolve a conflict**: it is wrong because it breaks the business need. Prioritise and scope the rules.
- **Removing all structure**: it is wrong because it trades over-constraint for under-specification. Constrain content and leave form flexible.

#### Key terms

- **Underspecification**: a missing instruction that the model fills inconsistently.
- **Over-constraint**: rigid rules that block legitimate variation or force omission of required content.
- **Scope**: the boundary of what the assistant handles and how it treats requests outside it.
- **Escalation rule**: an explicit instruction for when to hand off to a human or another process.
- **XML tags**: delimiters that separate instructions, data and examples within a prompt.

#### Check yourself

- **Q:** Output alternates between technical jargon and casual language. What is missing? **A:** An audience definition, plus usually a format specification.
- **Q:** A prompt requires exactly 3 bullets, and complex contracts lose key clauses. What is the fix? **A:** Specify mandatory elements and let the length scale with complexity.
- **Q:** Two instructions conflict and the model obeys them at random. What is the fix? **A:** Give an explicit priority and define which part each limit applies to.
- **Q:** A rule must never be broken. Is the system prompt enough? **A:** No. Enforce it deterministically in code, permissions or hooks.


## Skill 2.3: Prompting Technique Selection

**Domain 2: Claude Models, Prompting, and Context Engineering (13% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Applying the prompting technique (zero-shot, few-shot, prompted reasoning versus native thinking, structured output) that addresses an observed failure pattern for a task of stated complexity without unnecessary token cost.

**One-minute summary**

- Zero-shot: clear, common tasks.
- Few-shot (3–5 diverse examples): inconsistent style, format or judgment.
- Native thinking / effort: multi-step problems; prompted CoT when thinking is unavailable or you need visible structure.
- Structured output / JSON schema: parse failures or missing fields.

> Decision rule: Match technique to failure: format → structured output; judgment → few-shot; reasoning → thinking. Never add thinking to simple tasks.

Common traps: Maximum thinking for classification; Non-diverse examples that bias outputs.

#### Why it matters

Every prompting technique has a cost in tokens, latency or engineering effort, and each one fixes a specific class of failure. Applying the wrong technique wastes money and leaves the failure in place. A classic example is adding chain-of-thought to a simple classifier, which can triple tokens and change nothing. The Professional architect diagnoses the **failure pattern** first and then applies the cheapest technique that addresses it.

#### Core concepts

#### Zero-shot

Zero-shot means clear instructions with no examples. It is sufficient for common, well-defined tasks that the model already performs well, such as summaries, simple classification with clear labels and standard rewriting. Start here and add complexity only when an eval shows a failure.

#### Few-shot

Few-shot means including worked examples of input and ideal output, typically **3 to 5 diverse examples** wrapped in `<examples>` tags.

- It fixes **style, tone, format and judgement-criteria inconsistency**: things that are easier to show than describe, such as brand voice or a labelling convention for edge cases.
- Examples must be **diverse** and cover different cases. Near-identical examples cause the model to copy surface features or overfit to one pattern, which can introduce bias.
- Cost: extra input tokens on every call. A stable example block can be **cached**.
- Limits: few-shot improves the tendency to follow a format but does not guarantee schema conformance, and it does not create reasoning capability a model lacks.

#### Prompted reasoning versus native thinking

- **Prompted chain-of-thought (CoT)**: you ask the model to reason step by step, often inside tags such as `<analysis>`, before answering. It is useful when native thinking is unavailable or when you want the reasoning in a specific visible structure. Its downside is that reasoning text mixes with output unless you separate and strip it.
- **Native extended thinking**: the model produces dedicated thinking content before the final answer, controlled by a thinking budget or **effort** setting depending on the model and API. The final answer stays clean and separate. It is best for multi-step reasoning, maths, complex planning, chaining several rules and hard debugging.
- **Both cost** latency and tokens. Thinking increases TTFT. Use it where an eval shows that reasoning improves accuracy, and size the effort to the complexity of the task.

#### Structured output

When downstream code parses the response, the failure "invalid JSON, wrong field names, free-form dates" is a **format contract problem**. Fix it with:

- **Structured outputs or JSON schema**: constrain the response to a schema with defined fields, types and enumerations. Check current docs for model support.
- **Tool use as a structuring device**: define a tool whose input schema is the desired output and require the model to call it.
- **Prefill** (where supported): start the assistant turn with an opening brace or tag to steer format. It is weaker than schema enforcement.
- Validate in code and retry with the validation error if needed.

Structured output separates the **result** from the **reasoning**. Let the model think in thinking blocks and return only the schema-conformant answer.

#### Prompt chaining

Split a complex task into sequential calls, each with a focused prompt, for example extract, then analyse, then draft. Chaining improves reliability and debuggability and allows a different tier per step. It adds calls, so use it when one monolithic prompt fails or when steps need different models.

#### Matching technique to failure

The core exam skill is mapping symptom to technique:

- Parse failures, missing fields or wrong types call for **structured output**.
- Inconsistent tone, style or labelling of edge cases calls for **few-shot**.
- Errors when combining several rules or steps call for **native thinking** with appropriate effort, or prompt chaining.
- Good accuracy but high cost with reasoning enabled on a simple task calls for **removing the reasoning**.
- Correct content but reasoning text breaking the parser calls for separating reasoning (thinking blocks) from the result (structured output).

#### How the exam frames it

Items describe a task, its complexity, an observed failure rate and often token costs. Distractors offer expensive techniques that do not match the failure, such as thinking for a format problem, a bigger model for a style problem, or more examples for a reasoning problem. Some items show an eval where reasoning gives **no accuracy gain**. The correct answer then removes it. Multi-response items often pair two failures, and you must pick one technique for each.

#### Decision framework

| Observed failure | Technique | Why not the others |
|---|---|---|
| Invalid JSON or schema drift | Structured output or JSON schema (or tool-use schema) | Few-shot does not guarantee schema; thinking does not fix format |
| Style or brand voice off | 3 to 5 diverse approved examples | Adjectives under-describe style; thinking adds cost; a bigger model still has not seen the voice |
| Multi-step rule combination errors | Native thinking with sized effort, or chaining | Few-shot cannot cover every combination |
| Reasoning added but no eval gain | Remove reasoning; output the label only | Pure token waste |
| Reasoning text breaks parsing | Thinking blocks plus structured final output | Prompted CoT mixes text into output |
| Common, clear task performing well | Zero-shot | Every addition costs tokens |

#### Worked example

An insurer extracts claim data and decides eligibility using five chained policy rules. Two problems: about 6% of eligibility decisions are wrong on multi-rule cases, and about 3% of responses fail the downstream parser.

```
Eval (2,000 claims)              Accuracy  Parse OK  Tokens/claim
Zero-shot                        91.0%     97.0%     1,900
+ 5 examples                     92.2%     98.4%     3,600
+ native thinking (medium)       97.6%     97.1%     4,300
+ thinking + JSON schema output  97.5%     100%      4,350
```

Reasoning: accuracy errors occur on multi-rule cases, which is a reasoning failure, so native thinking addresses it (91% to 97.6%). Parse failures are a format problem, so schema-constrained output addresses it (100% parse). Examples help a little with both but fix neither, and they almost double tokens. The final configuration is thinking with medium effort plus a JSON schema output.

Why alternatives fail: "Add 20 examples" adds cost without fixing multi-rule errors. "Upgrade the tier" may not fix parsing. "Raise temperature" adds randomness to a precision task.

#### Exam traps

- **Reasoning everywhere**: it is wrong because it triples cost when the eval shows no gain. Remove the reasoning for simple tasks.
- **Few-shot for reasoning**: it is wrong because examples cannot enumerate every rule combination. Use thinking or chaining.
- **Thinking for format**: it is wrong because format needs a contract. Use structured output.
- **Bigger model for style**: it is wrong because the voice is still undefined. Use few-shot with approved examples.
- **Homogeneous examples**: it is wrong because they cause overfitting and bias. Use diverse examples that cover edge cases.
- **Temperature up for exploration on exact tasks**: it is wrong because precision drops. Use thinking with deterministic validation.

#### Key terms

- **Zero-shot**: instructions without examples.
- **Few-shot**: instructions plus a small set of diverse worked examples.
- **Chain-of-thought (prompted)**: an instruction to reason step by step in visible text.
- **Extended thinking / effort**: native reasoning content controlled by a budget or effort level, kept separate from the final answer.
- **Structured output**: a response constrained to a JSON schema or tool-input schema.
- **Prefill**: seeding the start of the assistant response to steer format.
- **Prompt chaining**: splitting a task into sequential focused calls.

#### Check yourself

- **Q:** 4% of responses have malformed JSON, but the values are correct. What is the technique? **A:** Structured output with a JSON schema.
- **Q:** Brand reviewers reject 40% of responses as "not our voice". What is the technique? **A:** 3 to 5 diverse approved examples (few-shot).
- **Q:** CoT on a three-class classifier tripled tokens and accuracy stayed the same. What do you do? **A:** Remove the reasoning and output the label only.
- **Q:** There are multi-rule errors and the parser also fails. Which two techniques? **A:** Native thinking for the reasoning and structured output for the result.


## Skill 2.4: Context Composition and Token Economics

**Domain 2: Claude Models, Prompting, and Context Engineering (13% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Analyzing context composition and caching behavior against a token budget and a defined call volume to determine where token consumption can be reduced without loss of task-relevant information.

**One-minute summary**

- Inventory: system prompt, tool definitions, documents, history, tool results.
- Many tool definitions cost tokens on every call.
- Old, verbose tool results inflate the context.
- Total cost = volume × tokens per call; caching cheapens the stable prefix.

> Decision rule: Cut what does not serve the task and cache what is stable. Never summarize information the task needs verbatim.

Common traps: Context stuffing; Aggressively summarizing a manual that must be quoted.

#### Why it matters

Input tokens are usually the dominant cost of a production Claude system, and they also drive latency and quality. Long, noisy contexts dilute attention, a phenomenon often called **context rot**. An architect must read a token breakdown, find the block that costs the most while contributing the least, and cut or restructure it without removing information the task needs.

#### Core concepts

#### The context inventory

Every request is the sum of a few blocks:

- **Tool definitions**: names, descriptions and input schemas of every tool offered. They are sent on every call, whether or not the tools are used.
- **System prompt**: instructions, policies and examples.
- **Documents**: retrieved chunks, manuals and attachments.
- **Conversation history**: prior user and assistant turns.
- **Tool results**: outputs returned by tools, which are often the largest and noisiest block in agent loops.
- **Thinking and output**: tokens generated by the model.

#### Token economics

Monthly cost is approximately **call volume × tokens per call × price per token**, with input and output priced separately and cached reads priced far lower. That leads to two practical rules:

1. **Optimise the largest block first.** Saving 18,000 tokens of unused tool definitions matters more than trimming a 4,000-token system prompt.
2. **Multiply by volume.** 300,000 calls per month turns a small per-call saving into a large monthly one.

#### Cut waste, not information

A block is waste when it does not contribute to the task. Typical waste:

- **Unused tool definitions**: 60 tools offered when 6 are used. Offer only relevant tools, split them across specialised subagents, or use on-demand tool discovery.
- **Raw tool output**: full HTML, verbose JSON or entire log files. Design tools to return the relevant fields, extracted text or a summary with pointers.
- **Stale tool results**: outputs from many turns ago that were already consumed. Clear them with context editing.
- **Whole documents** when a few sections answer the question. Retrieve relevant sections instead.
- **Duplicated instructions** repeated in every turn.

A block is **not** waste when the task needs it verbatim, for example documents cited in the answer, legal text quoted literally, or decisions taken earlier in a session. Aggressively summarising those destroys task-relevant information.

#### Caching changes the economics, not the relevance

Prompt caching makes repeated **stable prefixes** much cheaper and faster to process. It is the right tool when a large block is both **needed and identical** across calls. It does not fix a block that should not be there: a cached 180,000-token manual still dilutes attention, still takes time, and is invalidated every time the manual changes. Use the cache hit rate in telemetry to judge whether caching is working. A low hit rate usually means the prefix changes or the TTL expires between calls.

#### Monolithic versus relevant context

If an eval shows that retrieving relevant sections matches or beats sending everything, retrieval wins on cost, latency and often accuracy. If the corpus is small, stable and always relevant, sending it whole with caching is simpler.

#### Measuring

Use the API usage fields: input tokens, output tokens, `cache_creation_input_tokens` (writes) and `cache_read_input_tokens` (reads). Track tokens per call by block, cache hit rate and cost per task. Decide with numbers, not intuition.

#### How the exam frames it

Expect a **composition table** with tokens per block, usage notes such as "60 tools, 6 used in 99% of calls" and a call volume. Options cut different blocks. The correct answer removes the **largest block of non-relevant tokens**. Distractors cut small blocks, cut content that is actually used, attack output tokens when input dominates, or move to a larger context window. Some items combine caching telemetry with call patterns, for example requests arriving every 15 to 25 minutes against a 5-minute default TTL.

#### Decision framework

| Finding | Action | Avoid |
|---|---|---|
| Large block of unused tool definitions | Offer only relevant tools or discover them on demand | Trimming the system prompt first |
| Raw HTML or verbose tool output | Tool returns extracted relevant fields | Bigger context window |
| Old tool results accumulating | Context editing clears consumed results | Restarting the session |
| Whole manual sent and eval shows retrieval is as good | Retrieve relevant sections per query | Caching the whole manual "for completeness" |
| Large, stable, needed block repeated | Prompt caching with a correct breakpoint | Summarising away needed text |
| Low cache hit rate with sparse traffic | Longer TTL option | Batch API for interactive calls |

#### Worked example

A logistics support agent handles 500,000 calls per month.

```
Average input per call: 38,000 tokens
Tool definitions ........ 15,000  (45 tools; 5 used in 98% of calls)
System prompt ...........  3,500  (stable)
Shipment documents ......  9,000  (all quoted in answers)
History .................  4,500
Tool results ............  6,000  (raw carrier API JSON, ~80% unused fields)
Cache read rate: 0%  (no caching configured)
```

Reasoning:

1. The largest waste is 15,000 tokens of tool definitions, mostly unused. Offering the 5 core tools and discovering the rest on demand saves about 13,000 tokens per call.
2. Next is the tool results. Returning only the relevant fields of the carrier response saves about 4,800 tokens per call.
3. Shipment documents are quoted in answers, so they must stay.
4. The tool definitions and system prompt that remain are stable, so cache them.

Volume multiplies the effect: about 17,800 tokens saved per call across 500,000 calls is roughly 8.9 billion input tokens per month.

Why alternatives fail: "Halve `max_tokens`" attacks output when input dominates. "Summarise shipment documents" removes text the answers quote. "Use a model with a larger window" increases cost and dilution.

#### Exam traps

- **Context-stuffing**: it is wrong because more tokens are not more information, and attention dilutes. Send the minimal relevant context.
- **Cutting the wrong block**: it is wrong because small savings and real information loss are a bad trade. Cut the largest non-relevant block.
- **Bigger window as a fix**: it is wrong because it postpones overflow and increases cost. Remove noise at the source.
- **Caching irrelevant content**: it is wrong because cheaper waste is still waste, and the cache is invalidated on changes. Retrieve what is relevant.
- **Output tweaks for an input problem**: it is wrong because they attack the minor cost. Read the breakdown.

#### Key terms

- **Context composition**: the breakdown of input tokens by block.
- **Token economics**: cost as volume × tokens per call × price, with separate input, output and cached rates.
- **Context rot**: quality degradation as context grows long and noisy.
- **Tool result shaping**: designing tools to return only relevant data.
- **Cache hit rate**: the share of input tokens read from cache rather than written or processed fresh.

#### Check yourself

- **Q:** 18,000 of 42,000 tokens are definitions for 60 tools, 6 of them used. What is the first action? **A:** Offer only the relevant tools or discover them on demand.
- **Q:** Documents are cited in every answer. Should you summarise them to save tokens? **A:** No. They are task-relevant, so cut elsewhere or cache them.
- **Q:** A web-browsing tool returns 40,000 tokens of HTML. What is the fix? **A:** Make the tool return extracted relevant text, and clear old results.
- **Q:** Does caching fix a bloated, constantly changing context? **A:** No. Caching helps stable, needed prefixes; first remove what is not relevant.


## Skill 2.5: Cache Breakpoints and Reusable Packaging

**Domain 2: Claude Models, Prompting, and Context Engineering (13% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Applying cache breakpoints and modular or Skill-based packaging to a repeated prompt sequence so that stable content precedes dynamic content and reuse is maximized across the stated call pattern.

**One-minute summary**

- Prefix order is tools → system → messages; the cache matches exact prefixes.
- Any change before a breakpoint invalidates everything after it (e.g. a date or user ID at the top of the system prompt).
- Place breakpoints where the prefix stops changing; use several for layers that change at different rates.
- Short default TTL with a longer option for spaced traffic; cache reads cost a fraction of base input.

> Decision rule: Stable first, dynamic last. A low hit rate means variable content sits before the breakpoint.

Common traps: A timestamp on the first line of the system prompt; Batch API for interactive traffic.

#### Why it matters

Prompt caching can turn a large repeated preamble from the most expensive part of every call into a small fraction of its cost, and it also reduces latency. But caching is unforgiving: it matches **exact prefixes**, so a single dynamic value in the wrong place reduces the hit rate to zero. The second half of this skill is packaging: shared instruction blocks should live in one versioned module (often an Agent Skill) rather than in copies that drift.

#### Core concepts

#### How prompt caching works

- You mark cache breakpoints with `cache_control` on content blocks. Up to **4 breakpoints** are allowed per request (check current docs).
- The cacheable prefix is built in a fixed order: **tools, then system, then messages**. Everything up to a breakpoint forms the cached prefix.
- Matching is by **exact prefix**. Any change before a breakpoint, even one character, a reordered tool or a timestamp, produces a different prefix. That is a cache miss, and a new write.
- The **default TTL is about 5 minutes** and is refreshed each time the entry is read. An **extended 1-hour TTL** option exists for traffic with longer gaps.
- **Pricing shape**: cache writes cost more than base input tokens, and cache reads cost a small fraction of base input. Caching pays off when a prefix is read repeatedly within its TTL. Check current docs for exact multipliers.
- A **minimum cacheable prefix length** applies and varies by model, so check current docs. Very short prefixes are not cached.
- Measure with the usage fields `cache_creation_input_tokens` (written this call) and `cache_read_input_tokens` (read this call). Persistent high creation with near-zero reads signals a broken prefix or an expiring TTL.

#### Ordering: stable before dynamic

Arrange content from **most shared and stable** to **most specific and volatile**:

1. Tool definitions, serialised in a **deterministic order**.
2. Global instructions and policies shared by all users.
3. Tenant or product-specific configuration that changes rarely.
4. Session context.
5. The current user message, timestamps, request IDs and user names, which change on every call.

Place a breakpoint **where each stable layer ends**. Multiple breakpoints allow reuse at different levels. For example, a global layer can be shared by all tenants while a tenant layer is shared only by that tenant's calls.

#### Classic causes of a low hit rate

| Cause | Symptom | Fix |
|---|---|---|
| Timestamp, user ID or request ID at the top of the system prompt | Reads near 0 on every call | Move dynamic values after the breakpoint, for example into the user message |
| Non-deterministic tool ordering (dictionary iteration, plugin load order) | Hits on some replicas or deploys, misses on others | Serialise tools in a stable sorted order |
| Traffic gaps longer than the TTL | Mostly writes, few reads, sparse traffic | 1-hour TTL option |
| Breakpoint placed before the stable content ends | Small cached portion | Move the breakpoint to the end of the stable layer |
| Specific content placed before shared content | No reuse across tenants | Reorder from shared to specific |

#### Caching versus Batch

The Batch API reduces cost for **asynchronous** work. It is not a substitute for caching in interactive systems, because it would break latency. The two can be combined for offline jobs.

#### Reusable packaging: modular prompts and Agent Skills

When several agents or teams use the same instruction block, such as brand voice, compliance checks or a domain procedure, copying it into each prompt causes **drift**: versions diverge and contradict each other.

- **Modular prompts**: assemble prompts from versioned modules in code, so that one source exists per module.
- **Agent Skills**: a folder with a `SKILL.md` file containing **name and description metadata** and instructions, plus optional bundled files and scripts. Skills use **progressive disclosure**. Only the metadata sits in context by default. The body is loaded when the task makes the skill relevant, and bundled files or scripts are read or run only when needed. This gives a single versioned source, lower token use on calls that do not need the skill, and reuse across agents and surfaces.
- Packaging and caching work together: stable modules form stable prefixes that cache well.

#### How the exam frames it

Expect a request structure or config excerpt plus usage telemetry, for example high creation tokens, zero reads and a timestamp at the top of the system prompt. Or a per-replica table where some replicas hit and others miss. Or a description of copy-pasted blocks that have diverged. The correct answer identifies the **cause of the prefix change** or the **source of drift**. Distractors add more breakpoints, extend the TTL when the prefix changes on every call, move stable content to the end, use Batch for interactive traffic, or fine-tune.

#### Decision framework

| Scenario | Correct action |
|---|---|
| Dynamic values before the breakpoint | Move them after the last stable breakpoint |
| Shared base plus per-tenant config plus conversation | Order base, then tenant, then conversation, with a breakpoint after base and after tenant |
| Intermittent misses across replicas | Make tool and prefix serialisation deterministic |
| Requests every 15 to 25 minutes, 5-minute TTL | Use the 1-hour TTL |
| Identical block copied into many agents | Package it as a versioned Skill or module |
| Large static manual on every interactive call | Cache it (if it is needed) with a breakpoint after it |

#### Worked example

A multi-tenant analytics SaaS builds each request like this:

```
tools: [9 tools, built from plugin registry dict]
system:
  "Request-ID: 7f3a-91c2 | Tenant: Contoso"
  [global analysis instructions: 9,000 tokens]
  [tenant metric definitions: 2,500 tokens]
  cache_control at end of system
messages: [conversation]
usage (typical): cache_creation_input_tokens=12,100  cache_read_input_tokens=0
```

Diagnosis:

1. The request ID at the top of the system prompt changes on every call, so the prefix is never identical and every call writes.
2. The tenant name precedes the global instructions, so even without the request ID the global block could not be shared across tenants.
3. The tools come from a dictionary, so their order may vary by process. Serialise them deterministically.

Revision: tools sorted, then the global instructions with breakpoint 1, then the tenant definitions with breakpoint 2, then the messages, with request ID and tenant label moved to the user message or metadata. Expected result: reads of about 9,000 tokens shared across all tenants and about 2,500 more within each tenant.

Why alternatives fail: "Add a breakpoint at the end of messages" leaves the prefix broken at the top. "Use the 1-hour TTL" does not help when every prefix is unique. "Batch API" breaks interactivity.

#### Exam traps

- **Dynamic content before the breakpoint**: it is wrong because it invalidates everything after it. Move it to the end.
- **More breakpoints for a broken prefix**: it is wrong because the miss happens before the first breakpoint. Fix the order.
- **Longer TTL for a changing prefix**: it is wrong because nothing identical exists to keep alive. Stabilise the prefix.
- **Non-deterministic prefix**: it is wrong because different replicas build different prefixes. Use deterministic serialisation.
- **Copy-paste prompts**: it is wrong because the copies drift and contradict each other. Use a single versioned Skill or module.
- **Fine-tuning for shared instructions**: it is wrong because it is slow to update and hard to audit. Package the instructions as a Skill.

#### Key terms

- **Cache breakpoint**: a `cache_control` marker that ends a cacheable prefix.
- **Prefix order**: tools, then system, then messages.
- **TTL**: the lifetime of a cache entry. It defaults to about 5 minutes and is refreshed on hit, with a 1-hour option.
- **Cache write and read**: creation is priced above base input and reads well below it.
- **Agent Skill**: a packaged capability (`SKILL.md` plus resources) loaded through progressive disclosure.
- **Progressive disclosure**: loading metadata first, the full body when relevant, and bundled files on demand.

#### Check yourself

- **Q:** The usage report shows high `cache_creation_input_tokens` and zero reads, and the system prompt begins with the current time. What is the fix? **A:** Move the timestamp after the breakpoint so that stable content comes first.
- **Q:** Some replicas hit and others miss with identical content. What is the likely cause? **A:** Non-deterministic tool or prefix ordering.
- **Q:** Requests arrive every 20 minutes against a 5-minute TTL. What is the fix? **A:** The 1-hour TTL option.
- **Q:** Six agents carry diverging copies of the same compliance block. What is the fix? **A:** One versioned Agent Skill or module loaded on demand.


## Skill 2.6: Reasoning Effort and Context Lifecycle

**Domain 2: Claude Models, Prompting, and Context Engineering (13% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Allocating reasoning effort and selecting a context lifecycle strategy (context editing, memory tool, compaction) that sustains task performance across the stated session length for a long-running agent workload with stated latency and accuracy requirements.

**One-minute summary**

- High effort/thinking only where accuracy requires it; it costs latency and tokens.
- Context editing: clears stale tool results.
- Memory tool: stores information outside the window and retrieves it across sessions.
- Compaction: summarizes history when the context fills, to keep going on the same task.

> Decision rule: Tool noise → context editing. Cross-session persistence → memory tool. Long session filling the window → compaction.

Common traps: A bigger window as the only fix; Compacting when what you need is persistence.

#### Why it matters

Long-running agents, such as coding sessions of several hours, multi-day research or long support cases, fail in predictable ways. The context fills with stale tool output, quality drifts as the window grows, facts are lost across sessions, and summaries distort exact identifiers. They also waste latency when every step reasons at maximum effort. This skill tests whether you can allocate reasoning effort where it pays and choose the right context lifecycle tool for each failure.

#### Core concepts

#### Reasoning effort allocation

- Extended thinking and effort settings let the model reason more before answering. Higher effort usually improves accuracy on complex steps and costs latency and tokens.
- Allocate effort **per step**: low for classification, routing, extraction and formatting, high for planning, complex debugging, multi-constraint decisions and safety-critical analysis.
- Uniform high effort risks breaking latency SLAs. Uniform low effort sacrifices the steps that matter. Let an eval tell you where effort improves outcomes.
- Effort does **not** create memory or remove noise. It is not a fix for context problems.

#### Context rot and long-context degradation

As context grows, especially with irrelevant or outdated material, models attend less precisely to what matters. More window is not automatically better. Curating what stays in context is part of the architecture.

#### The three lifecycle tools

**Context editing**

- It automatically clears **stale content**, typically old tool results and, in some configurations, older thinking blocks, once thresholds are reached. Recent results and core instructions stay.
- Use it when the window fills with consumed tool outputs, such as file reads, test runs or search results, while the session's core decisions remain relevant.
- It **removes** content and does not persist it for later sessions.

**Memory tool**

- It gives the agent a **file-like store outside the context window**: the agent can create, read, update and delete memory entries through tool calls. Your application controls where that store lives.
- Use it for **persistence across sessions** and for facts that must survive any pruning or summarisation, such as validated findings, user preferences, project state and **exact identifiers** like order numbers and transaction references.
- It pairs well with context editing: important information is saved to memory before stale context is cleared.

**Compaction**

- It **summarises the conversation history** when the context approaches its limit, so the agent can keep working on the same task in a long session. Depending on the platform this happens server-side or SDK-side; check current docs.
- Use it when a single session would otherwise overflow the window.
- Risk: summaries are lossy. Exact values may be dropped or altered. Keep critical exact data in memory or structured external state, not only in the summarisable text.

#### Choosing among them

| Problem | Tool |
|---|---|
| Window filled with old, already-consumed tool results | Context editing |
| Must remember across days or sessions | Memory tool |
| One long session approaching the window limit | Compaction |
| Exact identifiers corrupted after summarisation | Memory tool or structured state for those facts |
| Quality drop from noise, not length | Context editing plus tool-result shaping |

Combinations are common. A multi-day research agent may use memory for findings and preferences, compaction within long sessions and context editing for bulky search results.

#### What not to do

- **Restart sessions** to clean context: it loses decisions and state.
- **Rely on a bigger window**: it postpones degradation and raises cost.
- **Copy everything into the system prompt** each day: it is manual and fragile and recreates the bloat.
- **Raise effort to "remember better"**: effort affects reasoning depth, not retention.

#### How the exam frames it

Scenarios describe session length, latency and accuracy requirements, and a symptom. Examples: "after the second hour quality drops and the context is full of old test output", "must recall analyst preferences next week", or "after compaction it cites wrong order numbers". Multi-response items often pair two needs, such as cross-session memory and an in-session overflow, and expect one tool per need. Effort items present a pipeline with simple and complex steps and a latency SLA.

#### Decision framework

| Requirement | Choose | Reject |
|---|---|---|
| Latency SLA plus one critical planning step | High effort only on that step | Uniform high effort; uniform low effort |
| Stale tool output degrading a 6-hour session | Context editing | Restart; bigger model; maximum effort |
| Cross-session recall | Memory tool | Context editing alone; pasting into the system prompt |
| Session overflow | Compaction | Disabling compaction; a bigger window only |
| Exact facts lost after compaction | Persist them in memory or state | Higher effort; no compaction |

#### Worked example

A procurement agent negotiates supplier renewals over two weeks. Each daily session runs about four hours, with many supplier catalogue lookups of around 25,000 tokens each. Requirements: recall agreed terms and buyer preferences across days, never misquote contract IDs, and keep responses under 10 seconds for routine steps.

```
Observed issues (pilot)
- Day 2: agent re-asks buyer preferences already given on day 1
- Hour 3 each day: responses slow, quality drops; context mostly old catalogue results
- After auto-summary: contract ID CT-48213 quoted as CT-48231 twice
- All steps run with high effort; routine steps average 14 s
```

Reasoning:

1. Cross-day recall requires the **memory tool**, which stores preferences and agreed terms outside the window.
2. Old catalogue results crowding context call for **context editing**, which clears consumed tool results.
3. Corrupted contract IDs after summary mean exact identifiers should be stored in memory or structured state and read back when needed.
4. The 14-second routine steps call for **low effort on routine steps** and high effort only on negotiation strategy, which meets the latency target.

Why alternatives fail: "Use a model with a larger window" postpones the overflow and does not create cross-day memory. "Disable summarisation" makes the session overflow. "Raise effort everywhere" breaks latency and still does not persist anything.

#### Exam traps

- **Context editing as memory**: it is wrong because it deletes and does not persist. Use the memory tool for cross-session needs.
- **Compaction loses exact facts**: it is wrong to trust a summary with identifiers. Persist them in memory or state.
- **Restart loses state**: it is wrong because decisions disappear. Use context editing to remove only stale content.
- **Uniform effort**: it is wrong because it either breaks the SLA or starves the critical step. Allocate effort per step.
- **Bigger window**: it is wrong because rot and cost still grow. Curate the context.

#### Key terms

- **Reasoning effort**: a control over how much the model thinks before answering, trading latency and tokens for accuracy.
- **Context editing**: automatic removal of stale tool results or thinking from context.
- **Memory tool**: a tool-based, file-like store outside the context window that persists across sessions.
- **Compaction**: summarisation of conversation history near the context limit so a session can continue.
- **Context rot**: degradation of attention and quality as context grows long and noisy.

#### Check yourself

- **Q:** A 6-hour coding session fills with old test output and early design decisions still matter. Which tool? **A:** Context editing.
- **Q:** The agent must recall validated findings next week. Which tool? **A:** The memory tool.
- **Q:** After compaction, order numbers are wrong. What is the fix? **A:** Store exact identifiers in memory or structured state, outside the summary.
- **Q:** A pipeline with classify, plan and format steps has a latency SLA. Where does high effort go? **A:** Only on the planning step.
