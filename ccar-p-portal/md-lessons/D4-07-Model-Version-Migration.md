# Skill 4.7: Model Version Migration

**Domain 4: Evaluation, Testing, and Optimization (17% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating migration readiness from a model deprecation timeline and regression results for a candidate version, and selecting the response (pin, re-tune prompts, re-baseline evaluations, or defer) that manages behavioral drift within the timeline.

**One-minute summary**

- Pin the current version while evaluating the candidate.
- Run your regression suite on the candidate: where does it get worse?
- Re-tune prompts for regressions and re-baseline evals on the new model.
- Defer only if the timeline allows; never pass the retirement date.

> Decision rule: Pin + regression + re-tune + re-baseline, with margin before retirement.

Common traps: Migrating on retirement day; Switching blindly to the new model.

## Why it matters

Model versions are deprecated and eventually retired. After the retirement date, requests to that version fail. Every production Claude system will migrate several times in its life, and each migration risks behavioral drift: a different output format, a different level of verbosity, a regression on one task even when the average improves. This skill asks you to read a deprecation timeline and regression results and choose the response that keeps behavior under control **within the time available**.

## Core concepts

### Deprecation and retirement

- **Deprecation**: the provider announces that a model version will be retired and recommends a replacement. The model still works.
- **Retirement**: after this date the model is no longer available and requests fail.
- Timelines and availability can differ by deployment surface (Anthropic API, Amazon Bedrock, Google Vertex AI, Microsoft Foundry). Check the current deprecation pages for each surface you use.

### Pinned versions versus aliases

- A **dated model ID** (a snapshot) behaves consistently; you change it deliberately.
- An **alias** points to the latest version and can change underneath you. Convenient for experiments, risky for production: a silent update can change formats and break downstream integrations.
- Production should **pin dated versions** and promote new versions only through regression testing and a canary. This turns every model change into a decision.

### The four responses named in the guide

| Response | What it means | When it fits |
|---|---|---|
| Pin | Stay explicitly on the current dated version while you evaluate and prepare | Always during evaluation; never beyond the retirement date |
| Re-tune prompts | Adjust prompts, examples or output constraints for tasks where the candidate regressed | Regression is localized and fixable within the timeline |
| Re-baseline evaluations | Renew references, thresholds and judge calibration so that future comparisons use the new version as reference | After migrating, or when references were anchored to the old model's style |
| Defer | Postpone migration | Only when the retirement date leaves ample margin and the current version remains available; never past retirement |

These are often combined: pin now, re-tune the regressed task, re-run regression, migrate with a canary, then re-baseline.

### Reading regression results

- Look at **per-task and per-segment** results, not only the global average. A +2% global improvement can hide a jump in JSON format failures from 0.5% to 6%.
- Distinguish **real regressions** from **instrument artifacts**. If the eval's references and judge were built from the old model's outputs, the judge may penalize a newer model's concise style that humans rate as equal or better. That calls for re-baselining, not for forcing the new model to imitate the old one.
- Check **non-functional** behavior too: latency, output length, refusal rate, tool-use patterns, cost.

### Planning with the timeline

Work backwards from the retirement date:

1. Run the regression suite on the candidate as soon as deprecation is announced.
2. Pin the current version explicitly.
3. Re-tune prompts for regressed tasks; repeat regression.
4. Canary the candidate on a small share of traffic with guardrail metrics.
5. Promote to full traffic with rollback available while the old version still exists.
6. Re-baseline evals on the new version.

Leave margin: waiting until the last days removes the ability to fix surprises.

### When the timeline is short

If the candidate already meets every threshold and only a minor metric moves within agreed tolerance, the right move is to **migrate now with a canary and re-baseline**, not to rewrite everything or wait for a future version. Rewriting all prompts from scratch when nothing requires it wastes the remaining time.

### Prompts are not guarantees

An instruction such as "always keep the same output format" does not guarantee how an unevaluated model version behaves. Format stability comes from pinned versions, structured output constraints and regression tests on format.

## How the exam frames it

Typical artifacts: a deprecation notice with a date, regression results for a candidate (global and per task), a note that the system uses an alias, or a judge whose references came from the old model. The options map to pin, re-tune, re-baseline, defer and to tempting wrong moves:

- migrate immediately because the average improved, ignoring a task-level regression;
- wait until the retirement day hoping for a better version;
- stay on the old version after retirement;
- rewrite everything when the candidate already passes;
- lower all thresholds so the candidate passes;
- add a prompt instruction instead of pinning.

## Decision framework

| Situation | Response |
|---|---|
| 90 days left, global improvement, one task regressed | Pin current, re-tune that task, repeat regression, migrate with canary |
| 14 days left, candidate passes all thresholds | Migrate now with canary, re-baseline evals |
| Production uses an alias and formats changed silently | Pin a dated version; promote new versions through regression and canary |
| Eval drops after migration, humans rate new outputs equal or better, references from old model | Re-baseline references and recalibrate the judge |
| Retirement far away, candidate immature for a critical task | Defer with an internal deadline, keep pinned, monitor new versions |
| Retirement date reached | Migration is mandatory; the old version is unavailable |

## Worked example

A bank's dispute-letter generator receives a deprecation notice.

```
Notice: current version retires in 75 days.
Regression suite on candidate (1,200 cases):
- legal-clause correctness:   98.9% -> 99.2%
- tone rubric (judge, 1-5):   4.4 -> 4.1
- letters over 400 words:     12% -> 3%
Human review of 150 letters: candidate preferred or equal in 81%.
Judge references: generated with current version 18 months ago.
Downstream: letters parsed by a mail-merge system expecting
specific section headings.
```

Reasoning:

1. Correctness improved; the tone drop coincides with shorter letters and contradicts human review, which suggests the judge and references are anchored to the old style. Re-baseline is likely needed.
2. The mail-merge dependency is a hard format constraint not shown in the summary. Add a code check for section headings to the regression suite before deciding.
3. With 75 days, there is margin: **pin** the current version, add the format check, **re-tune** prompts if headings fail, **re-baseline** references and judge with human labels, then **canary** the candidate and promote well before retirement.

Why alternatives fail: migrating today ignores the untested format dependency; deferring until day 70 removes the buffer; lowering thresholds hides real regressions; forcing the candidate to write longer letters optimizes for a stale judge.

## Exam traps

- **Average hides a task regression**: global improvement is not readiness. What wins: per-task review, re-tune the regressed task.
- **Switching on retirement day**: no time to fix surprises. What wins: plan backwards with margin.
- **Staying after retirement**: impossible. What wins: migrate before the date.
- **Floating alias in production**: silent changes. What wins: pin dated versions.
- **Prompt as guarantee of format**: instructions do not control an unevaluated version. What wins: pinning, structured output and regression tests.
- **Lowering thresholds**: removes the protection of the quality floor. What wins: re-baseline with human labels when the instrument is stale.

## Key terms

- **Deprecation**: announcement that a model version will be retired.
- **Retirement date**: the date after which a version stops serving requests.
- **Dated model ID**: an identifier that refers to a fixed model snapshot.
- **Alias**: an identifier that points to the latest version and can change.
- **Behavioral drift**: changes in outputs caused by a different model version.
- **Re-baseline**: renewing references, thresholds and judge calibration against a new version.
- **Canary**: exposing a change to a small share of traffic before full rollout.

## Check yourself

- **Q:** A candidate improves the global score by 2% but JSON format failures rise from 0.5% to 6.2%, with 90 days left. What do you do? **A:** Pin the current version, re-tune the JSON task, repeat regression and migrate with a canary.
- **Q:** Why should production avoid floating aliases? **A:** They can change behavior silently; pinned versions make each change deliberate and testable.
- **Q:** After migrating, the judge scores drop but humans prefer the new answers. What is the response? **A:** Re-baseline references and recalibrate the judge on the new outputs.
- **Q:** When is deferring a valid response? **A:** Only when the retirement date leaves ample margin and the current version stays available, with an internal deadline.
