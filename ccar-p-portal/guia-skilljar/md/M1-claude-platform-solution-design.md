# Módulo 1 · Claude Platform & Solution Design

> Apuntes de estudio propios (no es una copia del curso). Siguen la estructura de pantallas del módulo en Skilljar para que puedas ir al original. Los términos técnicos se dejan en inglés porque así aparecen en el examen.
>
> 🔤 **Términos del examen:** los términos clave en español llevan al lado su equivalente en inglés, así: *término* (EN: *exam term*). En la versión HTML aparecen como una etiqueta azul. Al final del módulo tienes la tabla completa "Términos clave ES → EN".

**Idea central del módulo:** antes de construir hay cuatro decisiones que ordenan todo lo demás:

1. **Qué parte del trabajo es de Claude** (y cuál de los sistemas existentes y cuál de las personas).
2. **Qué forma tiene el trabajo**: llamada aumentada (EN: *augmented call*), workflow o agente.
3. **Qué reference architecture** asumes desde el principio (cambiarla tarde es caro).
4. **Dónde entra Claude**: entry point, modelo y estrategia de contexto (EN: *context strategy*).

Tomarlas en mal orden es la vía más segura hacia un "pivot" caro.

---

## 01 · Module Introduction (Orientation)

**Objetivos de aprendizaje (resumidos):**

1. Descomponer (EN: *decomposition*) una petición en Claude / sistemas existentes / humanos usando las cuatro propiedades de la IA generativa.
2. Elegir entre augmented call, workflow y agent **nombrando lo que cuesta cada opción**.
3. Elegir reference architecture según la forma del problema y detectar cuándo el retrieval hace un trabajo que debería hacer el estado vivo (live state).
4. Tomar decisiones defendibles de modelo, tamaño de ventana y estrategia de contexto (EN: *context strategy*), con **evals como puerta (EN: *gate*) antes de cualquier cambio de modelo**.
5. Saber dónde encaja cada entry point (Claude.ai, API, SDK, Claude Code, servidor MCP) y qué personalización va en cada capa.
6. Distinguir entry points (lo que ve el usuario), build-time interfaces (contra lo que programa el ingeniero) y delivery routes (lo que compra la empresa), y descartar primero las que prohíben la gobernanza o la regulación.

**Para quién:** el Architect que convierte una petición ambigua en una solución que alguien pueda construir, financiar y defender. No se trata de escribir código, sino de las decisiones que están por encima del código.

**Escenario conductor:** clientes enterprise en contextos de alto riesgo y a menudo regulados, donde algo que en la demo parecía limpio acaba siendo un error de enrutado (EN: *routing*) descubierto en una auditoría meses después.

**Mapa de decisiones del módulo:**

| Decisión | Qué haces | Error típico |
|---|---|---|
| Decomposition | Asignas cada parte a Claude, sistema o humano con las 4 propiedades como lente | Sobreasignar (EN: *over-assign*) a Claude (el error temprano más común y caro) |
| Pattern selection | Augmented call / workflow / agent | No nombrar los costes de cada opción |
| Reference architectures | Usar un blueprint conocido o aplicarlo mal | Retrieval haciendo el trabajo del estado transaccional vivo (EN: *live state*) |
| Modelo, contexto, entry point | Tier, estrategia de contexto, ruta de entrega (EN: *delivery route*); evals antes de cambiar de modelo | Mirar coste/latencia antes de comprobar si la gobernanza descarta la ruta |

La clave no es memorizar etapas sino **reconocer qué decisión tienes delante**, porque cada una premia un movimiento distinto.

---

## 02 · How Claude Behaves — las cuatro propiedades

Las cuatro propiedades no son defectos a corregir, son fuerzas alrededor de las que se diseña (como un ingeniero con las propiedades de sus materiales). Cada una tiene una cara de capacidad y otra de limitación.

| Propiedad | Capacidad | Limitación | Mitigación |
|---|---|---|---|
| **Next-token prediction** | Tareas de patrones comunes: resumir, reformatear, explicar conceptos establecidos | Precisión en datos concretos: puede sonar exacto sin serlo, sobre todo en nombres, fechas, citas y estadísticas | Citas, señalar incertidumbre, bucles generador-verificador (EN: *generator-verifier loop*); consultas factuales por tool calls o fuentes autoritativas (EN: *authoritative source*) |
| **Knowledge** | Temas comunes, recientes y consistentes en el entrenamiento | Temas raros, de nicho, discutidos o que cambian; los presenta con el mismo tono seguro | Web search, RAG, tools o MCP para que un sistema externo sea la fuente de verdad (EN: *source of truth*); reintroducir el dato cuando importa la frescura |
| **Working memory** | Todo lo que cabe en la ventana activa | La ventana es un borde duro: fuera de ella el modelo no tiene acceso | Carga progresiva de contexto (EN: *progressive context loading*), chunking, poner lo crítico al principio, Projects, resumir entre turnos |
| **Steerability** | Instrucciones cortas, concretas y verificables (formato, longitud, rol) | Instrucciones abstractas o ambiguas, cadenas de razonamiento largas, cálculo numérico o lógico exacto; puede cumplir la letra y desviarse de la intención | System prompts, structured outputs, code execution para precisión lógica; repetir el objetivo junto a la instrucción |

**Los dos errores en el borde de la ventana (detalle técnico importante):**

- **Petición demasiado grande** (rechazada antes de generar):
  - Supera el límite de tokens del modelo → **400 `invalid_request_error`** ("prompt is too long").
  - Supera el límite de bytes del cuerpo → **413 `request_too_large`**.
- **El prompt cabe pero la generación choca con el techo** → la respuesta vuelve truncada con stop reason **`model_context_window_exceeded`** (en modelos actuales).
- Prevención: revisar el campo `usage` de cada respuesta y la **token-counting API** antes de enviar.

**De propiedad a consecuencia de diseño (se retoma en módulos posteriores):**

| Consecuencia | Por qué importa | Dónde se desarrolla |
|---|---|---|
| Non-determinism | Misma entrada, salidas distintas: no puedes certificar algo visto una sola vez → existen los eval frameworks | Módulo 2 (evaluación) |
| Context as a finite resource | Qué metes, en qué orden y qué dejas fuera son decisiones de diseño y de coste | Model & context strategy (este módulo) |
| Confidence is not validity | Se equivoca con el mismo tono seguro → human-in-the-loop y verificación son decisiones de arquitectura | Módulo 3 |
| Knowledge and capability boundaries | Fiable en lo común/reciente, no en lo raro/privado/cambiante → retrieval, tools, MCP | Reference architectures y RAG |

**Caso:** un equipo vio cinco ejecuciones idénticas en una demo, asumió determinismo (EN: *determinism*) y lanzó un pipeline de conciliación financiera sin controles. A la segunda semana el mismo extracto reprocesado salió con otra categorización; se descubrió por casualidad. Lección: una demo no prueba determinismo; las propiedades están ahí aunque la arquitectura no las reconozca.

**Cost · Complexity · Risk:** ignorar las propiedades es el error más caro porque el coste llega tras el lanzamiento; nombrarlas hace precisas las discusiones ("esto es un problema de knowledge boundary"); y no avisan: el sistema deriva (EN: *drift*) en silencio y lo descubre una auditoría o un usuario.

---

## 03 · Platform Map & Primitives

### The Platform Map — tres capas distintas

| Capa | Qué es | Ejemplos | Se elige según… |
|---|---|---|---|
| **Entry points** | Lo que una persona o sistema usa directamente; el envoltorio que decide quién habla con Claude y cómo | Claude.ai (web, móvil, desktop), Claude Code, app propia sobre la API | El usuario y el trabajo |
| **Build-time interfaces** | Contra lo que programa el ingeniero | API directa, SDKs, MCP, Agent SDK | El equipo de ingeniería y la integración |
| **Delivery routes** | Dónde termina el tráfico de la API (infraestructura de quién) | Anthropic directo, AWS Bedrock, GCP Vertex AI, Microsoft Foundry | Compromisos cloud y postura de compliance |

No son alternativas: **toda implantación tiene las tres**. Son tres conversaciones con tres stakeholders distintos, y una rara vez dicta las otras.

**Caso:** una propuesta para banca retail puso Claude Code (entry point de ingeniería) delante de personal de oficina porque "todo es Claude". El modelo es el mismo, pero el envoltorio no: Claude Code es para desarrolladores con terminal.

**C·C·R:** cada entry point tiene su coste de integración (pagas dos veces si eliges mal); nombrar las capas permite aislar qué decisión se discute; elegir el entry point antes de nombrar al usuario es un error evitable.

### Checkpoint: Platform Layers (respuestas)

| Pieza | Capa |
|---|---|
| claude.ai, Claude Desktop, Claude Code | Entry point |
| Direct API, SDKs, MCP, Agent SDK | Build-time interface |
| Bedrock / Vertex / Foundry | Delivery route |

Truco: empieza por lo que una persona abre directamente (entry points). Una build-time interface es aquello contra lo que se escribe código, no algo que se abre.

### The AI Primitives — siete piezas, siete trabajos

| Primitive | Trabajo | Qué es |
|---|---|---|
| **Tools** | ACT | Función que el modelo puede llamar para actuar u obtener un resultado de tu código |
| **MCP** | CONNECT | Protocolo para exponer un conjunto de tools de modo que varios clientes de Claude lleguen a ellas |
| **Subagents** | ISOLATE / PARALLELIZE | Subtarea acotada en un contexto separado, aislada o en paralelo |
| **Hooks** | GUARANTEE | Código determinista que se dispara en eventos y hace cumplir una regla que el modelo no puede saltarse |
| **Skills** | PACKAGE A PROCEDURE | Unidad versionada y reutilizable (instrucciones + scripts opcionales) que empaqueta un procedimiento repetible |
| **Agent Teams** | COORDINATE PEERS | Varios agentes como pares coordinados, cada uno dueño (EN: *owner*) de una parte del objetivo |
| **Dynamic Workflows** | COMPOSE AT RUNTIME | Los pasos del workflow se ensamblan en tiempo de ejecución |

Agent Teams y Dynamic Workflows amplían el vocabulario clásico de "agente único" y "workflow fijo".

**Por qué inventariarlos ya:** los patrones son ensamblajes de primitivas. Workflow = pasos cableados en tu código (a menudo con tools). Agent = el modelo elige su secuencia de tool calls. Multi-agent = un orquestador (EN: *orchestrator*) que delega en subagentes (EN: *subagent*).

**Caso:** en una revisión alguien dijo "usaremos un agente" y cinco personas entendieron cinco cosas (modelo con tools, workflow multipaso, equipo de subagentes, Claude Code, chatbot). Veinte minutos perdidos por falta de vocabulario común.

**C·C·R:** usar una primitiva más pesada de lo necesario se paga en latencia, tokens y superficie operativa en cada petición; la disciplina es usar **las mínimas primitivas** que cumplan el requisito.

### Checkpoint: Match Primitives (respuestas)

- **Set 1 (propiedad → consecuencia):** Non-determinism → por qué existen los eval frameworks · Knowledge boundary → por qué existen retrieval y tools · Context as finite resource → por qué la estrategia de contexto (EN: *context strategy*) es decisión de diseño · Confidence is not correctness → por qué importa dónde se coloca el human-in-the-loop.
- **Set 2 (pieza → capa):** Claude Code → entry point · MCP → build-time interface · Bedrock → delivery route.
- **Set 3 (primitiva → trabajo):** Tools → Act · Subagents → Isolate/parallelize · Hooks → Guarantee · Skills → Package a procedure.
- Variante del checkpoint: Working memory → mitigación = carga progresiva de contexto (EN: *progressive context loading*); reutilizar la misma tool desde varios clientes → MCP.

---

## 04 · Decomposition

### Where Claude fits (Claude / systems / humans)

Además de las tres decisiones habituales (cuál es la petición, qué sistemas hay, dónde hace falta criterio humano) se añade una cuarta: **dónde ayuda Claude**, con precisión.

| Dueño (EN: *owner*) | Qué le corresponde |
|---|---|
| **Claude** | Trabajo que se beneficia de comprensión del lenguaje: resumir, planificar, redactar, acción mediada por tools |
| **Sistemas existentes** | Todo lo que el partner ya pagó para que fuera fiable: servicio de estado de pedidos, motor de políticas, tabla de reglas, base de datos de registro |
| **Humanos** | Decisiones de criterio, excepciones, aprobaciones, momentos donde acertar importa más que ir rápido |

Sobreasignar (EN: *over-assign*) a Claude casi siempre encarece, ralentiza y complica.

**Delegation (primera de las cuatro competencias de AI Fluency):** la descomposición (EN: *decomposition*) produce un **delegation map**. Para cada parte no basta con "¿puede Claude?", sino "¿debe ser su dueño?": trabajo para IA, trabajo que retiene el humano o trabajo colaborativo (Claude redacta, la persona decide). Se justifica con:

- **Reversibility:** ¿se puede deshacer un error?
- **Stakes:** ¿cuánto cuesta un error?
- **Accountability:** ¿quién responde?

**Caso: asistente de triaje de siniestros** ("lee el siniestro, decide prioridad, consulta cobertura, envía email al perito"):

| Paso | Dueño | Motivo |
|---|---|---|
| Leer el siniestro | Claude | Lenguaje con muchos patrones; con esquema de salida restringido, next-token y steerability juegan a favor |
| Decidir prioridad | Sistema (motor de reglas) | Es una regla determinista que el partner ya mantiene; dársela a Claude crea una limitación de knowledge innecesaria |
| Consultar cobertura | Sistema (tool o MCP) | Las pólizas cambian; el modelo no sabe cuándo quedó obsoleto lo que aprendió |
| Email al perito | Dividir: Claude redacta, el sistema de correo envía, un humano aprueba por encima de un umbral (EN: *threshold*) de importe | Evita riesgos de working memory y steerability |

**Cambio de enfoque clave:** no preguntes "¿dónde puede ayudar Claude?", sino **"¿dónde argumentan las cuatro propiedades a favor de Claude frente al sistema que ya lo hace bien?"**.

**C·C·R:** pagas al modelo por trabajo que una consulta o tabla haría por una fracción; los errores dejan de ser trazables (una regla falla de forma predecible, el modelo no); y el modelo no sabe cuándo su información está desfasada, así que la verdad deriva (EN: *drift*) sin errores ni avisos.

### Watch Out: Deterministic Drift

Escena: el partner tiene la regla "todo siniestro > 5.000 £ va a un perito senior" (hoy un check SQL). El Architect propone que Claude extraiga el importe y enrute, para tenerlo todo en un paso. Tres meses después: **41 de 14.000 siniestros mal enrutados**. En todos el importe venía en texto ("alrededor de cinco mil libras") y el modelo lo trató como estimación vaga.

- La regla era precisa; la información con la que trabajaba, no. El modelo siguió **la letra de la regla y no su intención**.
- Qué falló: una regla que debe acertar **siempre** se entregó a un sistema que acierta **casi siempre**; el hueco entre ambos son los 41 errores.
- Nadie construyó casos de prueba para el enrutado (EN: *routing*) porque se trató como "algo que el modelo resolverá" y no como una regla de negocio (que hay que testear, vigilar y que tenga dueño humano).
- Lo detectó una auditoría, no la monitorización: el logging que habría pillado un SQL roto no registra decisiones dentro de una petición al modelo.
- Por qué pasa desapercibido: el modelo acierta en los casos limpios, que son los que ves en demos y pruebas iniciales.

### Checkpoint: Sort Capabilities (respuestas, asistente de field service)

| Capacidad | Dueño |
|---|---|
| Resumir notas del técnico en un traspaso (EN: *handoff*) de una página | Claude |
| Extraer el número de pieza de una foto de la etiqueta | Claude |
| Redactar email de seguimiento explicando el retraso | Claude |
| Stock actual de la pieza SKU 78-A en el almacén más cercano | Sistema |
| Calcular el tiempo facturable total de tres tickets | Sistema |
| Decir si la garantía aplica a un número de serie | Sistema |
| Aprobar un reembolso > 2.000 £ | Humano |
| Decidir si escalar un incidente de seguridad | Humano |

Los fallos típicos son cosas que parecen lenguaje pero son datos autoritativos (EN: *authoritative source*) (garantía, stock, facturación (EN: *invoice/billing*)) o decisiones con consecuencias.

### Checkpoint: Decompose Request (respuestas, logística)

| Paso | Dueño |
|---|---|
| Leer la nota libre de incidencia del transportista | Claude |
| Decidir si aplica reembolso automático según la política publicada | Sistema (regla determinista) |
| Consultar el tier de contrato del cliente | Sistema (estado vivo (EN: *live state*)) |
| Redactar la notificación al cliente | Claude |
| Emitir el reembolso | Humano |

---

## 05 · Pattern Selection

### Composing primitives into augmented call, workflow, agent

Dos ejes: **predictability** (cuán predecible es el camino) y **model autonomy** (cuánta autonomía das al modelo).

| Patrón | Qué es | Cuándo |
|---|---|---|
| **Augmented LLM** | Una sola invocación (puede llevar tools, retrieval o extended thinking); el flujo de control nunca se ramifica según lo que decida el modelo | Tarea bien definida, salida verificable, sin motivo para dividir |
| **Workflow** | Pasos con nombre orquestados en **tu código**; cada paso puede llamar o no a Claude; se loguea y testea como software normal | El error cuesta, la observabilidad importa y los pasos se pueden fijar de antemano |
| **Agent** | Le das objetivo + tools y el modelo decide la secuencia; el flujo de control vive **dentro del modelo** | Solo si el camino no se puede enumerar antes **y** el coste de una salida inesperada es aceptable y recuperable |

En producción, un agente va acotado por tools restringidas, presupuesto por turno, permisos explícitos y criterios de parada (EN: *stopping criteria*). No son opcionales.

Posición en el mapa: augmented LLM = alta predictibilidad / baja autonomía; workflow = franja intermedia; agent = alta autonomía / baja predictibilidad (investigación abierta, trabajo de largo horizonte). Claude Code es el ejemplo probado en producción: explora un codebase desconocido y decide qué leer según lo que va encontrando. Ahí también se concentran los fallos no deterministas, porque no hay frontera de código donde poner un guardia.

**Sub-patrones de workflow:**

| Sub-patrón | Forma | Cuándo | Ejemplo |
|---|---|---|---|
| **Chaining** | Secuencial: la salida del paso 1 es la entrada del 2 | Etapas con traspasos claros (extraer → clasificar → resumir) | Revisión de contratos: extraer obligaciones, clasificar riesgo, redactar memo |
| **Routing** | Un clasificador (EN: *classifier*) (a menudo Claude) decide la ruta | Entradas de tipos distintos que requieren tratamiento distinto | Ticket de soporte: facturación (EN: *invoice/billing*) → índice de cuenta; técnico → docs de producto; escalado → cola humana |
| **Parallelization** | Llamadas concurrentes; se agregan o votan | Subtareas independientes | Due diligence de 12 contratos de proveedor en paralelo → un informe de riesgo |
| **Evaluator-optimizer** | Una llamada genera, otra evalúa y pide revisión en bucle hasta criterio o límite de reintentos (EN: *retries*) | La calidad es verificable pero un intento no basta | Respuesta a reclamación evaluada contra rúbrica; código contra test suite; extracción con esquema estricto |

Se combinan. Regla: **el más simple que cumpla tolerancia de error y observabilidad**, revisar con datos de producción y escalar solo cuando la medición muestre que el simple no llega.

**Framework de cinco factores (en orden; el primero que descarta un patrón decide):**

| Factor | Pregunta | Augmented LLM | Workflow | Agent |
|---|---|---|---|---|
| Predictability | ¿Puedes enumerar los pasos? | Baja (una tarea acotada) | Baja (tú escribiste el camino) | Alta (trayectoria impredecible por diseño) |
| Error cost | ¿Qué cuesta un error: reintento, auditoría, demanda? | Media (sin guardias entre pasos) | Baja (guardias deterministas entre pasos) | Alta (toda la distribución de salidas en varios turnos) |
| Observability | ¿Operaciones puede reconstruir qué pasó? | Media (fácil de loguear, opaca por dentro) | Baja (loguea como código) | Alta (la traza (EN: *trace*) es un transcript; las herramientas no alertan bien sobre esto) |
| Latency budget | ¿Plazo visible para el usuario? | Baja (la más rápida; thinking o retrieval añaden) | Media (predecible pero suma) | Alta (abierta; presupuesta el peor caso, no la mediana) |
| Cost | ¿Coste por petición al volumen esperado? | Bajo | Medio (escala con pasos) | Alto (razonamiento iterativo, tool use multiturno, reintentos, contexto creciente) |

(En la tabla, "Alta/Baja" indica cuánto **riesgo o coste** carga el patrón en ese factor.)

**Prompting antes que fine-tuning** (orden):

1. Optimizar el prompt (la mayoría de problemas de fiabilidad son de prompt).
2. Añadir tool use o retrieval.
3. Pasar a un patrón más fuerte (p. ej. evaluator-optimizer).
4. Solo entonces fine-tuning.

Fine-tuning tiene sentido con volumen muy alto donde el coste de inferencia es la restricción (EN: *constraint*), latencia crítica donde un modelo pequeño especializado gana, o formato consistente que el prompting no ha resuelto. Fuera de eso te ata a una versión fija. **Disponibilidad:** el fine-tuning de Claude no está disponible de forma general; varía por modelo y ruta; confirmar con el account team.

**Packaging (espectro):** prompt-only → tool use directo → **Skills-based architecture** (Skill versionado que empaqueta procedimiento, instrucciones y scripts como unidad gobernada). Usa Skill cuando el mismo procedimiento se repite, se distribuye entre equipos/productos o necesita versionado y gobierno.

**Lente de Delegation sobre el patrón:** ¿da a Claude una autoridad de decisión adecuada o excesiva para el riesgo? Un agente autónomo solo está justificado si los stakes y la reversibilidad (EN: *reversibility*) de sus acciones lo permiten.

**C·C·R:** los agentes no son automáticamente más caros: el coste lo marcan el contexto acumulado y el número de llamadas (un workflow mal diseñado puede costar más que un buen agente). Workflows y agentes fallan distinto: el workflow cuando falla un paso de tu código; el agente cuando el modelo decide mal en algún turno (más difícil de ver y diagnosticar). La autonomía del agente es tu superficie de responsabilidad: puede hacer cualquier combinación que permitan sus tools. Mantén las tools tan estrechas como permita la tarea.

### Watch Out: Flexibility vs Non-determinism

Se elige agente porque la tarea "parece abierta", no porque lo sea. Si podías escribir los pasos en código, era un workflow. Retrospectiva de 90 días de un equipo:

1. Eligieron agente "para no limitarlo pronto" y acabaron metiendo tantas tools de guardarraíl que reescribieron el workflow dentro del bucle, pero sin logging.
2. Compliance preguntó qué paso aprobó un desembolso: solo podían señalar un turno del modelo. Sin paso discreto y auditable.
3. Además, la versión del modelo había avanzado dos semanas antes sin revalidar (**unpinned model version**). Esto es un fallo de gobernanza de modelo que habría afectado a cualquier patrón; solo el punto 2 es culpa del patrón agente.
4. Al minar las trazas, los caminos reales eran solo **cuatro formas**, enumerables desde la semana uno: un router + cuatro chains les habría ahorrado seis meses.

Conclusión: el agente no es un "default seguro". Es correcto solo si los pasos no se pueden determinar de antemano; si se conocen, pagas una flexibilidad que no usas (tokens, latencia y huecos de auditoría que salen cuando compliance pregunta algo que tus trazas no responden). **No hay que evitar los agentes, hay que usarlos cuando encajan:** si el trabajo hubiera sido realmente impredecible, el agente habría sido lo correcto. Matiz del caso: lo que añadió específicamente el patrón agente fue **no tener un paso discreto y auditable** al que señalar; la autonomía se convierte en riesgo de compliance no en la operación normal, sino cuando un tercero pide una respuesta determinista y el sistema solo puede dar una trayectoria.

### Multi-Agent Systems

**Roles:**

- **Orchestrator:** dueño (EN: *owner*) del objetivo; descompone, decide qué delegar y sintetiza. No hace el trabajo de las subtareas.
- **Subagents:** dueños de subtareas acotadas; cada uno en su contexto; devuelve un resultado.

Hay que diseñar (no asumir): cómo se descompone, cómo se estructura cada resultado para poder combinarlo y cómo resuelve el orquestador (EN: *orchestrator*) conflictos o huecos.

**Patrón fan-out:** un elemento demasiado grande para un contexto (auditar 400 ficheros, resumir 200 documentos, comprobar una solicitud regulatoria contra 50 reglas) se divide en unidades independientes, un subagente (EN: *subagent*) por unidad (en paralelo si no dependen entre sí) y se sintetiza. Ganas contexto limpio por unidad y concurrencia.

**Recuperación de errores (EN: *error recovery*) (asimetría):**

| Fallo | Dónde cae | Respuesta de diseño |
|---|---|---|
| Subagente devuelve resultado malformado o vacío | Frontera del subagente (recuperable) | Validar cada resultado; reintentar o reenrutar; registrar el hueco en vez de tumbar la ejecución |
| Dos subagentes se contradicen | Síntesis (recuperable) | Regla explícita de resolución de conflictos o escalar a humano |
| El orquestador pierde el objetivo o el estado de síntesis | Orquestador (a menudo irrecuperable) | Proteger su estado; checkpoints para reanudar en vez de reiniciar |
| Trazas fragmentadas entre orquestador y subagentes | Observabilidad (transversal) | Propagar un **trace ID** compartido |

Diseña subagentes **idempotentes y reintentables** y protege el estado del orquestador.

**Human-in-the-loop en agentes:** el checkpoint es una puerta (EN: *gate*) que pausa la ejecución, colocada según riesgo y reversibilidad. Pon puerta antes de toda acción **irreversible o de alto riesgo**; en acciones de bajo riesgo, **muestrea** en vez de bloquear cada una. La puerta es parte del diseño de orquestación, no un añadido.

**C·C·R:** multiplica tokens (cada subagente tiene su contexto y el orquestador paga la síntesis): úsalo solo si el trabajo excede un contexto. Cada agente es otra frontera de fallo: el mínimo de agentes con propiedad clara del objetivo. El fallo peligroso es el silencioso: un subagente pierde una unidad y el orquestador sintetiza algo completo en apariencia. **Valida la cobertura.**

### Watch Out: Fan-out Drop

Contrato de 50 secciones, un subagente por sección, resumen: "48 secciones revisadas, 3 marcadas". Dos secciones nunca se revisaron (un timeout y un fallo de parseo de página escaneada que devolvió vacío). Tres huecos alineados:

1. No se reconcilió el recuento (resultados recibidos ≠ unidades enviadas).
2. Un fallo recuperable no tenía a nadie vigilándolo (ni reintento ni aviso).
3. La salida parecía completa: la fluidez ocultó el hueco.

Arreglo: **coverage check en la síntesis**: resultados devueltos = unidades despachadas, o la ejecución marca la diferencia antes de que nadie lea el resumen.

### Checkpoint: Critique Orchestration (respuestas)

Componentes con defecto: **(3)** la síntesis suma veredictos (EN: *verdict*) sin comprobar cobertura · **(4)** acción irreversible (auto-archivado) sin puerta humana · **(5)** sin reintento ni aviso de hueco en un subagente fallido. Correctos: (1) descomponer (EN: *decomposition*) por documento, (2) subagentes en paralelo, (6) trace ID compartido.

---

## 06 · Reference Architectures

Son referencias, no planos para copiar: entiéndelas lo bastante para adaptarlas y reconocer cuándo una carga mezcla varias.

| Arquitectura | Cómo se ve bien hecha | Dónde fallan los proyectos |
|---|---|---|
| **Agent** | El modelo persigue un objetivo eligiendo tools; autonomía limitada por lo que pueden hacer las tools y un presupuesto de turnos. Para caminos no escribibles (investigar código, varias fuentes de research, casos complejos de cliente) | Autonomía sin límites: tools que cambian estado sin revisión humana (EN: *human review*), sin límite de turnos, sin forma de medir si se cumplió el objetivo |
| **RAG** | Corpus estable (manuales, docs internos, normativa) troceado e indexado; se recuperan los chunks relevantes como contexto | Usar RAG para estado vivo (EN: *live state*) (estado de pedido, inventario, colas). El índice es una foto |
| **Document processing pipeline → Evaluator-optimizer** | Extracción estructurada de documentos semiestructurados (siniestros, facturas, contratos): OCR, extracción contra esquema, validación, enrutado (EN: *routing*) de excepciones; evaluator-optimizer porque la primera pasada en casos límite (EN: *edge cases*) no es fiable | Sin camino de excepción: lo de baja confianza (EN: *low confidence*) sigue el mismo flujo sin puerta (EN: *gate*) humana |
| **Customer-service / ticket triage → Routing** | Clasificar intención y enrutar: retrieval para documentación, API transaccional para estado vivo, aprobación humana para acciones de alto impacto | Retrieval para estado de pedido en lugar de la API; sin escalado a humano; desplegar una variante agente antes de medir bien el workflow enrutado |
| **Coding agent** | Dos fases: investigación agéntica del codebase; luego edición con pasos deterministas (parse, plan, propose, test, review); subagentes (EN: *subagent*) para tareas aisladas | Editar y commitear sin revisión humana; no medir regresiones contra un eval set por lenguaje/framework; tratarlo como conversación en vez de pipeline con traspasos definidos |

**¿Uno o varios patrones?** Usa un segundo patrón cuando dos partes del problema **fallan de forma distinta** y merece la pena gestionarlas por separado. Si lo añades porque no has decidido qué problema resuelves, estás aplazando una decisión: adapta un solo patrón.

**El error más común:** retrieval donde va un tool call. Síntomas (EN: *symptom*): chunks obsoletos, respuestas que cambian con cada refresco del índice, respuestas que contradicen la base de datos. No se arregla con mejor embedding ni refresco más corto: **llama al sistema dueño (EN: *owner*) del estado vivo**.

**C·C·R:** componer dos arquitecturas duplica aproximadamente la superficie a mantener (ante la duda, una). Cada arquitectura tiene su propio **eval contract**: eval sets separados por arquitectura, no uno para el sistema compuesto (la salud global puede ocultar fallos de un componente). Retrieval sobre estado vivo da respuestas obsoletas y seguras con latencia normal y sin errores: detección cara.

### Watch Out: Retrieval vs Tool Call

La habilidad de fondo es **context engineering**: decidir qué mecanismo lleva cada tipo de dato al modelo. Suele pasar cuando un equipo usa RAG porque funcionó en un caso anterior, sin preguntarse si el nuevo comparte sus propiedades. RAG va bien con material de referencia estable entre refrescos del índice (documentación, políticas, manuales); falla con estado vivo porque trata los datos como **fotos de texto**, no como un sistema con valores actuales: si las fotos se contradicen, el modelo elige la más parecida y responde con seguridad, y no hay forma de saber cuál es la vigente. Caso de un retailer de electrónica, "¿dónde está mi pedido?": se recuperan dos chunks (uno "enviado el 12" con similitud 0,78 y otro "en proceso" con 0,74) y el modelo responde con seguridad que se envió. Realidad: se envió, volvió al depósito por una etiqueta dañada y esperaba reenvío; ese estado no estaba en ningún chunk. Existía una tool de estado de pedido en la API del partner y no se llamó.

- **Error de categoría:** retrieval es para conocimiento (FAQs, políticas, manuales), no para estado transaccional (EN: *transactional state*).
- **Fallo de arquitectura de datos**, no de retrieval: el estado vivo se indexó como texto.
- **Similitud ≠ verdad:** más similitud significa texto semánticamente cercano, no más cierto.
- **El arreglo es una tool call**, no mejor chunker, refresco más corto ni umbral (EN: *threshold*) más alto. Dos tipos de dato, dos patrones de acceso, dos mecanismos.

**Principio:** retrieval para conocimiento estable (cierto ayer y mañana); tool use para estado vivo (su valor actual lo posee un sistema y cambia independientemente del índice).

### Checkpoint: Critique the Diagram (respuestas)

Mal aplicados: **(2)** retrieval sobre "Order Status Index" (estado vivo → tool call) · **(4)** bucle agente con tools de reembolso/cancelación/cambio de dirección sin puerta (alto impacto sin guardia) · **(5)** falta el escalado a humano (el que más se pasa por alto porque no está dibujado). Correctos: clasificador (EN: *classifier*) de intención, retrieval sobre manual de producto, compositor de respuesta.

---

## 07 · RAG Pipeline Design

### Chunking — según la estructura del corpus

| Enfoque | Cómo | Cuándo |
|---|---|---|
| **Fixed-size** | Tramos uniformes con solapamiento, sin mirar estructura | Texto homogéneo sin límites naturales claros; el más simple de operar |
| **Semantic** | Corta por cambios de significado/tema | Prosa donde cada chunk debe ser autosuficiente; evita cortes a mitad de idea |
| **Hierarchical** | Conserva secciones y subsecciones y recupera al nivel adecuado | Documentos estructurados (contratos, manuales, políticas) donde el contexto de sección da sentido |

### Indexing — según cómo se formulan las consultas

| Estrategia | Qué empareja | Cuándo |
|---|---|---|
| **Dense (embeddings)** | Similitud semántica | Consultas con palabras distintas a la fuente (paráfrasis, intención, concepto) |
| **Sparse (keywords, p. ej. BM25)** | Términos exactos, identificadores, códigos, nombres | Consultas que dependen de tokens concretos (números de pieza, citas legales, códigos de error) |
| **Hybrid** | Ambas, combinadas | Consultas mixtas (el caso habitual en producción); recupera los exact-match que dense pierde |

**Reciprocal rank fusion (RRF):** forma estándar y de poco ajuste de fusionar las dos listas del híbrido: puntúa por la posición en cada lista y favorece lo que queda bien en ambas. Es un default defendible.

**Trade-off a articular:** calidad de recuperación (EN: *retrieval*) vs latencia vs mantenimiento. Chunks pequeños e híbrido suben calidad y latencia; chunks grandes y solo dense bajan latencia y mantenimiento pero fallan en exact-match. No hay punto universal, solo el que encaja con este corpus y estas consultas.

**C·C·R:** dimensiona según las consultas reales, no según la más exhaustiva imaginable; cada decisión de chunking/indexado hay que mantenerla y puede degradarse en silencio al crecer el corpus; el fallo es una respuesta segura sobre el chunk equivocado, y la calidad de recuperación solo se ve **midiendo contra un set etiquetado** (enlaza con evaluación).

### Exercise: Design the RAG Pipeline (respuesta modelo resumida)

Partner con ~4.000 documentos: contratos (muy estructurados), write-ups de proyectos (prosa larga) y handbook de metodología (estructurado). Consultas: concepto, búsqueda exacta de cláusula, síntesis amplia.

- Contratos y handbook → **hierarchical** (mantiene íntegra la cláusula o procedimiento; fixed-size cortaría secciones).
- Write-ups → **semantic** (no hay numeración que ancle; fixed-size corta ideas).
- Índice → **hybrid dense + sparse** (sparse para "la cláusula de terminación del contrato Acme", dense para conceptos y síntesis).
- Restricción (EN: *constraint*) dominante: **la variedad de consultas** justifica el coste extra del híbrido y del paso de fusión.

---

## 08 · Model & Context Strategy

Quedan tres decisiones que fijan el coste a escala: **qué modelo**, **cuánta ventana usar** y **estrategia progresiva o monolítica**.

**Términos que no hay que confundir:**

- **Context window:** el espacio de atención activo; lo de fuera no existe para el modelo; se reinicia entre llamadas salvo que tu aplicación gestione continuidad.
- **Retrieval:** conocimiento externo traído en el momento de la consulta; aumenta la ventana, no la sustituye; el modelo solo ve lo que el retriever saca.
- **Persistent application state:** lo posee tu sistema (pedidos, usuarios, saldos); el modelo necesita una tool call para verlo.
- **Summaries and memory layers:** continuidad gestionada por la aplicación; el modelo no tiene memoria nativa entre llamadas; es una decisión de arquitectura, no una capacidad del modelo.

**Selección de modelo:** familia Opus / Sonnet / Haiku. **Empieza por Sonnet.** Sube a Opus solo si un eval set dice que Sonnet no llega; baja a Haiku solo si un eval set confirma que la pérdida es aceptable. Decisiones medidas, no reflejas.

**Tamaño de ventana — el "cliff" de working memory:** se mide en tokens; la relación caracteres/token varía (modelo, tokenizer, idioma): **mide, no estimes** (campo `usage`). Todo cuenta: system prompt, historial, documentos, outputs de tools y respuestas. Hay límite fijo y se factura (EN: *invoice/billing*) por token. **No presupuestes la ventana entera:** conversación realista más grande + contexto recuperado + system prompt + scratch + margen. La ventana es un techo, no un objetivo.

**Estrategias de contexto (EN: *context strategy*):**

| Estrategia | Encaja en | Se rompe en |
|---|---|---|
| **Monolithic** (todo en un prompt) | Tareas acotadas de tamaño predecible; prefijos estables para prompt caching; Q&A de un disparo; razonamiento que exige todo el material a la vez | Conversaciones o bucles de tools donde se acumula contexto; coste y latencia crecen con la entrada; la calidad de atención puede bajar antes del límite |
| **Progressive** (solo lo que necesita el siguiente paso) — **default para la mayoría** | Diálogo multiturno, refinamiento iterativo; bucles de agente dependientes del estado reciente; workflows con traspasos estrechos | Coherencia de largo alcance; decisiones que dependen de un detalle descartado; caching más difícil si el contexto muta; no se puede reconstruir exactamente lo que vio el modelo en el paso N (debug) |
| **Retrieval (RAG)** | Bases de conocimiento que no caben; fuentes que cambian más rápido que el prompt; cada consulta necesita una porción pequeña; se exigen citas | Síntesis entre muchos documentos puntuados por separado; chunking que parte tablas, código o argumentos; el documento correcto no entra en top-k; hay que evaluar y mantener la calidad |
| **Compaction** (resumir/comprimir lo acumulado) | Agentes y conversaciones largas; transiciones de fase con checkpoint; sesiones que llegarían al límite | Resúmenes que pierden detalles críticos (IDs, cifras, decisiones previas, casos límite (EN: *edge cases*)); el resumidor es otra llamada con coste y fallos; es casi irreversible; medir la fidelidad (EN: *faithfulness*) del resumen es un problema de evaluación sin resolver |

**En la práctica se combinan.** Ejemplo, agente de código de larga duración:

| Fase | Qué pasa | Estrategia |
|---|---|---|
| Inicio | Carga la tarea y los pocos ficheros citados | Prefijo monolítico (pequeño, estable, cacheable) |
| Trabajo activo | Cada tool call se añade al contexto | Progressive (estado reciente) |
| Descubrimiento | Necesita un fichero no cargado; busca y trae coincidencias | Just-in-time retrieval |
| Contexto lleno | La exploración inicial ocupa sitio; importan las conclusiones | Compaction ("qué probamos y qué aprendimos") |

Ninguna sola basta. Cuatro preguntas de diseño: qué necesita al inicio (base monolítica), qué de los pasos recientes (ventana progresiva), qué podría traer bajo demanda (capa de retrieval), qué puede comprimirse sin perder detalle de decisión (política de compaction). **Estrategia de contexto y tamaño de contexto son decisiones separadas.**

**Extended thinking:**

- El modelo razona en un bloque de thinking tokens antes de responder.
- En Opus 4.6+, Sonnet 4.6+ y Sonnet 5, el control recomendado es **adaptive thinking con el parámetro `effort`** (fijas el esfuerzo, no un presupuesto de tokens (EN: *token budget*)). En **Claude Fable 5** adaptive thinking es el único modo.
- `budget_tokens` (manual) está **deprecado en la generación 4.6 y eliminado en Sonnet 5**, donde devuelve un **400**. Verificar en platform.claude.com.
- Los thinking tokens **se facturan como output tokens** y añaden latencia; sin thinking no se generan ni facturan.
- La API puede devolver un **resumen** del razonamiento; se factura por los tokens de thinking consumidos, no por la longitud del resumen.
- Regla: ejecuta los evals **sin** thinking primero; actívalo solo si, tras mejorar el prompt, hay un **gap de precisión medido**. "No puede hacer daño" no es un argumento.

**Gate de evals antes de cualquier cambio de modelo** (un swap de modelo es un despliegue (EN: *deployment*)):

1. Test set curado con salidas correctas conocidas que cubra la distribución real.
2. Función de evaluación (model-graded con rúbrica o programática).
3. **Umbral (EN: *threshold*) de delta fijado de antemano** por debajo del cual no se publica. Si lo fijas después, escribes los criterios de aceptación a posteriori.

**Caso: bajar de Sonnet a Haiku bien hecho.** Pipeline de inteligencia documental, sin presupuesto tras seis meses en Sonnet. Eval set de 250 documentos validados a mano, **estratificado por tipo** para que la nota por tipo tenga sentido. Resultado: Sonnet 0,94 de media, Haiku 0,86, con la caída concentrada en dos tipos (0,71 y 0,74). Criterio de rollback fijado antes: si **cualquier** tipo baja de 0,85, se rechaza. Se rechaza la migración completa y se hace **migración parcial**: esos dos tipos a Sonnet vía el clasificador (EN: *classifier*) existente y el resto a Haiku. La media global habría ocultado esta opción.

Los otros dos palancas de prompting (diseño de system prompt y reutilización de prompts) vienen en la sección 09.

**C·C·R:** el contexto monolítico es el asesino silencioso del presupuesto (un prompt de 4.000 tokens puede llevar 80.000 en el turno 30); un swap de modelo parece un cambio de una línea pero cambia todo el producto (trátalo como release); sin eval set no hay señal de rollback.

### Watch Out: Opus Everywhere (sobrecoste ×7)

90 días tras el lanzamiento: coste mensual 7 veces lo modelado, latencia mediana 2,3 s frente a un objetivo de 800 ms, satisfacción sin cambios. Causa: **Opus en todas las llamadas**, sin selección por paso porque no había evals por paso. Factores: el documento de arquitectura no tenía decisión de tier en ningún paso (el default implícito llegó a producción); el coste se revisaba mensualmente, no durante el desarrollo; y **extended thinking activado en un clasificador de enrutado** (EN: *routing*) que no necesitaba razonar.

Arreglo: eval set retroactivo por paso; clasificador → Haiku y resumen intermedio → Sonnet (ambos sin regresión); Opus solo en la composición final, donde el eval lo justificaba. Resultado: **−71 % de coste**, latencia mediana **940 ms**, satisfacción igual.

Lecciones: no decidir el tier **es** decidir el más caro; la visibilidad del coste llegó semanas tarde y convirtió una conversación de diseño en gestión del cambio; el eval set no es solo una puerta (EN: *gate*) de release, es lo que hace defendible la decisión de tier durante el diseño.

### Checkpoint: Cost & Latency Calculator (respuesta)

Calculadora interactiva (modelo, contexto mono/progresivo, llamadas/día, thinking on/off) que muestra coste mensual y latencia mediana. Objetivo: encontrar una configuración que cumpla **a la vez** el techo de coste (EN: *cost ceiling*) y el presupuesto de latencia (EN: *latency budget*) (no se compensan entre sí); hay más de una válida y la calculadora no puntúa la exploración. Cifras ilustrativas con precios publicados a junio de 2026 (verificar en docs.claude.com antes de usarlas con un partner). Pregunta: ¿qué ajuste, si lo relajas, rompe primero un presupuesto? → **B: el control de la restricción (EN: *constraint*) dominante.** Si la latencia es la que aprieta, son el tier y el extended thinking; si es el coste, el tier y la estrategia de contexto. El control "load-bearing" es el ligado al presupuesto con menos margen; nombrarlo hace la configuración defendible y no fruto de la suerte. (A es incorrecta: el volumen suele ser lo menos flexible, no el control decisivo. C es incorrecta: aunque todo esté en verde sigue habiendo una restricción vinculante.)

Supuestos (EN: *assumption*) de la calculadora (ilustrativos): precios por millón de tokens entrada/salida Opus 15/75, Sonnet 3/15, Haiku 1/5; entrada 8.000 tokens monolítico vs 2.500 progresivo; salida 600 tokens + 2.000 si thinking; latencia base Opus 1,9 s, Sonnet 1,1 s, Haiku 0,6 s, +0,3 s si monolítico, +1,5 s si thinking. Verifica precios reales en la documentación.

---

## 09 · Prompting as Architecture

### System Prompts & Guardrails

A escala enterprise el prompt es un **activo diseñado**: system prompt, plantilla reutilizable y guardrails.

- **System prompt para reutilización:** rol y alcance claros, restricciones (EN: *constraint*) (lo que nunca debe hacer y lo que siempre debe hacer) y un **output contract** con la forma de la respuesta. Reutilizado a escala, la ambigüedad es un defecto multiplicado por cada petición.
- **Template:** system prompt con slots parametrizados y andamiaje fijo. El andamiaje fijo lleva las garantías de consistencia y seguridad, de modo que rellenar un slot no pueda quitar una restricción. **El camino seguro es el camino por defecto.**
- **Description** (competencia 4D de AI Fluency) aplicada al prompt: nombrar **scope** (dentro/fuera), **format** (contrato de salida exacto) y **constraints** (reglas que nunca se violan). La **infraespecificación** es un hueco que el modelo rellena con su propia suposición, distinta cada vez.
- **Diagnosticar huecos:** para cada requisito de la salida, ¿el prompt lo dice o solo lo espera? Arreglo: hacer explícito lo implícito (repetir el objetivo junto a la instrucción, nombrar el formato, acotar restricciones).

**C·C·R:** un system prompt vago se paga en cada corrección o reintento (EN: *retries*); las plantillas concentran la complejidad en un sitio gobernable; **un guardrail infraespecificado es peor que uno ausente** porque aparenta control sin tenerlo.

### Prompt Techniques

| Técnica | Qué es | Cuándo |
|---|---|---|
| **Zero-shot** | Solo instrucción | Tareas bien especificadas que el modelo ya resuelve; lo primero a probar |
| **Few-shot** | Algunos ejemplos entrada/salida | Cuando el formato o criterio es más fácil de mostrar que de describir |
| **Chain-of-thought** | Pedir razonamiento paso a paso antes de responder | Razonamiento multipaso, lógica tipo aritmética, cuando el camino importa |

Progresión deliberada: zero-shot → ejemplos si hacen falta → razonamiento explícito si la estructura lo exige. Cada paso añade tokens y latencia.

- **Diferencias entre modelos:** un modelo más capaz necesita menos andamiaje; uno menos capaz, más. Un prompt afinado para un modelo es punto de partida para otro: lo que se publica es **el par prompt-modelo**, por eso el swap se valida con evals.
- **Sesgo en el prompt:** frases que inducen, ejemplos desequilibrados (few-shot con un solo tipo de caso) y suposiciones en la instrucción. Disciplina: redacción neutral, ejemplos equilibrados según los casos reales y comprobar si el prompt presupone la respuesta que debería obtener.

**Checkpoint (respuestas):**

| Tarea | Técnica | Motivo |
|---|---|---|
| Clasificar ticket en 5 categorías con nombre | Zero-shot | Bien especificada, categorías nombradas |
| Extraer fecha, proveedor e importe de recibos de formato muy variable | Few-shot | El formato se muestra mejor con ejemplos |
| Determinar si una cláusula con tres condiciones que interactúan crea responsabilidad | Chain-of-thought | Lógica condicional en secuencia |
| Resumir 400 palabras en dos frases | Zero-shot | Resumen acotado; ejemplos o razonamiento no aportan |

**C·C·R:** CoT en una tarea que no lo necesita es un impuesto recurrente; los ejemplos few-shot son contenido a mantener (los obsoletos desvían); el sesgo del prompt no se ve en una salida suelta, solo en agregado.

### Prompt Reuse & Skills — caching, prompts modulares y Skills

**Caso: una caché que nunca acierta.** El contenido por petición (el documento) iba **antes** del bloque fijo de instrucciones. Como la caché funciona sobre un **prefijo estable**, el prefijo cambiaba en cada llamada. Arreglo: fijo primero, dinámico después.

| Mecánica | Qué decidir |
|---|---|
| **Cache breakpoints** | Marcar el límite entre lo fijo (cacheable) y lo variable; que lo fijo sea realmente fijo |
| **Content ordering** | Estático antes que dinámico, siempre |
| **TTL selection** | Ajustar la vida de la caché a cada cuánto cambia lo fijo y cada cuánto se llama; si se llama poco quizá nunca amortiza la escritura |
| **Cuándo no compensa** | Escribir en caché tiene coste; con llamadas poco frecuentes o prefijo pequeño puede costar más de lo que ahorra |

**Prompt library vs Skill:** una librería modular es un conjunto compartido de fragmentos que los ingenieros ensamblan en su código. Un **Skill** es una unidad formal, versionada y autocontenida (**SKILL.md** + scripts opcionales + gestión de versiones) que viaja como un artefacto gobernado.

| Consideración | Prompt library | Skill |
|---|---|---|
| Repetibilidad | Prompt ensamblado y retocado en cada uso | Procedimiento estable, ejecutado igual siempre |
| Distribución | Dentro de un codebase o equipo | Entre equipos o productos |
| Gobierno | Ligero; los ingenieros poseen los fragmentos | Necesita versionado, aprobación y rollback |

**C·C·R:** la caché ahorra mucho si acierta y suma coste si no (modelar con frecuencia y tamaño del prefijo); el Skill concentra el procedimiento en una unidad revisable y con rollback; los prompts copiados entre equipos derivan (EN: *drift*) en versiones ligeramente distintas (el control es la reutilización versionada).

### Exercise: Reusable Prompt (respuesta modelo resumida)

Soporte que cientos de veces al día redacta respuestas a partir del ticket y la sección del manual, con tono de marca, citando la sección y **sin prometer nunca reembolsos ni plazos**.

- **Breakpoint:** rol, reglas de tono, output contract y guardrail como prefijo estable; ticket y sección del manual como único contenido variable, después.
- **Guardrail estructural:** dentro del **output contract** como restricción de formato, no como frase en el rol (una frase se puede saltar; un contrato de formato no).
- **Empaquetado:** **Skill versionado** (procedimiento estable, uso masivo, necesita versionado y rollback; una plantilla pegada localmente deriva y no se puede revertir).

---

## 10 · Entry Points & Governance

### Entry point, route, and governance selection

Tres decisiones **en este orden**: entry point que encaja con el trabajo → build-time interface que encaja con el equipo → delivery route que encaja con los compromisos cloud.

**Entry points de usuario final:**

| Entry point | Qué es | Público | Tradeoff |
|---|---|---|---|
| **Claude.ai** (web, móvil, desktop) | Producto de chat: conversaciones, ficheros, **Projects**, conectores (Slack, Outlook, Google Drive). Tiers consumer (Free, Pro, Max) y **Claude for Work**: **Team** (admin, SSO/SAML, domain capture, compromiso contractual de no entrenar con datos del cliente) y **Enterprise** (además SCIM, retención configurable, audit logs, **Compliance API**, opción HIPAA-ready con BAA firmado) | Knowledge workers que no escriben código | Coste de construcción cero vs cero integración (no se puede embeber ni personalizar lo expuesto). Consumer para baja sensibilidad; Claude for Work si hacen falta admin, SSO y no-training |
| **Claude Code** (terminal, IDE, desktop, web en claude.ai/code) | Herramienta agéntica de código con límites de permisos configurables | Ingenieros | Excelente para código; forma equivocada para atención al cliente o trabajo no técnico |
| **Claude Cowork** | Agente de escritorio para no desarrolladores que trabaja con ficheros y aplicaciones locales | Operaciones, administración, roles no técnicos; planes de pago (Pro, Max, Team, Enterprise) vía Claude Desktop en macOS y Windows; Linux en beta | Acciones reales en el sistema vs sobrecarga de supervisión: el alcance de permisos y la revisión humana (EN: *human review*) importan más que en un chat |
| **Claude in Chrome** | Agente de navegación dentro de Chrome | Trabajo anclado en aplicaciones web | — |
| **Claude for Excel** | Agente dentro de Excel (celdas, fórmulas, datos) | Analistas, finanzas | — |

Verificar capacidades y disponibilidad actuales antes de construir sobre ellos.

**Build-time interfaces (se apilan, no siempre son alternativas):**

| Interfaz | Qué es | Para quién | Tradeoff |
|---|---|---|---|
| **Direct API** | Interfaz HTTP directa | Equipos que meten Claude en su producto y asumen reintentos (EN: *retries*), streaming, tool use, observabilidad y UI | Máximo control vs máxima responsabilidad; útil si el SDK aún no expone algo |
| **SDKs** (Python, TypeScript, Java, Go, Ruby, C#, PHP) | La API con tipos nativos y helpers (auth, formato, reintentos, streaming, tool use); el bucle de agente (EN: *agentic loop*) sigue siendo tuyo | **Default para embeber Claude en un producto** | Ergonomía vs control; van al ritmo de releases de Anthropic |
| **MCP** | Protocolo abierto para exponer tools, prompts y resources desde un servidor a cualquier cliente MCP | Cuando la misma tool debe llegar a **dos o más clientes** de Claude | Reutilización entre clientes vs complejidad; con un solo cliente no compensa |
| **Agent SDK** (`@anthropic-ai/claude-agent-sdk` en npm; `claude-agent-sdk` en PyPI) | El bucle gestionado que impulsa Claude Code, ejecutado desde tu aplicación (iteración, ejecución de tools, terminación) | Claude actuando en varios turnos **dentro del producto del partner** cuando la CLI no encaja (p. ej. agente interno en una web app) | Bucle gestionado vs orquestación propia (cedes control fino) |

**Para no confundirlos:**

- **API y SDK:** mismo punto de entrada (EN: *entry point*) para Claude, distinta ergonomía. SDK por defecto; HTTP crudo solo si una función nueva aún no está en el SDK.
- **MCP y API tool use:** capas distintas, no alternativas. MCP = cómo se expone y descubre una tool entre clientes; tool use = cómo Claude llama una tool en una petición. Por debajo, un cliente MCP llama a las tools del servidor con tool use.
- **Anthropic SDK vs Agent SDK:** el primero es un envoltorio de la API (sin bucle); el segundo es el runtime gestionado del bucle. Una petición/una respuesta → API o SDK; tools reutilizables entre clientes → MCP; Claude actuando en varios turnos dentro del producto → Agent SDK.

**Claude Code: capas de personalización y gobierno**

| Capa | Qué hace | Cuándo |
|---|---|---|
| *Shaping — qué sabe y hace* | | |
| **CLAUDE.md** | Markdown cargado al iniciar sesión con instrucciones y convenciones permanentes | Contexto que aplica a toda tarea del proyecto |
| **Skills** | Procedimientos en markdown invocados bajo demanda (no se cargan de inicio; contexto ligero) | Flujos repetibles (commit-push-PR, notas de release, migración de esquema) |
| **Subagents** | Ayudantes con ventana propia para tareas acotadas (revisión, exploración) | Trabajo con tools de solo lectura, tools restringidas u otro system prompt |
| **MCP servers** | Tools y datos externos por el protocolo estándar | Cuando la tool debe reutilizarse entre clientes |
| *Governing — qué puede tocar* | | |
| **Hooks** | Scripts en eventos del ciclo de vida (antes/después de una tool, inicio de sesión, stop) | Puertas (EN: *gate*) deterministas que el agente no puede saltarse; la garantía viene del código, no del prompt |
| **Permission boundaries y approval flows** | Seis modos (ver abajo) | Cualquier entorno donde una acción no deseada cueste |
| **Sandboxing / restricted execution** | Contención: límites de filesystem, reglas de salida de red, comandos restringidos | Donde un error tiene consecuencias reales y las aprobaciones no bastan; el entorno impone el límite |

**Los seis modos de permisos de Claude Code:**

- **default:** pregunta antes de cada acción.
- **acceptEdits:** aprueba ediciones y comandos de filesystem comunes (mkdir, touch, rm, mv, cp, sed); el resto de Bash sigue preguntando.
- **plan:** sesión de solo lectura hasta que el usuario aprueba un plan.
- **auto:** un clasificador (EN: *classifier*) aprueba lo seguro y bloquea lo arriesgado; research preview, en todos los planes (en Team y Enterprise lo activa un admin); por defecto usa la API de Anthropic como proveedor y una variable de entorno habilita proveedores CSP.
- **dontAsk:** deniega automáticamente todo lo que preguntaría y ejecuta solo lo cubierto por las allow rules → modo para **CI bloqueado**.
- **bypassPermissions:** se salta todos los checks; solo en contenedores o CI.

Permisos = qué puede tocar. Hooks = qué debe ocurrir antes/después de una acción.

**Delivery routes (CSP):** el modelo es el mismo; cambia en qué cuenta cloud cae el gasto, qué sistema de identidad autentica, en qué región termina el tráfico y qué contrato de compra aplica. **La regla es lo que el partner ya ha comprometido**, no la capacidad técnica.

| Ruta | Qué es | Cuándo |
|---|---|---|
| **Anthropic first-party** | api.anthropic.com, facturado por Anthropic, API key de Anthropic | Sin compromiso cloud, quiere las novedades el primer día o consolidar el gasto con Anthropic. **Default** si nada tira en otra dirección |
| **AWS Bedrock** | Modelo gestionado en AWS; Messages API en `/anthropic/v1/messages`; facturado en la cuenta AWS; auth IAM. InvokeModel/Converse queda como camino legacy. Inference profiles resuelven el enrutado (EN: *routing*) entre regiones | Acuerdo enterprise con AWS y stack en AWS; identidad, red y auditoría heredadas |
| **GCP Vertex AI** | En Model Garden; cliente Anthropic Vertex o SDK de Google; facturado en el proyecto GCP; modelos habilitados por proyecto | Stack ML en Vertex; un único punto de facturación (EN: *invoice/billing*) y auditoría |
| **Microsoft Foundry (Azure)** | Catálogo Foundry; facturado en la suscripción Azure; auth Entra ID. Dos formas: **Hosted on Azure** (GA; inferencia en el entorno Azure del partner; en el momento de redactar Opus 4.8, Sonnet 5 y Haiku 4.5) y **Hosted on Anthropic infrastructure** (otros modelos) | Acuerdo enterprise con Microsoft e identidad en Entra ID; con requisitos estrictos de residencia (EN: *data residency*) o GDPR, verificar la forma de hosting del modelo concreto |

Las rutas CSP suelen ir **semanas por detrás** de la API directa en funciones nuevas. Lo que **no cambia** entre rutas: el modelo, el prompting, la estrategia de evaluación, el tool use y el comportamiento de la ventana. Lo que **sí cambia**: identificadores y versiones de modelo, disponibilidad regional y conceptos propios del CSP (inference profiles en Bedrock, deployments en Foundry, controles de acceso de Model Garden).

**Skills como mecanismo de integración:** se adjuntan a una petición con el parámetro **`container.skills`**, se publican y versionan con el endpoint **`/v1/skills`** y se gestionan con control de versiones. **Requieren la Code Execution Tool** (dependencia de un entorno de ejecución en sandbox). Es una opción a sopesar junto a MCP y tool use directo.

**C·C·R:** cada entry point tiene coste de integración (no elijas más de uno salvo que el caso los abarque); los dos errores más comunes son usar Claude Code para trabajo no técnico y tratar MCP como capa por defecto; superar un entry point equivocado es caro por el código y por los hábitos creados.

**Restricciones (EN: *constraint*) de seguridad, gobierno y regulación:** cuando hay privilegio abogado-cliente, HIPAA, GDPR, FedRAMP o política de residencia, **la restricción descarta opciones antes que coste, ergonomía o esfuerzo**. Claude.ai es el que más cae (no se diseñó para cumplir todo requisito enterprise de serie). Lo que suele sobrevivir: **API o SDK detrás de un gateway aprobado por el partner** con logging, retención e identidad en su propia infraestructura.

| Restricción | Suele descartar | Suele sobrevivir |
|---|---|---|
| **Privilegio abogado-cliente** | Tiers consumer de Claude.ai para revisión privilegiada y cualquier superficie que el despacho no pueda auditar de extremo a extremo (Claude for Work añade audit logs, pero el despacho debe confirmar que cumple su listón) | API o SDK tras la aplicación del despacho, con SSO y un **LLM gateway** aprobado que registra cada petición: el despacho es dueño (EN: *owner*) de toda la pista de auditoría |
| **HIPAA (PHI)** | Cualquier entry point sin **BAA** para esa configuración concreta (un BAA de una configuración no cubre otra) | API o SDK en una configuración cubierta por BAA en la ruta que ya usa. Además importa la elegibilidad de funciones: **las betas suelen quedar fuera del BAA** salvo que se listen |
| **GDPR y residencia** | Rutas donde no se puede fijar la región de ejecución o los datos salen del ámbito aprobado | Ruta CSP (Bedrock o Vertex) con región fijada en una jurisdicción cubierta y DPA heredado del contrato cloud. Foundry: verificar su documentación (el curso no puede confirmar sus garantías de residencia) |
| **FedRAMP / gobierno** | Todo lo que no esté en un entorno autorizado al nivel requerido | **Claude for Government (C4G)** para FedRAMP High civil; **Bedrock GovCloud** para FedRAMP High y DoD IL4/5; **Vertex Assured Workloads** para FedRAMP High e IL2. Los entornos gubernamentales reciben los modelos nuevos con retraso |
| **Política interna de residencia** | Rutas fuera de la lista de proveedores aprobados | La ruta del CSP aprobado: es procurement, no ingeniería |

Verificar siempre el alcance de autorización actual con Anthropic. El módulo 3 profundiza en guardrails, datos y regulación.

### Watch Out: Claude Code outside engineering

Banco regional, "asistente de operaciones" para personal de oficina (consultar saldos, citas, preguntas de política). Propuesta: Claude Code en portátiles con CLAUDE.md por oficina + MCP para base de clientes, citas y corpus de políticas + subagentes (EN: *subagent*) para compliance en cada interacción.

- Entry point de ingeniería para un flujo operativo: el personal no usa terminales.
- MCP sin justificación: no había otros clientes de Claude en el banco.
- Compliance (lo de mayor impacto) en subagentes, la garantía determinista más débil.

Arquitectura correcta: **web app propia llamando a la API**, compliance en **código determinista de servidor**, UI con SSO del banco y **tool calls auditadas en la frontera del servidor**.

Tres mecanismos: se eligió el entry point antes de nombrar al usuario; MCP arrastrado de un proyecto anterior como default; el camino de mayor impacto asignado al entry point con menos garantías (patrón invertido). **El entry point sigue al usuario y al trabajo.**

### Checkpoint: Entry Point Tradeoffs (respuestas)

Escenario 1 (ejemplo): equipo no técnico con docs internos aprobados → **claude.ai con Project**; tradeoff: audiencia.

| # | Escenario | Respuesta | Por qué |
|---|---|---|---|
| 2 | Banco en AWS con acuerdo enterprise, asistente que recupera datos del core bancario | **A · AWS Bedrock (integration depth)** | Necesita acceso programático; Bedrock queda dentro de la infraestructura y el contrato existentes. Claude.ai Enterprise no recupera datos del core; la API directa ignora el contexto de compra |
| 3 | Despacho: toda IA que toque material privilegiado debe ir tras su propia infraestructura de auditoría | **B · API/SDK tras la app y gateway del despacho (governance/control)** | Importa ser **dueño** de la auditoría, no solo que exista. En Enterprise el log vive en Anthropic. El privilegio no es un tema de residencia |
| 4 | Personal de almacén no técnico en tablets compartidas (notas de turno, checklists) | **B · claude.ai con Project (audience)** | Interfaz lista sin formación, contexto compartido; no hay requisito de integración. Claude Code es para terminal |
| 5 | Red sanitaria con BAA con AWS que cubre Bedrock; propuesta rival de API directa con BAA aparte | **C · Bedrock (governance/control)** | El BAA existente cubre **esta configuración**: elimina el riesgo de compliance antes que nada. A falla porque HIPAA va de cobertura BAA, no de geografía |
| 6 | Comentario de operaciones en < 400 ms, firma en GCP | **A · Vertex AI (latency)** | Mantener el camino dentro de GCP minimiza el round-trip. La API directa añade salto entre redes; Bedrock es otra nube |

Una opción correcta con la razón equivocada **no cuenta**: se evalúa el razonamiento.

---

## 11 · Assembly & Recap

### Checkpoint: Final Assembly (despacho de abogados, 180 abogados)

Brief: revisar contratos (35 páginas de media) contra el playbook; documentos en **iManage**; **LLM gateway privado** aprobado por el CIO; privilegio abogado-cliente que excluye herramientas consumer; objetivo −60 % de tiempo del asociado manteniendo al **asociado senior como revisor final**.

**Arquitectura modelo:** API o SDK en una web interna ligera con SSO y por el gateway aprobado · **workflow paralelizado** por secciones con **evaluator pass** que impone un esquema estricto a las cláusulas marcadas · Claude extrae, clasifica contra el playbook y redacta redlines · el playbook se queda en los sistemas del despacho como **fuente de verdad (EN: *source of truth*) versionada recuperada por cláusula** · iManage sirve los documentos · **Sonnet** por defecto con **contexto progresivo**, extended thinking por cláusula solo donde un eval lo justifique · el senior firma todo y las cláusulas de baja confianza (EN: *low confidence*) se marcan.

**Respuesta: opción D.**

- **A** falla por el entry point: Claude.ai, excluido por privilegio (lo demás es razonable, por eso cuesta verlo).
- **B** falla por cargar el playbook entero en el system prompt en cada llamada: copia congelada que se queda obsoleta y se reprocesa siempre.
- **C** falla por dos cosas: agente abierto cuando el trabajo se divide limpiamente por secciones (workflow paralelizado), y Opus en todas las llamadas (Sonnet por defecto, subir solo con evals).

### Glossary (términos clave, definidos con mis palabras)

- **Adaptive thinking:** el modelo decide si piensa y cuánto según la complejidad; se guía con un nivel de `effort`. Recomendado en modelos actuales; único modo en los más nuevos.
- **API:** acceso directo desde tu código con control total; tú construyes todo alrededor (UI, historial, errores, logging).
- **Authoritative:** la fuente acordada como correcta (sistema de registro, tabla de políticas vigente, lista de precios).
- **Claude Agent SDK:** runtime de agente (TypeScript y Python) con el mismo bucle que Claude Code para embeberlo en tu producto. Distinto del Anthropic SDK.
- **Claude Code:** herramienta agéntica de código (CLI, IDE, desktop, web) personalizable con CLAUDE.md, skills, subagents, hooks, MCP y permisos.
- **Claude.ai:** producto de chat de Anthropic (web, móvil, desktop) para usuarios, no constructores.
- **Corpus:** conjunto de documentos indexado de antemano sobre el que busca un sistema de retrieval; vale para referencia estable, no para estado vivo (EN: *live state*).
- **CSP delivery route:** camino del tráfico de la API (directo, Bedrock, Vertex, Foundry); determina facturación (EN: *invoice/billing*), autenticación, región y contrato; no el comportamiento del modelo.
- **Deterministic rule:** misma entrada, misma salida, siempre.
- **Eval:** conjunto de pruebas estructurado que mide si el modelo rinde lo suficiente en una tarea; permite comparar versiones, prompts o configuraciones antes de producción.
- **Extended thinking:** razonamiento en un bloque de thinking tokens antes de la respuesta final; se factura como output y añade latencia.
- **IDE:** entorno de desarrollo integrado (VS Code, PyCharm, Xcode…).
- **Live state:** datos que cambian durante la conversación o el proceso (estado de pedido, inventario, precio, hueco de agenda); exige consulta directa a la fuente de verdad.
- **MCP:** estándar abierto para conectar Claude con tools y datos externos mediante un servidor reutilizable por cualquier cliente compatible.
- **Monolithic:** todo el contexto cargado de entrada; simple en tareas cortas, se degrada en despliegues (EN: *deployment*) largos.
- **Observability:** capacidad de ver qué hace el sistema, reconstruir por qué y detectar fallos.
- **Parametric knowledge:** lo que el modelo aprendió en el entrenamiento (sus pesos), sin consulta externa.
- **Progressive:** contexto, instrucciones o capacidades cargados por etapas según hacen falta.
- **Prompt caching:** reutilizar partes frecuentes del prompt (system prompt largo, documento grande) sin reprocesarlas cada vez.
- **Retrieval:** traer información externa en el momento de la petición y dársela al modelo con la pregunta.
- **SDK:** librería por lenguaje que envuelve la API. "SDK" puede referirse al Anthropic SDK o al Agent SDK: son cosas distintas.
- **Shippable:** listo para producción (precisión, latencia, coste, fiabilidad) tras pasar evals y revisiones; no una demo del camino feliz.
- **Terminal:** interfaz de texto para dar órdenes al sistema operativo.
- **Tool use:** capacidad de Claude de llamar funciones, APIs o servicios durante una respuesta.
- **Wrapper:** código que envuelve otro para facilitar su uso o traducir interfaces.

### Key takeaways

1. **La descomposición (EN: *decomposition*) va antes que la arquitectura.** Tres cubos (Claude, sistemas, humanos) decididos por cómo se comporta el modelo en cada pieza. Saltárselo lleva a forzar a Claude a hacer trabajo que otro sistema haría más barato, o a pedirle que opere sin el contexto que una persona le daría a un compañero.
2. **Elegir patrón es elegir cuánta autonomía das.** Cinco factores (predictability, error cost, observability, latency, cost); decide la restricción (EN: *constraint*) más ajustada.
3. **Usa las reference architectures probadas** (Agent, RAG, Document processing/Evaluator-optimizer, Routing, Coding agent) antes de inventar. Combínalas solo si las partes fallan distinto. No uses retrieval como sustituto de estado vivo.
4. **Modelo: empieza en Sonnet y trata cada swap como un release** (eval set y criterio de rollback fijado antes). Contexto progresivo antes que monolítico.
5. **Elige el entry point por el trabajo, no por lo que tienes a mano**, y nombra el tradeoff en voz alta: eso te dirá más tarde cuándo cambiar.

**Fuentes que cita el módulo:** cursos de Anthropic en Skilljar: Claude 101; Claude Code 101 In Action; AI Fluency Foundations; Building with the Claude API.

**Mapa de módulos del curso:** M1 Claude Platform & Solution Design · M2 Enterprise Integration & Production · M3 Responsible AI, Safety & Risk · M4 Stakeholder Engagement, Lifecycle & Go-to-Market · M5 Team Enablement and Operational Productivity.

---

## Repaso rápido M1

**Lista de comprobación**

- [ ] Sé nombrar las 4 propiedades con su capacidad, limitación y mitigación.
- [ ] Distingo entry point, build-time interface y delivery route, y sé clasificar cada producto.
- [ ] Recuerdo las 7 primitivas y su trabajo.
- [ ] Sé descomponer (EN: *decomposition*) una petición en Claude / sistema / humano con reversibility, stakes y accountability.
- [ ] Sé elegir entre augmented LLM, workflow y agent con los 5 factores y los 4 sub-patrones de workflow.
- [ ] Conozco las 5 reference architectures y su fallo típico (sobre todo retrieval vs tool call).
- [ ] Sé elegir chunking e indexado y qué es RRF.
- [ ] Sé defender Sonnet por defecto, el gate de evals y el criterio de rollback fijado antes.
- [ ] Conozco las 4 estrategias de contexto (EN: *context strategy*) y cómo se combinan.
- [ ] Sé cómo se controla y se factura (EN: *invoice/billing*) extended thinking.
- [ ] Sé ordenar un prompt para la caché y cuándo usar Skill vs librería.
- [ ] Sé elegir entry point, interfaz y ruta, y qué descarta cada restricción (EN: *constraint*) regulatoria.

**Preguntas de repaso (respuestas al final)**

1. Un cliente quiere que Claude decida si un siniestro supera 5.000 £ para enviarlo a un senior. ¿Qué haces?
2. Un asistente responde "¿dónde está mi pedido?" con datos de un índice vectorial. ¿Qué cambias?
3. Las trazas (EN: *trace*) de tu agente muestran solo cuatro caminos distintos. ¿Qué recomiendas?
4. Un fan-out de 50 unidades informa "48 revisadas". ¿Qué control faltaba?
5. El equipo quiere pasar de Sonnet a Haiku. ¿Qué necesitas antes?
6. Tu caché nunca acierta. ¿Primera sospecha?
7. Un hospital con BAA en Bedrock recibe una propuesta de API directa con otro BAA. ¿Qué eliges y por qué?
8. ¿Qué modo de permisos de Claude Code usarías para un CI bloqueado?
9. ¿Qué error devuelve la API si el prompt supera el límite de tokens? ¿Y si la generación choca con el techo?
10. ¿Cuándo justifica MCP su coste?

**Respuestas:** 1) Mantener la regla en el sistema determinista (SQL o motor de reglas); Claude solo extrae, y con tests. 2) Tool call al servicio de pedidos; el índice queda para FAQs. 3) Router + cuatro chains (workflow). 4) Coverage check en la síntesis (devueltos = despachados) y reintento (EN: *retries*) o aviso de huecos. 5) Eval set estratificado, rúbrica y umbral (EN: *threshold*) o criterio de rollback fijado antes. 6) Contenido dinámico delante del prefijo estable. 7) Bedrock: el BAA existente cubre esa configuración (governance/control). 8) dontAsk. 9) 400 invalid_request_error (o 413 si se superan los bytes); stop reason model_context_window_exceeded. 10) Cuando la misma tool debe llegar a dos o más clientes de Claude.

---

## Términos clave ES → EN

Equivalencias de los términos en español de estos apuntes con el término en inglés que verás en el examen.

| En estos apuntes | En el examen (EN) |
|---|---|
| baja confianza | **low confidence** |
| bucle de agente | **agentic loop** |
| bucles generador-verificador | **generator-verifier loop** |
| carga progresiva de contexto | **progressive context loading** |
| casos límite | **edge cases** |
| clasificador | **classifier** |
| criterios de parada | **stopping criteria** |
| deriva | **drift** |
| descomponer | **decomposition** |
| despliegue | **deployment** |
| determinismo | **determinism** |
| dueño | **owner** |
| enrutado | **routing** |
| estado transaccional | **transactional state** |
| estado transaccional vivo | **live state** |
| estrategia de contexto | **context strategy** |
| facturación | **invoice/billing** |
| fidelidad | **faithfulness** |
| fuente de verdad | **source of truth** |
| fuentes autoritativas | **authoritative source** |
| llamada aumentada | **augmented call** |
| orquestador | **orchestrator** |
| presupuesto de latencia | **latency budget** |
| presupuesto de tokens | **token budget** |
| puerta | **gate** |
| punto de entrada | **entry point** |
| recuperación (de información) | **retrieval** |
| recuperación de errores | **error recovery** |
| reintentos | **retries** |
| residencia | **data residency** |
| restricción | **constraint** |
| reversibilidad | **reversibility** |
| revisión humana | **human review** |
| ruta de entrega | **delivery route** |
| sobreasignar | **over-assign** |
| subagentes | **subagent** |
| supuestos | **assumption** |
| síntomas | **symptom** |
| techo de coste | **cost ceiling** |
| traspaso | **handoff** |
| traza | **trace** |
| umbral | **threshold** |
| veredictos | **verdict** |
