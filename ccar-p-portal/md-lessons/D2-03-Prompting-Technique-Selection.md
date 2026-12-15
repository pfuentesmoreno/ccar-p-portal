# Skill 2.3: Prompting Technique Selection

**Domain 2: Claude Models, Prompting, and Context Engineering (13% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Applying the prompting technique (zero-shot, few-shot, prompted reasoning versus native thinking, structured output) that addresses an observed failure pattern for a task of stated complexity without unnecessary token cost.

**One-minute summary**

- Zero-shot: clear, common tasks.
- Few-shot (3–5 diverse examples): inconsistent style, format or judgment.
- Native thinking / effort: multi-step problems; prompted CoT when thinking is unavailable or you need visible structure.
- Structured output / JSON schema: parse failures or missing fields.

> Decision rule: Match technique to failure: format → structured output; judgment → few-shot; reasoning → thinking. Never add thinking to simple tasks.

Common traps: Maximum thinking for classification; Non-diverse examples that bias outputs.

## Why it matters

Every prompting technique has a cost in tokens, latency or engineering effort, and each one fixes a specific class of failure. Applying the wrong technique wastes money and leaves the failure in place. A classic example is adding chain-of-thought to a simple classifier, which can triple tokens and change nothing. The Professional architect diagnoses the **failure pattern** first and then applies the cheapest technique that addresses it.

## Core concepts

### Zero-shot

Zero-shot means clear instructions with no examples. It is sufficient for common, well-defined tasks that the model already performs well, such as summaries, simple classification with clear labels and standard rewriting. Start here and add complexity only when an eval shows a failure.

### Few-shot

Few-shot means including worked examples of input and ideal output, typically **3 to 5 diverse examples** wrapped in `<examples>` tags.

- It fixes **style, tone, format and judgement-criteria inconsistency**: things that are easier to show than describe, such as brand voice or a labelling convention for edge cases.
- Examples must be **diverse** and cover different cases. Near-identical examples cause the model to copy surface features or overfit to one pattern, which can introduce bias.
- Cost: extra input tokens on every call. A stable example block can be **cached**.
- Limits: few-shot improves the tendency to follow a format but does not guarantee schema conformance, and it does not create reasoning capability a model lacks.

### Prompted reasoning versus native thinking

- **Prompted chain-of-thought (CoT)**: you ask the model to reason step by step, often inside tags such as `<analysis>`, before answering. It is useful when native thinking is unavailable or when you want the reasoning in a specific visible structure. Its downside is that reasoning text mixes with output unless you separate and strip it.
- **Native extended thinking**: the model produces dedicated thinking content before the final answer, controlled by a thinking budget or **effort** setting depending on the model and API. The final answer stays clean and separate. It is best for multi-step reasoning, maths, complex planning, chaining several rules and hard debugging.
- **Both cost** latency and tokens. Thinking increases TTFT. Use it where an eval shows that reasoning improves accuracy, and size the effort to the complexity of the task.

### Structured output

When downstream code parses the response, the failure "invalid JSON, wrong field names, free-form dates" is a **format contract problem**. Fix it with:

- **Structured outputs or JSON schema**: constrain the response to a schema with defined fields, types and enumerations. Check current docs for model support.
- **Tool use as a structuring device**: define a tool whose input schema is the desired output and require the model to call it.
- **Prefill** (where supported): start the assistant turn with an opening brace or tag to steer format. It is weaker than schema enforcement.
- Validate in code and retry with the validation error if needed.

Structured output separates the **result** from the **reasoning**. Let the model think in thinking blocks and return only the schema-conformant answer.

### Prompt chaining

Split a complex task into sequential calls, each with a focused prompt, for example extract, then analyse, then draft. Chaining improves reliability and debuggability and allows a different tier per step. It adds calls, so use it when one monolithic prompt fails or when steps need different models.

### Matching technique to failure

The core exam skill is mapping symptom to technique:

- Parse failures, missing fields or wrong types call for **structured output**.
- Inconsistent tone, style or labelling of edge cases calls for **few-shot**.
- Errors when combining several rules or steps call for **native thinking** with appropriate effort, or prompt chaining.
- Good accuracy but high cost with reasoning enabled on a simple task calls for **removing the reasoning**.
- Correct content but reasoning text breaking the parser calls for separating reasoning (thinking blocks) from the result (structured output).

## How the exam frames it

Items describe a task, its complexity, an observed failure rate and often token costs. Distractors offer expensive techniques that do not match the failure, such as thinking for a format problem, a bigger model for a style problem, or more examples for a reasoning problem. Some items show an eval where reasoning gives **no accuracy gain**. The correct answer then removes it. Multi-response items often pair two failures, and you must pick one technique for each.

## Decision framework

| Observed failure | Technique | Why not the others |
|---|---|---|
| Invalid JSON or schema drift | Structured output or JSON schema (or tool-use schema) | Few-shot does not guarantee schema; thinking does not fix format |
| Style or brand voice off | 3 to 5 diverse approved examples | Adjectives under-describe style; thinking adds cost; a bigger model still has not seen the voice |
| Multi-step rule combination errors | Native thinking with sized effort, or chaining | Few-shot cannot cover every combination |
| Reasoning added but no eval gain | Remove reasoning; output the label only | Pure token waste |
| Reasoning text breaks parsing | Thinking blocks plus structured final output | Prompted CoT mixes text into output |
| Common, clear task performing well | Zero-shot | Every addition costs tokens |

## Worked example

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

## Exam traps

- **Reasoning everywhere**: it is wrong because it triples cost when the eval shows no gain. Remove the reasoning for simple tasks.
- **Few-shot for reasoning**: it is wrong because examples cannot enumerate every rule combination. Use thinking or chaining.
- **Thinking for format**: it is wrong because format needs a contract. Use structured output.
- **Bigger model for style**: it is wrong because the voice is still undefined. Use few-shot with approved examples.
- **Homogeneous examples**: it is wrong because they cause overfitting and bias. Use diverse examples that cover edge cases.
- **Temperature up for exploration on exact tasks**: it is wrong because precision drops. Use thinking with deterministic validation.

## Key terms

- **Zero-shot**: instructions without examples.
- **Few-shot**: instructions plus a small set of diverse worked examples.
- **Chain-of-thought (prompted)**: an instruction to reason step by step in visible text.
- **Extended thinking / effort**: native reasoning content controlled by a budget or effort level, kept separate from the final answer.
- **Structured output**: a response constrained to a JSON schema or tool-input schema.
- **Prefill**: seeding the start of the assistant response to steer format.
- **Prompt chaining**: splitting a task into sequential focused calls.

## Check yourself

- **Q:** 4% of responses have malformed JSON, but the values are correct. What is the technique? **A:** Structured output with a JSON schema.
- **Q:** Brand reviewers reject 40% of responses as "not our voice". What is the technique? **A:** 3 to 5 diverse approved examples (few-shot).
- **Q:** CoT on a three-class classifier tripled tokens and accuracy stayed the same. What do you do? **A:** Remove the reasoning and output the label only.
- **Q:** There are multi-rule errors and the parser also fails. Which two techniques? **A:** Native thinking for the reasoning and structured output for the result.
