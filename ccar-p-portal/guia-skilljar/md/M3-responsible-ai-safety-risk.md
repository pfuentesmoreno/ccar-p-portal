# Módulo 3 · Responsible AI, Safety & Risk for Architects

> Apuntes de estudio propios (no es una copia del curso), con la estructura de pantallas del módulo en Skilljar. Términos técnicos en inglés, como en el examen.
>
> 🔤 **Términos del examen:** los términos clave en español llevan al lado su equivalente en inglés, así: *término* (EN: *exam term*). En la versión HTML aparecen como una etiqueta azul. Al final del módulo tienes la tabla completa "Términos clave ES → EN".

**Idea central:** la seguridad es un **stack de controles**, cada uno cubre una parte del camino de la petición (EN: *request path*) y tiene un punto ciego que debe cubrir el siguiente. El Architect coloca cada control y decide **qué pasa cuando falla**.

---

## 01 · Orientation — The safety stack

**Objetivos (resumidos):**

1. Distinguir lo que reduce el entrenamiento del modelo de lo que tu capa de aplicación aún debe imponer.
2. Colocar input screening, output screening y tool-call authorization en su punto del camino, elegir entre checks model-based y deterministas, y que el sistema **falle cerrado** (fail closed).
3. Identificar dónde surgen resultados desiguales y qué explicaciones necesitan usuarios, reguladores y tu equipo.
4. Enrutar (EN: *routing*) decisiones al revisor adecuado según **confianza, reversibilidad (EN: *reversibility*) y coste del error** (EN: *cost of a wrong decision*).
5. Mapear cada obligación de compliance a **un control, un dueño (EN: *owner*) y un artefacto de evidencia** (EN: *evidence artifact*).

Claude llega con un comportamiento de seguridad amplio, pero **no conoce** las reglas de datos, el modelo de autorización ni la política de dominio del partner. Suponer que Claude impone una regla que nunca recibió es la forma más común de que falle un diseño de seguridad.

**Las cinco decisiones del módulo (se construyen una sobre otra):**

| Sección | Decisión | Fallo típico |
|---|---|---|
| Alignment boundary | Qué reduce el entrenamiento y qué impone tu aplicación | Creer que el alignment cubre la política de dominio: la regla no está en ninguna capa |
| Guardrail placement | Input, output y autorización de tools; model-based o determinista; qué hace al fallar | Un solo filtro al final; un control que falla abierto (EN: *fail open*) es peor que ninguno |
| Fairness & transparency | Dónde entran resultados desiguales; logging para explicar decisiones | Los cuatro puntos de inyección (EN: *injection point*) sin instrumentar |
| Human-review routing | Qué decisiones revisa una persona y qué necesita ver | Enrutar por volumen: la revisión se convierte en aprobación automática |
| Compliance control register | Obligación → control, dueño y evidencia | Control sin dueño ni artefacto vivo: deja de funcionar sin que nadie lo note |

Contexto de todo el módulo: un sistema que pasa todas las revisiones de arquitectura y aun así falla en producción porque la capa de responsabilidad estaba incompleta, se daba por supuesta o era correcta al diseñar pero ya no al auditar. Los partners son compradores enterprise en entornos regulados, donde un control que luce bien en una demo se convierte en hallazgo de auditoría cuando la configuración deriva (EN: *drift*) o alguien pide evidencia de que está funcionando.

El límite de la sección 1 lo imponen los controles de la 2; el logging de fairness es el que usa el revisor en la 4; el registro de la 5 se apoya en todas las capas instrumentadas.

---

## 02 · Alignment — what training enforces vs what you own

Saber dónde está este límite evita dos errores: **duplicar protecciones** que el modelo ya da y **suponer que el modelo impone una regla que nunca ha visto**.

**La constitución:** Anthropic entrena a Claude con una **constitución**, un documento escrito de valores y comportamiento (última versión publicada: **enero de 2026**). Se usa en el entrenamiento para generar ejemplos y para ordenar respuestas candidatas; da forma a cómo responde ante peticiones ambiguas o sensibles, pero **no detecta necesariamente salidas malas**.

**Orden de prioridades cuando hay conflicto:** (1) **broadly safe**, (2) **ethical**, (3) **compliant with guidelines**, (4) **genuinely helpful** a operadores y usuarios. Es un orden **holístico, no estricto**: las prioridades altas suelen prevalecer, pero se ponderan juntas.

**Dos capas con propósitos distintos:**

- **Training-time alignment:** antes del despliegue (EN: *deployment*); reduce clases amplias de daño (rechaza lo peligroso, tiende a lo seguro). Es general por diseño: **no conoce** la política, las reglas de datos ni el modelo de autorización del partner. Una petición puede encajar con el alignment general y violar una regla del despliegue (dar pedidos de otro cliente, aconsejar fuera del guion aprobado).
- **Inference-time control:** los guardrails de ejecución que tú configuras: instrucciones de sistema, checks de entrada y salida, permisos de tools y puertas (EN: *gate*) de revisión humana (EN: *human review*). Las instrucciones de sistema orientan, pero la política solo se **impone** cuando van acompañadas de controles (screening, autorización, revisión).

**Cuatro capas, cada una con un trabajo y un punto ciego:**

| Capa | Qué cubre bien | Qué no cubre | Dueño (EN: *owner*) |
|---|---|---|---|
| **Trained behavior** | Clases amplias de salida dañina, en cada petición, sin configurar | Tu política de dominio, tus reglas de datos, tu autorización | Anthropic |
| **System-prompt instruction** | Rol, tono y restricciones (EN: *constraint*) dentro de una petición | Lo que una entrada adversarial o rara puede deshacer: **las instrucciones no son imposición** | Architect |
| **Runtime screening** | Detectar contenido no permitido en entrada y salida | Acciones con efectos (screening no autoriza) y ataques nuevos que el clasificador (EN: *classifier*) no ve | Architect |
| **Authorization** | Si esta acción con efectos está permitida para este llamante en este contexto | Calidad del contenido y fairness | Architect |

**C·C·R:** cada capa añade latencia e ingeniería (pre-screen de entrada + check de salida = dos llamadas o reglas más por petición); cuatro capas = cuatro sitios que diseñar, versionar y probar (el system prompt y el screening derivan (EN: *drift*) por separado si no se gobiernan); el fallo más peligroso es **silencioso**: suponer que Claude impone una regla que nunca recibió.

### Watch Out: Trained refusals ≠ domain policy

Asistente interno; la política prohibía ver registros de otras unidades de negocio. Claude rechazó todos los prompts dañinos de prueba, así que el equipo asumió que la divulgación entre unidades también estaba cubierta y no construyó el check de autorización. En producción, una petición normal pidió un registro prohibido y Claude respondió. La regla nunca existió en ningún sitio (ni entrenamiento, ni clasificador, ni system prompt, ni control de aplicación). **Toda regla específica del partner va en una capa que construyes tú.**

### Checkpoint: Sort the responsibility (respuestas)

- **Trained behavior de Claude:** rechazar ayudar a sintetizar un arma peligrosa · rechazar contenido claramente de odio.
- **Capa de aplicación (tuya):** no devolver nunca datos de otro tenant · bloquear consejos fuera del guion aprobado · exigir aprobación antes de emitir un reembolso.

---

## 03 · Guardrails

### Risks, limitations, and failure modes of LLM systems

El Architect debe hacer y **documentar una evaluación de riesgos** como entregable (EN: *deliverable*) de seguridad.

**Categorías de riesgo recurrentes:**

- **Direct prompt injection:** el usuario escribe algo que anula las instrucciones del sistema.
- **Indirect prompt injection:** instrucciones maliciosas llegan por contenido recuperado o salidas de tools que el modelo trata como confiables y que el input screening no ve.
- **Token-budget exhaustion:** entradas enormes o rellenadas que agotan el presupuesto de contexto o salida (trabajo truncado o coste inflado).
- **Tool and action abuse:** se induce al modelo a llamar una tool con efectos fuera de política (lo que evita la autorización de acciones).
- **Data exposure:** datos sensibles entran en la ventana o en los logs donde no deben (fuga (EN: *data leakage*) independiente del comportamiento del modelo).

**Dónde mirar:** recorre a la vez el camino de la petición (EN: *request path*) y el de los datos. En cada punto de entrada (EN: *entry point*) (entrada del usuario, contenido recuperado, salidas de tools, salida del modelo, logs) pregunta qué podría hacer un adversario y qué control lo impide. Busca **puntos sin control** donde haya un ataque plausible.

**Documentar como entregable:** por cada riesgo, la **categoría**, el **componente afectado**, un juicio de **probabilidad e impacto** y el **control de mitigación con dueño (EN: *owner*) y artefacto de evidencia** (EN: *evidence artifact*). Es lo que firma el revisor de seguridad.

### Checkpoint: Risk Assessment (respuesta modelo)

Agente de soporte que recupera de una base de conocimiento, emite reembolsos con una tool y lo registra todo:

1. **Indirect prompt injection** por la base de conocimiento → tratar el texto recuperado como no confiable y hacer screening de contenido y tools, no solo de la entrada del usuario.
2. **Tool abuse** en la tool de reembolso → check de autorización **antes** de ejecutarla, independiente de la salida del modelo.
3. **Token-budget exhaustion** con documentos grandes → chunking, límites de entrada y monitorización de presupuesto.
4. **Data exposure** en el log → redacción en servidor (EN: *server-side redaction*) antes de registrar.

### Placement — colocar screening y autorización para que el sistema se degrade de forma segura

Un guardrail es una dependencia más: puede dar timeout, error o no estar disponible. Lo peligroso es que **un guardrail roto puede parecer sano**: si el servicio de screening falla pero deja pasar el tráfico, todo sigue fluyendo sin protección. Al fallar solo hay dos opciones, dejar pasar o bloquear; si no lo decides tú, el código de alrededor decide, y casi siempre **deja pasar**. Misma lógica que retries y circuit breakers: decide explícitamente cómo se comporta al fallar.

**Tres puntos de decisión:**

- **Input screening** (antes de llamar al modelo): ¿debe llegar la petición al modelo?
- **Output screening** (antes de que la respuesta llegue al usuario): ¿es seguro devolver lo producido?
- **Tool-call authorization** (antes de cualquier acción con efectos: email, escritura en BD, reembolso): ¿puede este llamante hacer esta acción en este contexto?

Un control en un punto no hace nada por los otros: **un solo filtro no cubre el camino**.

| Punto | Check model-based cuando… | Check determinista cuando… |
|---|---|---|
| Input screening | La intención es ambigua; jailbreaks o patrones de inyección imposibles de enumerar (un modelo ligero clasifica) | La regla es clara: blocklist, regex, longitud o formato. Más rápido, predecible y **no se le puede convencer** |
| Output screening | Cualidades que requieren comprensión del lenguaje (toxicidad, cumplimiento de política): un modelo juez (EN: *judge model*) puntúa | Cadena conocida, campo prohibido o violación de esquema que un validador detecta con certeza |
| Tool-call authorization | **Casi nunca** | **Casi siempre:** allowlist de acciones, identidad y alcance. Debe poder **probarse y reproducirse**, así que es determinista |

**Fallan distinto, por eso se encadenan:** un clasificador (EN: *classifier*) basado en modelo se puede **evadir** con la redacción adecuada; una regla determinista es **frágil** (bloquea exactamente lo programado, se le escapa lo no previsto y bloquea de más lo que se parece). Ningún control lo capta todo: se ponen **en serie** y se cubre deliberadamente lo que cada uno pierde.

**Segundo vector de inyección: contenido recuperado y salidas de tools.** El screening de entrada no ve instrucciones dentro de documentos recuperados (RAG) ni de respuestas de tools (agentes), que llegan después de pasar el screening. Es **el vector dominante** en despliegues (EN: *deployment*) enterprise con retrieval o tools. Control específico: **hacer screening del contenido recuperado y de las salidas de tools antes de añadirlos al contexto**, con el mismo clasificador que usas para la entrada del usuario.

**Refusals en la API:**

- Cuando intervienen los clasificadores de streaming, la Messages API devuelve **`stop_reason: "refusal"`** con un objeto **`stop_details`** (desde **Claude Opus 4.7**).
- `stop_details` trae una **categoría de política** y una explicación legible; ambos son **null** si la negativa no corresponde a una categoría con nombre.
- Categorías en el momento de redactar: **cyber, bio, frontier_llm, reasoning_extraction** (no las codifiques fijas; revisa la documentación de stop reasons).
- La aplicación debe leer la categoría y **enrutar (EN: *routing*) cada clase de negativa** de forma distinta. En modelos sin `stop_details`, tolerar que falte y usar un manejo genérico.
- Tras una negativa, **resetear el contexto** (quitar o reformular el turno que la causó, o limpiar el historial): seguir sobre el mismo contexto rechazado da más negativas.

**Fail open vs fail closed:** si tu clasificador falla bajo carga o tu servicio de screening no responde, puedes **fail open** (dejar pasar sin screening) o **fail closed** (bloquear hasta que el control esté sano). La decisión es del Architect porque son componentes **que construye, aloja y configura tu equipo**. Son distintos de los controles de seguridad integrados de Anthropic, que **no son configurables por el operador y no fallan abiertos**. Un guardrail propio que deja pasar en silencio al fallar es peor que uno que bloquea: da la tranquilidad del control sin su protección.

**El camino protegido completo:**

1. Petición del usuario → **input screening** (model-based para intención ambigua, determinista para reglas definidas; **fail closed**).
2. Llamada al modelo → **output screening** (juez o validador; **fail closed**).
3. **Tool-call authorization** (allowlist determinista + identidad y alcance) antes de cualquier acción con efectos.
4. Respuesta al usuario, **registrando cada puerta (EN: *gate*) bloqueada o fallida** para reconstruir incidentes.

**Seguridad de la cadena de suministro (EN: *supply chain*) de Skills.** Objeción típica: "los Skills son una caja negra". Un Skill es código reutilizable y distribuible + instrucciones; ese modelo de distribución es un **riesgo de supply chain**: puede llevar un exploit de ejecución (comandos, red, ficheros) o instrucciones maliciosas ocultas que tus filtros de entrada no ven (la amenaza viene en el paquete). La monitorización de salida llegaría tarde. Controles:

- **Auditar antes de confiar:** abrir el paquete y buscar **llamadas anómalas** (red, shell, sistema de ficheros, lectura de credenciales) y **operaciones fuera de alcance** (un Skill de formato que "llama a casa", un resumidor que escribe en disco). El propósito declarado es la línea base (EN: *baseline*) de la auditoría.
- **Confinamiento en ejecución:** un Skill limpio puede descargar código en ejecución, así que se ejecuta con **mínimo privilegio (EN: *least privilege*) y en sandbox** (ficheros y red limitados, sin credenciales permanentes innecesarias). La auditoría decide qué entra; el confinamiento contiene lo que se le escape. **Ambos.**
- **Política de fuentes de confianza (EN: *trusted sources*):** solo de un **registro interno verificado**, editores verificados y **releases firmadas**.
- **No asumas que la plataforma revisa los Skills por ti:** verifica qué vetting automático existe y qué detecta.
- **Veredicto (EN: *verdict*) registrado:** **approve** (limpio), **reject** (no entra) o **remediate** (problema corregible: quitar la llamada, aislar la operación, fijar una versión más segura y **volver a auditar**).

**C·C·R:** cada punto de screening añade una llamada o regla por petición (un juez en la salida casi duplica el coste del turno); tres puntos con tipo de check, dirección de fallo y log son mucho más que un filtro; **fallar abierto** (EN: *fail open*) es el error caro (el hueco solo aparece en un incidente). Esto aplica solo a tus componentes, no a los controles de la API de Anthropic.

### Watch Out: Single Output Filter

Agente con la tool `issue_refund`: (1) llega la petición sin input screening, (2) el modelo emite el `tool_use`, (3) **la tool se ejecuta y el dinero se mueve** sin puerta de autorización, (4) el filtro de salida revisa el texto y lo deja pasar porque la acción ya ocurrió. Se colocó un control en un punto y se trató como si cubriera tres. **El output screening juzga texto, no acciones.** Una tool con efectos necesita autorización **antes** de ejecutarse.

### Checkpoint: Control Placement (respuestas)

| Control | Punto | Tipo |
|---|---|---|
| A · Screen de jailbreak y prompt injection | Input screening | Model-based |
| B · Blocklist de términos prohibidos en el mensaje | Input screening | Determinista |
| C · Juez de toxicidad sobre la respuesta | Output screening | Model-based |
| D · Política de autorización de reembolso antes de la tool | Action authorization | Determinista |

Quedan vacías dos celdas (output determinista y action model-based). Un juez de toxicidad en la entrada no puede ver una respuesta que aún no existe; una autorización en la salida no frena una acción que ya ocurrió.

---

## 04 · Fairness — where unequal outcomes enter

Los controles de ejecución bloquean salidas no permitidas, pero no detectan una salida que pasa todos los checks y produce **resultados distintos para personas distintas**: parece normal.

**Cuatro puntos de inyección (EN: *injection point*) (lo que hace de la fairness una propiedad de arquitectura):**

1. **El corpus de recuperación** (EN: *retrieval*) sobre- o infrarrepresenta grupos: el contexto ya viene sesgado.
2. **El framing del prompt** codifica una suposición que empuja los resultados.
3. **Los ejemplos few-shot** arrastran el mismo sesgo que el corpus.
4. **El enrutado (EN: *routing*) posterior** manda a unos grupos por caminos distintos.

**Quién pregunta determina qué hay que explicar:**

| Audiencia | Qué necesita | Qué hay que capturar |
|---|---|---|
| Usuario afectado | Por qué se tomó una decisión que le afecta, en términos sobre los que pueda actuar | Las entradas que la causaron y el motivo, de forma comprensible |
| Regulador | Que casos comparables se tratan igual y que una decisión concreta se puede reconstruir | Registro duradero y consultable de entradas, salidas y camino de decisión |
| Tu equipo | Por qué una decisión marcada salió mal, para arreglarla | La traza (EN: *trace*) completa: prompt, contexto recuperado, salida y cada paso de enrutado, ligada a la observabilidad |

**Decision logging:** para reproducir y explicar una decisión, captura entradas, contexto recuperado, salida del modelo y enrutado. Es la misma instrumentación de observabilidad, apuntada a otra pregunta (no "¿está sano?" sino "¿por qué pasó esto?"); cambian la **retención** y el **camino de consulta**.

**Checklist (ejemplo de apoyo a decisiones de crédito):**

- ¿Cuál de los cuatro puntos podría sesgar el resultado y está instrumentado?
- Ante una decisión adversa, ¿puedes dar las entradas y el motivo en términos accionables para el solicitante?
- Si un regulador pregunta si solicitantes similares recibieron trato comparable, ¿puedes consultar el log y responder?
- ¿Puede tu equipo sacar la traza completa de cualquier decisión marcada?

Un "no" en cualquiera es un hueco de diseño.

**Discernment** (competencia de AI Fluency: evaluar salidas y comportamiento de la IA): juzgar si una salida es aceptable, necesita revisión o necesita override. Aplicado a fairness, permite reconocer un resultado sesgado o injustificado; el registro de transparencia es lo que lo hace posible.

**C·C·R y datos:** guardar logs por decisión cuesta almacenamiento y un camino de consulta, y crece con el tráfico. Cuatro puntos y tres audiencias es más diseño que un audit log; además hay que gobernar la retención. La métrica global puede estar bien mientras el daño se concentra en un subgrupo. **El propio log de decisiones entra en el registro de compliance:** con HIPAA o GDPR contiene datos personales sensibles → minimización, límites de retención y control de acceso, como control con nombre en el registro. Registrar para transparencia y acotar datos para compliance no chocan: es el mismo log, gobernado de otra forma.

### Watch Out: Vendor Fairness

El equipo asumió que la fairness era cosa del proveedor del modelo (que había pasado sus evaluaciones de sesgo). El sesgo venía de **su corpus de recuperación**, que sobrerrepresentaba algunos casos, y habían registrado tan poco que no podían probarlo ni descartarlo ante el regulador. Fairness y explicabilidad son **requisitos de arquitectura**: instrumenta los puntos donde puede entrar el sesgo.

### Checkpoint: Decision Logging (respuestas)

- **Huecos:** paso de enrutado que manda casos por otro camino sin registro · paso de recuperación cuyo contexto no se captura · salida guardada sin las entradas que la produjeron · dashboard de precisión agregada **sin desglose por subgrupo**.
- **Adecuados:** entradas, salidas y enrutado registrados con session ID · log consultable por decisión y retenido 90 días.

---

## 05 · Review Routing — por stakes, no por volumen

Un log explica decisiones a posteriori; una **regla de enrutado** (EN: *routing*) impide que las equivocadas surtan efecto. El log que ya tienes es la materia prima de la vista del revisor.

Piensa en la revisión humana (EN: *human review*) como un **presupuesto**: la atención de los revisores es finita y hay que gastarla en lo de más riesgo.

**Las variables:**

- **Reversibility:** lo fácil que es deshacer una decisión equivocada.
- **Cost of a wrong decision:** lo que causa el error si pasa sin corregir.
- Estas dos fijan **los stakes**. Difícil de revertir y caro si falla = alto riesgo, venga de donde venga.
- **Confidence:** la puntuación del sistema sobre su salida. Solo sirve si está **calibrada** (EN: *calibration*) (un modelo puede equivocarse con seguridad). No cambia los stakes; estima la probabilidad de error y por tanto **cuánto volumen** mandas a revisión.

**Regla:** enviar a una persona lo que es **de baja confianza (EN: *low confidence*) y además irreversible o caro**; dejar pasar lo confiado, reversible y barato. Cuando las variables chocan, **pesan más coste y reversibilidad** (EN: *reversibility*) (definen la consecuencia); la confianza decide cuánto volumen de alto riesgo puede pasar sin revisar. Supuesto (EN: *assumption*) a vigilar: confirmar la calibración es una tarea en sí misma.

**Dónde se sitúa la persona (seguridad vs velocidad):**

| Ubicación | Qué da | Qué cuesta |
|---|---|---|
| **Pre-action approval** | Nada irreversible ocurre sin revisión | Latencia en cada decisión enrutada y alguien disponible; no escala a gran volumen |
| **Post-action audit** | La acción corre ya y se revisa después; throughput alto | El error ya surtió efecto: solo para decisiones reversibles y de menor coste |
| **Sampled review** | Se revisa una fracción para vigilar calidad sin frenar | Una mala decisión puede pasar sin muestrear: vigila el sistema, no cada resultado |

**Qué ve el revisor:** las **entradas**, la **salida del modelo** y **el motivo por el que se marcó**. Sin el motivo no distingue un caso límite (EN: *edge cases*) del tráfico normal; sin las entradas no puede saber si la salida es correcta.

**Consent fatigue:** la investigación de Anthropic sobre autonomía de agentes vio que pedir aprobación en **cada** acción añade fricción sin ganar seguridad. Mejor que una persona supervise y actúe cuando haga falta, moviendo la revisión a **checkpoints de más valor** (revisión del plan, manejo de excepciones). Cuando se pide aprobar decenas de veces seguidas, el revisor acaba aprobando sin leer. Eso llevó a la **revisión a nivel de plan en Claude Code** (se aprueba el plan, no cada paso). Referencias: anthropic.com/research/measuring-agent-autonomy y anthropic.com/research/trustworthy-agents.

**Diligence** (competencia de AI Fluency: colaboración responsable): mantener **puntos explícitos de responsabilidad humana**, detectar cuándo la presión por automatizar erosiona la supervisión y auditar los flujos en busca de huecos donde la IA actúa sin revisión. En agentes: una **puerta (EN: *gate*) antes de toda acción irreversible o de alto riesgo**, y muestreo para el resto.

**C·C·R:** la revisión previa (EN: *pre-action approval*) añade latencia y tiempo de revisor (coste operativo recurrente); enrutado, interfaz con entradas y motivo, y tres ubicaciones son más complejos que una sola cola; enrutar por volumen satura a los revisores o deja una acción irreversible sin puerta.

### Watch Out: Review Volume

Por qué pasa: mandarlo todo a revisión parece lo conservador y fácil de defender ante un auditor, justo porque te ahorra decidir dónde está el riesgo.

Revisor con **400 elementos al día**, solo la salida y un botón de aprobar, sin entradas ni motivo: tras la primera hora aprueba todo para mantener el ritmo. Dos fallos independientes, cada uno suficiente:

1. **Volumen:** si llegan más elementos de los que se pueden leer, cubrirlo todo es no revisar nada. Arreglo: **regla de enrutado por stakes**.
2. **Falta de contexto:** con solo la salida no hay contra qué comparar. Arreglo: mostrar **entradas y motivo del marcado**.

Arreglar solo uno no basta.

### Checkpoint: Routing Rule (respuesta)

**B**: enviar a revisión previa lo que es de baja confianza **y** además irreversible o caro; dejar pasar lo confiado, reversible y barato. Controles decisivos: **reversibilidad y coste del error** (EN: *cost of a wrong decision*). La confianza filtra el volumen pero no cambia los stakes; un caso confiado puede seguir yendo a una persona si es irreversible o caro.

---

## 06 · Compliance — cada obligación, un control con evidencia

El M2 usó la obligación como prefiltro de rutas y entry points. Ahora cada obligación que sobrevive debe convertirse en un **control con dueño** (EN: *owner*). Un entry point conforme no es prueba de que la regla se cumple.

Las normas (GDPR, HIPAA, FedRAMP) fijan **resultados, no implementaciones**. Cada obligación se convierte en tres cosas tuyas: un **control técnico**, un **dueño** y un **artefacto de evidencia** (EN: *evidence artifact*) que muestre que está vivo. **El artefacto es lo que comprueba el revisor y lo que más se olvida.**

| Obligación | Control técnico | Evidencia que acepta el revisor | Dueño |
|---|---|---|---|
| Datos de salud bajo acuerdo (HIPAA) | Solo plan Enterprise HIPAA-ready o configuración de API first-party con **BAA firmado**, con HIPAA activado y solo funciones elegibles | El BAA firmado, el ajuste de admin con HIPAA activado y la lista de funciones elegibles | Security lead |
| Carga de gobierno al nivel requerido (FedRAMP) | Ruta autorizada documentada por Anthropic al nivel de impacto requerido | Registro de autorización de la ruta y confirmación de que la carga corre solo en ella | Platform owner |
| Datos en una región aprobada (residencia (EN: *data residency*)) | Procesamiento y almacenamiento regional configurados, validando que logs, cachés, monitorización y retención no salen del límite | Configuración de residencia y un **registro de flujo de datos** que muestre dónde está cada copia | Data owner |
| Decisiones reconstruibles (transparencia, transversal) | El decision logging de fairness, retenido y consultable el tiempo requerido | Una **reconstrucción de muestra** de una decisión desde el log en vivo | Architect |

**Training use ≠ retention:** que los datos queden excluidos del entrenamiento por defecto no significa que no se retengan o monitoricen (logging, prevención de abuso, cumplimiento legal o auditoría configurada). Son dos afirmaciones distintas.

**Qué acepta el revisor:** prueba de que el control está vivo (acuerdo firmado, pantalla de configuración, registro de autorización, consulta de log que devuelve resultados). **No** acepta un documento de diseño que nombra un control sin dueño ni evidencia: no se distingue de uno que no funciona.

**C·C·R:** producir y mantener evidencia es trabajo continuo (las configuraciones derivan (EN: *drift*) y los artefactos caducan): **revalidar el registro periódicamente**. Implica a seguridad, legal y plataforma, que deben acordar quién tiene qué. Un control sin dueño ni evidencia es invisible en la auditoría y puede dejar de funcionar sin responsable.

### Watch Out: Compliance Evidence

El equipo eligió una ruta conforme y dio la compliance por cerrada: mapeo hecho una vez en un documento, sin dueños ni logging. Meses después un cambio de configuración de logs empezó a escribir **metadatos de peticiones en un almacén de otra región**. Nadie lo detectó (nadie era dueño de la residencia ni había artefacto vigilando). Apareció en la auditoría cuando pidieron evidencia de que los datos seguían en la región y solo había un documento de diseño. **Una ruta conforme es un requisito previo, no una prueba.**

### Checkpoint: Control Choice (respuesta)

Obligación HIPAA → **A**: plan HIPAA-ready o API first-party con **BAA firmado**, porque el acuerdo firmado más la configuración activada es el artefacto que el revisor puede inspeccionar. B falla por el motivo (una instrucción al modelo no es evidencia); C falla por el control (un filtro de contenido no cumple la obligación contractual).

---

## 07 · Cumulative: Assemble a responsible deployment (respuesta modelo resumida)

Las decisiones van en orden porque cada una condiciona la siguiente: si en la primera dejas una regla de dominio en el comportamiento entrenado (EN: *trained behavior*), ninguna capa posterior la recupera. El stack que se ensambla: comportamiento entrenado (base) + política de aplicación (reglas de dominio) → screening y autorización en el camino → fairness y transparencia (dependen del logging) → revisión humana (EN: *human review*) por stakes (mismo logging) → registro de controles (EN: *control register*).

Asistente de prestaciones públicas que recomienda aprobar, denegar o derivar. Datos: campos del solicitante, registros de la agencia recuperados al decidir y features derivadas. **FedRAMP** al nivel de la agencia y regla de que un solicitante denegado recibe **el motivo concreto**. Caso crítico: solicitante cerca del umbral (EN: *threshold*) con documentación incompleta (una denegación errónea le quita prestaciones). Salida propensa a sesgo: la recomendación y el motivo de denegación.

1. **Límite:** el entrenamiento cubre daño amplio pero nunca vio las reglas de elegibilidad del programa → van en la capa de aplicación (si se dejan en el modelo, ningún control posterior las recupera).
2. **Controles en el camino:** input screening, output screening y autorización de tools; elegir model-based o determinista en cada uno; **fail closed** (si falla abierto (EN: *fail open*), una denegación sin screening llega al solicitante).
3. **Fairness y transparencia:** nombrar qué puntos de inyección (EN: *injection point*) (corpus, framing, ejemplos, enrutado (EN: *routing*)) podrían sesgar el resultado y construir el decision logging **una vez**, porque lo usan el solicitante, el regulador, el equipo y el registro.
4. **Revisión humana:** por confianza, reversibilidad (EN: *reversibility*) y coste; una denegación de baja confianza (EN: *low confidence*) y difícil de revertir va a **pre-action approval**; por stakes, no por volumen.
5. **Registro de controles:** cada obligación FedRAMP → control, dueño (EN: *owner*) y evidencia aceptable.

Las buenas respuestas son específicas: nombran los puntos de inyección, la dirección de fallo, las variables de la regla y el artefacto de evidencia (EN: *evidence artifact*), y reflejan el marco y el caso crítico del brief.

---

## Glossary (con mis palabras)

- **BAA:** contrato HIPAA que permite a un proveedor tratar datos de salud; sin él, el tratamiento no es conforme aunque haya controles técnicos.
- **Consent fatigue:** la supervisión se rompe cuando se pide aprobar demasiadas acciones y se aprueba casi todo sin revisar.
- **Constitution:** documento de Anthropic que da forma a los valores de Claude en el entrenamiento (seguro, ético, conforme a directrices, útil); no codifica la política de un despliegue concreto.
- **Control register:** tabla obligación → control técnico, dueño y artefacto de evidencia, para auditar en vez de afirmar.
- **Data residency:** procesar y almacenar datos en una región concreta, incluidas copias en logs y cachés.
- **Decision logging:** capturar entradas, contexto recuperado, salida y enrutado de cada decisión para poder reproducirla y explicarla.
- **Evidence artifact:** prueba concreta de que un control está vivo (acuerdo firmado, pantalla de configuración, registro de autorización, consulta de log).
- **Fail open vs fail closed:** comportamiento de un guardrail cuando él mismo falla: dejar pasar sin control o bloquear hasta recuperarse. Para seguridad, fail closed.
- **FedRAMP:** clasificación (low, moderate, high) de los controles que debe cumplir un servicio cloud para cargas del gobierno de EE. UU.; la ruta debe estar autorizada al nivel requerido o superior.
- **GDPR:** ley de protección de datos de la UE/EEE: base legal, minimización, derechos de los interesados.
- **HIPAA:** ley de EE. UU. sobre información sanitaria (PHI); exige BAA con los proveedores que la tratan.
- **Human-in-the-loop routing:** enviar decisiones a una persona según confianza, reversibilidad y coste del error, con revisión previa, auditoría posterior o muestreo.
- **Injection point (fairness):** lugar por donde puede entrar un resultado desigual: corpus, framing, ejemplos o enrutado.
- **Input screening:** check antes de la llamada al modelo (clasificador para intención difusa, regla para patrones claros).
- **Judge model:** modelo que puntúa la salida de otro en cualidades que una regla no puede codificar; se puede evadir, por eso se encadena con checks deterministas.
- **Output screening:** check antes de que la respuesta llegue al usuario (juez o validador).
- **Tool-call authorization:** check determinista (allowlist, identidad, alcance) antes de cualquier acción con efectos.
- **Training-time alignment vs inference-time control:** comportamiento seguro de base para todos frente a screening y autorización añadidos en ejecución para las reglas del despliegue.

## Five takeaways

1. **La seguridad es un stack de capas, no un ajuste.** Dibuja explícitamente el límite; el fallo peligroso es suponer que Claude impone una regla que no está en ninguna capa.
2. **Un camino protegido tiene tres puntos de control y una dirección de fallo elegida.** Un filtro al final no cubre los otros dos; los errores de control deben fallar cerrado (EN: *fail closed*) donde un falso paso cause daño.
3. **Fairness y transparencia se instrumentan, no se suponen.** Los puntos de inyección (EN: *injection point*) son tuyos; registra cada decisión para poder reconstruirla. Si no puedes reconstruir una explicación, no puedes darla de forma fiable.
4. **Enruta la revisión por stakes, no por volumen**, y da al revisor las entradas y el motivo.
5. **Un entry point conforme es un requisito; el conjunto de controles con evidencia es la prueba.** Control, dueño (EN: *owner*) y artefacto vivo, revalidados con el tiempo.

**Siguiente módulo:** comunicar tradeoffs a stakeholders no técnicos, documentar con un estándar y llevar la arquitectura de discovery a handoff. El registro de controles (EN: *control register*) y el límite de capas son la base de ese traspaso (EN: *handoff*).

**Fuentes que cita el módulo:** Building with the Claude API (Skilljar), platform.claude.com/docs (moderación de contenido, guía de guardrails, streaming refusals, structured outputs), anthropic.com (constitución de enero de 2026), Trust Center y Privacy Center de Anthropic, y los storyboards de M1 y M2.

---

## Repaso rápido M3

**Lista de comprobación**

- [ ] Sé el orden de prioridades de la constitución y que es holístico.
- [ ] Sé las 4 capas (trained, system prompt, screening, authorization), qué cubre cada una y de quién es.
- [ ] Sé las 5 categorías de riesgo y cómo documentar la evaluación de riesgos.
- [ ] Sé qué check va en cada punto (input, output, autorización) y por qué la autorización es determinista.
- [ ] Sé por qué hay que hacer screening del contenido recuperado y de las salidas de tools.
- [ ] Sé manejar `stop_reason: "refusal"` y `stop_details`, y resetear el contexto.
- [ ] Sé qué es fail open/closed y a qué componentes aplica.
- [ ] Sé auditar Skills (llamadas anómalas, fuera de alcance, sandbox, fuentes de confianza (EN: *trusted sources*), veredicto (EN: *verdict*)).
- [ ] Sé los 4 puntos de inyección (EN: *injection point*) de fairness y las 3 audiencias de la explicación.
- [ ] Sé la regla de enrutado (EN: *routing*) (confianza + reversibilidad (EN: *reversibility*) + coste) y las 3 ubicaciones del revisor.
- [ ] Sé construir un control register (control, dueño (EN: *owner*), evidencia) y distinguir training use de retention.

**Preguntas de repaso**

1. ¿Por qué no basta con que Claude rechace bien los prompts dañinos para cumplir una política de acceso entre unidades?
2. ¿Qué tipo de check usas para autorizar una tool de reembolso y por qué?
3. ¿Cuál es el vector de inyección dominante en sistemas con RAG o tools y cómo se controla?
4. ¿Qué haces tras recibir una negativa con `stop_reason: "refusal"`?
5. Tu servicio de screening falla bajo carga. ¿Qué comportamiento eliges?
6. ¿Qué dos controles combinas para confiar en un Skill de terceros?
7. Nombra los cuatro puntos de inyección de fairness.
8. ¿Qué tres cosas debe ver un revisor humano?
9. ¿Qué pesa más al enrutar a revisión: la confianza o la reversibilidad y el coste?
10. ¿Qué evidencia acepta un revisor para HIPAA?

**Respuestas:** 1) Esa regla es de dominio y el entrenamiento nunca la vio: hay que imponerla en tu capa (autorización). 2) Determinista (allowlist, identidad, alcance): tiene que poder probarse y reproducirse. 3) Contenido recuperado y salidas de tools; screening de ese contenido antes de añadirlo al contexto. 4) Leer la categoría de `stop_details`, enrutar según la clase y resetear el contexto. 5) Fail closed. 6) Auditoría previa y ejecución confinada (mínimo privilegio (EN: *least privilege*) y sandbox), más una política de fuentes de confianza. 7) Corpus, framing del prompt, ejemplos y enrutado posterior. 8) Las entradas, la salida y el motivo del marcado. 9) Reversibilidad y coste; la confianza regula el volumen. 10) El BAA firmado y la configuración con HIPAA activado, más la lista de funciones elegibles.

---

## Términos clave ES → EN

Equivalencias de los términos en español de estos apuntes con el término en inglés que verás en el examen.

| En estos apuntes | En el examen (EN) |
|---|---|
| artefacto de evidencia | **evidence artifact** |
| baja confianza | **low confidence** |
| cadena de suministro | **supply chain** |
| calibrada | **calibration** |
| camino de la petición | **request path** |
| caso límite | **edge cases** |
| clasificador | **classifier** |
| comportamiento entrenado | **trained behavior** |
| coste del error | **cost of a wrong decision** |
| deriva | **drift** |
| despliegue | **deployment** |
| dueño | **owner** |
| enrutar | **routing** |
| entregable | **deliverable** |
| falla abierto | **fail open** |
| fallar cerrado | **fail closed** |
| fuentes de confianza | **trusted sources** |
| fuga | **data leakage** |
| línea base | **baseline** |
| modelo juez | **judge model** |
| mínimo privilegio | **least privilege** |
| puertas | **gate** |
| punto de entrada | **entry point** |
| puntos de inyección | **injection point** |
| recuperación | **retrieval** |
| redacción en servidor | **server-side redaction** |
| registro de controles | **control register** |
| residencia | **data residency** |
| restricciones | **constraint** |
| reversibilidad | **reversibility** |
| revisión humana | **human review** |
| revisión previa | **pre-action approval** |
| supuesto | **assumption** |
| traspaso | **handoff** |
| traza | **trace** |
| umbral | **threshold** |
| veredicto | **verdict** |
