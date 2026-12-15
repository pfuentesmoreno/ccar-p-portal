# Domain 4 overview: Evaluation, Testing, and Optimization (17%)

## Domain 4 at a glance

Domain 4, **Evaluation, Testing, and Optimization**, carries **17%** of the scored items, roughly **10 of the 60 scored questions**. It is the domain where the exam checks whether you behave like an engineer or like a gambler: do you measure before you change, and do you trust a number only when the instrument that produced it is trustworthy?

Items in this domain almost always hand you an artifact and ask you to reason from it. Expect:

- **Eval result tables**, often sliced by segment, document type, language or query type, where the overall average hides a weak slice.
- **Judge-versus-human data**: agreement rates, score distributions by answer length or by position, scores that drift over weeks.
- **Traces and logs**: retrieved chunks with ranks and scores, tool calls with parameters and errors, subagent hand-offs, final answers with citations.
- **Telemetry**: input and output tokens per request, cache hit rate, time to first token, p95 latency, cost per step.
- **Deprecation notices and regression results** for a candidate model version.

## The mindset: measure before you change

> When something fails, the winning answer almost never starts with "switch to a bigger model". It starts with "find out which dimension, which slice, which component" and then applies the narrowest fix that the evidence supports.

Three habits separate correct answers from distractors:

1. **The measurement must match the decision.** A prompt change, a model change and a release gate each need an evaluation built from the business outcome and the deployed distribution.
2. **The instrument must be calibrated.** An LLM judge, a reference set or a rubric is part of the measuring device. If it disagrees with humans, fix the instrument before trusting its verdict.
3. **Optimization has a floor.** Cost and latency work is valid only while the eval shows quality above the stated floor.

## Skills in this domain

| Skill | What you must be able to do |
|---|---|
| Evaluation Coverage Gaps | Name the metric dimension or grading target that was missing when a failure reached production |
| Deriving Evaluations from Business Processes | Pick the valid slice of a business process, derive the success criterion, choose the method mix |
| LLM-as-Judge Design and Bias | Diagnose position, verbosity, self-preference or drift and apply the matching correction |
| Experimental Design for Configuration Comparison | Design a paired, multi-trial comparison inside a sample and cost budget |
| Root-Cause Isolation from Logs and Traces | Separate prompt failure, retrieval failure, hallucination, tool or subagent error and model mismatch |
| Cost and Latency Optimization | Find where spend or latency concentrates in telemetry and cut it without breaking the quality floor |
| Model Version Migration | Choose pin, re-tune, re-baseline or defer against a deprecation timeline |

## The gated release pipeline

Every change to a Claude system (prompt, model, retrieval, tool) should earn its way to full traffic:

1. **Version the change** (prompt version, dated model ID, index build).
2. **Regression test** against the golden set and the regression suite of past failures.
3. **Offline eval, sliced by segment**, graded with code checks plus a de-biased, human-calibrated judge.
4. **Significance check** on the difference, with paired design and repeated trials.
5. **Canary** on a small share of live traffic, watching quality signals, latency, errors, refusals and cost.
6. **Full traffic with rollback ready.**

Scenario items often describe a team that skipped one of these steps. Spot the skipped step and you usually have the answer.

## Top rules for this domain

- Find the **missing dimension**, do not reinforce the dimension you already measure.
- For agents, grade the **end state and tool calls**, not only the final message.
- If the requirement is per segment, **measure per segment**.
- Calibrate every judge **against human labels**; correct the specific bias.
- Same cases for both arms, **several trials per case**, fixed rubric, held-out data.
- Read the trace in order: retrieved? in context? tool result? prompt? model capability?
- Optimize where telemetry shows the spend, and **re-run the eval** to prove the floor holds.
- **Pin dated model versions**, regression-test candidates, migrate with margin before retirement.
