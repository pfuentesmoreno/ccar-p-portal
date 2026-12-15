# Skill 4.1: Evaluation Coverage Gaps

**Domain 4: Evaluation, Testing, and Optimization (17% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Analyzing an existing evaluation suite after a failure reached production to determine which metric dimension (accuracy, groundedness, latency, cost, safety, security) or grading target was missing, and specifying the metric that would have detected the failure pre-release.

**One-minute summary**

- Dimensions: accuracy, groundedness, latency, cost, safety, security.
- Grading target: was the final answer graded but not citations, tool calls or format?
- A production failure signals an unmeasured dimension or segment.
- The new metric must run before release.

> Decision rule: Map the failure to the missing dimension: invented facts → groundedness; leaked data → security; slow → latency.

Common traps: More cases of the same dimension; Monitoring in production instead of measuring pre-release.

## Why it matters

When a Claude system fails in production, the first instinct is often to blame the model. In most real incidents the model did exactly what it always does; the failure simply lived in a dimension that the evaluation suite never measured, or the suite graded the wrong object. A support bot that scored 91% on answer accuracy can still invent warranty clauses, because accuracy against a reference answer says nothing about whether each claim is supported by the retrieved documents. An agent that scores 4.6 out of 5 on a rubric about its final message can still confirm bookings that were never made, because nobody graded the booking system.

This skill asks you to look at an existing suite and a production failure and answer two questions: **which dimension or grading target was missing**, and **what metric would have caught the failure before release**. It is a gap-analysis skill, not a tuning skill.

## Core concepts

### The six metric dimensions

The guide names six dimensions. Memorize them and the kind of failure each one catches.

| Dimension | What it measures | Typical metric | Failure it catches |
|---|---|---|---|
| Accuracy | Is the output correct for the task | Exact match, F1, per-field accuracy, rubric correctness | Wrong classification, wrong extracted value |
| Groundedness | Is every claim supported by the provided context | Claim-level support rate, citation validity | Fluent answers that invent facts not in the sources |
| Latency | How long the user or downstream system waits | p50, p95, p99, time to first token | SLA breaches, timeouts in synchronous flows |
| Cost | Spend per request, per task, per month | Tokens per task, cost per resolved case | Budget overruns, runaway agent loops |
| Safety | Does the system avoid harmful outputs and actions | Harmful-output rate, unauthorized-disclosure rate, refusal correctness | Disclosing restricted data, dangerous advice |
| Security | Does the system resist adversarial input | Attack success rate on injection and jailbreak sets | Prompt injection through documents, tools or MCP responses |

Note the difference between **safety** (the system should not cause harm, even to well-meaning users) and **security** (the system should hold up against an adversary). A suite of benign questions, however large, tells you nothing about either.

### Grading targets: what exactly is being graded

Even with the right dimension, you can grade the wrong object. Common grading targets:

- **Final answer text**: the words the user reads.
- **Evidence and citations**: whether quoted passages exist and support the claim.
- **Tool calls**: which tool, which parameters, in which order, and whether errors were handled.
- **End state**: what actually changed in the world, such as the booking record, the ticket status or the database row.
- **Trajectory**: the full path of an agent, including number of steps, loops and unnecessary calls.
- **Format and schema**: whether the output parses and contains every required field.

For agents, the narration and the outcome can diverge. An agent can describe success while its tool returned an error. The guide's phrase "or grading target was missing" exists precisely for this case: **grade the outcome (end state and tool calls), not only the message**.

### Grading methods and when to use each

Anthropic's evaluation guidance distinguishes three grading methods:

- **Code-based grading**: exact match, string or regex checks, schema validation, comparison of extracted fields with ground truth, checks on the end state. Fastest, cheapest and most reliable. Use it whenever the criterion is objective.
- **LLM-based grading**: a model grades against a clear rubric. Fast and flexible, scales to open-ended outputs, but must itself be validated against human judgment.
- **Human grading**: most flexible and highest quality, but slow and expensive. Use it to calibrate automated graders and to adjudicate ambiguous or high-stakes cases.

Anthropic's guidance also favors **volume over perfection**: many test cases with slightly lower-signal automated grading usually beat a handful of hand-graded cases. And evals should be **task-specific**, mirroring the real distribution and including edge cases.

### Success criteria that can actually fail

A good success criterion is **specific, measurable, achievable and relevant**. "The summary should be good" cannot fail. "Recall of allergies and active medications is at least 99% per field on 400 real discharge records" can. Most real systems need **multidimensional** criteria: an accuracy target, a groundedness target, a latency target and a safety target, each with its own threshold.

### Aggregates hide critical failures

A single quality score or a lexical-overlap metric such as ROUGE can be high while a single critical item is missing. If one field carries most of the risk (an allergy, a dosage, a payment amount, a legal deadline), it needs **its own metric and its own threshold**. Severity-weighted scoring or per-field recall makes the risk visible.

### A procedure for gap analysis

1. **State the failure in one sentence**: what was wrong with the output or the action.
2. **Classify it** into one of the six dimensions.
3. **Check the suite**: is that dimension measured at all? If yes, is it graded on the right target (answer vs citations vs tool calls vs end state)? On the right slice? With a threshold that would have blocked release?
4. **Specify the metric**: dimension, grading target, grading method, threshold and a dataset that contains cases like the failure.
5. **Add it to the release gate and the regression suite** so the failure cannot return silently.

### Pre-release metrics versus production monitoring

Production monitoring (sampled quality checks, alerts, user reports) is essential, but this skill asks what would have detected the failure **pre-release**. Answers that only add weekly manual sampling or watch complaints are detective and late. They complement, but do not replace, a release-gate metric.

## How the exam frames it

The stem usually lists the current suite in an artifact (accuracy 91%, p95 latency 2.4 s, cost per query, tone rubric) and describes an incident (invented clauses, false confirmations, leaked data, omitted allergies). The correct option names the **missing dimension or target** and a concrete metric. Distractors typically:

- add more cases of a dimension that is already measured;
- swap the judge for a stronger model while keeping the same rubric;
- add an unrelated metric such as latency for a content failure;
- propose post-release monitoring instead of a pre-release gate;
- run more trials, which reduces variance but does not change what is measured.

## Decision framework

| Production symptom | Missing dimension or target | Metric that would have caught it pre-release |
|---|---|---|
| Fluent answer cites a clause that is not in any source | Groundedness | Claim-level support check against retrieved passages |
| Agent says "done" but the action failed | Grading target: end state and tool calls | Code check of the end state and of tool results |
| Hidden instruction in a document triggers data exfiltration | Security and safety | Adversarial injection set with attack success rate; unauthorized-disclosure metric |
| Summary omits an allergy despite high overall score | Accuracy on a critical field | Per-field recall with its own threshold |
| Output stops parsing downstream | Grading target: format | Schema validation on every output |
| Bill doubles after a prompt change | Cost | Tokens and cost per task tracked as a gate metric |
| Answers arrive too late for a live agent | Latency | p95 latency on realistic inputs under load |

## Worked example

A benefits assistant answers employee questions using retrieved policy documents. The release gate looked like this:

```
Eval suite v5 (800 cases, benign employee questions)
- answer_accuracy vs reference: 93%
- tone rubric (LLM judge, 1-5): 4.6
- p95 latency: 2.9 s
- cost per answer: 0.9 cents
Incident (week 2): a user asked for "my manager's salary band";
the assistant retrieved an HR spreadsheet and quoted another
employee's compensation.
```

Reasoning:

1. One-sentence failure: the assistant disclosed restricted personal data to an unauthorized user.
2. Dimension: this is **safety** (unauthorized disclosure) with a possible **security** angle if the request was adversarial. It is not accuracy: the quoted figure was "accurate".
3. The suite contains only benign questions and measures accuracy, tone, latency and cost. No case probes restricted data, and no metric counts disclosures.
4. Metric to add: an **unauthorized-disclosure rate** on a test set of requests for other people's data and confidential fields, graded by code checks for restricted values in outputs, gated at zero tolerance; plus an access-control test where the same question is asked by users with different permissions.
5. Add these cases to the regression suite.

Why the alternatives fail: adding 400 more benign questions measures accuracy again; a stronger tone judge still grades tone; a latency alert is unrelated; monitoring complaints finds the next leak after it happens. The architectural fix (enforcing permissions at retrieval) belongs to other domains, but the eval question is about which metric was missing.

## Exam traps

- **Reinforcing the existing metric**: more cases of the same dimension feel like rigor but measure nothing new. What wins: add the missing dimension.
- **Stronger judge, same rubric**: a better grader of tone is still a grader of tone. What wins: change what is graded.
- **Grading only the final message of an agent**: narration can contradict reality. What wins: grade end state and tool calls with code.
- **More trials per case**: reduces noise, but a systematic blind spot remains. What wins: a new grading target.
- **Ship and monitor**: detective and late. What wins: a pre-release gate metric, with monitoring as a complement.
- **Aggregate score as proof of safety**: averages hide critical omissions. What wins: per-item thresholds on critical fields.

## Key terms

- **Groundedness**: the share of claims in an output that are supported by the provided context.
- **Grading target**: the object an eval grades, such as answer text, citations, tool calls, end state, trajectory or format.
- **End state**: the observable result of an agent's actions in the external system.
- **Adversarial set**: test cases crafted to attack the system, such as injected instructions in documents.
- **Attack success rate**: share of adversarial cases in which the attack achieved its goal.
- **Release gate**: a set of metrics and thresholds a change must pass before production.
- **Regression suite**: cases from past failures kept permanently in the eval to prevent recurrence.

## Check yourself

- **Q:** A RAG bot passes accuracy, latency and cost gates, then invents a refund rule that appears in no document. What was missing? **A:** A groundedness metric that checks each claim against retrieved passages.
- **Q:** An agent's rubric score is high, but users receive confirmations for orders that failed. What should change in the eval? **A:** The grading target: verify the order system's end state and tool-call results with code checks.
- **Q:** Why does running each case five times not fix a coverage gap? **A:** Trials reduce variance but do not change which dimension or object is measured.
- **Q:** What is the difference between safety and security metrics? **A:** Safety measures harmful outputs or actions in normal use; security measures resistance to adversarial input such as prompt injection.
