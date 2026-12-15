# Domain 5 overview: Governance, Safety, and Risk Management (16%)

## What this domain covers

Domain 5, **Governance, Safety, and Risk Management**, carries **16%** of the scored items, roughly **10 of the 60 scored questions**. It is the domain where the exam checks whether you can make a Claude system safe *by construction*: controls that close misuse paths, defences against prompt injection, risk ranking that survives a security review, human approval gates in the right places, compliance obligations mapped to architectural controls, and bias traced back to its real source.

Together with Domain 6, this content does not appear on the Foundations exam, so Foundations preparation alone is not enough.

## How items are framed

Almost every item gives you a concrete system (an agent, its tools, its data flows, sometimes a trace or a risk register) plus a **stated legitimate use** that must keep working. The question asks for the control, ranking, gate placement or mitigation that solves the problem **without breaking the legitimate use**. Expect artifacts: workflow step lists, retrieved documents containing injected text, risk registers, compliance clauses, disparity tables.

## The mindset that wins

- **Deterministic enforcement beats model judgment.** If something must hold every time, enforce it in code, permissions, hooks, the tool backend or the environment. A system prompt instruction is advisory.
- **Preventive beats detective.** Removing or scoping a capability beats logging it, alerting on it or reviewing it next week.
- **Gates follow reversibility and stakes.** Pre-execution approval for irreversible or high-impact actions only; everything else runs, is logged and can be reversed.
- **Untrusted content is data, never instruction**, and the real defence is architectural: keep high-risk tools away from contexts that read untrusted content.
- **Match the control to the obligation.** Residency is about *where* data is processed; zero data retention is about *how long* it is kept. They are not interchangeable.
- **Mitigate bias at its source.** Data bias, prompt-framing bias and evaluation-design bias each need a different fix.

## Skills at a glance

| Skill | One-line essence |
|---|---|
| Guardrail Placement | Pick the layer that closes this misuse path and leaves the legitimate use intact |
| Prompt Injection Surface and Controls | Map every untrusted channel; separate privileges; allowlist destinations |
| Risk Assessment and Ranking | Rank by exposure: likelihood x impact x reach, net of existing mitigations |
| Human-in-the-Loop Checkpoints | Deterministic gates before irreversible or high-stakes actions only |
| Architectural Controls for Compliance Obligations | Select the control set that evidences the stated obligation |
| Bias Source Identification and Mitigation | Diagnose data vs prompt-framing vs evaluation-design bias, then fix at the source |

## A note on regulations

Version 1.1 of the guide frames compliance as **architectural controls against a stated obligation**. The named regulations (GDPR, HIPAA, FedRAMP) that appeared in v1.0 were dropped. Items now describe the obligation in plain words ("customer data must be processed within the EU", "decisions must be traceable for five years"). Knowing what those regimes typically demand still helps you recognise the obligation quickly, but the answer is always the control that evidences it.

> Top rule for the whole domain: if an option relies on the model behaving well (an instruction, a self-reported confidence score, the model "knowing" the rules), it is almost never the best answer when a deterministic control is available.
