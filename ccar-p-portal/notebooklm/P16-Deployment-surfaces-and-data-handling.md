# Platform: Deployment surfaces and data handling

Assumed knowledge for the CCAR-P exam (Claude platform reference).


## Why this matters for CCAR-P

Official sample 1 is a surface question: residency is binding, so the firm deploys through its cloud marketplace surface and accepts feature lag and runtime ownership; zero data retention does not satisfy residency. Compliance controls in Domain 5 build on the same distinctions.

## The four surfaces

| Surface | Who operates inference | Billing and identity | Typical reason to choose |
|---|---|---|---|
| **Anthropic API** (Claude Developer Platform) | Anthropic | Anthropic account, API keys, workspaces | Newest models and features first; Managed Agents; full platform tooling |
| **Amazon Bedrock** | Claude served within AWS | AWS billing, IAM, VPC endpoints | Data and governance inside AWS; existing AWS commitments and controls |
| **Google Vertex AI** | Claude served within Google Cloud | GCP billing, IAM | Data and governance inside Google Cloud |
| **Microsoft Foundry** | Claude served within Azure | Azure billing and identity | Data and governance inside Azure |

## What changes across surfaces

- **Data boundary**: on a cloud surface, requests are handled within that provider's environment under the customer's cloud agreements, which is how firms extend existing residency attestations and audit controls to Claude.
- **Regions and residency**: each surface offers regional or geographic endpoints; options differ per surface and model.
- **Feature availability**: new API features (and sometimes models or betas) typically arrive on the first-party API first and on cloud surfaces later, or with differences. Server tools, Managed Agents, some beta features and certain Skills capabilities may be unavailable or behave differently. Always check the current feature matrix.
- **Model identifiers**: each surface uses its own model IDs and version listings.
- **Quotas and rate limits**: managed by the cloud provider (quota requests, provisioned throughput options) rather than Anthropic usage tiers.
- **Identity and access**: cloud IAM roles and policies instead of Anthropic API keys; integrates with enterprise identity, private networking and key management.
- **Observability and logging**: native cloud logging and monitoring.
- **Agent runtime**: hosted options available first-party (Managed Agents) may not exist on a cloud surface, so the customer typically runs the agent loop (own code, Agent SDK, headless Claude Code) and owns session state.

> Residency backed by existing cloud attestations is a hard constraint. It selects the surface, and the surface imposes trade-offs (feature lag, runtime ownership). Do not trade it for convenience.

## Retention versus residency

These are different obligations and different controls:

| Concept | Question it answers | Control |
|---|---|---|
| **Residency / data location** | Where is data processed and stored? | Surface and region selection; in-boundary runtime and storage |
| **Retention** | How long is data kept after processing? | Provider retention policy, zero data retention (ZDR) arrangement, your own log and storage retention |
| **Access** | Who can see it? | IAM, tenant isolation, encryption, audit logging |

**Zero data retention** means inputs and outputs are not stored after the response (beyond what is needed to process and screen the request, per the agreement). It reduces exposure but **does not move processing into a jurisdiction**. A residency requirement is not met by ZDR. ZDR also does not cover data you store yourself (your logs, vector stores, memory files, Files API uploads, batch results), and some features need to retain data to work (for example files, batches, stored sessions), so they may be excluded from ZDR. Check current terms.

Default API retention policies and feedback or safety-flag exceptions are defined by Anthropic's commercial terms and privacy documentation; commercial API data is not used to train models by default. Check current policy text for exact durations.

## Designing compliant architectures

| Obligation (generic) | Controls that evidence it |
|---|---|
| Data must stay in a jurisdiction | Surface and region in that jurisdiction; in-region storage for logs, indexes, memory, files |
| Minimise retention | ZDR or shortest retention; your own retention limits; no prompts in long-lived logs |
| Protect personal data | PII detection and redaction before the model and before logging; field-level access control |
| Traceability of decisions | Audit logs of inputs, tool calls, outputs, model version, user identity, human approvals |
| Multi-tenant separation | Tenant isolation in data stores, vector indexes, caches and memory; per-tenant credentials |
| Restrict access | Enterprise SSO, role-based access, least-privilege service identities |

## Enterprise identity and secrets

- **SSO and SCIM** for user provisioning in Claude apps and consoles; role-based access to workspaces.
- **Workspaces** in the Anthropic Console to separate projects, keys, limits and spend.
- **Secrets management**: API keys and downstream credentials in a vault or cloud secret manager, rotated, never in prompts, repos or client-side code.
- **Per-user identity propagation** through agents to downstream systems, rather than shared admin credentials.
- **Gateways**: some organisations route traffic through an internal LLM gateway for logging, quotas and policy (Claude Code and SDKs support custom endpoints and cloud credentials).

## Key terms

- **Deployment surface**: where Claude is consumed (Anthropic API, Bedrock, Vertex AI, Foundry).
- **Residency**: where data is processed and stored.
- **Retention / ZDR**: how long data is kept; zero data retention arrangement.
- **Feature lag**: delay or gaps in feature availability on cloud surfaces.
- **Workspace**: Console unit separating keys, limits and spend.

## Check yourself

- **Q:** A firm's legal team requires all model inputs to stay in its AWS environment where it holds residency attestations. Product wants new features day one. What decides, and what is the trade-off? **A:** Residency decides: deploy via Amazon Bedrock, accepting feature lag and owning the agent runtime and session state.
- **Q:** Does a ZDR agreement satisfy an EU data residency requirement? **A:** No. ZDR limits retention; residency requires processing and storage in the jurisdiction (surface and region).
- **Q:** Which data does ZDR with the model provider not cover? **A:** Data your system stores itself (logs, vector indexes, memory, uploaded files, batch outputs) and features that inherently retain data.
- **Q:** Why might a cloud surface require running your own agent loop? **A:** Hosted agent runtimes available first-party may not be offered there, so session state and orchestration fall to the customer.
