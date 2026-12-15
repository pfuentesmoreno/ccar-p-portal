# Guía de estudio · Claude Certified Architect – Professional (Prep Course)

> Apuntes propios a partir del curso de Skilljar (anthropic-partners), escritos con mis palabras y con la misma estructura de pantallas. **No** son una copia literal: las cifras, nombres, tablas y respuestas de los checkpoints están revisados contra el contenido del curso, pero ante cualquier duda manda el curso y la documentación oficial (platform.claude.com/docs).
>
> Contenido leído el 11/12/2026. 🟡 = contenido marcado en el curso como *Partner-Track, no evaluado en el examen de Architect*.

## Módulos

| # | Módulo | Archivo | Pantallas |
|---|---|---|---|
| M1 | Claude Platform & Solution Design | [M1-claude-platform-solution-design.md](M1-claude-platform-solution-design.md) | 33 + certificado |
| M2 | Enterprise Integration & Production | [M2-enterprise-integration-production.md](M2-enterprise-integration-production.md) | 20 + certificado |
| M3 | Responsible AI, Safety & Risk for Architects | [M3-responsible-ai-safety-risk.md](M3-responsible-ai-safety-risk.md) | 21 + certificado |
| M4 | Stakeholder Engagement, Lifecycle & Go-to-Market | [M4-stakeholder-engagement-lifecycle-gtm.md](M4-stakeholder-engagement-lifecycle-gtm.md) | 19 + certificado |
| M5 | Team Enablement and Operational Productivity | [M5-team-enablement-operational-productivity.md](M5-team-enablement-operational-productivity.md) | 9 + certificado |

Cada archivo termina con un **"Repaso rápido"** (checklist + preguntas tipo examen) y recoge las **respuestas de todos los checkpoints, ejercicios y quizzes**.

---

## Índice de cobertura (pantalla del curso → sección de los apuntes)

### M1 · Claude Platform & Solution Design

| Pantalla | Título en el curso | Sección en los apuntes |
|---|---|---|
| S01 | Designing solutions with Claude goes beyond just choosing a model | 01 · Module Introduction |
| S02 | The four properties architects design around | 02 · How Claude Behaves |
| S03 | Entry points, build-time interfaces, delivery routes | 03 · The Platform Map |
| S04 | Place each piece in its layer (checkpoint) | 03 · Checkpoint: Platform Layers |
| S05 | The parts an architect assembles solutions from | 03 · The AI Primitives |
| S06 | Match the primitive to the job (checkpoint) | 03 · Checkpoint: Match Primitives |
| S07 | Where Claude fits (Claude / systems / humans) | 04 · Where Claude fits |
| S08 | When the deterministic check quietly drifted (watch out) | 04 · Watch Out: Deterministic Drift |
| S09 | Sort the field-service capabilities (checkpoint) | 04 · Checkpoint: Sort Capabilities |
| S10 | Decompose the request (checkpoint) | 04 · Checkpoint: Decompose Request |
| S11 | Composing primitives into augmented call, workflow, agent | 05 · Pattern Selection |
| S12 | When the team wanted flexibility and got non-determinism (watch out) | 05 · Watch Out: Flexibility vs Non-determinism |
| S13 | Multi-agent systems and orchestration | 05 · Multi-Agent Systems |
| S14 | When fan-out hid a dropped unit (watch out) | 05 · Watch Out: Fan-out Drop |
| S15 | Critique the orchestration design (checkpoint) | 05 · Checkpoint: Critique Orchestration |
| S16 | The shapes the industry has already paid to learn | 06 · Reference Architectures |
| S17 | When retrieval got reached for instead of a tool call (watch out) | 06 · Watch Out: Retrieval vs Tool Call |
| S18 | Critique the diagram (checkpoint) | 06 · Checkpoint: Critique the Diagram |
| S19 | Chunking and indexing | 07 · RAG Pipeline Design |
| S20 | Design the RAG pipeline (exercise) | 07 · Exercise: Design the RAG Pipeline |
| S21 | Model, context window, and context strategy | 08 · Model & Context Strategy |
| S22 | When defaulting to Opus everywhere produced a 7× cost overrun (watch out) | 08 · Watch Out: Opus Everywhere |
| S23 | Cost & latency calculator (checkpoint) | 08 · Checkpoint: Cost & Latency Calculator |
| S24 | Designing system prompts, templates, and guardrails | 09 · System Prompts & Guardrails |
| S25 | Prompt engineering techniques across models | 09 · Prompt Techniques |
| S26 | Caching mechanics, modular prompts, and Skills | 09 · Prompt Reuse & Skills |
| S27 | Author the reusable prompt asset (exercise) | 09 · Exercise: Reusable Prompt |
| S28 | Entry point, route, and governance selection | 10 · Entry Points & Governance |
| S29 | When Claude Code got picked outside engineering (watch out) | 10 · Watch Out: Claude Code outside engineering |
| S30 | Pick the entry point and name the deciding tradeoff (checkpoint) | 10 · Checkpoint: Entry Point Tradeoffs |
| S31 | A contract-review system for a mid-market law firm (final assembly) | 11 · Checkpoint: Final Assembly |
| GLOSSARY | Glossary | 11 · Glossary |
| S32 | Key takeaways | 11 · Key takeaways |

### M2 · Enterprise Integration & Production

| Pantalla | Título en el curso | Sección en los apuntes |
|---|---|---|
| S01 | Orientation | 01 · Orientation |
| S02 | Evals as acceptance criteria | 02 · Evals |
| S03 | The eval suite that measured the wrong thing (watch out) | 02 · Watch Out: Eval Mismatch |
| S04 | Sort the eval types (checkpoint) | 02 · Checkpoint: Sort the eval types |
| S05 | From POC to production: cost, latency, and reliability | 03 · POC to Prod |
| S06 | The demo cost profile that became the production bill (watch out) | 03 · Watch Out: Demo Cost Profile |
| S07 | Cost & reliability calculator (checkpoint) | 03 · Checkpoint: Cost & reliability calculator |
| S08 | Use-case sizing and feasibility | 04 · Sizing |
| S09 | The scoping call that skipped the constraints (watch out) | 04 · Watch Out: Scoping Call |
| S10 | Justify the feasibility call (checkpoint) | 04 · Checkpoint: Feasibility |
| S11 | Enterprise integration patterns: identity, auth, data, observability | 05 · Integration |
| S12 | The PII field that went straight into the prompt (watch out) | 05 · Watch Out: PII Field |
| S13 | Critique the integration diagram (checkpoint) | 05 · Checkpoint: Integration Diagram |
| S14 | A/B testing and observability at scale | 06 · A/B & Observability |
| S15 | The 50-session winner that wasn't (watch out) | 06 · Watch Out: 50-session Winner |
| S16 | Place on the experiment-design plane (checkpoint) | 06 · Checkpoint: Experiment Plane |
| S17 | Exercise: define the evaluation framework | 07 · Exercise |
| S18 | Production readiness builder (cumulative) | 08 · Cumulative |
| GLOSSARY | Glossary | Glossary |
| S19 | Five takeaways | Five takeaways |

### M3 · Responsible AI, Safety & Risk for Architects

| Pantalla | Título en el curso | Sección en los apuntes |
|---|---|---|
| S01 | The safety stack: who owns each layer | 01 · Orientation |
| S02 | What the model's training enforces versus what you own | 02 · Alignment |
| S03 | When trained refusals are mistaken for a domain policy (watch out) | 02 · Watch Out |
| S04 | Sort the responsibility (checkpoint) | 02 · Checkpoint |
| S05 | Risks, limitations, and failure modes of LLM systems | 03 · Risks, limitations, failure modes |
| S06 | Assess the risks in a proposed architecture (checkpoint) | 03 · Checkpoint: Risk Assessment |
| S07 | Placing screening and authorization so the system degrades safely | 03 · Placement |
| S08 | When a single output filter looks like a finished design (watch out) | 03 · Watch Out: Single Output Filter |
| S09 | Place the controls on the path (checkpoint) | 03 · Checkpoint: Control Placement |
| S10 | Where unequal outcomes enter, and what the system must explain | 04 · Fairness |
| S11 | When fairness is treated as the model provider's problem (watch out) | 04 · Watch Out: Vendor Fairness |
| S12 | Critique the decision-logging design (checkpoint) | 04 · Checkpoint: Decision Logging |
| S13 | Routing decisions to people by stakes, not by volume | 05 · Review Routing |
| S14 | When routing everything to review makes review meaningless (watch out) | 05 · Watch Out: Review Volume |
| S15 | Build the review-routing rule (checkpoint) | 05 · Checkpoint: Routing Rule |
| S16 | Turning each compliance obligation into a control with evidence | 06 · Compliance |
| S17 | When passing entry point selection feels like finishing compliance (watch out) | 06 · Watch Out: Compliance Evidence |
| S18 | Justify the control choice (checkpoint) | 06 · Checkpoint: Control Choice |
| S19 | Assemble a responsible deployment (cumulative) | 07 · Cumulative |
| GLOSSARY | Glossary | Glossary |
| S20 | Five things that hold across everything here | Five takeaways |

### M4 · Stakeholder Engagement, Lifecycle & Go-to-Market

| Pantalla | Título en el curso | Sección en los apuntes |
|---|---|---|
| S01 | Orientation | 01 · Orientation |
| S02 | A discovery call is a structured elicitation, not a conversation | 02 · Discovery |
| S03 | The discovery call that turned into a design session (watch out) | 02 · Watch Out |
| S04 | Find the undocumented assumption (checkpoint) | 02 · Checkpoint |
| S05 | Present a tradeoff… and design a demo that advances the deal | 03 · Tradeoffs & GTM |
| S06 | The approval that was not an informed choice (watch out) | 03 · Watch Out |
| S07 | Recommend the option and name the missing element (checkpoint) | 03 · Checkpoint |
| S08 | The feedback loop decides which signals reach a stakeholder… | 04 · Feedback loops |
| S09 | The observability stack that replaced the feedback loop (watch out) | 04 · Watch Out |
| S10 | Triage the production signals (checkpoint) | 04 · Checkpoint |
| S11 | Documentation that survives your absence | 05 · Documentation |
| S12 | The design rationale that lived in the Architect's head (watch out) | 05 · Watch Out |
| S13 | Place the documentation artifacts (checkpoint) | 05 · Checkpoint |
| S14 | Entry point selection… and the outcome document | 06 · Entry point & outcomes |
| S15 | The outcome document that measured the wrong thing (watch out) | 06 · Watch Out |
| S16 | Pick the platform and the required outcome fields (checkpoint) | 06 · Checkpoint |
| S17 | Architect a regulated multi-platform deployment end to end (cumulative) | 07 · Cumulative |
| GLOSSARY | Glossary | Glossary |
| S18 | Recap: five things that hold | Five takeaways |

### M5 · Team Enablement and Operational Productivity

| Pantalla | Título en el curso | Sección en los apuntes |
|---|---|---|
| S01 | Orientation | 01 · Orientation |
| S02 | Configuring Claude tooling and environments for teams | 02 · Team Setup |
| S03 | Design the team distribution strategy (checkpoint) | 02 · Checkpoint |
| S04 | Improving developer workflows with AI tooling | 03 · Dev Workflows |
| S05 | Define the verification checklist (exercise) | 03 · Ejercicio |
| S06 | Supporting debugging and operational issue resolution | 04 · Operational Support |
| S07 | Module quiz | 05 · Module quiz |
| GLOSSARY | Glossary | Glossary |
| S08 | Recap: four things that hold | Recap |

**Resultado de la verificación:** las 102 pantallas de contenido de los 5 módulos (más los 5 certificados de fin de módulo, que no tienen contenido) tienen su sección en los apuntes. Todos los checkpoints, ejercicios, calculadoras y quizzes incluyen su respuesta.

---

## Hilos que cruzan los cinco módulos (para repasar al final)

- **Cost · Complexity · Risk:** cada tema del curso cierra con estos tres ejes; en el examen suelen ser la forma de razonar una respuesta.
- **Evals como criterio de aceptación:** M1 (cambio de modelo con eval gate) → M2 (acceptance criteria, calibración del juez) → M4 (umbrales de SLA de calidad) → M5 (tests y eval set como puerta automática).
- **Prompt caching y model tiering:** M1 (prefijo estable) → M2 (cache_control, TTL, Batch API) → M4 (spend-control posture, coste de reversión) → M5 (spend posture del equipo, causa de subida de coste).
- **Residencia y rutas de entrega:** M1 (Bedrock, Vertex, Foundry, API directa) → M2 (inference_geo, FedRAMP) → M3 (registro de controles) → M4 (región explícita, nunca endpoint global por defecto).
- **Humano en el bucle:** M1 (qué decide una persona) → M3 (routing por reversibilidad, coste y confianza) → M4 (autorización clínica como puerta arquitectónica) → M5 (human understanding en la checklist).
- **Competencias de AI Fluency:** *Discernment* (M2), *Diligence* (M3 y M5), *Description* (M4).
- **Watch Outs:** casi todos repiten la misma lección: **una señal o un control sin dueño, trigger y evidencia no protege nada**.
