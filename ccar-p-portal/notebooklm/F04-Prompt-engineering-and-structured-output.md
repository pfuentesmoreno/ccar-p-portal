# Foundations: Prompt engineering and structured output

Assumed knowledge for the CCAR-P exam (Claude Certified Architect – Foundations scope).


## Why this matters for CCAR-P

Domain 2 asks you to diagnose underspecified system prompts and choose the technique that fixes an observed failure with no wasted tokens. You need the full toolbox and, above all, the mapping from symptom to technique.

## Be clear, direct and explicit

Claude follows instructions precisely. Most quality problems are underspecification:

- State the **task, audience, goal and constraints**.
- Give **explicit criteria** instead of vague adjectives. "Flag a comment only if it describes behaviour that contradicts the code" beats "be conservative".
- Explain **why** a rule exists; the model generalises from the reason.
- Say what to do, not only what to avoid, and what to do when uncertain (ask, escalate, mark as unknown).
- Specify the **output format** precisely.

> Fix the cause (missing criteria, scope or format), not the volume. Adding capitals and "IMPORTANT" rarely fixes an underspecified prompt and can over-constrain legitimate cases.

## System prompts and roles

The `system` parameter sets role, scope, rules and persistent context. A role ("You are a claims analyst for a property insurer") focuses vocabulary and judgement. Keep task-specific data in user turns and stable instructions in the system prompt (this also helps prompt caching).

## XML tags

Wrap distinct parts of a prompt in tags such as `<contract>`, `<instructions>`, `<examples>`. Tags reduce confusion between instructions and data, make it easy to reference parts ("using the clauses in contract tags"), and make outputs parseable when you ask the model to answer inside tags. Tag names are not magic; consistency matters.

## Few-shot examples

Examples are the most reliable way to fix inconsistent format, tone or judgement.

- Use 3 to 5 **diverse** examples covering edge cases, wrapped in example tags.
- Show the reasoning for ambiguous cases, so the model learns the criterion, not just the label.
- Beware unrepresentative examples: they bias outputs (all examples positive, all from one customer segment).

## Chain of thought versus extended thinking

- **Prompted chain of thought**: ask the model to reason step by step, often in thinking tags, before the answer. Works on any model; visible and controllable; costs output tokens.
- **Extended thinking** (native): the model produces internal thinking blocks before the answer, controlled by a budget or effort setting. Usually better for complex multi-step reasoning, maths, planning and tool-heavy agentic work.
- Neither helps simple tasks (sentiment, routing, extraction from clean text); they add cost and latency. Use evals to decide.

## Prefill

You can start the assistant's response yourself (for example with an opening brace) to force a format or skip preamble. Prefill is not available with every feature (for example, it is incompatible with extended thinking); structured outputs are the more robust way to guarantee JSON.

## Structured output

Options from most to least guaranteed:

1. **Structured outputs** with a JSON schema (strict mode): the response or tool arguments conform to the schema.
2. **Forced tool use**: define a tool whose input schema is the desired shape and set `tool_choice` to that tool.
3. **Instructions plus examples** in the prompt, then parse.

Schema design tips: mark truly required fields as required; make fields nullable or optional when the source may not contain them (otherwise the model may invent values to satisfy the schema); use enums with an "other" plus detail field for open categories.

### Validation-and-retry loops

Schema conformance is not semantic correctness. Validate in code (totals add up, dates are plausible, IDs exist). On failure, retry with the specific error fed back ("line items sum to 940 but total is 980; re-extract"). Retries help with format and reasoning errors; they cannot recover information that is not in the source, so escalate or mark missing instead of looping.

## Long documents

- Put long documents at the **top** of the prompt and the question at the end.
- Ask the model to extract relevant **quotes first**, then answer from them; this grounds the answer and reduces hallucination.
- Add document metadata (source, date) inside tags.

## Batch processing

The Message Batches API processes large volumes asynchronously at a discount (about half price), with results within 24 hours (often much sooner). Ideal for nightly reports, bulk classification and evals. Not for anything a user waits on, and not for blocking steps such as a pre-merge check that must answer in minutes. Use a `custom_id` per request to match results; resubmit only failed items.

## Symptom to technique

| Symptom | Technique |
|---|---|
| Format varies between runs | Structured outputs or few-shot |
| JSON fails to parse | Structured outputs / forced tool |
| Inconsistent judgement on edge cases | Explicit criteria plus few-shot with reasoning |
| Wrong answers on multi-step problems | Extended thinking or prompted CoT |
| Off-topic or out-of-scope answers | Scope and fallback behaviour in the system prompt |
| Invented facts from documents | Quote extraction, grounding instructions, citations |
| High cost on a simple task | Remove unnecessary reasoning; smaller model |

## Key terms

- **Few-shot**: examples inside the prompt to demonstrate the desired behaviour.
- **Extended thinking**: native reasoning blocks controlled by budget or effort.
- **Prefill**: starting the assistant turn to steer format.
- **Structured outputs**: schema-constrained responses or tool inputs.
- **Validation-and-retry**: code checks plus a retry that includes the specific error.
- **Message Batches API**: asynchronous, discounted bulk processing.

## Check yourself

- **Q:** Outputs have the right content but inconsistent structure. Best fix? **A:** Structured outputs with a schema (or few-shot examples of the exact format).
- **Q:** A three-class sentiment classifier uses step-by-step reasoning and accuracy equals the no-reasoning baseline. What should you do? **A:** Remove the reasoning; it adds cost and latency without benefit.
- **Q:** A required schema field is often absent from source documents and the model fills it with plausible values. Fix? **A:** Make the field nullable or optional and instruct the model to return null when absent.
- **Q:** Can a pre-merge check use the Batch API to save money? **A:** No. Batch is asynchronous with up to 24-hour turnaround, so it does not suit blocking workflows.
