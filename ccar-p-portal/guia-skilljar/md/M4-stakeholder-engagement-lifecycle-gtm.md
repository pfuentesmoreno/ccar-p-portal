# Módulo 4 · Stakeholder Engagement, Lifecycle & Go-to-Market

> Apuntes de estudio propios (no es una copia del curso), con la estructura de pantallas del módulo en Skilljar. Términos técnicos en inglés, como en el examen.
>
> 🔤 **Términos del examen:** los términos clave en español llevan al lado su equivalente en inglés, así: *término* (EN: *exam term*). En la versión HTML aparecen como una etiqueta azul. Al final del módulo tienes la tabla completa "Términos clave ES → EN".

**Idea central:** los módulos 1–3 te dejan un despliegue (EN: *deployment*) diseñado, integrado y gobernado. El M4 cubre lo que pasa **en la sala con los stakeholders**: la discovery donde se fijan los requisitos reales, la reunión de aprobación donde se gana o se pierde un tradeoff, y el handoff donde tu diseño sobrevive (o se degrada) cuando tú ya no estás.

> ⚠️ **PARTNER TRACK:** el curso marca algunos contenidos como "Partner-Track Relevant, **not tested by the Architect exam**". Los señalo con 🟡. Conviene conocerlos, pero no entran en el examen de Architect.

---

## 01 · Orientation — qué serás capaz de hacer

**Objetivos (resumidos):**

1. Llevar una **discovery estructurada** con un stakeholder no técnico y traducirla a requisitos arquitectónicos y **supuestos (EN: *assumption*) documentados**, para que el diseño se apoye en el caso de negocio y no en tu preferencia técnica.
2. Presentar un **tradeoff** en términos accionables: cada opción con su **coste, riesgo y lo que costaría revertirla**, para que las revisiones ejecutivas y de compras lleguen a una decisión.
3. Construir y operar un **feedback loop** a lo largo del ciclo de vida: qué dispara una revisión, qué exige un incumplimiento (EN: *breach*) de SLA, cuándo iterar y cuándo re-arquitecturar, con checkpoints de gobernanza en el mismo bucle.
4. 🟡 *(PARTNER TRACK, no examen)* Liderar el papel del Architect en un go-to-market con partner: discovery, demo basada en escenario, manejo de objeciones técnicas y **joint scoping con el equipo Applied AI de Anthropic**.
5. Elegir el **entry point** y la estrategia multi-plataforma (API directa, Bedrock, Vertex, rutas de terceros) por **latencia, compliance y coste**, y producir un **outcome document** que haga legible el valor a un sponsor no técnico y reutilizable como IP del partner.

**Las cinco secciones y su relación:**

| Sección | Qué haces | Fallo caro |
|---|---|---|
| Discovery | Convertir una **preferencia** en una **restricción (EN: *constraint*) documentada** (testeable y acotada) | Terminar la llamada con un boceto de diseño antes de traducir; el boceto plausible hace creer al stakeholder que las preguntas ya están respondidas |
| Tradeoff framing & GTM | Presentar la decisión en 3 elementos (gana / cede / **coste de revertir**) y diseñar la demo sobre el escenario real del comprador | Omitir el coste de reversión (EN: *reversal cost*), que es el elemento que cambia la reunión |
| Feedback loop | Capa de decisión **por encima** de la observabilidad: tabla de gobernanza (EN: *governance table*) señal → trigger → dueño (EN: *owner*) → acción | En regulado, revisiones por **calendario** sin trigger definido: el checkpoint no aparece hasta que un auditor pide el registro |
| Documentation (handoff & audit) | Registrar decisiones, **alternativas rechazadas** (EN: *rejected alternatives*) y el tradeoff que resolvía cada una | Un diagrama dice *qué* es el sistema, no *qué decisiones sostienen carga*; el razonamiento se va contigo |
| Entry point & outcome document | Confirmar la ruta de despliegue (EN: *deployment*) y producir un documento de resultado (EN: *outcome document*) que sobrevive al engagement | Volumen/latencia/errores dicen que "funciona"; un CFO necesita **antes/después de la métrica de negocio** con un control auditable |

Cada sección extiende la anterior: las restricciones de discovery son las que defiende la presentación de tradeoffs; la tabla de gobernanza mantiene vigentes los controles del registro de compliance; la documentación evita que un sucesor revierta en silencio las decisiones del registro; el outcome document se apoya en todas las capas.

**Ciclo de vida del proyecto:** **discovery → design → handoff → monitoring → iteration.**
- Discovery + tradeoff framing = discovery y design.
- Feedback loop = monitoring e iteration.
- Documentation = handoff.
- Entry-point selection + outcome document = cierran el ciclo.

Saber **a qué fase pertenece una decisión** es lo que te permite juzgar cuándo una fase está lista para pasar a la siguiente.

---

## 02 · Discovery — una llamada de discovery es una elicitación estructurada, no una conversación

Discovery revela si estás resolviendo **el problema correcto**. El stakeholder describe el problema en términos de negocio; tú debes oír el objetivo, detectar las restricciones (EN: *constraint*) escondidas y salir con un **registro** que el diseño pueda seguir.

### El filtro de tres pasos

1. **Listen** — escuchar el objetivo de negocio en lenguaje llano, atendiendo al significado detrás de la palabra. El stakeholder describe el resultado, no la restricción.
2. **Translate** — convertirlo en **requisitos, supuestos (EN: *assumption*) y restricciones no resueltas** (qué debe soportar el diseño, qué falta confirmar, qué podría bloquear después).
3. **Write down** — anotarlo **antes de que la conversación avance**. Sin este filtro, el diseño hereda **tus** supuestos y el desajuste aparece tarde, cuando corregir es más lento y caro.

### El movimiento clave: traducción (una preferencia esconde una restricción)

- Los stakeholders hablan en **preferencias**; el diseño se decide contra **restricciones**.
- Ejemplo "queremos que sea **seamless**": apuntar "seamless" como requisito no te permite diseñar nada. La pregunta siguiente es **qué haría que NO fuera seamless**:
  - el usuario no espera más de uno o dos segundos → **latency target**;
  - no reintroduce datos que ya existen aguas arriba → **requisito de integración**;
  - las excepciones pasan a un revisor humano sin mostrar errores técnicos → **regla de handoff**;
  - el flujo no sale de una aplicación → **safe failure path / continuidad**.
- Palabras de experiencia (*seamless, easy, fast, simple, intuitive*) = **señal de que hace falta más discovery**. Preguntar: qué rompería esa experiencia, qué no debe notar nunca el usuario, qué tiene que pasar por detrás y qué debe seguir siendo cierto cuando algo falla.
- La preferencia te dice **dónde investigar**; las preguntas de seguimiento producen la **restricción testeable y acotada**.

### Las cuatro preguntas (categorías) que convierten discovery en requisitos

| # | Categoría | Qué capturas |
|---|---|---|
| 1 | **Must do** | Capacidades como resultados de negocio (no features). Separar lo que hace Claude de lo que queda en un sistema existente o en una persona. |
| 2 | **Must not do** | Límites, acciones prohibidas, casos que van a un humano. **El stakeholder rara vez los ofrece: hay que preguntarlos.** |
| 3 | **Must cost** | Restricción de presupuesto en términos que el stakeholder controla: latency target, techo de coste (EN: *cost ceiling*) por interacción, previsión de volumen. |
| 4 | **Must prove** | La evidencia que el despliegue (EN: *deployment*) debe poder producir. En flujos regulados, las **obligaciones de prueba** son requisitos; detectarlas en discovery es mucho más barato que en una revisión legal semanas después. |

### La salida de discovery: la **translation table**

Una fila por ítem: **lo que dijo el stakeholder** | **restricción implícita** | **decisión arquitectónica requerida** | **supuesto que documentas** (hasta confirmarlo).

| Stakeholder dijo | Restricción implícita | Decisión arquitectónica | Supuesto a documentar |
|---|---|---|---|
| "Que se sienta seamless" | Presupuesto de latencia (EN: *latency budget*) acordado; los fallos no exponen internals ni rompen el flujo | Fijar un **p95 latency target** como restricción y diseñar un estado de fallo elegante y seguro | "Seamless" = respuesta percibida y continuidad del flujo. Confirmar |
| "Solo tiene que leer el formulario y enrutarlo" | El enrutado (EN: *routing*) puede ser una **regla de negocio determinista** | Dejar el enrutado en el **rule engine**: Claude extrae, el sistema enruta | La lógica de enrutado se mantiene fuera del modelo. Confirmar dueño (EN: *owner*) |
| "Los clínicos revisarán la salida igualmente" | Un **humano con licencia** debe autorizar antes de que la salida entre en un registro con consecuencias legales/financieras/clínicas | **Human-in-the-loop authorization** como checkpoint obligatorio | La revisión es una **puerta (EN: *gate*) arquitectónica**. Confirmar autoridad y momento |
| "Somos sanidad, cuidado con los datos" | Probable **obligación de prueba** bajo un régimen de privacidad sanitaria | Audit trail y evidencia de tratamiento de datos como requisito desde el día 1 | Flujo cubierto con obligación formal. Confirmar alcance con compliance |

**Cost · Complexity · Risk**
- *Cost:* alargar la llamada hasta encontrar las restricciones reales es mucho más barato que rediseñar cuando una restricción oculta sale en revisión legal o de compliance.
- *Complexity:* las cuatro categorías aportan estructura; traducir preferencias en tiempo real requiere práctica deliberada.
- *Risk:* la restricción no dicha que sobrevive a las pruebas y se convierte en **bloqueante de producción**, cuando cambiar el diseño cuesta más.

### Watch Out: la llamada de discovery que se convirtió en sesión de diseño

- **Caso:** red hospitalaria regional; las enfermeras tardan mucho en redactar las interacciones; quieren que Claude redacte la **nota clínica desde el dictado**. El Architect responde enseguida "patrón augmented limpio, prototipo la semana que viene". El stakeholder menciona "hay un paso de revisión por algún sitio, una comprobación rápida" y el Architect dice "añadimos un review step" y se pone a diseñar.
- **Restricciones que aparecieron dos semanas después en revisión de compliance:**
  1. La "comprobación rápida" era en realidad que **un clínico con licencia debe autorizar** cualquier salida antes de llegar al historial → **puerta arquitectónica obligatoria**, no un añadido opcional.
  2. El dictado contenía **PHI** (protected health information) que pasaba por la ventana de contexto (EN: *context window*) sin el tratamiento requerido.
  3. La red abarcaba **dos estados con reglas distintas de retención** de registros; el diseño de una sola región no contemplaba ninguna.
- Todas habrían salido con una pregunta directa en las categorías **must-prove** y **must-not-do**.
- **Lección:** un boceto competente y plausible **termina las preguntas**. Termina el set de cuatro categorías antes de proponer nada y trata cada "es solo una revisión" como una restricción a perseguir.

### Checkpoint: encontrar el supuesto no documentado (respuesta)

- Requisitos: (1) Claude redacta el email, una persona lo envía; (2) respuesta en un presupuesto percibido de **2 s**; (3) reembolsos por encima del umbral (EN: *threshold*) → aprobador humano; (4) transcripciones **retenidas 60 días** para analítica.
- Lo que dijo el stakeholder: "Cualquier cosa grande requiere la firma de una persona", "Redacta la respuesta, pero la enviamos nosotros", "Tiene que sentirse instantáneo".
- **Parte 1 → D: el ítem 4 (retención de 60 días)** es el supuesto.
- **Parte 2 → D: ninguna afirmación del stakeholder lo respalda.**
- Por qué: los ítems 1–3 trazan a frases concretas. La retención en un flujo con datos de clientes es una restricción **must-prove** con implicaciones de compliance. Lo correcto: preguntar la retención directamente en la categoría must-prove y registrar la respuesta, o etiquetar el ítem 4 como **supuesto con un dueño** que lo confirme.

---

## 03 · Tradeoffs & GTM — presentar un tradeoff para que el stakeholder pueda actuar

Tu trabajo **no es resolver el tradeoff antes de la reunión**, sino **hacer posible la decisión**: describir las opciones con la claridad suficiente para una elección informada. Si solo presentas la conclusión, cuando aparezca el lado negativo el stakeholder sentirá que aprobó sin entender lo que venía con ella.

### El marco de decisión

1. ¿Qué **ganamos**?
2. ¿Qué **cedemos**?
3. ¿Qué pasa si lo elegimos ahora y luego hay que **revertirlo**? → **reversal cost**
4. *(En entornos regulados)* ¿Qué le hace a nuestra **compliance posture**?

La tercera es la que casi todos omiten y **la que cambia la reunión**: pasa la discusión de "¿cuál es la mejor respuesta técnica?" a "¿cuál es la mejor **decisión de negocio**?".

- La precisión técnica es necesaria pero no suficiente. El ejecutivo pregunta en realidad: "¿qué le pasa al negocio si elegimos mal?". Lo que necesita la sala es **traducción**, no más detalle.

### Presentar la decisión como un **paquete**, no como un veredicto

Paquete = **opciones consideradas + criterios** con los que se compararon + **recomendación** + **riesgos residuales**. El stakeholder no adopta tu arquitectura: acepta una decisión que tendrá que **defender ante su propia dirección**.

### Description (competencia de AI Fluency) aplicada a stakeholders

*Description* es una de las **cuatro competencias de AI Fluency** (comunicarse eficazmente con la IA). Extendida a stakeholders: decirle a la audiencia exactamente lo que necesita, en sus términos, ajustado a su familiaridad con IA sin perder precisión. **Tres reglas:**

1. **Empezar por el resultado de negocio**, no por la arquitectura.
2. **Enmarcar las limitaciones con honestidad** (un stakeholder de seguridad confía más en un sistema cuyos límites están claros).
3. **Anticipar la demanda de "prueba entre pares"**: el stakeholder tendrá que justificar la elección ante otros; que salga con esa justificación en la mano.

### Tradeoff translation map

| Decisión arquitectónica | Qué ganas | Qué cedes | Qué cuesta una elección equivocada revertida |
|---|---|---|---|
| **Ventana de contexto (EN: *context window*) grande por llamada vs retrieval sobre chunks** | Diseño inicial más simple, documento entero a la vista, menos piezas | Más coste por llamada (EN: *per-call cost*) y más latencia al crecer el volumen. **Prompt caching** puede recuperar buena parte del coste de input en contenido estático (p. ej. pólizas), así que evalúalo antes de dar el coste como fijo | Re-arquitecturar tras un pico de coste en producción + golpe de credibilidad por una sorpresa de gasto evitable |
| **Ceder detalle de logging por menor latencia** | Respuesta percibida más rápida, UX más fluida | Menos visibilidad de cada interacción | En workload regulado, un posible **gap de compliance** que requiere remediación |
| **Una sola ruta de entrega (EN: *delivery route*) vs multi-plataforma** | Menos complejidad, un único perfil de auth y logging | Menos flexibilidad ante necesidades regionales, de compliance o de compras | **Cutover a producción retrasado o bloqueado** si la ruta no satisface un requisito tardío de residencia (EN: *data residency*) o despliegue (EN: *deployment*) |

### Demo design (capacidades vs escenario)

- **Capabilities demo** responde "¿qué puede hacer este sistema?" → genera **interés**.
- **Scenario-specific demo** responde "¿qué hace con **mi** problema, mi flujo, mis restricciones (EN: *constraint*)?" → genera **confianza**.
- Una demo débil (genérica, pulida) puede hacer dudar al comprador de que el equipo entendió el problema y **deshacer la confianza** que ganó la discovery.

🟡 **(PARTNER TRACK, no examen) Cuatro decisiones de diseño de la demo, antes de construir pantallas:**

| Decisión | Qué decide el Architect | Por qué importa |
|---|---|---|
| **Scenario selection** | Un flujo que el comprador reconoce de su operación (sus datos, aprobaciones, casos límite (EN: *edge cases*)); no una tarea genérica | El reconocimiento convence más que un tour de features |
| **Limit placement** | Elegir de antemano 1–2 limitaciones a nombrar, como **límites de alcance intencionales** | Si el comprador descubre el límite a mitad, cae la confianza; nombrarlo pronto se lee como disciplina. En regulado, es señal positiva |
| **Sales team collaboration** | Dar forma a la narrativa con ventas antes de construir | Sin ventas: respondes preguntas que nadie hizo. Sin Architect: se promete de más |
| **Data preparation** | Datos parecidos a los del comprador en estructura y volumen; en regulado, **anonimizados** con las mismas restricciones estructurales | El comprador juzga la demo por los datos |

**Limit placement (merece atención aparte):** va contra el instinto de esconder debilidades. Ante "¿qué no maneja bien?", una respuesta vaga hunde la confianza; una clara y acotada muestra disciplina. En sanidad, servicios financieros y sector público, un límite claro **señala rigor** y una evasiva **señala riesgo**. Preparación: **¿cuál es el límite? ¿por qué existe? ¿qué pasa si el caso de uso necesita ir más allá?**

🟡 **(PARTNER TRACK, no examen) Joint scoping con el equipo Applied AI de Anthropic** — no es para descubrir lo básico, sino para refinar, probar supuestos (EN: *assumption*) y resolver preguntas de especialista. Llevar **tres cosas**:
1. Una **vista documentada de requisitos y restricciones** del cliente (caso de uso, flujo, stakeholders, datos, entorno técnico, compliance, criterios de éxito).
2. Un **patrón propuesto o un pequeño set de candidatos con los tradeoffs ya nombrados** (llegar con un punto de vista).
3. Una **lista corta de preguntas abiertas** que solo Applied AI responde bien (comportamiento del modelo, implicaciones de arquitectura, escalado, evaluación, safety, encaje de patrón).

En la demo ganas confianza nombrando límites; en joint scoping la mantienes trayendo una visión estructurada.

### Categorías de objeciones técnicas (cada una pide respuesta distinta)

1. **Capability** — ¿puede el sistema hacerlo?
2. **Governance & compliance** — ¿se puede confiar, controlar y evidenciar de forma defendible?
3. **Design-choice** — ¿por qué esta elección y no otra? → no basta justificar: explica **el tradeoff y lo que habría costado la alternativa**, con la misma estructura de traducción.

🟡 *(PARTNER TRACK)* El **GTM engagement map** trata el diseño de la demo como un workstream con entregables (EN: *deliverable*) explícitos: escenario, limitaciones identificadas, fuente de datos confirmada y **sign-off del equipo de ventas**. Clave cuando hay oportunidades en paralelo o handoffs a mitad de ciclo.

**Cost · Complexity · Risk**
- *Cost:* preparar la presentación y una demo de escenario cuesta tiempo de Architect, mucho menos que una oportunidad parada o una aprobación retirada.
- *Complexity:* tres habilidades; dos van contra el instinto: **nombrar el coste de reversión** (EN: *reversal cost*) y **colocar límites claramente**.
- *Risk:* **falsa alineación** (EN: *false alignment*): parece aprobado en la sala, pero el coste de reversión nunca se hizo explícito y la consecuencia llega después.

### Watch Out: la aprobación que no fue una elección informada

- El Architect recomienda la **ventana de contexto grande** (póliza completa en cada llamada, sin capa de retrieval). El CTO pregunta el coste por llamada: **~4 céntimos por interacción**; el Architect menciona que el caching podría bajar el input si el documento es estático. El CTO aprueba: "que sea simple".
- **Seis semanas después**, en la factura (EN: *invoice/billing*): 4 céntimos × volumen = **línea mensual de cinco cifras**. Nota del CTO (paráfrasis): aprobé una dirección, no un número; si el documento era estático, ¿por qué no se cacheaba?; y necesitaba saber **cuánto costaría deshacerlo** una vez el sistema dependiera de ello.
- Se comunicaron 2 de 3 elementos (ganancia = simplicidad; coste por llamada). Faltó el tercero, **el coste de reversión**, que era el que sostenía la decisión.
- **Lección:** una presentación precisa puede responder a la pregunta equivocada. Nombra los tres elementos siempre, y el coste de reversión **sobre todo cuando el diseño parece obviamente más simple**.

### Checkpoint: recomendar la opción y nombrar el elemento que falta (respuesta)

- Briefing: aseguradora mediana; Claude redacta respuestas de ajustadores a asegurados; **regulación estatal de seguros con obligación de audit trail**; volumen alto y estable; el sponsor quiere calidad y un registro defendible de cada interacción automatizada.
- Opciones: A = workflow con logging por interacción (gana audit trail y quality gate; cede algo de latencia; reversión menor). B = workflow que cambia logging por latencia (gana rapidez; cede detalle de auditoría). C = una llamada augmented sin logging ni gate humano (mínimo coste de construcción).
- **Parte 1 → A** (logging integrado, audit trail completo).
- **Parte 2 → C: falta el coste de reversión** de la opción B (lo que costaría restaurar el logging cuando el diseño ya depende de la ganancia de latencia).
- En un flujo con audit trail, el elemento que falta es **el primero que pediría un revisor**.

---

## 04 · Feedback loops — qué señales llegan a un stakeholder y qué debes cuando se rompe el SLA

En el ciclo de vida, el feedback loop es la fase de **monitoring e iteration**. El sistema está vivo; mantenerlo fiable en el tiempo es lo que cuesta.

- **Drift sin monitorización activa:** un asistente de soporte arranca bien; con el tiempo cambian los patrones de uso, aparecen nuevos estilos de prompt, los casos se complican. Nada rompe de golpe; la calidad **se erosiona gradualmente**. Sin feedback loop, el declive se ve cuando ya lo sienten los usuarios.

### El feedback loop es una capa de decisión encima del observability stack

Observabilidad = materia prima (latencia, errores, eval scores, uso). Una señal **no es una decisión**: un pico puede ser ruido, otro un problema real, otro solo importa si se repite.

**Signals → Triage → Decide → Act → Review**

| Paso | Pregunta |
|---|---|
| **Signals** | ¿Qué nos muestra el sistema? |
| **Triage** | ¿Qué necesita atención ya y qué puede esperar? |
| **Decide** | ¿Arreglo del equipo, revisión con stakeholder o ninguna acción? |
| **Act** | ¿Qué corrección, actualización de guardrail o escalado hace falta? |
| **Review** | ¿Funcionó la respuesta? ¿Hay que cambiar la regla? |

Analogía: sala de control de una estación de tren; los sensores dicen qué trenes van tarde, pero alguien decide si el retraso es menor, si hay que avisar a los pasajeros o si cambia el horario. Ese juicio hace el sistema **gestionable**, no solo medible.

### El SLA nombra tres cosas, y los umbrales salen de algo tangible

Un **SLA** deja claro:
1. **Qué medimos.**
2. **Qué cuenta como incumplimiento (breach).**
3. **Qué pasa cuando ocurre.**

Umbrales (EN: *threshold*) **trazables** (nunca arbitrarios):
- **Latencia** ← expectativa de experiencia de usuario identificada en discovery.
- **Disponibilidad** ← criticidad del despliegue (EN: *deployment*) para el negocio.
- **Calidad** ← resultados de evals y criterios de aceptación ya establecidos.

Si el número no traza (EN: *trace*) a una de esas fuentes, probablemente es un objetivo que "sonaba razonable".

**El coste es la expectativa que más se rompe tras el lanzamiento:** el volumen de producción suele ser **1–2 órdenes de magnitud** mayor que el piloto; lo trivial en el POC se vuelve una línea mensual de cinco cifras. Adelántate:
- Dar al stakeholder una **previsión de consumo** al volumen esperado de producción.
- Nombrar la **spend-control posture**: caching, model tiering, budget alerts.
- Enmarcar la narrativa de **model tiering antes de la primera factura** (EN: *invoice/billing*), no después.

### Despliegues regulados: checkpoints por calendario

- Algunas revisiones deben ocurrir **aunque nada haya ido mal**: auditoría periódica de salidas en sanidad con obligación documental; confirmación programada de **residencia de datos** (EN: *data residency*).
- Son **obligaciones de diseño**, no tareas para después; construirlas tarde es mucho más caro cuando alguien pide la prueba.
- **Governance table**: mapea cada señal a su trigger, la acción del Architect y el checkpoint regulatorio. **Debe existir antes del lanzamiento**; es lo que convierte la política en rutina operativa.

| Señal | Review trigger | Acción del Architect | Checkpoint regulado |
|---|---|---|---|
| **Calidad de salida (eval score)** | Cruza el umbral sacado del eval suite | Diagnosticar si es prompt, datos o **model drift**; decidir **iterar vs re-arquitecturar** | **Auditoría periódica** contra el estándar documental, **según calendario, sea cual sea el score** |
| **Latency p95** | Cruza el presupuesto fijado por requisitos de UX | Investigar el cuello de botella; ajustar o escalar a revisión con stakeholder si el presupuesto está mal | Normalmente ninguno, salvo que la latencia esconda un gap de logging/trazabilidad (EN: *traceability*) |
| **Coste por interacción** | Cruza el presupuesto acordado en discovery | Identificar el driver; llevar un tradeoff al stakeholder si hay que revisar el presupuesto | Normalmente ninguno, salvo que los controles de coste sean una restricción (EN: *constraint*) regulada |
| **Configuración de residencia de datos** | **Confirmación programada** | Confirmar y registrar la postura de residencia; marcar cualquier drift de inmediato | Confirmación de residencia según calendario |

**Cost · Complexity · Risk**
- *Cost:* esfuerzo continuo del Architect, más barato que descubrir el declive en una revisión trimestral con todos los dashboards en verde.
- *Complexity:* lo difícil es decidir qué señales merecen atención y cuáles son ruido; la herramienta de observabilidad **no puede juzgarlo por ti**.
- *Risk:* un **checkpoint de compliance nunca conectado a un trigger**, que deja correr una violación del estándar documental semanas hasta que una revisión rutinaria la detecta.

### Watch Out: el observability stack que sustituyó al feedback loop

- Un Architect con un observability stack riguroso (dashboards, alertas, datos fluyendo) concluye, razonablemente, que el feedback de stakeholders "está cubierto". Traza de **90 días**: log de alertas frente al calendario de revisiones con stakeholders.

| Ventana | Observabilidad registró | Calendario de revisiones | Qué debió hacer el loop |
|---|---|---|---|
| Semanas 1–3 | Eval score estable; latencia y coste nominales | Revisión de lanzamiento en la semana 1 | Nominal, sin escalado |
| Semanas 4–7 | Eval score **bajando semana a semana**, error rate plano → **no salta ninguna alerta dura** | Ninguna revisión programada ni celebrada | Un **trigger de quality drift** debió escalar a **Architect review hacia la semana 5**, y a stakeholder review al confirmarse el diagnóstico |
| Semanas 8–12 | Sigue bajando; el stakeholder dice que la salida es "menos útil últimamente" | La revisión **trimestral** lo detecta en la **semana 12** | El loop lo habría cazado **siete semanas antes** |

- Todas las métricas necesarias ya se recogían; faltaba la **capa de decisión**: ninguna regla mapeaba un drift lento a un trigger. El drift nunca cruzó un umbral de error rate, así que no saltó ninguna alerta. **Un drift sin trigger es invisible hasta que un humano lo nota por casualidad.**
- **Lección: monitorizar no es un feedback loop.** Un dashboard recoge y muestra señales; un feedback loop mapea cada señal a **trigger, dueño (EN: *owner*) y acción**. La governance table debe incluir **tanto los drifts lentos como los fallos duros**.

### Checkpoint: triage de señales de producción (respuesta)

| # | Señal | Bucket |
|---|---|---|
| 1 | Latency p99 sube 40 ms, **dentro de presupuesto** | **Internal monitoring** |
| 2 | Eval score baja **tres semanas seguidas**, tendencia clara | **Architect review** |
| 3 | Toca la **confirmación programada de residencia** de datos | **Stakeholder review** |
| 4 | Una petición malformada de un cliente conocido como problemático | **Noise** |
| 5 | Coste por interacción **cruza el umbral de presupuesto acordado** | **Stakeholder review** |
| 6 | Un batch de las 2 a.m. registró un reintento (EN: *retries*) que luego tuvo éxito | **Noise** |
| 7 | Toca la **auditoría trimestral** de salidas contra el estándar documental | **Stakeholder review** |
| 8 | Uso de tokens sube con un pico estacional conocido | **Internal monitoring** |
| 9 | Nueva plantilla de prompt desplegada, tasa de error plana | **Noise** |

Regla mental: ¿cruza un umbral que **alguien acordó**? Si sí, ¿**la decisión de quién** cambia? (Aprobado con ≥ 8/9.)

---

## 05 · Documentation — documentación que sobrevive a tu ausencia

La documentación es la fase de **handoff**. O el diseño lleva consigo su razonamiento al handoff, o ese razonamiento desaparece cuando te vas.

### Un documento, tres lectores (servir solo a uno lo deja incompleto)

| Lector | Qué necesita |
|---|---|
| **Handoff recipient** (ingeniero que hereda) | Decisiones tomadas, **alternativas rechazadas** (EN: *rejected alternatives*) y **por qué** se rechazó cada una. Sin ellas, revertirá la decisión correcta por la razón equivocada o defenderá la incorrecta sin saber qué tradeoff resolvía. |
| **Compliance reviewer** (auditor) | Cada obligación regulatoria → **control técnico** → **dueño** (EN: *owner*) → **artefacto de evidencia** (EN: *evidence artifact*) de que opera. Es el **control register** del M3, convertido en documento vivo. **No acepta afirmaciones, exige evidencia.** |
| **Returning Architect** (tú, meses después) | Navegable sin briefing: **decisiones fechadas**, **supuestos (EN: *assumption*) etiquetados como supuestos** (no como hechos), **ítems abiertos con dueño y criterio de resolución**. |

**Test de completitud:** tras leer el documento, ¿podría un Architect competente que **no estuvo en las sesiones** hacer un **cambio seguro** en el sistema? Si no, no está completo.

### Documentation completeness checklist

| Campo | Qué captura | Lector principal |
|---|---|---|
| **Decision** | La elección arquitectónica, **con fecha** | Los tres |
| **Rejected alternatives** | Opciones consideradas y no elegidas | Handoff recipient |
| **Tradeoff named** | El tradeoff que resolvió (gana, cuesta, implicaciones de reversión) | Handoff recipient y returning Architect |
| **Owner** | Persona/equipo responsable de la decisión o control en adelante | Compliance reviewer y handoff recipient |
| **Evidence artifact** | El artefacto que demuestra que un control opera | Compliance reviewer |
| **Audit-ready status** | Si la evidencia está al día y es suficiente para revisión | Compliance reviewer |

**Cost · Complexity · Risk**
- *Cost:* escribir rationale y evidencia en diseño lleva tiempo; reconstruirlo luego de emails (o no lograrlo) cuesta una **reversión equivocada en producción**.
- *Complexity:* la disciplina es registrar **el porqué, no solo el qué**, y etiquetar supuestos, fácil de saltarse cuando el razonamiento parece obvio a quien lo vivió.
- *Risk:* un sucesor revierte una decisión **load-bearing** porque nunca se documentó el razonamiento, reintroduciendo una violación de restricción (EN: *constraint*) que el diseño original resolvía.

### Watch Out: el razonamiento que vivía en la cabeza del Architect (postmortem)

- Engagement en **servicios financieros**; el Architect original se va en la **semana 12** tras el lanzamiento. El sustituto hereda un **diagrama de arquitectura completo, sin rationale**.

| Etapa | Qué pasó | Qué llevaba el documento |
|---|---|---|
| Launch | Estrategia de contexto (EN: *context strategy*) diseñada para mantener datos regulados **en la región** | Diagrama del diseño final |
| Handoff | El Architect se va en la semana 12; no se registran las sesiones de diseño | Diagrama sin alternativas rechazadas ni rationale |
| Change | Un problema de rendimiento lleva al sustituto a cambiar de estrategia de contexto | Nada explicaba por qué se eligió la original |
| Failure | El cambio reintroduce un patrón de datos que **rompe la residencia** (EN: *data residency*) | La razón solo existía en la cabeza del Architect que se fue |

- El sustituto era competente y actuó razonablemente: el diagrama decía **qué**, no **por qué**. No sabía que la estrategia era **load-bearing para compliance**.
- **Lección:** un diseño sin su rationale no se puede cambiar con seguridad. Registra la decisión, las alternativas rechazadas y el tradeoff. **Si no se escribe, se va contigo.**

### Checkpoint: colocar los artefactos de documentación (respuesta)

Ejes: **handoff recipient ↔ compliance reviewer** y **documenta intención ↔ documenta evidencia**.

| Artefacto | Zona |
|---|---|
| Architecture diagram | **Handoff · Intention** |
| Decision log with rationale | **Handoff · Intention** |
| Assumption register | **Handoff · Intention** |
| Deployment runbook | **Handoff · Evidence** |
| Control register with evidence links | **Compliance · Evidence** |
| Test-result summary | **Compliance · Evidence** |

(Ninguno va en Compliance · Intention.) Confusión habitual: **el diagrama parece autoritativo pero documenta intención, no evidencia**; un revisor no lo acepta como prueba. Pregunta guía: ¿quién depende más de él? ¿muestra lo que querías construir o **prueba** lo que hiciste? (Aprobado con ≥ 5/6.)

---

## 06 · Entry point & outcomes — selección de entry point con la foto de producción completa y outcome document como IP reutilizable

### El entry point cambia cuando el despliegue está vivo en más de una plataforma

- En módulos anteriores, la elección de ruta era un **pre-filtro de entry point y compliance** (API directa de Anthropic, AWS Bedrock, GCP Vertex AI, Microsoft Foundry, según procurement y compliance regional).
- Ahora la pregunta es **qué ruta rinde mejor en latencia, coste y compliance** en un despliegue (EN: *deployment*) multi-plataforma vivo.
- Las capacidades cambian: toda afirmación concreta se **re-verifica en platform.claude.com/docs y anthropic.com** en el momento de construir.

**Problemas que solo aparecen con varias plataformas:**
- Los **model identifier strings difieren** entre rutas.
- La **disponibilidad de features puede ir con retraso** en rutas mediadas por un proveedor cloud respecto a la API directa.
- La **disponibilidad regional en Bedrock y Vertex requiere configuración explícita**; usar por defecto un **endpoint global** es el patrón común que **rompe la residencia de datos** (EN: *data residency*).
- → Hace falta un **entry-point-responsibility map** documentado **antes** de escribir la primera línea de integración.

**Entry-point-responsibility map:** en una app que usa varios entry points en un mismo flujo (p. ej. API para inferencia de back-end, **Claude Code** para una subtarea de ingeniería, un endpoint de **Bedrock** para el camino de datos regulados), especifica **qué entry point hace qué tarea y por qué**. Cada frontera es un punto de integración con su propia **autenticación, logging y perfil de fallos**. Evita el fallo más común: un entry point elegido para una tarea **va asumiendo otra** porque el enrutado (EN: *routing*) nunca se documentó.

### Deployment entry-point decision matrix

| Plataforma | Perfil de latencia | Compliance posture | Cuándo elegirla |
|---|---|---|---|
| **Direct Anthropic API** | Features nuevas primero, menos saltos | Buen default, pero confirmar cobertura por configuración | **Por defecto**, salvo que una regla de procurement o residencia apunte a otro sitio |
| **AWS Bedrock** | Región configurable; posible retraso de features vs directa | Encaja con procurement AWS y reglas de región **si se configura explícitamente** | Partner estandarizado en AWS que necesita ejecución **in-region** |
| **GCP Vertex AI** | Región configurable; posible retraso de features vs directa | Encaja con procurement GCP y reglas de región si se configura explícitamente | Partner estandarizado en GCP con ruta de compra por Vertex |
| **Microsoft Foundry (Azure)** | Depende de la forma de hosting: modelos **Hosted-on-Azure** infieren en el entorno Azure del partner (GA); modelos **hosted-on-Anthropic** van a infraestructura de Anthropic | **Verificar residencia y cobertura por ruta; no suponer por el nombre de la plataforma** | Cuando la postura de procurement o residencia exige esa ruta concreta |

### Customer outcome document

Hace legible el valor del despliegue para quien **no estuvo en la construcción**. Las métricas técnicas solas no bastan; lo que lo convierte en activo reutilizable es el **antes/después de negocio** y las **notas de reutilización**.

| Campo | Qué registra |
|---|---|
| **Use case with scope boundary** | Qué hace el despliegue y qué no |
| **Metric before** | La métrica de negocio antes del despliegue |
| **Metric after** | La misma métrica después, **con la misma definición** |
| **Control in place** | Lo que hace la comparación **auditable** y no una mera afirmación |
| **Measurement owner** | Quién mide de forma continua tras cerrar el engagement |
| **Reuse potential** 🟡 | Cómo se transfiere el patrón a otros clientes/engagements como IP *(el encuadre de reutilización es Partner-Track; el resto del documento es blueprint 6.4)* |

**Cost · Complexity · Risk**
- *Cost:* elegir mal la plataforma o un outcome document pobre es barato de hacer y caro de deshacer: un desajuste de residencia puede **bloquear el cutover**, y un documento solo con métricas técnicas no justifica una expansión.
- *Complexity:* el enrutado multi-plataforma multiplica puntos de integración (auth, logging, fallos propios); el responsibility map es lo único que los mantiene comprensibles.
- *Risk:* una **configuración por defecto que rompe en silencio la residencia**, o un outcome document que el sponsor no puede llevar a un CFO porque nunca capturó valor de negocio.

### Watch Out: el outcome document que medía lo equivocado

- El Architect hizo el documento con lo más fácil de exportar del observability stack: **volumen de peticiones, latencia media, tasa de error** ("40.000 peticiones/mes, latencia media < 2 s, error < 0,5 %").
- El sponsor lo llevó al **CFO** para justificar ampliar. Primera pregunta del CFO: ¿qué ha ahorrado o producido en términos de negocio? ¿Cuánto tardaba el **procesamiento de reclamaciones** antes y ahora? El documento no lo respondía.
- Faltaban: el **antes/después de la métrica de negocio** objetivo (tiempo de procesamiento de claims) y el **control** que lo hace auditable. **Sin el "antes" no hay historia; sin el control, el "después" es una afirmación.**
- **Lección:** las métricas fáciles de exportar rara vez justifican el coste. Captura la métrica "antes" **al principio**, nombra el control que hace auditable la comparación y añade la nota de reutilización.

### Checkpoint: plataforma y campos del outcome document (respuestas del modelo de decisión)

El calculador mapea (cloud, nivel regulatorio, restricción (EN: *constraint*) principal) → plataforma primaria, secundaria y 2 campos requeridos:

| Combinación | Primaria | Secundaria | Campos requeridos |
|---|---|---|---|
| **AWS · Strict · Compliance-sensitive** (ejemplo principal) | **AWS Bedrock** con ejecución **in-region explícita** (AWS-standardized; la residencia gobierna con obligación estricta). Verificar que el requisito concreto (p. ej. **HIPAA BAA**, soberanía de datos) se cumple con esa configuración | **Direct Anthropic API** para tareas no reguladas donde importan las features nuevas y no aplica residencia | **Control in place (auditable) + Measurement owner** |
| AWS · Strict · Latency-sensitive | AWS Bedrock in-region explícito | Direct API donde no aplica residencia | Control in place + Measurement owner (la **residencia gobierna sobre la latencia** con obligación estricta) |
| AWS · Moderate · Latency-sensitive | AWS Bedrock, región según procurement | Direct API para tareas no reguladas de mínima latencia | **Metric before + Metric after** |
| GCP · Strict · Compliance-sensitive | **GCP Vertex AI** in-region explícito | Direct API para tareas no reguladas | Control in place + Measurement owner |
| Direct · None · Latency-sensitive | **Direct API** (features nuevas, menos saltos) | **None required** | Metric before + Metric after |
| Direct · None · Cost-sensitive | **Direct API con prompt caching y model tiering** | None required | **Metric before + Metric after + Reuse potential** (para que el patrón de optimización de coste se transfiera) |

**Regla general del modelo** (resto de combinaciones): primaria = la plataforma del cloud del partner (AWS→Bedrock, GCP→Vertex, Azure→**Foundry, verificar residencia**, ninguno→Direct API); secundaria = Direct API para tareas no reguladas (o "None required" si ya es directa); campos = **Strict → Control + Owner**; resto → **Before + After**. Criterio que gobierna: **strict → residencia**; **moderate → encaje de procurement**; **none → preferencia de latencia/coste**.

---

## 07 · Cumulative: despliegue regulado multi-plataforma de extremo a extremo (respuestas modelo resumidas)

**Brief:** red sanitaria regional en **dos estados**; las enfermeras dictan y el asistente redacta la nota clínica estructurada; **un clínico con licencia autoriza cada nota** antes del historial; obligación de privacidad sanitaria con **audit trail** y **regla de residencia** (EN: *data residency*); partner estandarizado en **AWS**, con trabajo de back-end no regulado en la **API directa**; semana 4 del despliegue (EN: *deployment*); el **CFO** pide evidencia de valor; el Architect original rota fuera.

| # | Decisión | Respuesta modelo (resumen) |
|---|---|---|
| 1 | **Discovery:** restricción (EN: *constraint*) must-prove que más condiciona + fila de requisito | La obligación de privacidad sanitaria con audit trail. Fila: el despliegue debe producir un **registro auditable de cada nota generada revisada por un clínico con licencia**, trazable a la interacción concreta. Supuesto (EN: *assumption*) a documentar: alcance confirmado con compliance antes de diseñar. |
| 2 | **Tradeoff:** recortar logging por latencia vs mantener audit trail (3 elementos) | Gana: respuesta percibida más rápida, flujo más fluido para el clínico. Cede: detalle de auditoría por interacción exigido por la obligación. **Reversión:** con el sistema construido alrededor de la ganancia de latencia, restaurar el logging exige **rediseñar la capa de interacción**, y el periodo sin logging crea una **exposición de compliance** que hay que revelar y remediar. |
| 3 | **Feedback loop:** fila de gobernanza de la auditoría de salidas | Señal: auditoría periódica de salidas contra el estándar documental. Trigger: **por calendario** (trimestral, según la obligación), **se dispara independientemente** de eval scores o errores. Dueño (EN: *owner*): **compliance lead**. Acción: revisión con stakeholders y registro de auditoría entregado al compliance officer. |
| 4 | **Documentation:** fila de decision log cuya ausencia permitiría revertir una elección load-bearing | Decisión: estrategia de contexto (EN: *context strategy*) con **ejecución in-region explícita en Bedrock, no endpoint global**. Alternativa rechazada: **endpoint global de Bedrock** por configuración más simple. Tradeoff: setup más simple vs cumplimiento de residencia. Por qué es load-bearing: un sucesor sin este rationale volvería a global para resolver un problema de rendimiento y rompería la residencia (como en el postmortem financiero). |
| 5 | **Entry point:** primaria y secundaria + paso de configuración | Primaria: **AWS Bedrock in-region explícito** (AWS-standardized, residencia gobierna); verificar que el requisito concreto (HIPAA BAA o soberanía) se cumple con esa configuración. Secundaria: **Direct API** para back-end no regulado. Paso clave: **fijar el parámetro de región explícitamente en el cliente de Bedrock**, sin depender de la resolución de endpoint por defecto. |
| 6 | **Outcome document:** métrica antes/después y control auditable | Antes: **tiempo medio desde el dictado hasta la nota completada y autorizada por el clínico** (baseline previo). Después: la misma métrica con la misma definición. Control: el **log de autorización clínica** (registro con timestamp que liga clínico, nota e interacción). |
| 7 | **Phase transition:** artefacto que hace de puerta (EN: *gate*) y si se cumple | Puerta: el **outcome document** con antes/después, control auditable y measurement owner, que gobierna el paso a la **decisión de expansión** del CFO. **No se cumple en la semana 4**: hay baseline, pero el "después" necesita más tiempo de ejecución. Acción correcta: nombrar el measurement owner, confirmar que el control está registrando y **programar la finalización del documento en un hito post-lanzamiento definido**. |

---

## Glossary (con mis palabras)

- **Control register:** tabla (heredada del trabajo regulado) obligación → control técnico → dueño responsable → artefacto de evidencia inspeccionable. En documentación se convierte en el registro vivo de la vida en producción.
- **Decision log (with rationale):** cada decisión con **alternativas rechazadas** y **tradeoff** resuelto, para que un sucesor no revierta una decisión load-bearing por una razón comprensible pero equivocada.
- **Deployment lifecycle:** discovery → design → handoff → monitoring → iteration. Identificar la fase de cada decisión permite juzgar cuándo pasar a la siguiente.
- **Discovery:** elicitación estructurada (listen, translate, write down) que convierte un objetivo de negocio en requisitos, supuestos y restricciones contra los que construir y medir.
- **Documentation completeness:** test de si un Architect competente que no estuvo puede hacer un **cambio seguro** tras leer el documento. Requiere decisión, alternativas rechazadas, tradeoff, dueño, artefacto de evidencia y supuestos etiquetados.
- **Entry-point-responsibility map:** registro documentado de qué entry point (API directa, Claude Code, Bedrock, Vertex, Foundry) hace qué tarea y por qué, **antes** de integrar.
- **Evidence artifact:** prueba concreta de que un control opera (acuerdo firmado, pantalla de configuración, registro de autorización, consulta de log). Un control afirmado sin artefacto es una **afirmación, no una prueba**.
- **Feedback loop:** capa de decisión sobre la observabilidad: Signals → Triage → Decide → Act → Review, con trigger, dueño y acción por señal. La monitorización recoge; el feedback loop decide qué cambia el comportamiento y de quién.
- **Governance table:** tabla **previa al lanzamiento** señal → review trigger → acción del Architect → checkpoint regulado programado. Convierte la política en rutina operativa.
- **Joint scoping:** 🟡 sesión con Applied AI de Anthropic; llegas con requisitos/restricciones documentados, patrón(es) candidato(s) con tradeoffs y preguntas abiertas que solo ellos pueden responder.
- **Limit placement:** decidir de antemano qué 1–2 limitaciones nombra la demo, presentadas como límites de alcance intencionales. En regulado, un límite claro señala rigor.
- **Outcome document:** seis campos: use case con scope boundary, metric before, metric after, control auditable, measurement owner, reuse potential. El antes/después de negocio y las notas de reutilización lo hacen IP reutilizable.
- **Requirement vs assumption:** un requisito traza a algo que el stakeholder **dijo**; un supuesto es algo que el diseño da por hecho sin que se dijera. El supuesto **sin fuente** es el más peligroso: nadie recuerda haberlo decidido.
- **Reversal cost:** lo que cuesta deshacer una decisión cuando el sistema ya se construyó alrededor de ella; tercer elemento de un tradeoff, el más omitido y el que más cambia la reunión.
- **Scenario-specific demo:** demo construida sobre el flujo, datos y restricciones del comprador; crea **confianza**, no solo interés.
- **SLA:** compromiso que nombra qué se mide, qué es incumplimiento y qué pasa entonces; umbrales trazables a UX, criticidad de negocio o criterios de aceptación de evals.
- **Tradeoff framing:** presentar una decisión como gana / cede / coste de reversión (+ compliance posture en regulado) para que la decisión informada sea posible, no para dar un veredicto.
- **Translation (discovery):** convertir una preferencia ("seamless", "fast", "simple") en una restricción testeable y acotada preguntando qué rompería la experiencia, qué no debe notar el usuario y qué debe seguir siendo cierto cuando algo falla.
- **Translation table:** salida de discovery, una fila por ítem: frase del stakeholder, restricción implícita, decisión arquitectónica requerida y supuesto documentado.

---

## Five takeaways

1. **Discovery estructurada:** cuatro categorías (must do / must not do / must cost / must prove); toda preferencia se traduce en restricción (EN: *constraint*); cada ítem es una fila con su supuesto (EN: *assumption*) etiquetado.
2. **Tradeoffs y GTM:** tres elementos siempre, **incluido el coste de reversión** (EN: *reversal cost*). 🟡 Demo sobre el escenario real con límites identificados primero; joint scoping con requisitos, patrones candidatos y preguntas abiertas.
3. **Feedback loops y SLA:** capa de decisión señal → trigger → dueño (EN: *owner*); umbrales (EN: *threshold*) de SLA desde sus fuentes reales; checkpoints regulados **por calendario**.
4. **Documentación para handoff y auditoría:** decisión + alternativas rechazadas (EN: *rejected alternatives*) + tradeoff mientras aún tienes el razonamiento; control register como evidencia que un revisor acepta.
5. **Entry point y outcomes:** ruta por latencia, compliance y coste con un responsibility map en diseños multi-entry-point; capturar la métrica "antes", el control auditable y la nota de reutilización para justificar la expansión.

**Fuentes que cita el módulo:** Building with the Claude API (Skilljar), Claude 101, AI Capabilities and Limitations, platform.claude.com/docs (nombres de modelos, rutas, residencia (EN: *data residency*); re-verificar), documentación del programa de partners de anthropic.com, documentación del equipo Applied AI (joint scoping).

---

## Repaso rápido M4

**Checklist:**
- [ ] Sé los 3 pasos de discovery (listen, translate, write down) y las 4 categorías (must do / not do / cost / prove).
- [ ] Sé convertir "seamless/fast/simple" en latency target, integración, handoff y safe failure.
- [ ] Sé las 4 columnas de la translation table.
- [ ] Sé distinguir requisito (traza a una frase) de supuesto (EN: *assumption*) (sin fuente).
- [ ] Sé los 3 (+1) elementos de un tradeoff y por qué el coste de reversión (EN: *reversal cost*) es el decisivo.
- [ ] Sé qué es un decision package (opciones, criterios, recomendación, riesgos residuales).
- [ ] Sé las 3 reglas de Description ante stakeholders.
- [ ] Sé las 3 categorías de objeciones técnicas.
- [ ] Sé Signals → Triage → Decide → Act → Review y las 3 cosas de un SLA con sus fuentes de umbral (EN: *threshold*).
- [ ] Sé por qué el coste rompe tras el lanzamiento (1–2 órdenes de magnitud) y qué hacer.
- [ ] Sé la governance table (4 filas) y que los checkpoints regulados van por calendario.
- [ ] Sé los 3 lectores de la documentación y el checklist de 6 campos.
- [ ] Sé la matriz de entry points y el riesgo del endpoint global.
- [ ] Sé los 6 campos del outcome document.

**Preguntas tipo examen:**

1. *Un stakeholder dice "tiene que ser rápido". ¿Qué haces?* → Tratarlo como señal de más discovery: preguntar qué lo haría lento/inaceptable y traducirlo a un **p95 latency target** (restricción (EN: *constraint*) testeable), anotándolo en la translation table con su supuesto.
2. *¿Qué categoría de discovery suele faltar porque el stakeholder no la ofrece?* → **Must not do** (límites, acciones prohibidas, casos a humano); hay que preguntarla explícitamente. Las obligaciones de prueba (**must prove**) también se pierden si no se preguntan.
3. *Un requisito de "retención de 60 días" aparece sin que nadie lo dijera.* → Es un **supuesto no documentado** (EN: *undocumented assumption*); preguntar en must-prove o etiquetarlo como supuesto con dueño (EN: *owner*).
4. *El CTO aprobó un coste por llamada (EN: *per-call cost*) y luego se queja de la factura (EN: *invoice/billing*). ¿Qué faltó?* → El **coste de reversión** (y la proyección a volumen de producción).
5. *En un flujo con audit trail, Opción B cambia logging por latencia. ¿Qué elemento es el más importante que falta?* → El coste de **revertir** (restaurar el logging cuando el diseño ya depende de la latencia).
6. *Eval score baja tres semanas seguidas. ¿Bucket?* → **Architect review** (diagnóstico prompt/datos/model drift; iterar vs re-arquitecturar). *¿Y auditoría trimestral pendiente?* → **Stakeholder review**, por calendario.
7. *¿De dónde salen los umbrales de un SLA?* → Latencia ← expectativa de UX; disponibilidad ← criticidad de negocio; calidad ← evals/criterios de aceptación.
8. *¿Por qué un diagrama de arquitectura no basta para el handoff?* → Dice **qué**, no **por qué**; sin alternativas rechazadas (EN: *rejected alternatives*) ni tradeoffs, el sucesor no sabe qué decisiones son load-bearing. Además documenta intención, no evidencia.
9. *Partner en AWS, obligación estricta, residencia (EN: *data residency*). ¿Plataforma y campos?* → **Bedrock in-region explícito** (región fijada en el cliente, no endpoint global), Direct API como secundaria para lo no regulado; campos **Control in place + Measurement owner**.
10. *Outcome document con volumen, latencia y error. ¿Qué falta para el CFO?* → **Métrica de negocio antes/después** con la misma definición y el **control** que la hace auditable (más measurement owner y reuse potential).

---

## Términos clave ES → EN

Equivalencias de los términos en español de estos apuntes con el término en inglés que verás en el examen.

| En estos apuntes | En el examen (EN) |
|---|---|
| alternativas rechazadas | **rejected alternatives** |
| artefacto de evidencia | **evidence artifact** |
| casos límite | **edge cases** |
| coste de reversión | **reversal cost** |
| coste por llamada | **per-call cost** |
| despliegue | **deployment** |
| documento de resultado | **outcome document** |
| dueño | **owner** |
| enrutado | **routing** |
| entregables | **deliverable** |
| estrategia de contexto | **context strategy** |
| factura | **invoice/billing** |
| falsa alineación | **false alignment** |
| incumplimiento | **breach** |
| presupuesto de latencia | **latency budget** |
| puerta | **gate** |
| reintento | **retries** |
| residencia | **data residency** |
| restricción | **constraint** |
| ruta de entrega | **delivery route** |
| supuesto no documentado | **undocumented assumption** |
| supuestos | **assumption** |
| tabla de gobernanza | **governance table** |
| techo de coste | **cost ceiling** |
| traza | **trace** |
| trazabilidad | **traceability** |
| umbral | **threshold** |
| ventana de contexto | **context window** |
