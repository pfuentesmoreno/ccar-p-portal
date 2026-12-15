# Skill 4.3: LLM-as-Judge Design and Bias

**Domain 4: Evaluation, Testing, and Optimization (17% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating the design of an LLM-as-judge or rubric-based evaluation whose results are inconsistent with human review, and selecting the correction that addresses the responsible bias (position, verbosity, self-preference, judge drift).

**One-minute summary**

- Position: favors first or second → swap order and average.
- Verbosity: rewards length → concrete rubric criteria and length control.
- Self-preference: favors its own family's outputs → judge from another family or human calibration.
- Drift: changes over time → pin judge model and prompt, recalibrate against human labels.

> Decision rule: Always calibrate against humans. Identify the bias first, then apply its specific correction.

Common traps: The generator grading itself; An uncalibrated judge.

## Why it matters

LLM-as-judge makes it possible to grade thousands of open-ended outputs quickly. But a judge is a measuring instrument, and an uncalibrated instrument produces confident wrong numbers. When a judge disagrees with human reviewers, teams are tempted to trust the judge because it is consistent and cheap, or to "fix" it with generic tweaks. The exam expects you to read the evidence, **name the specific bias**, and apply **the correction that matches it**.

## Core concepts

### Anatomy of a good judge

- **Clear rubric**: concrete criteria tied to the business goal (resolved the issue, cited the correct policy, escalated when required), not vague qualities such as "helpfulness".
- **Anchored scales**: each score level described with an example. Binary or low-cardinality scales (pass or fail, 1 to 3) are usually more reliable than fine 1 to 10 scales.
- **Reasoning before the score**: ask the judge to explain its assessment against each criterion before giving the verdict, and parse only the final score.
- **Reference-guided grading** where a correct answer exists: give the judge the reference or the source documents.
- **Pointwise or pairwise**: pointwise grades one output against the rubric; pairwise compares two outputs. Pairwise is sensitive to order effects; pointwise is sensitive to scale drift.

### Calibration against humans

A judge earns trust only after you measure its agreement with human labels on a representative **anchor set**:

- **Agreement rate**: share of cases where judge and humans agree.
- **Cohen's kappa** (conceptually): agreement corrected for the agreement you would expect by chance. High raw agreement on a skewed dataset can still mean a weak judge.
- **Confusion pattern**: where the judge disagrees (too lenient on long answers, too harsh on short ones, always prefers option one) tells you which bias is responsible.

Calibration is not a one-time event. Re-run it whenever the judge model, the judge prompt, the rubric or the output style changes.

### The four biases named in the guide

| Bias | Evidence in the data | Correction |
|---|---|---|
| Position | In pairwise comparisons, the first (or second) shown answer wins far more often than humans prefer it | Evaluate each pair twice with order swapped (or randomize order) and count only consistent preferences; treat flips as ties |
| Verbosity | Judge scores rise with answer length while human scores stay flat or fall | Rubric with explicit criteria that do not reward length, instruction not to favor longer answers, length-controlled comparisons, recalibrate with humans |
| Self-preference | The judge is the same model or prompt style as the generator and scores it well above humans | Use a judge from a different model family, or validate the judge against human labels before trusting it; never let the generator grade itself as the only signal |
| Judge drift | Scores change over time while the evaluated system and data did not change; often a floating model alias or an edited judge prompt | Pin the judge model version and prompt version; re-validate against a human-labeled anchor set on every change; monitor agreement over time |

### Corrections that do not work

- **More criteria or a longer rubric** does not remove position bias.
- **Higher temperature** adds noise but does not remove a systematic bias.
- **Few-shot examples of long, high-scoring answers** strengthen verbosity bias.
- **Self-grading by the generator** introduces self-preference.
- **Bigger sample** narrows the confidence interval around a biased number.
- **Changing the scale** (1 to 5 into 1 to 10) does not fix drift and breaks historical comparability.
- **Asking the judge for its confidence** gives an uncalibrated self-report that corrects nothing.

### Goodhart's law

When the generator is tuned to maximize an uncalibrated judge, it learns the judge's biases (longer answers, a certain style) instead of real quality. If human reviewers do not see the improvement the judge reports, the instrument is wrong, and optimizing for it makes the product worse.

### Re-baselining references after a model change

When references or judge anchors were generated by an older model, the judge may penalize a newer model for stylistic differences (more concise, differently structured) that humans do not consider worse. The correction is to **renew references and thresholds with human labels** and recalibrate the judge on the new outputs, not to force the new model to imitate the old style.

## How the exam frames it

You will see a table: judge versus human scores, win rate by position, scores by answer length, or a weekly score trend with a note that someone edited the judge prompt or that the judge uses an auto-updating alias. Your job is to:

1. Read the pattern and name the bias.
2. Pick the correction that specifically targets it.
3. Reject generic tweaks and self-grading.

Multi-response items often combine two biases, for example self-preference plus drift, and ask for one correction for each.

## Decision framework

| What you see | Bias | Winning correction |
|---|---|---|
| 68% wins for whichever answer is shown first | Position | Order swap, count consistent preferences only |
| Judge 4.6 for answers over 200 words, humans 3.2 | Verbosity | Length-neutral rubric plus human calibration |
| Same model judges its own outputs 1.1 points above humans | Self-preference | Different model family or human-validated judge |
| Scores rising for weeks with no system change | Drift | Pin judge model and prompt, re-validate on anchor set |
| Judge penalizes a new model's concise answers that humans like | Stale references | Re-baseline references and recalibrate |

## Worked example

A team compares two prompts for an insurance FAQ assistant with a pairwise judge.

```
Pairwise judge results (500 pairs)
- prompt A shown first in 250 pairs, prompt B first in 250 pairs
- winner = answer shown first: 71%
- after swapping order, same winner: 46% of pairs
Human review of 100 pairs: A preferred 49%, B preferred 51%
Judge model: same model and system prompt family as the generator
```

Reasoning:

1. The judge prefers the first position 71% of the time, and less than half of the verdicts survive an order swap. That is strong **position bias**.
2. The judge is also the same model family as the generator. With two prompts from the same generator, self-preference does not favor one arm over the other, but it inflates absolute scores and should be checked before using this judge for absolute gating.
3. Correction for the comparison: **evaluate each pair in both orders and count only consistent preferences**, treating flips as ties. Then measure agreement with the 100 human-labeled pairs.
4. After correction, the result is close to a tie, matching the humans. The team should not claim that either prompt is better.

Why alternatives fail: adding more rubric criteria leaves the order effect; raising temperature adds noise; using the generator to grade itself worsens bias; doubling the sample size narrows the interval around a biased estimate.

## Exam traps

- **Uncalibrated judge**: trusting judge scores never compared with human labels. What wins: measure agreement on an anchor set first.
- **Generic fix for a specific bias**: more criteria, more samples, higher temperature. What wins: the correction mapped to the named bias.
- **Self-grading generator**: the model rates its own outputs. What wins: independent judge validated against humans.
- **Drift mistaken for improvement**: scores rise while nothing changed. What wins: pin and re-validate the judge.
- **Optimizing for the judge**: teaching the generator to write longer answers. What wins: fix the rubric, then optimize.

## Key terms

- **Pointwise grading**: scoring one output against a rubric.
- **Pairwise grading**: choosing the better of two outputs.
- **Order swap**: repeating a pairwise comparison with positions reversed.
- **Anchor set**: a fixed human-labeled set used to calibrate and re-validate a judge.
- **Cohen's kappa**: agreement between two raters corrected for chance agreement.
- **Judge drift**: change in judge behavior over time caused by model, prompt or rubric changes.
- **Self-preference bias**: a judge favoring outputs from its own model or style.

## Check yourself

- **Q:** A judge's scores rise with answer length while human scores fall. Which bias and which fix? **A:** Verbosity bias; a rubric that does not reward length, length control and recalibration with humans.
- **Q:** A judge points to an auto-updating alias and its scores crept up for two months. What do you do? **A:** Pin the judge model and prompt versions and re-validate against a human-labeled anchor set.
- **Q:** Why is asking the judge for a confidence score not a correction? **A:** Self-reported confidence is uncalibrated and does not remove systematic bias.
- **Q:** Two prompts look different under a pairwise judge, but humans split 50/50 and the first-shown answer wins 70% of the time. What is the conclusion? **A:** The difference is position bias; swap orders, count consistent preferences and expect a tie.
