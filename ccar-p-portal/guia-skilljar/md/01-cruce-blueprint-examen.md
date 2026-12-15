# Cruce con el examen · Blueprint CCAR-P v1.1 frente a esta guía

> Para qué sirve esta página: saber qué parte del examen cubre la guía del curso de Skilljar y qué tienes que reforzar con otro material.
>
> **Fuente del blueprint:** los 7 dominios y las 39 tareas (*task statements*) del examen CCAR-P v1.1, con sus pesos. Los he sacado del mapa del blueprint de tu carpeta `ccar-p-portal` (`tools/blueprint_map.py` y `md-lessons/`), que se construyó a partir de `CCAR-P_Exam_Guide_v1.1_Dec7.pdf`. El PDF no lo he podido abrir directamente: en este equipo no hay herramienta de lectura de PDF.

## Resumen

- **Ninguna tarea del examen falta del todo.** Las 39 aparecen en algún sitio de la guía.
- **24 tareas están bien cubiertas** (✅). Con la guía basta.
- **15 tareas están cubiertas solo en parte** (🟡). La guía da la idea general, pero al examen le faltan conceptos concretos que el curso no explica.
- El dominio con más huecos es **Domain 3 · Integration**, que además es **el que más pesa (21 %)**. Le siguen Domain 4 (17 %) y la parte de runtimes de Domain 1.
- **Prioridad de estudio extra:** idempotencia, arquitectura de retrieval avanzada, mecanismos de conexión (MCP vs directo vs handoff), sesgos del LLM-as-judge, diseño de experimentos con varias ejecuciones por caso, migración de versión de modelo, ciclo de vida del contexto (context editing, memory tool) y runtimes (Managed Agents, Claude Code headless).

Para cada tarea 🟡 tienes en tu carpeta una lección específica en `ccar-p-portal/md-lessons/` (indicada en la última columna).

| Dominio | Peso | ✅ | 🟡 |
|---|---|---|---|
| 3 · Integration | 21 % | 2 | 6 |
| 1 · Solution Design and Architecture | 18 % | 4 | 2 |
| 4 · Evaluation, Testing, and Optimization | 17 % | 4 | 3 |
| 5 · Governance, Safety, and Risk Management | 16 % | 5 | 1 |
| 2 · Claude Models, Prompting, and Context Engineering | 13 % | 5 | 1 |
| 7 · Developer Productivity and Operational Enablement | 8 % | 2 | 1 |
| 6 · Stakeholder Communication and Lifecycle Management | 7 % | 2 | 1 |

---

## Domain 3 · Integration (21 %)

| Tarea | Cobertura | Dónde está en la guía | Qué falta | Reforzar con |
|---|---|---|---|---|
| 3.1 Least-Privilege Tool Configuration | ✅ | M2 · least-privilege en tools; M3 · authorization | Regla del examen: **quitar o acotar la capacidad gana a vigilarla** (logging, confirmaciones o un modelo mayor no eliminan el riesgo) | `D3-01` |
| 3.2 Authentication and Authorization Posture | 🟡 | M2 · identidad inyectada en servidor, API key por tenant, Workload Identity Federation | Riesgos de **exposición de credenciales** y **escalada de privilegios**; principio "**el agente nunca puede más que el usuario al que sirve**": propagar identidad, credenciales acotadas y de corta vida, autorizar en la frontera de la tool, sin cuentas compartidas con superpermisos | `D3-02` |
| 3.3 Relieving the Binding Performance Constraint | 🟡 | M2 · calculadora de coste y latencia, palancas (caching, tier, `max_tokens`) | Decidir **un solo cambio** que alivie la restricción que manda (precisión o latencia) sin romper la otra: profundidad de retrieval, tier, caching, patrón de llamadas | `D3-03` |
| 3.4 Instrumentation and Monitoring Gaps | ✅ | M2 · observabilidad (cuatro capas); M4 · feedback loop; M5 · síntomas → causa | Regla: un fallo de calidad necesita una **señal de calidad**, no otro dashboard de infraestructura | `D3-04` |
| 3.5 Retrieval Architecture Selection | 🟡 | M1 · RAG, sparse/dense/hybrid, chunking, estado vivo frente a RAG | **RAG preconstruido vs búsqueda agéntica vs corpus completo en contexto**; **contextual retrieval**, **reranking** y **fallback**; tamaño, volatilidad y tipo de pregunta como criterios | `D3-05` |
| 3.6 Connection Mechanism Selection | 🟡 | M2 · entry points (API, SDK, MCP, Agent SDK) | **MCP vs API/CLI directa vs handoff agente-a-agente** según latencia, seguridad y estado. Regla: reutilizar entre equipos → MCP; una integración crítica fija → directa; otro dominio con lógica propia → handoff | `D3-06` |
| 3.7 Progressive Discovery vs. Monolithic Context Loading | 🟡 | M1 · contexto monolítico frente a progresivo | **Tool search** y la carga progresiva de **Skills**; regla: pocas piezas estables → monolítico con caché; muchas piezas usadas poco → progresivo | `D3-07` |
| 3.8 Production Reliability Controls | 🟡 | M2 · backoff, fallback, circuit breakers, rate limits (429/529) | **Idempotencia en tools con efectos**: si un reintento puede repetir un efecto, la solución es idempotency (p. ej. claves de idempotencia), no ajustar timeouts ni una instrucción en el prompt. En la guía solo aparece de pasada (M1, subagentes idempotentes) | `D3-08` |

## Domain 1 · Solution Design and Architecture (18 %)

| Tarea | Cobertura | Dónde está en la guía | Qué falta | Reforzar con |
|---|---|---|---|---|
| 1.1 Task Delegation Between Claude and Humans | ✅ | M1 · decomposition y delegation map; M3 · review routing | Nada relevante | `D1-01` |
| 1.2 End-to-End Architecture Evaluation | 🟡 | M1 · dimensiones de patrón; M2 · POC → producción y modos de fallo | La pregunta tipo examen: **¿qué se rompe primero con 10× de carga o con una entrada hostil?**; rate limits y **workspaces** como límite de escalado y control de acceso | `D1-02` |
| 1.3 Architectural Pattern Selection | ✅ | M1 · augmented call / workflow / agent, primitivas, Skills | Nada relevante | `D1-03` |
| 1.4 Orchestrator and Subagent Decomposition | ✅ | M1 · orchestrator-workers, fan-out, asimetría de errores; M2 · trace ID | Matiz: los subagentes devuelven **resultados estructurados con estado de error explícito** | `D1-04` |
| 1.5 Value-Based Architectural Decisions | ✅ | M2 · ROI, cinco pilares, techo de coste; Batch API | **Fast mode** como palanca de latencia (no aparece) | `D1-05` |
| 1.6 Deployment Surface and Agent Runtime Selection | 🟡 | M1, M2 y M4 · API directa, Bedrock, Vertex, Foundry, residencia | **Runtime del agente:** bucle propio sobre la Messages API vs **Agent SDK / Claude Code headless** vs **Claude Managed Agents** (no aparecen en el curso); aceptar el retraso de features y la propiedad del runtime como tradeoff | `D1-06` |

## Domain 4 · Evaluation, Testing, and Optimization (17 %)

| Tarea | Cobertura | Dónde está en la guía | Qué falta | Reforzar con |
|---|---|---|---|---|
| 4.1 Evaluation Coverage Gaps | ✅ | M2 · tipos de eval, ejercicio de las cinco dimensiones | Regla: asociar el fallo a la dimensión que faltaba (inventa → groundedness; filtra datos → security; lento → latency) | `D4-01` |
| 4.2 Deriving Evaluations from Business Processes | ✅ | M2 · de requisito a umbral, desglose por categoría | Regla: si el requisito es por tipo, mide por tipo (la media esconde el segmento débil) | `D4-02` |
| 4.3 LLM-as-Judge Design and Bias | 🟡 | M2 · calibración con humanos, juez distinto (self-preference), veredictos acotados | **Position bias**, **verbosity bias** y **deriva del juez**, con su corrección específica | `D4-03` |
| 4.4 Experimental Design for Configuration Comparison | 🟡 | M2 · A/B en vivo, tamaño de muestra, shadow testing | Comparación **offline**: mismos casos, **varias ejecuciones por caso** y rúbrica fija para separar el efecto de la configuración de la varianza entre ejecuciones, dentro del presupuesto | `D4-04` |
| 4.5 Root-Cause Isolation from Logs and Traces | ✅ | M2 · taxonomía de fallos; M5 · síntoma → causa | Matiz: leer la traza **en orden** (¿se recuperó lo correcto? ¿estaba en contexto? ¿qué devolvió la tool? ¿qué decía el prompt?) | `D4-05` |
| 4.6 Cost and Latency Optimization | ✅ | M2 · sizing y caching; M5 · cache hit rate y tier por petición | Nada relevante | `D4-06` |
| 4.7 Model Version Migration | 🟡 | M2 · version pinning, página de deprecaciones, runbook; M1 · evals antes de un cambio de modelo | La secuencia completa: **pin → regresión → reajustar prompts → re-baseline de evals → o aplazar**, con margen antes de la retirada del modelo | `D4-07` |

## Domain 5 · Governance, Safety, and Risk Management (16 %)

| Tarea | Cobertura | Dónde está en la guía | Qué falta | Reforzar con |
|---|---|---|---|---|
| 5.1 Guardrail Placement | ✅ | M3 · tres puntos de control, fail closed | Regla: cerrar el camino de abuso **sin bloquear el uso legítimo** | `D5-01` |
| 5.2 Prompt Injection Surface and Controls | ✅ | M3 · inyección indirecta, screening de contenido recuperado y de tools, supply chain de Skills | Matiz: incluir **respuestas de servidores MCP**; defensa arquitectónica = menos privilegios donde entra contenido no confiable | `D5-02` |
| 5.3 Risk Assessment and Ranking | ✅ | M3 · cinco categorías de riesgo, probabilidad e impacto | Regla: ordenar por **exposición real en el escenario**, no por lo dramático que suene | `D5-03` |
| 5.4 Human-in-the-Loop Checkpoints | ✅ | M3 · review routing; M1 · checkpoints en agentes | Nada relevante | `D5-04` |
| 5.5 Architectural Controls for Compliance Obligations | 🟡 | M2 · matriz restricción → integración; M3 · control register | **Retención y ZDR** (el curso los excluye expresamente). Ojo: el examen v1.1 **no nombra leyes concretas**; razona desde la obligación | `D5-05` |
| 5.6 Bias Source Identification and Mitigation | ✅ | M3 · puntos de inyección; M1 · sesgo en el prompt | Distinguir también el sesgo del **diseño de la evaluación** | `D5-06` |

## Domain 2 · Claude Models, Prompting, and Context Engineering (13 %)

| Tarea | Cobertura | Dónde está en la guía | Qué falta | Reforzar con |
|---|---|---|---|---|
| 2.1 Model Tier Selection | ✅ | M1 · estrategia de modelo, caso "Opus en todas las llamadas" | Nada relevante | `D2-01` |
| 2.2 System Prompt Diagnosis and Revision | ✅ | M1 · System Prompts & Guardrails | Regla: arreglar la causa (criterio, alcance o formato que falta), no el énfasis | `D2-02` |
| 2.3 Prompting Technique Selection | ✅ | M1 · técnicas de prompt, extended/adaptive thinking | Nada relevante | `D2-03` |
| 2.4 Context Composition and Token Economics | ✅ | M1 · estrategia de contexto; M2 · sizing | Regla: nunca resumas información que la tarea necesita literal | `D2-04` |
| 2.5 Cache Breakpoints and Reusable Packaging | ✅ | M1 · caso de la caché que nunca acierta, breakpoints, Skills | Nada relevante | `D2-05` |
| 2.6 Reasoning Effort and Context Lifecycle | 🟡 | M1 · `effort`, adaptive thinking, compaction | **Context editing** (ruido de tools) y **memory tool** (persistencia entre sesiones) no aparecen | `D2-06` |

## Domain 7 · Developer Productivity and Operational Enablement (8 %)

| Tarea | Cobertura | Dónde está en la guía | Qué falta | Reforzar con |
|---|---|---|---|---|
| 7.1 Packaging and Distributing Claude Code Workflows | ✅ | M5 · cuatro mecanismos de distribución, plugins, managed settings | Matiz: un plugin también empaqueta **hooks, subagentes, comandos y MCP**; lo que siempre debe cumplirse va en **managed settings** | `D7-01` |
| 7.2 Agent SDK and Claude Code Configuration | 🟡 | M1 · los seis modos de permisos, hooks, sandboxing | **Claude Code headless / CI** y la configuración del **Agent SDK** (permisos mínimos, hooks deterministas, `bypassPermissions` solo dentro de un contenedor aislado) | `D7-02` |
| 7.3 Accountability for AI-Generated Code | ✅ | M5 · Diligence, verification checklist, human understanding | Nada relevante | `D7-03` |

## Domain 6 · Stakeholder Communication and Lifecycle Management (7 %)

| Tarea | Cobertura | Dónde está en la guía | Qué falta | Reforzar con |
|---|---|---|---|---|
| 6.1 Unsupportable Commitments in Requirements and SLAs | 🟡 | M4 · discovery, SLA con umbrales trazables; M1 · non-determinism | Detectar el **compromiso imposible** (determinismo, latencia, disponibilidad, residencia) en un requisito o SLA; regla: nunca prometer certeza sobre un sistema probabilístico | `D6-01` |
| 6.2 Architecture Decision Records | ✅ | M4 · decision log con alternativas rechazadas y tradeoff | Matiz: un buen ADR nombra el **riesgo residual** sin prometer comportamiento del modelo | `D6-02` |
| 6.3 Operational Handoff Completeness | ✅ | M4 · documentación para tres lectores; M5 · runbooks y escalation paths | Pregunta guía: ¿qué necesitaría el equipo receptor **a las 3 de la madrugada**? | `D6-03` |

---

## Cómo usar este cruce

1. Estudia la guía (M1–M5) como base.
2. Lee las lecciones de las 15 tareas 🟡, empezando por Domain 3 (21 %): `D3-08`, `D3-05`, `D3-06`, `D3-02`, `D3-07`, `D3-03`.
3. Sigue con `D4-03`, `D4-04`, `D4-07`, `D1-06`, `D2-06`, `D7-02`, `D5-05`, `D1-02` y `D6-01`.
4. Repasa el mapa general `md-lessons/00-CCAR-P-Master-Map.md` (las 15 leyes y la regla de decisión de cada tarea) antes del examen.
