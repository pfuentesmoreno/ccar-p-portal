# Skill 4.4: Experimental Design for Configuration Comparison

**Domain 4: Evaluation, Testing, and Optimization (17% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Applying an experimental design that, within a stated sample and cost budget, yields an interpretable comparison of two candidate prompt or model configurations, including the number of trials per case needed to separate the configuration effect from run-to-run variance.

**One-minute summary**

- Paired design: the same cases for A and B.
- Multiple runs per case: outputs are non-deterministic.
- Fixed rubric and a held-out set distinct from the tuning set.
- Offline on labeled data first; online A/B with significance later.

> Decision rule: Same cases, several runs, fixed rubric. One run per case cannot separate signal from noise.

Common traps: One run per case; Comparing on the tuning set.

## Why it matters

Claude outputs are not deterministic, and cases differ wildly in difficulty. If you run configuration A on one set of cases and configuration B on another, once each, the difference you observe is a mixture of three things: the configuration effect you care about, the difference between the case sets, and run-to-run noise. Many "wins" reported by teams are pure noise. This skill asks you to spend a fixed budget so that the result is **interpretable**: if B looks better, it really is, and if it does not, you know the difference is too small to matter.

## Core concepts

### Three sources of variation

1. **Configuration effect**: what you want to measure.
2. **Between-case variation**: some cases are easy, some are hard. Comparing different case sets mixes this into the result.
3. **Run-to-run variance**: the same case with the same configuration can score differently on repeated runs. Setting temperature to zero reduces it but does not reliably remove it, and it changes the configuration you would deploy.

### Paired design: same cases for both arms

Run **both configurations on the same cases** and compare the **per-case differences**. Each case acts as its own control, so between-case variation cancels out. A paired design typically needs far fewer cases than an unpaired one to detect the same effect. Assigning cases 1 to 100 to A and 101 to 200 to B throws that advantage away.

### Multiple trials per case

When a pilot shows that repeated runs of the same case vary a lot (for example, scores ranging from 3.4 to 4.6 on a 1 to 5 rubric), a single run per case cannot separate the effect from the noise. Run **several trials per case** and average per case before comparing. The more variance within a case relative to the expected effect, the more trials you need.

### Spending the budget

The budget equation is simple:

```
calls = cases x configurations x trials per case
```

With 2,000 calls and two configurations, you can do 1,000 cases with 1 trial, 500 with 2, 250 with 4. The right split depends on the variance structure:

- If run-to-run variance is high, you need enough trials to stabilize each case, typically several.
- You also need enough cases to represent the deployed distribution and its key segments.
- Always use **real, representative, held-out cases**; synthetic padding or a handful of "hard" cases do not represent production.

### Fixed instrument, blind grading

Both arms must be graded by the **same rubric and the same grader**, ideally without the grader knowing which configuration produced the output. A different judge per arm makes the scores incomparable.

### Significance and confidence intervals

Before declaring a winner, check that the difference is larger than what chance would produce. Conceptually:

- Report the difference with a **confidence interval**.
- For paired binary outcomes, compare discordant pairs (cases where only one arm succeeded); for paired scores, test the mean of per-case differences; a bootstrap over cases works for most metrics.
- A useful mental check: the standard error of a proportion near 90% on 100 cases is about 3 percentage points; on 400 cases it is about 1.5 points. A 3-point difference on 50 cases measured once each is not evidence.

### Peeking and tuning on the test set

- **Peeking**: stopping the experiment as soon as B is ahead inflates false positives. Decide sample size first.
- **Tuning on the test set**: iterating on B's prompt with the same cases you then use to compare overfits B to those cases. Keep a separate development set for tuning and a held-out set for the comparison.

### pass@k and pass^k for agents

For agentic tasks run several times:

- **pass@k**: the probability that at least one of k attempts succeeds. Relevant when a human or system can pick the best attempt.
- **pass^k**: the probability that all k attempts succeed. Relevant for reliability: a customer-facing agent must succeed every time.

A configuration can improve pass@k while worsening pass^k. Choose the metric that matches how the system is used.

### Offline first, then online

Offline paired comparison on labeled data comes **before** any live traffic. Online A/B tests and canaries come after, to confirm real-world behavior with guardrail metrics (latency, errors, refusals, cost). Skipping offline evaluation exposes users to an unproven change; skipping the significance check turns the A/B into a coin flip.

## How the exam frames it

Stems give a budget (calls or dollars), the number of labeled cases, and a pilot showing run-to-run variance. Options propose different designs. The correct option is almost always:

- **paired** (same cases for both configurations);
- **multiple trials per case** when variance is high;
- **held-out, representative data**;
- **same rubric and grader**, blind if possible;
- **fits the budget exactly**.

Expect arithmetic: 250 cases x 2 configurations x 4 trials = 2,000 calls; 120 x 2 x 3 = 720.

## Decision framework

| Design element | Choose | Reject |
|---|---|---|
| Case assignment | Same cases for both arms | Different case sets per arm |
| Trials | Several per case when the pilot shows high variance | One run per case |
| Data | Representative held-out cases | Synthetic padding, ten hardest cases, the tuning set |
| Grader | Same rubric and grader, blind | Different judge per arm |
| Stopping | Sample size fixed in advance | Stop when B leads |
| Baseline | Concurrent run of A | Historical production average of A |
| Decision | Difference beyond noise with interval | Raw difference smaller than run-to-run variance |

## Worked example

A team must choose between two system prompts for a tax-advice assistant before any user sees it.

```
Budget: 1,800 calls
Held-out set: 450 labeled cases (stratified by tax topic)
Pilot: one case run 6 times with prompt A scored 0.55, 0.70,
0.80, 0.60, 0.75, 0.65 (rubric 0-1)
Grader: fixed rubric, LLM judge calibrated against
accountant labels (agreement 0.88)
```

Reasoning:

1. Run-to-run variance is large (0.55 to 0.80 on one case), so a single run per case would be unreliable.
2. A paired design is mandatory: both prompts on the same cases.
3. Budget: 1,800 calls / 2 prompts = 900 runs per prompt. Options: 450 cases x 2 trials, 300 x 3, 225 x 4.
4. With large within-case variance, 300 cases x 3 trials balances representativeness (still stratified across topics) and stability per case. Average the trials per case, compute per-case differences, report the mean difference with a confidence interval.
5. Use the calibrated judge with the fixed rubric for both arms, blind to the arm.

Why alternatives fail: 450 cases split between prompts loses pairing; one trial each ignores the pilot evidence; tuning prompt B on the same 450 cases and then comparing contaminates the result; comparing B against last quarter's production average of A confounds time and data.

## Exam traps

- **Single run per case**: mistakes noise for effect. What wins: repeated trials, averaged per case.
- **Different cases per arm**: case difficulty leaks into the result. What wins: paired design.
- **Historical baseline**: different period, different data, different measurement. What wins: concurrent comparison.
- **Synthetic cases to inflate N**: not representative. What wins: real held-out cases, fewer trials if needed.
- **Peeking**: stopping when ahead. What wins: pre-set sample size and a significance check.
- **Temperature zero as a cure**: does not reliably remove non-determinism and changes the deployed configuration. What wins: trials.
- **Tuning on the test set**: optimistic, overfit numbers. What wins: separate development and held-out sets.

## Key terms

- **Paired design**: both configurations evaluated on the same cases, compared case by case.
- **Run-to-run variance**: variation of results when the same input and configuration are run repeatedly.
- **Trial**: one execution of a case with a configuration.
- **Confidence interval**: a range likely to contain the true difference.
- **Peeking**: repeatedly checking results and stopping early when favorable.
- **pass@k**: probability that at least one of k attempts succeeds.
- **pass^k**: probability that all k attempts succeed.

## Check yourself

- **Q:** B beat A by 3% on 50 cases run once, and A alone varies by 4% between runs. What do you conclude? **A:** The result is not interpretable; use paired cases, several trials per case and a significance check.
- **Q:** Budget 720 calls, 120 labeled cases, two models, high variance. What design? **A:** All 120 cases on both models with 3 trials each, same rubric, compare per-case differences.
- **Q:** Why is assigning half the cases to each configuration weaker? **A:** Differences between the case sets get mixed into the configuration effect.
- **Q:** For a customer-facing agent that must succeed every time, which metric matters more, pass@k or pass^k? **A:** pass^k, because it measures consistent success across attempts.
