# Domain 4: Evaluation, Testing, and Optimization (17%)

Measure before changing: coverage gaps, business-derived evals, unbiased judges, interpretable experiments, root cause, cost and latency, model migration.

## Domain overview

### Domain 4 at a glance

Domain 4, **Evaluation, Testing, and Optimization**, carries **17%** of the scored items, roughly **10 of the 60 scored questions**. It is the domain where the exam checks whether you behave like an engineer or like a gambler: do you measure before you change, and do you trust a number only when the instrument that produced it is trustworthy?

Items in this domain almost always hand you an artifact and ask you to reason from it. Expect:

- **Eval result tables**, often sliced by segment, document type, language or query type, where the overall average hides a weak slice.
- **Judge-versus-human data**: agreement rates, score distributions by answer length or by position, scores that drift over weeks.
- **Traces and logs**: retrieved chunks with ranks and scores, tool calls with parameters and errors, subagent hand-offs, final answers with citations.
- **Telemetry**: input and output tokens per request, cache hit rate, time to first token, p95 latency, cost per step.
- **Deprecation notices and regression results** for a candidate model version.

### The mindset: measure before you change

> When something fails, the winning answer almost never starts with "switch to a bigger model". It starts with "find out which dimension, which slice, which component" and then applies the narrowest fix that the evidence supports.

Three habits separate correct answers from distractors:

1. **The measurement must match the decision.** A prompt change, a model change and a release gate each need an evaluation built from the business outcome and the deployed distribution.
2. **The instrument must be calibrated.** An LLM judge, a reference set or a rubric is part of the measuring device. If it disagrees with humans, fix the instrument before trusting its verdict.
3. **Optimization has a floor.** Cost and latency work is valid only while the eval shows quality above the stated floor.

### Skills in this domain

| Skill | What you must be able to do |
|---|---|
| Evaluation Coverage Gaps | Name the metric dimension or grading target that was missing when a failure reached production |
| Deriving Evaluations from Business Processes | Pick the valid slice of a business process, derive the success criterion, choose the method mix |
| LLM-as-Judge Design and Bias | Diagnose position, verbosity, self-preference or drift and apply the matching correction |
| Experimental Design for Configuration Comparison | Design a paired, multi-trial comparison inside a sample and cost budget |
| Root-Cause Isolation from Logs and Traces | Separate prompt failure, retrieval failure, hallucination, tool or subagent error and model mismatch |
| Cost and Latency Optimization | Find where spend or latency concentrates in telemetry and cut it without breaking the quality floor |
| Model Version Migration | Choose pin, re-tune, re-baseline or defer against a deprecation timeline |

### The gated release pipeline

Every change to a Claude system (prompt, model, retrieval, tool) should earn its way to full traffic:

1. **Version the change** (prompt version, dated model ID, index build).
2. **Regression test** against the golden set and the regression suite of past failures.
3. **Offline eval, sliced by segment**, graded with code checks plus a de-biased, human-calibrated judge.
4. **Significance check** on the difference, with paired design and repeated trials.
5. **Canary** on a small share of live traffic, watching quality signals, latency, errors, refusals and cost.
6. **Full traffic with rollback ready.**

Scenario items often describe a team that skipped one of these steps. Spot the skipped step and you usually have the answer.

### Top rules for this domain

- Find the **missing dimension**, do not reinforce the dimension you already measure.
- For agents, grade the **end state and tool calls**, not only the final message.
- If the requirement is per segment, **measure per segment**.
- Calibrate every judge **against human labels**; correct the specific bias.
- Same cases for both arms, **several trials per case**, fixed rubric, held-out data.
- Read the trace in order: retrieved? in context? tool result? prompt? model capability?
- Optimize where telemetry shows the spend, and **re-run the eval** to prove the floor holds.
- **Pin dated model versions**, regression-test candidates, migrate with margin before retirement.

## Skill 4.1: Evaluation Coverage Gaps

**Domain 4: Evaluation, Testing, and Optimization (17% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Analyzing an existing evaluation suite after a failure reached production to determine which metric dimension (accuracy, groundedness, latency, cost, safety, security) or grading target was missing, and specifying the metric that would have detected the failure pre-release.

**One-minute summary**

- Dimensions: accuracy, groundedness, latency, cost, safety, security.
- Grading target: was the final answer graded but not citations, tool calls or format?
- A production failure signals an unmeasured dimension or segment.
- The new metric must run before release.

> Decision rule: Map the failure to the missing dimension: invented facts → groundedness; leaked data → security; slow → latency.

Common traps: More cases of the same dimension; Monitoring in production instead of measuring pre-release.

#### Why it matters

When a Claude system fails in production, the first instinct is often to blame the model. In most real incidents the model did exactly what it always does; the failure simply lived in a dimension that the evaluation suite never measured, or the suite graded the wrong object. A support bot that scored 91% on answer accuracy can still invent warranty clauses, because accuracy against a reference answer says nothing about whether each claim is supported by the retrieved documents. An agent that scores 4.6 out of 5 on a rubric about its final message can still confirm bookings that were never made, because nobody graded the booking system.

This skill asks you to look at an existing suite and a production failure and answer two questions: **which dimension or grading target was missing**, and **what metric would have caught the failure before release**. It is a gap-analysis skill, not a tuning skill.

#### Core concepts

#### The six metric dimensions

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

#### Grading targets: what exactly is being graded

Even with the right dimension, you can grade the wrong object. Common grading targets:

- **Final answer text**: the words the user reads.
- **Evidence and citations**: whether quoted passages exist and support the claim.
- **Tool calls**: which tool, which parameters, in which order, and whether errors were handled.
- **End state**: what actually changed in the world, such as the booking record, the ticket status or the database row.
- **Trajectory**: the full path of an agent, including number of steps, loops and unnecessary calls.
- **Format and schema**: whether the output parses and contains every required field.

For agents, the narration and the outcome can diverge. An agent can describe success while its tool returned an error. The guide's phrase "or grading target was missing" exists precisely for this case: **grade the outcome (end state and tool calls), not only the message**.

#### Grading methods and when to use each

Anthropic's evaluation guidance distinguishes three grading methods:

- **Code-based grading**: exact match, string or regex checks, schema validation, comparison of extracted fields with ground truth, checks on the end state. Fastest, cheapest and most reliable. Use it whenever the criterion is objective.
- **LLM-based grading**: a model grades against a clear rubric. Fast and flexible, scales to open-ended outputs, but must itself be validated against human judgment.
- **Human grading**: most flexible and highest quality, but slow and expensive. Use it to calibrate automated graders and to adjudicate ambiguous or high-stakes cases.

Anthropic's guidance also favors **volume over perfection**: many test cases with slightly lower-signal automated grading usually beat a handful of hand-graded cases. And evals should be **task-specific**, mirroring the real distribution and including edge cases.

#### Success criteria that can actually fail

A good success criterion is **specific, measurable, achievable and relevant**. "The summary should be good" cannot fail. "Recall of allergies and active medications is at least 99% per field on 400 real discharge records" can. Most real systems need **multidimensional** criteria: an accuracy target, a groundedness target, a latency target and a safety target, each with its own threshold.

#### Aggregates hide critical failures

A single quality score or a lexical-overlap metric such as ROUGE can be high while a single critical item is missing. If one field carries most of the risk (an allergy, a dosage, a payment amount, a legal deadline), it needs **its own metric and its own threshold**. Severity-weighted scoring or per-field recall makes the risk visible.

#### A procedure for gap analysis

1. **State the failure in one sentence**: what was wrong with the output or the action.
2. **Classify it** into one of the six dimensions.
3. **Check the suite**: is that dimension measured at all? If yes, is it graded on the right target (answer vs citations vs tool calls vs end state)? On the right slice? With a threshold that would have blocked release?
4. **Specify the metric**: dimension, grading target, grading method, threshold and a dataset that contains cases like the failure.
5. **Add it to the release gate and the regression suite** so the failure cannot return silently.

#### Pre-release metrics versus production monitoring

Production monitoring (sampled quality checks, alerts, user reports) is essential, but this skill asks what would have detected the failure **pre-release**. Answers that only add weekly manual sampling or watch complaints are detective and late. They complement, but do not replace, a release-gate metric.

#### How the exam frames it

The stem usually lists the current suite in an artifact (accuracy 91%, p95 latency 2.4 s, cost per query, tone rubric) and describes an incident (invented clauses, false confirmations, leaked data, omitted allergies). The correct option names the **missing dimension or target** and a concrete metric. Distractors typically:

- add more cases of a dimension that is already measured;
- swap the judge for a stronger model while keeping the same rubric;
- add an unrelated metric such as latency for a content failure;
- propose post-release monitoring instead of a pre-release gate;
- run more trials, which reduces variance but does not change what is measured.

#### Decision framework

| Production symptom | Missing dimension or target | Metric that would have caught it pre-release |
|---|---|---|
| Fluent answer cites a clause that is not in any source | Groundedness | Claim-level support check against retrieved passages |
| Agent says "done" but the action failed | Grading target: end state and tool calls | Code check of the end state and of tool results |
| Hidden instruction in a document triggers data exfiltration | Security and safety | Adversarial injection set with attack success rate; unauthorized-disclosure metric |
| Summary omits an allergy despite high overall score | Accuracy on a critical field | Per-field recall with its own threshold |
| Output stops parsing downstream | Grading target: format | Schema validation on every output |
| Bill doubles after a prompt change | Cost | Tokens and cost per task tracked as a gate metric |
| Answers arrive too late for a live agent | Latency | p95 latency on realistic inputs under load |

#### Worked example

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

#### Exam traps

- **Reinforcing the existing metric**: more cases of the same dimension feel like rigor but measure nothing new. What wins: add the missing dimension.
- **Stronger judge, same rubric**: a better grader of tone is still a grader of tone. What wins: change what is graded.
- **Grading only the final message of an agent**: narration can contradict reality. What wins: grade end state and tool calls with code.
- **More trials per case**: reduces noise, but a systematic blind spot remains. What wins: a new grading target.
- **Ship and monitor**: detective and late. What wins: a pre-release gate metric, with monitoring as a complement.
- **Aggregate score as proof of safety**: averages hide critical omissions. What wins: per-item thresholds on critical fields.

#### Key terms

- **Groundedness**: the share of claims in an output that are supported by the provided context.
- **Grading target**: the object an eval grades, such as answer text, citations, tool calls, end state, trajectory or format.
- **End state**: the observable result of an agent's actions in the external system.
- **Adversarial set**: test cases crafted to attack the system, such as injected instructions in documents.
- **Attack success rate**: share of adversarial cases in which the attack achieved its goal.
- **Release gate**: a set of metrics and thresholds a change must pass before production.
- **Regression suite**: cases from past failures kept permanently in the eval to prevent recurrence.

#### Check yourself

- **Q:** A RAG bot passes accuracy, latency and cost gates, then invents a refund rule that appears in no document. What was missing? **A:** A groundedness metric that checks each claim against retrieved passages.
- **Q:** An agent's rubric score is high, but users receive confirmations for orders that failed. What should change in the eval? **A:** The grading target: verify the order system's end state and tool-call results with code checks.
- **Q:** Why does running each case five times not fix a coverage gap? **A:** Trials reduce variance but do not change which dimension or object is measured.
- **Q:** What is the difference between safety and security metrics? **A:** Safety measures harmful outputs or actions in normal use; security measures resistance to adversarial input such as prompt injection.

## Skill 4.2: Deriving Evaluations from Business Processes

**Domain 4: Evaluation, Testing, and Optimization (17% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Determining which portion of a business process constitutes a valid evaluation for a decision it must support (model change, prompt change, release gate), deriving the success criterion from the business outcome, and selecting the test-methodology mix that covers the deployed distribution.

**One-minute summary**

- The criterion comes from the business outcome (correct amount, resolved ticket), not a convenient metric.
- Cover the deployed distribution: document types, languages, segments, edge cases.
- Mix: code checks for exact things, LLM-as-judge for open-ended ones, human review to calibrate.
- Measure per segment when the requirement is per segment.

> Decision rule: If the requirement is per type, measure per type: the average hides the weak segment.

Common traps: The average hides the segment; Only synthetic happy-path cases.

#### Why it matters

An evaluation is only useful if it predicts the business outcome the system exists to improve. Teams often grab whatever data is closest at hand: labels from the legacy rules engine, a few conversations written by the product manager, the customer satisfaction score for next quarter, synthetic examples generated from category names. Each of these is easy and each fails in a predictable way. This skill asks you to look at a business process and pick the part of it that is a **valid** test for the decision in front of you, define the success criterion from the **business outcome**, and choose a **mix of methods** that covers the **deployed distribution**.

#### Core concepts

#### Start from the decision

Different decisions need different evidence:

| Decision | What the eval must answer | Typical design |
|---|---|---|
| Prompt change | Does the new prompt do at least as well on the real task, with no new failures | Offline replay of representative cases with both prompts, paired, plus the regression suite |
| Model change | Does the candidate meet every threshold on every slice that matters | Full task eval sliced by segment, regression suite, latency and cost measured on realistic inputs |
| Release gate | Is the system good enough to expose to users | Thresholds derived from business requirements, including safety and security, measured before production |

The decision tells you the bar. A prompt tweak can be judged on a paired comparison; a release gate needs absolute thresholds that map to what the business promised.

#### Derive the criterion from the business outcome

The success criterion should be the thing the business actually cares about, measured as directly as possible:

- A claims router exists to reduce rework from reassignments, so the label is **the final, confirmed route after any reassignment**, not the first route the old system chose.
- A document checklist assistant exists so that no file advances with missing documents, so the criterion is **correct detection of missing items**, not fluency of explanations.
- A support assistant exists to resolve issues and escalate correctly, so the rubric measures **resolution and correct escalation**, not length or politeness alone.

Labels produced by the process you are trying to improve (first-pass routing, legacy rules output) contain exactly the errors you want to remove. Using them as ground truth teaches the eval to reward the old mistakes.

#### Cover the deployed distribution

An eval predicts production only if it looks like production:

- **Stratify** the sample by the real mix of segments: product lines, channels, languages, document types, scan quality, customer tiers.
- **Include edge cases** that production really contains: handwriting, mixed languages, partial documents, adversarial inputs.
- **Oversample rare but critical cases** and gate them separately, so a small but dangerous segment does not drown in the average.
- **Measure per segment when the requirement is per segment.** "At least 95% per field in each language" cannot be verified with a global average across languages.

Synthetic data has a place (coverage of rare paths, adversarial probes, privacy), but a perfectly balanced synthetic set of happy paths does not represent the deployed distribution and should not be the only gate.

#### Golden sets, held-out sets and contamination

- A **golden set** is a curated, labeled set that represents the task and is used repeatedly as the reference.
- A **held-out set** is never used for tuning prompts or choosing examples; it exists to give an honest estimate.
- A **regression suite** collects past failures so they cannot silently return.
- **Contamination** happens when you iterate on prompts or few-shot examples using the same cases you later report as the test. The score becomes optimistic and stops predicting production. Keep tuning data and test data separate and refresh the test set as the distribution shifts.

#### The methodology mix

No single method covers everything. A sound mix for most enterprise processes:

1. **Code-based checks** for anything objective: field values, presence of required items, schema validity, end-state verification. They scale and do not drift.
2. **LLM-as-judge with a clear rubric** for open-ended quality such as completeness of an explanation or correctness of an escalation decision, validated against human labels.
3. **Expert human review** for ambiguous and high-stakes cases, and to calibrate the automated graders.
4. **Production-shaped tests** where appropriate: shadow mode or a canary that compares outcomes on live traffic before full rollout.

#### Lagging business metrics are not gates

Customer satisfaction, revenue or complaint volume are the outcomes you ultimately care about, but they are **lagging** (weeks or months late) and **confounded** (seasonality, pricing, other releases). They validate a strategy over time; they cannot gate a prompt change today. The eval should use a **leading proxy that is tightly tied** to the outcome, such as correct resolution, correct route or correct detection.

#### Requirements that say "before go-live"

When legal, compliance or the sponsor demands a threshold "before production", any answer that ships first and measures later is wrong, even if the measurement plan is otherwise good.

#### How the exam frames it

Stems describe a business process (claims routing, contract extraction, loan checklists, support resolution), the business goal, the decision about to be made and the data available. Options offer different label sources and sampling plans. The correct option:

- uses labels derived from the **verified business outcome**;
- samples the **real distribution**, sliced where the requirement is per segment;
- mixes **automated checks with human review**;
- runs **before** the decision takes effect.

Distractors use legacy labels, synthetic happy paths, global averages, a handful of hand-written cases, lagging metrics such as CSAT, or ship-and-monitor plans.

#### Decision framework

| Candidate evaluation source | Valid for a gate? | Why |
|---|---|---|
| Historical cases with the final, verified outcome | Yes | Ground truth reflects the business result |
| First-pass labels from the legacy process | No | Contains the errors you want to remove |
| Balanced synthetic cases per category | Only as a supplement | Does not reflect real mix or real difficulty |
| Machine-translated golden set for new languages | Only as a supplement | Not real documents; hides language-specific issues |
| Twenty cases written by the product owner | No | Too small and not representative |
| Next quarter's CSAT | No | Lagging and confounded |
| Real cases stratified by segment with per-segment thresholds | Yes | Matches requirement and distribution |

#### Worked example

A logistics company uses Claude to read delivery exception notes and decide whether a customer is owed compensation. Finance wants fewer wrongful payouts; customer care wants fewer wrongful denials. A new model version is proposed.

```
Available data
- 18,000 historical exception notes (12 months)
  - first decision by the old rules engine (all notes)
  - final decision after customer appeal and audit (all notes)
- segments: 62% parcel, 30% freight, 8% international
- requirement from finance: wrongful payout rate under 2% in every segment
- requirement from care: wrongful denial rate under 3% overall
```

Reasoning:

1. The decision is a **model change**, so we need a full task evaluation on representative data before switching.
2. The label must be the **final decision after appeal and audit**, because that is the verified business outcome. The rules-engine decision contains the errors the business wants to reduce.
3. Sample **stratified by segment** and, because finance's threshold is per segment, make sure the international slice has enough cases to estimate its rate with useful precision; oversample it and report it separately.
4. Measure **two criteria**, wrongful payouts per segment and wrongful denials overall, with code-based comparison against the final decision.
5. Add **human review** of disagreements between the model and the final label, because some final labels may be wrong or ambiguous.
6. Gate the switch on both criteria; then canary on live traffic.

Why alternatives fail: grading against the rules engine rewards old errors; one global accuracy number hides the international slice; waiting for next quarter's payout totals is too late; a synthetic balanced set misrepresents the real mix of notes.

#### Exam traps

- **Legacy labels as truth**: they encode the process defect. What wins: labels from the verified final outcome.
- **Average hides segment**: a global 95% can hide a language or product at 80%. What wins: per-segment thresholds when the requirement is per segment.
- **Synthetic happy path**: clean, balanced, unrealistic. What wins: real stratified samples, synthetic only as a supplement.
- **Lagging metric as gate**: CSAT or revenue next quarter. What wins: a leading proxy tightly tied to the outcome.
- **Ship and monitor**: violates "before go-live". What wins: pre-production evaluation.
- **Proxy that is easy but unrelated**: response length, politeness, thumbs-up rate. What wins: the business criterion.

#### Key terms

- **Deployed distribution**: the real mix of inputs the system will face in production.
- **Stratified sample**: a sample built to match the proportions of each segment.
- **Leading proxy**: a measure available immediately that predicts the business outcome.
- **Lagging metric**: a business measure that arrives late and is affected by many factors.
- **Contamination**: overlap between data used for tuning and data used for testing.
- **Golden set**: curated labeled set used as the reference for the task.
- **Shadow mode**: running a new configuration on live inputs without exposing its outputs, to compare outcomes.

#### Check yourself

- **Q:** A router is evaluated against the old rules engine's labels. What is wrong? **A:** Those labels contain the routing errors the business wants to remove; use final verified routes.
- **Q:** Legal requires 95% per field in each of three languages. What gate is valid? **A:** Real documents per language with a 95% threshold per language and per field, checked before release.
- **Q:** Why is next quarter's CSAT a poor gate for a prompt change? **A:** It is lagging and confounded; it cannot isolate the prompt's effect in time to decide.
- **Q:** What is the role of human review in the method mix? **A:** Adjudicating ambiguous and high-stakes cases and calibrating automated graders.

## Skill 4.3: LLM-as-Judge Design and Bias

**Domain 4: Evaluation, Testing, and Optimization (17% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating the design of an LLM-as-judge or rubric-based evaluation whose results are inconsistent with human review, and selecting the correction that addresses the responsible bias (position, verbosity, self-preference, judge drift).

**One-minute summary**

- Position: favors first or second → swap order and average.
- Verbosity: rewards length → concrete rubric criteria and length control.
- Self-preference: favors its own family's outputs → judge from another family or human calibration.
- Drift: changes over time → pin judge model and prompt, recalibrate against human labels.

> Decision rule: Always calibrate against humans. Identify the bias first, then apply its specific correction.

Common traps: The generator grading itself; An uncalibrated judge.

#### Why it matters

LLM-as-judge makes it possible to grade thousands of open-ended outputs quickly. But a judge is a measuring instrument, and an uncalibrated instrument produces confident wrong numbers. When a judge disagrees with human reviewers, teams are tempted to trust the judge because it is consistent and cheap, or to "fix" it with generic tweaks. The exam expects you to read the evidence, **name the specific bias**, and apply **the correction that matches it**.

#### Core concepts

#### Anatomy of a good judge

- **Clear rubric**: concrete criteria tied to the business goal (resolved the issue, cited the correct policy, escalated when required), not vague qualities such as "helpfulness".
- **Anchored scales**: each score level described with an example. Binary or low-cardinality scales (pass or fail, 1 to 3) are usually more reliable than fine 1 to 10 scales.
- **Reasoning before the score**: ask the judge to explain its assessment against each criterion before giving the verdict, and parse only the final score.
- **Reference-guided grading** where a correct answer exists: give the judge the reference or the source documents.
- **Pointwise or pairwise**: pointwise grades one output against the rubric; pairwise compares two outputs. Pairwise is sensitive to order effects; pointwise is sensitive to scale drift.

#### Calibration against humans

A judge earns trust only after you measure its agreement with human labels on a representative **anchor set**:

- **Agreement rate**: share of cases where judge and humans agree.
- **Cohen's kappa** (conceptually): agreement corrected for the agreement you would expect by chance. High raw agreement on a skewed dataset can still mean a weak judge.
- **Confusion pattern**: where the judge disagrees (too lenient on long answers, too harsh on short ones, always prefers option one) tells you which bias is responsible.

Calibration is not a one-time event. Re-run it whenever the judge model, the judge prompt, the rubric or the output style changes.

#### The four biases named in the guide

| Bias | Evidence in the data | Correction |
|---|---|---|
| Position | In pairwise comparisons, the first (or second) shown answer wins far more often than humans prefer it | Evaluate each pair twice with order swapped (or randomize order) and count only consistent preferences; treat flips as ties |
| Verbosity | Judge scores rise with answer length while human scores stay flat or fall | Rubric with explicit criteria that do not reward length, instruction not to favor longer answers, length-controlled comparisons, recalibrate with humans |
| Self-preference | The judge is the same model or prompt style as the generator and scores it well above humans | Use a judge from a different model family, or validate the judge against human labels before trusting it; never let the generator grade itself as the only signal |
| Judge drift | Scores change over time while the evaluated system and data did not change; often a floating model alias or an edited judge prompt | Pin the judge model version and prompt version; re-validate against a human-labeled anchor set on every change; monitor agreement over time |

#### Corrections that do not work

- **More criteria or a longer rubric** does not remove position bias.
- **Higher temperature** adds noise but does not remove a systematic bias.
- **Few-shot examples of long, high-scoring answers** strengthen verbosity bias.
- **Self-grading by the generator** introduces self-preference.
- **Bigger sample** narrows the confidence interval around a biased number.
- **Changing the scale** (1 to 5 into 1 to 10) does not fix drift and breaks historical comparability.
- **Asking the judge for its confidence** gives an uncalibrated self-report that corrects nothing.

#### Goodhart's law

When the generator is tuned to maximize an uncalibrated judge, it learns the judge's biases (longer answers, a certain style) instead of real quality. If human reviewers do not see the improvement the judge reports, the instrument is wrong, and optimizing for it makes the product worse.

#### Re-baselining references after a model change

When references or judge anchors were generated by an older model, the judge may penalize a newer model for stylistic differences (more concise, differently structured) that humans do not consider worse. The correction is to **renew references and thresholds with human labels** and recalibrate the judge on the new outputs, not to force the new model to imitate the old style.

#### How the exam frames it

You will see a table: judge versus human scores, win rate by position, scores by answer length, or a weekly score trend with a note that someone edited the judge prompt or that the judge uses an auto-updating alias. Your job is to:

1. Read the pattern and name the bias.
2. Pick the correction that specifically targets it.
3. Reject generic tweaks and self-grading.

Multi-response items often combine two biases, for example self-preference plus drift, and ask for one correction for each.

#### Decision framework

| What you see | Bias | Winning correction |
|---|---|---|
| 68% wins for whichever answer is shown first | Position | Order swap, count consistent preferences only |
| Judge 4.6 for answers over 200 words, humans 3.2 | Verbosity | Length-neutral rubric plus human calibration |
| Same model judges its own outputs 1.1 points above humans | Self-preference | Different model family or human-validated judge |
| Scores rising for weeks with no system change | Drift | Pin judge model and prompt, re-validate on anchor set |
| Judge penalizes a new model's concise answers that humans like | Stale references | Re-baseline references and recalibrate |

#### Worked example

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

#### Exam traps

- **Uncalibrated judge**: trusting judge scores never compared with human labels. What wins: measure agreement on an anchor set first.
- **Generic fix for a specific bias**: more criteria, more samples, higher temperature. What wins: the correction mapped to the named bias.
- **Self-grading generator**: the model rates its own outputs. What wins: independent judge validated against humans.
- **Drift mistaken for improvement**: scores rise while nothing changed. What wins: pin and re-validate the judge.
- **Optimizing for the judge**: teaching the generator to write longer answers. What wins: fix the rubric, then optimize.

#### Key terms

- **Pointwise grading**: scoring one output against a rubric.
- **Pairwise grading**: choosing the better of two outputs.
- **Order swap**: repeating a pairwise comparison with positions reversed.
- **Anchor set**: a fixed human-labeled set used to calibrate and re-validate a judge.
- **Cohen's kappa**: agreement between two raters corrected for chance agreement.
- **Judge drift**: change in judge behavior over time caused by model, prompt or rubric changes.
- **Self-preference bias**: a judge favoring outputs from its own model or style.

#### Check yourself

- **Q:** A judge's scores rise with answer length while human scores fall. Which bias and which fix? **A:** Verbosity bias; a rubric that does not reward length, length control and recalibration with humans.
- **Q:** A judge points to an auto-updating alias and its scores crept up for two months. What do you do? **A:** Pin the judge model and prompt versions and re-validate against a human-labeled anchor set.
- **Q:** Why is asking the judge for a confidence score not a correction? **A:** Self-reported confidence is uncalibrated and does not remove systematic bias.
- **Q:** Two prompts look different under a pairwise judge, but humans split 50/50 and the first-shown answer wins 70% of the time. What is the conclusion? **A:** The difference is position bias; swap orders, count consistent preferences and expect a tie.

## Skill 4.4: Experimental Design for Configuration Comparison

**Domain 4: Evaluation, Testing, and Optimization (17% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Applying an experimental design that, within a stated sample and cost budget, yields an interpretable comparison of two candidate prompt or model configurations, including the number of trials per case needed to separate the configuration effect from run-to-run variance.

**One-minute summary**

- Paired design: the same cases for A and B.
- Multiple runs per case: outputs are non-deterministic.
- Fixed rubric and a held-out set distinct from the tuning set.
- Offline on labeled data first; online A/B with significance later.

> Decision rule: Same cases, several runs, fixed rubric. One run per case cannot separate signal from noise.

Common traps: One run per case; Comparing on the tuning set.

#### Why it matters

Claude outputs are not deterministic, and cases differ wildly in difficulty. If you run configuration A on one set of cases and configuration B on another, once each, the difference you observe is a mixture of three things: the configuration effect you care about, the difference between the case sets, and run-to-run noise. Many "wins" reported by teams are pure noise. This skill asks you to spend a fixed budget so that the result is **interpretable**: if B looks better, it really is, and if it does not, you know the difference is too small to matter.

#### Core concepts

#### Three sources of variation

1. **Configuration effect**: what you want to measure.
2. **Between-case variation**: some cases are easy, some are hard. Comparing different case sets mixes this into the result.
3. **Run-to-run variance**: the same case with the same configuration can score differently on repeated runs. Setting temperature to zero reduces it but does not reliably remove it, and it changes the configuration you would deploy.

#### Paired design: same cases for both arms

Run **both configurations on the same cases** and compare the **per-case differences**. Each case acts as its own control, so between-case variation cancels out. A paired design typically needs far fewer cases than an unpaired one to detect the same effect. Assigning cases 1 to 100 to A and 101 to 200 to B throws that advantage away.

#### Multiple trials per case

When a pilot shows that repeated runs of the same case vary a lot (for example, scores ranging from 3.4 to 4.6 on a 1 to 5 rubric), a single run per case cannot separate the effect from the noise. Run **several trials per case** and average per case before comparing. The more variance within a case relative to the expected effect, the more trials you need.

#### Spending the budget

The budget equation is simple:

```
calls = cases x configurations x trials per case
```

With 2,000 calls and two configurations, you can do 1,000 cases with 1 trial, 500 with 2, 250 with 4. The right split depends on the variance structure:

- If run-to-run variance is high, you need enough trials to stabilize each case, typically several.
- You also need enough cases to represent the deployed distribution and its key segments.
- Always use **real, representative, held-out cases**; synthetic padding or a handful of "hard" cases do not represent production.

#### Fixed instrument, blind grading

Both arms must be graded by the **same rubric and the same grader**, ideally without the grader knowing which configuration produced the output. A different judge per arm makes the scores incomparable.

#### Significance and confidence intervals

Before declaring a winner, check that the difference is larger than what chance would produce. Conceptually:

- Report the difference with a **confidence interval**.
- For paired binary outcomes, compare discordant pairs (cases where only one arm succeeded); for paired scores, test the mean of per-case differences; a bootstrap over cases works for most metrics.
- A useful mental check: the standard error of a proportion near 90% on 100 cases is about 3 percentage points; on 400 cases it is about 1.5 points. A 3-point difference on 50 cases measured once each is not evidence.

#### Peeking and tuning on the test set

- **Peeking**: stopping the experiment as soon as B is ahead inflates false positives. Decide sample size first.
- **Tuning on the test set**: iterating on B's prompt with the same cases you then use to compare overfits B to those cases. Keep a separate development set for tuning and a held-out set for the comparison.

#### pass@k and pass^k for agents

For agentic tasks run several times:

- **pass@k**: the probability that at least one of k attempts succeeds. Relevant when a human or system can pick the best attempt.
- **pass^k**: the probability that all k attempts succeed. Relevant for reliability: a customer-facing agent must succeed every time.

A configuration can improve pass@k while worsening pass^k. Choose the metric that matches how the system is used.

#### Offline first, then online

Offline paired comparison on labeled data comes **before** any live traffic. Online A/B tests and canaries come after, to confirm real-world behavior with guardrail metrics (latency, errors, refusals, cost). Skipping offline evaluation exposes users to an unproven change; skipping the significance check turns the A/B into a coin flip.

#### How the exam frames it

Stems give a budget (calls or dollars), the number of labeled cases, and a pilot showing run-to-run variance. Options propose different designs. The correct option is almost always:

- **paired** (same cases for both configurations);
- **multiple trials per case** when variance is high;
- **held-out, representative data**;
- **same rubric and grader**, blind if possible;
- **fits the budget exactly**.

Expect arithmetic: 250 cases x 2 configurations x 4 trials = 2,000 calls; 120 x 2 x 3 = 720.

#### Decision framework

| Design element | Choose | Reject |
|---|---|---|
| Case assignment | Same cases for both arms | Different case sets per arm |
| Trials | Several per case when the pilot shows high variance | One run per case |
| Data | Representative held-out cases | Synthetic padding, ten hardest cases, the tuning set |
| Grader | Same rubric and grader, blind | Different judge per arm |
| Stopping | Sample size fixed in advance | Stop when B leads |
| Baseline | Concurrent run of A | Historical production average of A |
| Decision | Difference beyond noise with interval | Raw difference smaller than run-to-run variance |

#### Worked example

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

#### Exam traps

- **Single run per case**: mistakes noise for effect. What wins: repeated trials, averaged per case.
- **Different cases per arm**: case difficulty leaks into the result. What wins: paired design.
- **Historical baseline**: different period, different data, different measurement. What wins: concurrent comparison.
- **Synthetic cases to inflate N**: not representative. What wins: real held-out cases, fewer trials if needed.
- **Peeking**: stopping when ahead. What wins: pre-set sample size and a significance check.
- **Temperature zero as a cure**: does not reliably remove non-determinism and changes the deployed configuration. What wins: trials.
- **Tuning on the test set**: optimistic, overfit numbers. What wins: separate development and held-out sets.

#### Key terms

- **Paired design**: both configurations evaluated on the same cases, compared case by case.
- **Run-to-run variance**: variation of results when the same input and configuration are run repeatedly.
- **Trial**: one execution of a case with a configuration.
- **Confidence interval**: a range likely to contain the true difference.
- **Peeking**: repeatedly checking results and stopping early when favorable.
- **pass@k**: probability that at least one of k attempts succeeds.
- **pass^k**: probability that all k attempts succeed.

#### Check yourself

- **Q:** B beat A by 3% on 50 cases run once, and A alone varies by 4% between runs. What do you conclude? **A:** The result is not interpretable; use paired cases, several trials per case and a significance check.
- **Q:** Budget 720 calls, 120 labeled cases, two models, high variance. What design? **A:** All 120 cases on both models with 3 trials each, same rubric, compare per-case differences.
- **Q:** Why is assigning half the cases to each configuration weaker? **A:** Differences between the case sets get mixed into the configuration effect.
- **Q:** For a customer-facing agent that must succeed every time, which metric matters more, pass@k or pass^k? **A:** pass^k, because it measures consistent success across attempts.

## Skill 4.5: Root-Cause Isolation from Logs and Traces

**Domain 4: Evaluation, Testing, and Optimization (17% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Isolating the root cause of a failing Claude system from its logs or traces among prompt failure, retrieval failure, hallucination, tool or subagent error, and model mismatch, and specifying the corrective action.

**One-minute summary**

- Retrieval: the right document is not in the results.
- Hallucination: the document was in context but the answer is not grounded in it.
- Prompt: ambiguous or contradictory instruction; the model did what the prompt said.
- Tool or subagent: an error returned and swallowed, or wrong parameters. Model: task beyond the tier.

> Decision rule: Read the trace in order: was the right thing retrieved, was it in context, what did the tool return, what did the prompt say?

Common traps: Switching models without reading the trace; Blaming the model for a retrieval failure.

#### Why it matters

A wrong answer can come from five very different places, and each one has a different fix. Changing the model when retrieval failed wastes money and changes nothing. Adding prompt instructions when a tool error was swallowed hides the problem further. The exam gives you a trace and expects you to read it like a detective: follow the request through each component, find the first point where reality diverged from what should have happened, and apply the corrective action that belongs to that component.

#### Core concepts

#### The five root causes and their signatures

| Root cause | Signature in the trace | Corrective action |
|---|---|---|
| Retrieval failure | The correct document exists but is missing from the retrieved set, or ranked too low to be used; the answer is faithful to what was retrieved | Fix retrieval: hybrid search, reranking, contextual retrieval, better chunking, metadata filters such as validity date or permissions |
| Hallucination | The correct passage was in context, often ranked first, yet the answer contradicts it or adds unsupported claims | Fix generation: require quoting evidence before answering, citation checks, groundedness gate, allow "I don't know" |
| Prompt failure | The model followed an instruction that was ambiguous, contradictory or missing; behavior is consistent with the prompt as written | Fix the prompt: clarify criteria, scope, format and what to do when unsure |
| Tool or subagent error | A tool returned an error, a timeout or wrong parameters were sent, and the error was swallowed or misreported downstream | Propagate structured errors (type, retryable, partial results); validate parameters; make the orchestrator check coverage and handle failures |
| Model mismatch | Prompt clear, context correct, tools fine, yet errors concentrate on a task type that a higher tier solves with the same inputs; or a large model is too slow for a simple step | Route by complexity: higher tier only where needed, smaller tier where it meets the bar |

#### Read the trace in order

A reliable procedure:

1. **Was the right information retrieved?** Look at retrieved IDs, ranks and scores. If the needed document is absent or at rank 14 with top-5 used, it is retrieval.
2. **Was it in the model's context?** Check truncation, context limits, whether the chunk was dropped by a filter or summarization step.
3. **What did tools return?** Look for error payloads, timeouts, empty results, and how the caller handled them.
4. **What did the prompt say?** Look for ambiguous or conflicting instructions that explain the behavior.
5. **Is it capability?** Compare tiers on the same inputs. If a stronger tier succeeds with identical prompt and context, it is model mismatch.

Only when the information was available, the instructions clear and the tools healthy should you attribute an unsupported claim to hallucination.

#### Faithful but wrong is not hallucination

If the answer cites the 2023 policy and the retrieved set only contained the 2023 policy, the model was **faithful to its context**. The failure is upstream: retrieval returned outdated content. The fix is metadata filtering by validity, reranking or index hygiene, not an instruction to "only use the context".

#### Swallowed errors are the most dangerous

A subagent that catches an HTTP 429 and returns `status: ok, results: []` has converted a failure into "no data". The orchestrator cannot distinguish "the competitor has no pricing page" from "the search was rate-limited". Correct design:

- Return **structured errors**: error type, whether retryable, what was attempted, partial results.
- Let the orchestrator **verify coverage** of required sections and retry, use an alternative, or explicitly flag the gap in the final output.

#### Model mismatch in both directions

- **Under-powered**: multi-hop reasoning over three clauses fails on a small tier but succeeds on a larger tier with the same context. Route that query type to the larger tier.
- **Over-powered**: a simple classification step runs on the largest tier and breaks the latency SLA. Route it to a smaller tier if the eval shows it meets the floor.

Evidence for model mismatch is a **tier comparison with prompt and context held constant**, ideally sliced by task type.

#### Observability you need to isolate causes

Isolation is only possible if the system records: query, retrieved document IDs with ranks and scores, the final assembled context or a hash of it, tool calls with parameters and raw results, subagent inputs and outputs, model ID and prompt version, tokens and latency per step. Missing any of these turns root-cause analysis into guessing.

#### How the exam frames it

The stem provides a trace or log excerpt and asks for "the root cause and the corrective action". The options usually pair each of the five causes with a plausible fix. The key is to match the evidence:

- Correct document at a low rank: retrieval.
- Correct chunk first, answer contradicts it: hallucination.
- Error payload turned into success: tool or subagent error.
- Same prompt and context, better results on a larger tier for one task type: model mismatch.
- Behavior follows an ambiguous instruction: prompt failure.

#### Decision framework

| Evidence | Not this | This |
|---|---|---|
| Needed document ranked 14, answer cites an older document | Hallucination, bigger model | Retrieval fix with validity filter and reranking |
| Retrieved chunk says 30 days, answer says 60 days | Larger top-k, smaller chunks | Groundedness: quote evidence, citation check |
| Tool returned seat_unavailable, assistant confirms booking | Tone rubric, prompt politeness | Structured error propagation and end-state checks |
| 61% on multi-hop with small tier, 94% with large tier, same inputs | More instructions, higher top-k | Route multi-hop to larger tier |
| Instruction says "be brief" and "include all details" | Model upgrade | Clarify the prompt's priority |

#### Worked example

A procurement assistant answers "Can I approve this 48,000 EUR purchase?" incorrectly.

```
Trace
user role: department_manager (approval limit 50,000 EUR)
retrieved top-3:
  [1] approval_matrix_2025.pdf p.3 (score 0.89)
      "Department managers: up to 25,000 EUR. Above that,
       finance director approval is required."
  [2] faq_purchasing.md (score 0.71)
  [3] travel_policy.pdf (score 0.40)
tool get_user_profile -> {role: department_manager, limit: 50000}
system prompt: "Use the approval limit from the user's profile
  when available; otherwise use the approval matrix."
answer: "Yes, your approval limit is 50,000 EUR."
```

Reasoning:

1. Retrieval worked: the matrix was retrieved with a high score.
2. The tool worked: the profile returned 50,000.
3. The model followed the prompt exactly: it used the profile limit, which takes precedence according to the system prompt.
4. The answer contradicts the authoritative policy only because the **prompt** instructs the model to prefer the profile, which holds a stale value.
5. Root cause: **prompt failure** (wrong precedence rule), combined with a data-quality issue in the profile. Corrective action: make the policy document authoritative for limits or require both to agree and escalate on conflict; fix the stale profile data.

Why alternatives fail: calling it hallucination ignores that the answer is supported by the tool result; changing the model would produce the same result with the same instruction; retrieval tuning changes nothing because the right passage was already first.

#### Exam traps

- **Bigger-model fix**: no model can use a document it never received. What wins: fix the component where the trace diverged.
- **Calling faithful answers hallucinations**: if the context was wrong, generation is not the problem. What wins: retrieval fix.
- **Fixing retrieval when generation failed**: more top-k when the right chunk was already first. What wins: groundedness controls.
- **Prompting around a swallowed error**: "be more thorough" cannot reveal a hidden failure. What wins: structured errors and coverage checks.
- **Prompting around a capability gap**: instructions do not create reasoning capacity. What wins: route by complexity.

#### Key terms

- **Trace**: the recorded sequence of steps, inputs and outputs for one request.
- **Rank and score**: the position and relevance score of a retrieved chunk.
- **Faithfulness**: agreement of the answer with the provided context.
- **Structured error**: an error object with type, retryability and partial results, passed upward.
- **Coverage check**: verification by an orchestrator that every required part of the task was completed.
- **Complexity routing**: sending each request type to the cheapest tier that meets its quality bar.

#### Check yourself

- **Q:** The correct chunk is ranked first, yet the answer gives a different number. What is the cause? **A:** Hallucination; enforce evidence quoting and a groundedness check.
- **Q:** The right document sits at rank 14 when only the top 5 are used. What is the cause? **A:** Retrieval failure; improve ranking with reranking, hybrid search or metadata filters.
- **Q:** A subagent returns an empty success after a rate-limit error. What two fixes apply? **A:** Propagate a structured error, and have the orchestrator verify coverage and retry or flag the gap.
- **Q:** What evidence supports model mismatch? **A:** A tier comparison with identical prompt and context showing failures concentrated on a task type that the larger tier solves.

## Skill 4.6: Cost and Latency Optimization

**Domain 4: Evaluation, Testing, and Optimization (17% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Analyzing cost and latency telemetry, including cache hit rates, to determine where spend or latency is concentrated, and specifying the optimization that reduces it without violating the stated quality floor.

**One-minute summary**

- Low hit rate: dynamic content before the breakpoint or TTL expiring between calls.
- Oversized model on simple steps: downgrade only there.
- Latency dominated by output tokens: cap length or stream.
- Offline work: Batch API, cheaper and asynchronous.

> Decision rule: Optimize where spend concentrates and confirm with the eval that quality stays above the floor.

Common traps: Cutting quality below the floor; Optimizing what barely affects the bill.

#### Why it matters

Cost and latency problems are almost always concentrated: one step, one token type, one structural mistake. Teams that optimize without reading telemetry tend to cut in the wrong place, for example downgrading the model everywhere, which saves a little and breaks quality, while a misplaced timestamp is quietly defeating the cache. This skill asks you to read telemetry, find where spend or latency concentrates, and choose the optimization that removes it **while the eval proves quality stays above the floor**.

#### Core concepts

#### Where cost comes from

- **Input tokens**: system prompt, tool definitions, retrieved documents, conversation history, tool results. Often the largest share in RAG and agent systems.
- **Output tokens**: priced higher per token than input and the main driver of generation time.
- **Number of calls**: agent loops, retries, multi-step pipelines.
- **Model tier**: higher tiers cost more per token.

Always ask: which step, which token type, which share of the bill?

#### Where latency comes from

- **Time to first token (TTFT)**: driven by input processing, queueing and model tier. Prompt caching can reduce it for long stable prefixes.
- **Generation time**: roughly proportional to the number of output tokens. A long output dominates total latency even when TTFT is small.
- **Sequential calls**: chains and agent loops add up. Independent steps can run in parallel.
- **Streaming** improves perceived latency for humans but does not reduce total time for a downstream system that needs the complete output.

#### Prompt caching and cache hit rate

- Caching works on **exact prefixes**, in the order tools, then system, then messages. A cache breakpoint marks where the cacheable prefix ends.
- Any change before the breakpoint (a timestamp, a user name, a request ID, reordered tools) creates a new prefix and the cache misses.
- **Fix**: put stable content first, dynamic content after the breakpoint. Use additional breakpoints for layers that change at different rates.
- Cache reads are billed at a fraction of the normal input price; cache writes cost somewhat more than normal input. Entries expire after a time to live, with a longer option for spaced traffic. Check current docs for exact prices, minimum cacheable lengths and TTL options.
- A low hit rate with a large identical preamble almost always means **dynamic content before the breakpoint**. A longer TTL does not help if the prefix changes on every request.

#### The Batch API

For work with no latency requirement (nightly classification, backfills, offline evaluations), the Batch API processes requests asynchronously at a substantial discount (check current docs). It is **not** suitable for interactive or SLA-bound requests.

#### Model tier per step

Route each step to the **cheapest tier that meets its quality floor**, based on eval evidence per step. A pipeline can use a small tier for classification, a mid tier for extraction and a large tier only for complex reasoning. Moving a step to a smaller tier is valid only if its eval stays above its floor.

#### Trim what nobody uses

- Output fields that no consumer reads (a long "reasoning" field in a structured output nobody parses) cost tokens and time. Remove or cap them, then confirm with the eval that quality of the consumed fields holds.
- Tool definitions that a step never uses still cost input tokens on every call.
- In long-running agents, old tool results dominate input. **Context editing** removes stale tool results; **compaction** summarizes history when the context grows. Both reduce cost per turn without losing task-relevant information.

#### The quality floor is non-negotiable

Every optimization must be validated by re-running the eval. Summarizing a 12,000-token policy into 2,000 tokens "to save cost" is wrong if the task needs the exact policy text; downgrading a step whose eval falls below its floor is wrong even if it is the second most expensive step. Removing the regression eval to save calls removes the instrument that protects the floor.

#### How the exam frames it

Expect a telemetry artifact: tokens per request split into input and output, cache hit rate, prompt structure, TTFT and p95, cost per step with latency requirements and eval results per tier. Your job:

1. Find the concentration (which step or token type dominates).
2. Identify the structural cause (cache defeated, unused output, offline work on a real-time endpoint, oversized tier, accumulating context).
3. Choose the fix that removes it while respecting latency requirements and quality floors.

#### Decision framework

| Telemetry pattern | Cause | Optimization |
|---|---|---|
| 12k-token stable system prompt, 3% cache hit rate, timestamp at the top | Dynamic content before breakpoint | Move dynamic content after the stable prefix |
| TTFT 0.6 s, p95 9.8 s, 1,800 output tokens mostly unused reasoning | Output dominates latency | Restrict output to consumed fields |
| Nightly job on real-time endpoint, no latency requirement | Wrong processing mode | Batch API |
| Small tier meets floor in eval for a step currently on large tier | Oversized model | Route that step to the small tier |
| Small tier eval below floor for an expensive step | Tempting but invalid | Keep tier; optimize elsewhere |
| Input grows from 18k to 151k tokens over 60 turns, mostly old tool results | Context accumulation | Context editing plus compaction |
| Several independent lookups executed sequentially | Serial latency | Parallelize independent calls |

#### Worked example

A contract-review service has a 6-second p95 SLA and a cost alert.

```
Telemetry (per request, 30 days)
step                tier    input tok  output tok  p95     cost share
1 classify type     large   2,100      12          1.9 s   21%
2 extract clauses   large   9,800      700         4.1 s   61%
3 risk summary      large   10,400     350         3.0 s   18%
prompt layout step 2: [request_id + date] -> [clause guide 8,000]
                      -> [contract text]
cache hit rate step 2: 0%
eval (quality floors): classify small tier 99.1% (floor 98%)
                       extract small tier 89% (floor 95%)
end-to-end p95: 9.0 s (SLA 6 s)
```

Reasoning:

1. Spend concentrates in step 2 (61%), whose 8,000-token clause guide is identical on every request but sits after a request ID and date, so the cache never hits. Moving the request ID and date after the guide and placing the breakpoint after the guide cuts cost and TTFT for step 2.
2. Step 1 runs on the large tier although the small tier exceeds its floor (99.1% vs 98%). Routing it to the small tier saves cost and latency.
3. Steps 1 and 3 do not depend on each other's output if the risk summary only needs the extracted clauses; at minimum, step 1 can run in parallel with preprocessing. Check dependencies before parallelizing.
4. Do **not** move step 2 to the small tier: 89% is below its 95% floor.
5. Re-run the full eval and measure p95 after the changes.

Why alternatives fail: downgrading everything breaks extraction quality; Batch API breaks the interactive SLA; a longer cache TTL does nothing while the prefix changes per request; summarizing the clause guide risks losing required detail.

#### Exam traps

- **Dynamic content before the breakpoint**: the cache misses on every request. What wins: stable first, dynamic last.
- **Optimizing input when output dominates**: caching an already cached prefix does not fix a 1,800-token output. What wins: cut unused output.
- **Batch for interactive traffic**: asynchronous processing breaks SLAs. What wins: Batch only for offline work.
- **Downgrading below the floor**: savings that break quality are invalid. What wins: downgrade only where the eval stays above the floor.
- **Bigger window for long agents**: lets context grow but does not cut cost. What wins: context editing and compaction.
- **Removing the eval to save money**: removes the safety net. What wins: keep regression evaluation.

#### Key terms

- **Cache hit rate**: share of requests or tokens served from the prompt cache.
- **Cache breakpoint**: marker that ends the cacheable prefix.
- **TTFT**: time to first token.
- **Quality floor**: the minimum eval score a change must keep.
- **Batch API**: asynchronous, discounted processing for non-urgent requests.
- **Context editing**: removing stale content such as old tool results from the context.
- **Compaction**: summarizing conversation history to keep a long session within budget.

#### Check yourself

- **Q:** A 12,000-token stable system prompt has a 3% cache hit rate. What is the likely cause? **A:** Dynamic content placed before the cache breakpoint; move it after the stable prefix.
- **Q:** TTFT is 0.6 s but p95 is 9.8 s with 1,800 output tokens. What do you cut first? **A:** The output length, especially fields no consumer uses.
- **Q:** Can a nightly classification job with no latency requirement use the Batch API? **A:** Yes, it is the textbook case for asynchronous discounted processing.
- **Q:** The small tier would save 30% on a step but scores 88% against a 95% floor. Do you switch? **A:** No; the floor is binding, so optimize elsewhere.

## Skill 4.7: Model Version Migration

**Domain 4: Evaluation, Testing, and Optimization (17% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Evaluating migration readiness from a model deprecation timeline and regression results for a candidate version, and selecting the response (pin, re-tune prompts, re-baseline evaluations, or defer) that manages behavioral drift within the timeline.

**One-minute summary**

- Pin the current version while evaluating the candidate.
- Run your regression suite on the candidate: where does it get worse?
- Re-tune prompts for regressions and re-baseline evals on the new model.
- Defer only if the timeline allows; never pass the retirement date.

> Decision rule: Pin + regression + re-tune + re-baseline, with margin before retirement.

Common traps: Migrating on retirement day; Switching blindly to the new model.

#### Why it matters

Model versions are deprecated and eventually retired. After the retirement date, requests to that version fail. Every production Claude system will migrate several times in its life, and each migration risks behavioral drift: a different output format, a different level of verbosity, a regression on one task even when the average improves. This skill asks you to read a deprecation timeline and regression results and choose the response that keeps behavior under control **within the time available**.

#### Core concepts

#### Deprecation and retirement

- **Deprecation**: the provider announces that a model version will be retired and recommends a replacement. The model still works.
- **Retirement**: after this date the model is no longer available and requests fail.
- Timelines and availability can differ by deployment surface (Anthropic API, Amazon Bedrock, Google Vertex AI, Microsoft Foundry). Check the current deprecation pages for each surface you use.

#### Pinned versions versus aliases

- A **dated model ID** (a snapshot) behaves consistently; you change it deliberately.
- An **alias** points to the latest version and can change underneath you. Convenient for experiments, risky for production: a silent update can change formats and break downstream integrations.
- Production should **pin dated versions** and promote new versions only through regression testing and a canary. This turns every model change into a decision.

#### The four responses named in the guide

| Response | What it means | When it fits |
|---|---|---|
| Pin | Stay explicitly on the current dated version while you evaluate and prepare | Always during evaluation; never beyond the retirement date |
| Re-tune prompts | Adjust prompts, examples or output constraints for tasks where the candidate regressed | Regression is localized and fixable within the timeline |
| Re-baseline evaluations | Renew references, thresholds and judge calibration so that future comparisons use the new version as reference | After migrating, or when references were anchored to the old model's style |
| Defer | Postpone migration | Only when the retirement date leaves ample margin and the current version remains available; never past retirement |

These are often combined: pin now, re-tune the regressed task, re-run regression, migrate with a canary, then re-baseline.

#### Reading regression results

- Look at **per-task and per-segment** results, not only the global average. A +2% global improvement can hide a jump in JSON format failures from 0.5% to 6%.
- Distinguish **real regressions** from **instrument artifacts**. If the eval's references and judge were built from the old model's outputs, the judge may penalize a newer model's concise style that humans rate as equal or better. That calls for re-baselining, not for forcing the new model to imitate the old one.
- Check **non-functional** behavior too: latency, output length, refusal rate, tool-use patterns, cost.

#### Planning with the timeline

Work backwards from the retirement date:

1. Run the regression suite on the candidate as soon as deprecation is announced.
2. Pin the current version explicitly.
3. Re-tune prompts for regressed tasks; repeat regression.
4. Canary the candidate on a small share of traffic with guardrail metrics.
5. Promote to full traffic with rollback available while the old version still exists.
6. Re-baseline evals on the new version.

Leave margin: waiting until the last days removes the ability to fix surprises.

#### When the timeline is short

If the candidate already meets every threshold and only a minor metric moves within agreed tolerance, the right move is to **migrate now with a canary and re-baseline**, not to rewrite everything or wait for a future version. Rewriting all prompts from scratch when nothing requires it wastes the remaining time.

#### Prompts are not guarantees

An instruction such as "always keep the same output format" does not guarantee how an unevaluated model version behaves. Format stability comes from pinned versions, structured output constraints and regression tests on format.

#### How the exam frames it

Typical artifacts: a deprecation notice with a date, regression results for a candidate (global and per task), a note that the system uses an alias, or a judge whose references came from the old model. The options map to pin, re-tune, re-baseline, defer and to tempting wrong moves:

- migrate immediately because the average improved, ignoring a task-level regression;
- wait until the retirement day hoping for a better version;
- stay on the old version after retirement;
- rewrite everything when the candidate already passes;
- lower all thresholds so the candidate passes;
- add a prompt instruction instead of pinning.

#### Decision framework

| Situation | Response |
|---|---|
| 90 days left, global improvement, one task regressed | Pin current, re-tune that task, repeat regression, migrate with canary |
| 14 days left, candidate passes all thresholds | Migrate now with canary, re-baseline evals |
| Production uses an alias and formats changed silently | Pin a dated version; promote new versions through regression and canary |
| Eval drops after migration, humans rate new outputs equal or better, references from old model | Re-baseline references and recalibrate the judge |
| Retirement far away, candidate immature for a critical task | Defer with an internal deadline, keep pinned, monitor new versions |
| Retirement date reached | Migration is mandatory; the old version is unavailable |

#### Worked example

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

#### Exam traps

- **Average hides a task regression**: global improvement is not readiness. What wins: per-task review, re-tune the regressed task.
- **Switching on retirement day**: no time to fix surprises. What wins: plan backwards with margin.
- **Staying after retirement**: impossible. What wins: migrate before the date.
- **Floating alias in production**: silent changes. What wins: pin dated versions.
- **Prompt as guarantee of format**: instructions do not control an unevaluated version. What wins: pinning, structured output and regression tests.
- **Lowering thresholds**: removes the protection of the quality floor. What wins: re-baseline with human labels when the instrument is stale.

#### Key terms

- **Deprecation**: announcement that a model version will be retired.
- **Retirement date**: the date after which a version stops serving requests.
- **Dated model ID**: an identifier that refers to a fixed model snapshot.
- **Alias**: an identifier that points to the latest version and can change.
- **Behavioral drift**: changes in outputs caused by a different model version.
- **Re-baseline**: renewing references, thresholds and judge calibration against a new version.
- **Canary**: exposing a change to a small share of traffic before full rollout.

#### Check yourself

- **Q:** A candidate improves the global score by 2% but JSON format failures rise from 0.5% to 6.2%, with 90 days left. What do you do? **A:** Pin the current version, re-tune the JSON task, repeat regression and migrate with a canary.
- **Q:** Why should production avoid floating aliases? **A:** They can change behavior silently; pinned versions make each change deliberate and testable.
- **Q:** After migrating, the judge scores drop but humans prefer the new answers. What is the response? **A:** Re-baseline references and recalibrate the judge on the new outputs.
- **Q:** When is deferring a valid response? **A:** Only when the retirement date leaves ample margin and the current version stays available, with an internal deadline.
