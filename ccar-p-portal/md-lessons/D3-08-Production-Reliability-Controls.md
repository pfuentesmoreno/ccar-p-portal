# Skill 3.8: Production Reliability Controls

**Domain 3: Integration (21% of the exam).**

**Official objective (CCAR-P exam guide v1.1):** Analyzing the failure pattern in error traces or throughput data from a production integration, and specifying the reliability control (rate-limit handling, retry and backoff, idempotency for side-effecting tools, or fallback routing) that addresses it without introducing duplicate effects.

**One-minute summary**

- 429: honor retry-after, exponential backoff with jitter, bounded retries.
- Side-effecting tools (payments, emails, account creation): an idempotency key so a retry returns the original result.
- Fallback routing: another region, surface or model tier when the primary fails.
- Circuit breakers and queues for spikes; Batch for offline work.

> Decision rule: If a retry can repeat an effect, the fix is idempotency, not timeout tuning or a prompt instruction.

Common traps: Retrying the side effect; A prompt instruction against duplicates.

## Why it matters

Prototypes fail politely; production fails at 9 a.m. on Monday with a traffic spike, a slow downstream system and a client wrapper that retries everything. The difference between a resilient integration and an incident is a small set of controls applied to the right failure pattern. The exam gives you traces or throughput data and asks which control fixes the observed pattern without creating duplicate effects such as double payments, duplicate tickets or repeated emails.

## Core concepts

### Read the failure pattern first

| Pattern in traces | Likely cause | Control |
|---|---|---|
| Bursts of 429 at peaks | Rate limit exceeded | Honor retry-after, backoff with jitter, smooth with a queue |
| 529 / overloaded errors | Provider capacity pressure | Bounded retries with backoff, fallback routing |
| Duplicated side effects after timeouts | Retry of an action that already executed | Idempotency key |
| Sustained outage of one region or surface | Dependency failure | Fallback routing, circuit breaker |
| One workload starving another | Shared quota | Priority queues, separate quotas or workspaces |
| Offline job competing with real-time traffic | Wrong call pattern | Batch API or off-peak scheduling |

### Rate limits

The Anthropic API enforces limits on requests and tokens per minute by usage tier, replenished continuously in a token-bucket style rather than reset once a minute (check current docs). A **429** response carries a **retry-after** header saying when to try again.

- Honor retry-after instead of retrying immediately.
- Use **exponential backoff with jitter** so thousands of clients do not retry in lockstep (the thundering herd).
- Bound the number of retries and surface a clear failure when exhausted.
- Smooth bursts with a client-side queue or token bucket, and separate high-priority interactive traffic from bulk work.

### Overload and transient errors

A **529** (overloaded) or 5xx is usually transient: retry with backoff, but bounded. If errors persist, route elsewhere rather than hammering the same endpoint.

### Idempotency for side-effecting tools

Retries are safe only for operations that can be repeated without changing the outcome. Reads are naturally idempotent; payments, ticket creation, emails and account changes are not.

- **The race.** The client times out while the tool is still executing; the tool completes; the client retries; the action happens twice. Lengthening timeouts or reducing retries makes the race rarer but leaves it in place.
- **The fix.** Generate an **idempotency key** per logical operation (for example, request ID plus action) and pass it to the side-effecting system, which stores the key with the result and returns the original result on a repeat. This turns at-least-once delivery into an effectively exactly-once effect.
- **Where.** The guard must live in the tool or the downstream system, not in the prompt. The retry usually happens in the client wrapper, where the model never sees the earlier result.
- **Multi-step workflows.** When a later step fails and the workflow is retried, earlier side effects (a welcome email, a reservation) must not repeat: checkpoint completed steps and make each step idempotent.

### Fallback routing

When a region, surface or model is degraded, route to an alternative: another region, another deployment surface (for example the same model on a cloud provider), or a different model tier for non-critical paths. Validate the fallback in advance with your evals: a fallback model must still meet the quality floor, and a fallback surface must still satisfy residency and compliance constraints.

### Circuit breakers, queues and batch

- **Circuit breaker.** After repeated failures, stop sending traffic to a failing dependency for a cool-down period and fail fast or use the fallback.
- **Queues.** Absorb spikes and apply priority so interactive users are served first.
- **Batch API.** For offline, non-urgent work, batch processing is cheaper and asynchronous and keeps bulk traffic out of the real-time quota. It is not a fix for synchronous side-effecting actions.

## How the exam frames it

The stem shows a trace or throughput table and a symptom. Distractors offer something that reduces frequency without removing the mechanism (longer timeouts), a prompt instruction ("check whether the payment already exists"), batch processing for synchronous actions, or unbounded retries. The winning answer names the control that matches the pattern and states why it cannot duplicate effects.

## Decision framework

| Symptom | Wrong instinct | Right control |
|---|---|---|
| Double charges after timeouts | Longer timeout, fewer retries | Idempotency key at the payment tool |
| 429 storms at peaks | Retry immediately, more workers | Retry-after, jittered backoff, queue |
| Region outage | Keep retrying | Fallback routing + circuit breaker |
| Report generation starves chat | Raise retries | Priority queue / separate quota; batch the reports |
| Duplicate emails on workflow retry | Prompt the model to check | Checkpoint steps, idempotent send |

## Worked example

An IT service agent opens incidents through a tool.

```
trace (one incident request)
10:02:11.004  tool_call create_incident {summary:"VPN down - Madrid"}
10:02:21.010  host timeout after 10s -> tool_result is_error:true "timeout"
10:02:21.300  model retries create_incident {summary:"VPN down - Madrid"}
10:02:22.150  tool_result ok id=INC-88412
ITSM audit: INC-88411 created 10:02:19.870, INC-88412 created 10:02:22.140
```

Reasoning:

1. The first call succeeded at 10:02:19.870, before the client reported a timeout, so the retry repeated a completed action.
2. The pattern is a timeout racing with execution on a non-idempotent tool.
3. Add an **idempotency key** derived from the request, passed to the ITSM system so the repeat returns INC-88411.
4. Optionally return a "status unknown, check before retry" error type to the model, but the enforceable guard is the key.

Why alternatives fail: a 30-second timeout narrows the window but slow days reopen it; telling the model not to retry hides genuine failures; batching incident creation delays urgent tickets.

## Exam traps

- **Retry-the-side-effect** → duplicates actions → idempotency key.
- **Prompt-as-guarantee** → the model may not see the earlier result → enforce in the tool.
- **Tune timeouts as the fix** → frequency drops, mechanism remains → idempotency.
- **Unbounded or immediate retries** → amplify overload → bounded jittered backoff honoring retry-after.
- **Batch for synchronous actions** → wrong latency profile, no dedup → batch only for offline work.
- **Untested fallback** → quality or compliance violation during an outage → pre-validated fallback route.

## Key terms

- **retry-after**: response header indicating when a rate-limited request may be retried.
- **Exponential backoff with jitter**: increasing, randomized waits between retries.
- **Idempotency key**: an identifier that lets a system recognize and deduplicate a repeated operation.
- **At-least-once vs exactly-once**: delivery may repeat; idempotency makes the effect happen once.
- **Circuit breaker**: a switch that stops calls to a failing dependency for a cool-down period.
- **Fallback routing**: sending traffic to an alternative region, surface or model when the primary fails.

## Check yourself

- **Q:** Duplicated refunds correlate with client timeouts. Control? **A:** Idempotency key on the refund tool.
- **Q:** Thousands of clients retry at the same instant after a 429 burst. Fix? **A:** Honor retry-after and add jittered exponential backoff.
- **Q:** What must you verify before routing to a fallback model? **A:** That it meets the quality floor in evals and the route satisfies compliance.
- **Q:** A nightly report job exhausts the quota used by the customer chat. Fix? **A:** Move it to the Batch API or a separate quota with priority for interactive traffic.
