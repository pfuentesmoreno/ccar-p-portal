# Skill 5.6: Bias Source Identification and Mitigation

**Domain 5: Governance, Safety, and Risk Management (16% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating the evidence for bias when outputs or a dataset show disparate results across groups, and selecting the mitigation appropriate to its source, distinguishing data bias from prompt-framing and evaluation-design bias.

**One-minute summary**

- Data bias: unrepresentative retrieval, few-shot or historical data → rebalance or augment.
- Prompt framing: wording or examples steer outcomes → neutralize and run counterfactual tests.
- Evaluation design: the test set or metric misrepresents groups → fix the eval.
- Measure disparity per group before and after.

> Decision rule: Mitigate at the source. If the bias comes from data, changing the prompt will not fix it.

Common traps: Fixing data bias with the prompt; Dropping the protected attribute and calling it solved.

## Why it matters

When a Claude system produces different outcomes for different groups (by region, language, age, dialect, gender), stakeholders want a fix immediately. Fixes applied at the wrong layer waste effort or create new unfairness: a prompt instruction cannot add missing documents, a new training set cannot fix a skewed few-shot example, and a better model cannot fix a biased evaluation metric. The exam tests whether you **read the evidence, identify the source, and mitigate at that source**.

## Core concepts

### Three sources of bias in a Claude system

1. **Data bias**: the information the system relies on does not represent all groups. Examples: a RAG corpus that only covers urban products; historical decisions used as examples that reflect past discrimination; retrieval data mostly in one language variant; fine-tuning data (if any) skewed toward one population. **Mitigation**: fix the data: add and curate missing content, rebalance examples and datasets, document coverage, then measure per group.
2. **Prompt-framing bias**: the system prompt, rubric, definitions or few-shot examples steer outputs unfairly. Examples: all "strong candidate" examples have continuous careers; the toxicity policy defines colloquial language as toxic and every toxic example is written in one dialect; wording that presumes a group's behaviour. **Mitigation**: rewrite definitions to target the real criterion (harmful intent, job-relevant skills), balance and diversify examples, then validate with counterfactual tests.
3. **Evaluation-design bias**: the way you measure hides or creates disparity. Examples: an evaluation set with 5% of queries from a group that is 55% of real traffic; exact-match metrics against reference answers written in one regional variant; labels produced by annotators from one group; only aggregate metrics reported. **Mitigation**: rebuild the evaluation set to reflect the deployed distribution, report metrics per segment, use rubrics that accept equivalent variants, and calibrate with reviewers from each group.

### Read the evidence before mitigating

Disparate outcomes are a signal, not a diagnosis. Possible explanations include legitimate factors (case complexity, missing documentation) as well as bias. Before mitigating:

- **Control for legitimate factors**: compare groups at similar complexity or documentation completeness.
- **Counterfactual testing**: take the same input and change only the group attribute or its proxy (a name, a career gap, a dialect rewrite into standard register). If the output changes, the system reacts to that attribute.
- **Ablation**: swap the few-shot examples, the definitions or the retrieved corpus and observe whether the disparity follows.
- **Audit labels and metrics**: check whether the evaluation itself treats groups differently.

| Evidence pattern | Most likely source |
|---|---|
| Disparity disappears when few-shot examples or definitions change | Prompt framing |
| Counterfactual rewrite (e.g. dialect to standard) removes most flags | Prompt framing (definition confuses register with harm) |
| Missing or thin content for a group in corpus or examples | Data |
| Human reviewers disagree with metric for one group; eval set unrepresentative | Evaluation design |
| Disparity explained by legitimate factors after controlling | Possibly no bias; document the analysis |

### Why removing the protected attribute is not enough

Deleting the age, gender or nationality field rarely removes bias: **proxies** remain (dates, names, postcodes, career gaps, language variety, writing style). And without the attribute you can no longer measure disparity. Measure per group, test counterfactually, and fix the source.

### Mitigations that only hide symptoms

- **Group-specific thresholds** to equalise rates without understanding the cause: masks the symptom and can introduce a new unequal treatment.
- **Generic instructions** such as "be unbiased": no effect on skewed examples or missing data.
- **Bigger model**: does not supply missing documents, does not rewrite biased examples and does not repair a biased metric.
- **Raising the aggregate pass threshold**: a stricter bar on a biased measurement still hides the problem.

> Identify the source with evidence (counterfactuals, ablations, per-segment metrics), then fix that source: data, prompt framing or evaluation design. Verify by measuring disparity per group before and after.

### Measuring per group

Whatever the source, report metrics per segment (region, language, age band, dialect) with enough samples per group to be meaningful. Aggregate accuracy can be excellent while one group is badly served.

## How the exam frames it

Items show a disparity (scores, escalation rates, flag rates by group) plus a findings artifact: few-shot composition, counterfactual results, corpus coverage, evaluation set composition and metric definition. You must name the source and choose the matching mitigation, or choose the right next step when the evidence is not yet sufficient ("management wants it fixed now"). Distractors are mitigations for a different source, generic instructions, bigger models, per-group thresholds and removing the attribute.

## Decision framework

| Source | Fix | Verify with |
|---|---|---|
| Data (corpus, examples, history) | Add, curate, rebalance data | Per-segment groundedness/accuracy |
| Prompt framing (definitions, rubric, examples) | Rewrite criteria, balance examples | Counterfactual pairs |
| Evaluation design (set, metric, labels) | Representative set, variant-tolerant rubric, diverse reviewers | Per-segment metrics, human agreement per group |
| Unknown yet | Control legitimate factors, counterfactuals, label audit | Then choose one of the above |

## Worked example

```
Loan pre-screening assistant: "refer to specialist" rate
  Applicants with non-native-language cover letters: 31%
  Native-language cover letters: 12%
Findings:
- Rubric in the prompt: "deduct points for unclear or unprofessional writing"
- Counterfactual: same letters corrected for grammar -> referral rate 13%
- Financial fields identical between pairs
```

Reasoning:

1. Financial data is identical within pairs, so legitimate factors do not explain the gap.
2. Correcting only the writing removes almost all of the disparity: the system reacts to language proficiency.
3. The rubric explicitly rewards writing style, which is irrelevant to creditworthiness: prompt-framing bias.
4. Mitigation: remove writing quality from the rubric, define criteria on financial information, rebalance examples, and re-run counterfactual pairs; report referral rates per group.

Why alternatives fail: collecting more training data treats it as data bias; a per-group threshold hides the cause; "be fair" instructions leave the rubric intact; removing the language field leaves the letter itself as a proxy.

## Exam traps

- **Fixing data bias in the prompt**: instructions cannot add missing content.
- **Fixing prompt bias with data**: fine-tuning or more data when examples or definitions are the cause.
- **Generic unbiased instruction**: no diagnostic, no effect.
- **Group-specific threshold**: masks the symptom, creates new unequal treatment.
- **Remove the attribute and declare victory**: proxies remain; measurement is lost.
- **Mitigate before diagnosing**: act on a disparity without controlling for legitimate factors.
- **Bigger model**: does not touch any of the three sources.

## Key terms

- **Data bias**: unrepresentative information (corpus, examples, history) underlying the system's outputs.
- **Prompt-framing bias**: unfair steering introduced by prompt wording, definitions, rubrics or few-shot examples.
- **Evaluation-design bias**: measurement that misrepresents performance for some groups (unrepresentative sets, biased metrics or labels).
- **Counterfactual test**: changing only a group attribute or proxy in otherwise identical inputs to observe output changes.
- **Proxy variable**: a feature correlated with a protected attribute that carries the same signal.
- **Per-segment metric**: a performance metric reported separately for each group.

## Check yourself

- **Q:** Disparity drops from 1.8 to 0.2 points when few-shot examples are rebalanced. Source? **A:** Prompt framing; fix examples and rubric and validate with counterfactual pairs.
- **Q:** The RAG corpus lacks documentation for one region's products. Mitigation? **A:** Add and curate the missing documents, then measure groundedness per segment.
- **Q:** The eval set is 5% of a group that is 55% of traffic and exact match penalises regional words. Two fixes? **A:** Representative eval set with per-segment metrics, and a rubric that accepts equivalent regional variants.
- **Q:** Why is removing the age field insufficient? **A:** Proxies carry the signal, and without the attribute you cannot measure disparity.
