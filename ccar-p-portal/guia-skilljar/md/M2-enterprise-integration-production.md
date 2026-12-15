# Módulo 2 · Enterprise Integration & Production

> Apuntes de estudio propios (no es una copia del curso), con la estructura de pantallas del módulo en Skilljar. Términos técnicos en inglés, como en el examen.
>
> 🔤 **Términos del examen:** los términos clave en español llevan al lado su equivalente en inglés, así: *término* (EN: *exam term*). En la versión HTML aparecen como una etiqueta azul. Al final del módulo tienes la tabla completa "Términos clave ES → EN".

**Idea central:** lo que separa un prototipo de un sistema en producción es tener **antes de construir** una puerta (EN: *gate*) de calidad (evals), un modelo de coste y fiabilidad, un marco de viabilidad (EN: *feasibility*), una integración que supere la revisión de seguridad y un método de experimentación que diga si los cambios funcionan.

---

## 01 · Orientation

**Objetivos (resumidos):**

1. Definir criterios de éxito y un eval suite **antes de la primera línea de código de producción**, distinguiendo evals model-based y code-based, eligiendo etapas del workflow de evaluación y usando evals como puerta (EN: *gate*) de cualquier cambio.
2. Recorrer el checklist POC → producción: coste y latencia contra presupuesto, patrones de fiabilidad (retries, fallbacks, circuit breakers), modos de fallo (EN: *failure mode*) por arquitectura y su mitigación, incluido cómo hacer fiable un agente.
3. Dimensionar (EN: *sizing*) un caso de uso (volumen de llamadas, tokens, coste), evaluar viabilidad (EN: *feasibility*) técnica con las cuatro propiedades y convertir un problema de negocio en una arquitectura acotada con **condiciones de contorno** (EN: *boundary condition*) explícitas.
4. Diseñar un despliegue (EN: *deployment*) enterprise: compliance (regulación, BAA, residencia (EN: *data residency*)), identidad (SSO/OAuth), autorización, datos y observabilidad; poner el punto de integración correcto (API, SDK, MCP, Claude Code) en cada sitio.
5. Planificar e interpretar un A/B test: hipótesis, métricas, tamaño de muestra (EN: *sample size*) y lectura sin exagerar.

Asume base sólida en sistemas y el Módulo 1.

---

## 02 · Evals — Evals as acceptance criteria

**Por qué primero las evals:** escribir el eval suite antes del código obliga a:

1. Expresar el éxito en términos medibles.
2. Sacar a la luz supuestos (EN: *assumption*) de diseño cuando cambiarlos aún es barato.
3. Tener una puerta (EN: *gate*) que diga si un swap de modelo, un cambio de prompt o una nueva estrategia de retrieval mejoró el sistema.

Si no puedes escribir una eval para un comportamiento, no tienes forma fiable de saber si está presente, y ningún cambio es verificable.

**Workflow de evaluación (cada etapa produce un artefacto para la siguiente):**

| Etapa | Qué pasa | Salida |
|---|---|---|
| 1. Define the task | Comportamiento concreto y medible + el prompt de prueba; una definición vaga da una eval vaga | Especificación con prompt y criterios de aprobado |
| 2. Build the golden dataset | Entradas representativas, incluidos casos límite (EN: *edge cases*) y contraejemplos | Dataset etiquetado con salidas esperadas |
| 3. Run automated checks | Comparar salida con lo esperado; rápido y barato, para lo inequívoco (formato, esquema, consultas contra datos autoritativos (EN: *authoritative source*)) | Pass/fail por ítem |
| 4. Score with a judge | Para lo que requiere interpretación (tono, razonamiento, casos límite), un modelo juez (EN: *judge model*) a escala | Nota por ítem con razonamiento |
| 5. Interpret and act | Agregado y desglose; una subida de media que degrada casos límite o adversariales no es mejora | Nota global y por categoría |

**Tipos de eval:**

| Tipo | Cómo | Cuándo | Coste | Limitación |
|---|---|---|---|---|
| **Code-based** | Función: esquema, regex, JSON parse, longitud, comparación con dato autoritativo | Comportamiento inequívoco | Muy bajo (ms, sin llamada a la API) | No evalúa tono, utilidad, razonamiento ni adecuación |
| **Model-based** | Un juez recibe prompt, salida y rúbrica; devuelve nota y razonamiento. El prompt del juez hay que diseñarlo y probarlo | Calidad, seguimiento de instrucciones, razonamiento, seguridad, entradas ambiguas | Medio-alto (una llamada por ítem) | Inconsistente en casos frontera; sin razonamiento junto a la nota es difícil detectarlo |
| **Human review** | Una persona puntúa con rúbrica o anotaciones | Alto riesgo o comportamientos nuevos; también para **calibrar** (EN: *calibration*) evals model-based | Alto | Lento, caro, solo por muestreo; las personas también son inconsistentes |

**Grading ladder (sube solo si hace falta):**

1. **Code-based** siempre que se pueda (determinista, barato, no deriva (EN: *drift*)).
2. **LLM-as-judge** cuando hace falta interpretación, con rigor: rúbricas detalladas, **veredictos acotados** (EN: *constrained verdicts*) (pocas etiquetas fijas, no notas libres), **calibración con ejemplos etiquetados por humanos** y **un modelo juez distinto** del evaluado (evita la autopreferencia (EN: *self-preference*)).
3. **Human grading** como último recurso.

**Calibración del juez:** el juez también se equivoca. Antes de fiarte, pásalo por salidas etiquetadas por humanos y comprueba que coincide lo suficiente. Un juez sin calibrar es **peor que no tener nota automática**, porque parece fiable.

**Volumen antes que perfección:** muchos casos autoevaluables ganan a unos pocos evaluados a mano: más cobertura barata detecta más regresiones y se puede ejecutar en cada cambio.

**De requisito de negocio a umbral (EN: *threshold*) medible** (ejemplo "resumir siniestros con precisión"):

1. **Comportamiento concreto:** extraer nombre del reclamante, número de siniestro, fecha del incidente e importe.
2. **Umbral:** p. ej. 100 % en campos estructurados (EN: *structured fields*), < 2 % de alucinación (EN: *hallucination*), 99,5 % dentro de esquema. **Los números salen del requisito de negocio**, no de lo que logró el primer prototipo (guía en platform.claude.com/docs/en/test-and-evaluate/develop-tests).
3. **Modos de fallo (EN: *failure mode*):** número de siniestro inventado, fecha ausente, valor de otro siniestro. Cada uno es una categoría del dataset.
4. **Entradas adversariales (EN: *adversarial inputs*):** campos ausentes, partes manuscritas, formatos raros. Con solo entradas limpias, la nota no predice producción.

**Evals como puerta de cambio:** todo cambio (modelo, prompt, estrategia de contexto (EN: *context strategy*), retrieval) pasa por el eval suite en desarrollo antes de producción.

**Multi-turn evals:** categoría aparte. Puntúan una conversación entera: si mantiene el contexto, si responde a seguimientos sin inventar lo no dicho y si la calidad aguanta al alargarse. Necesitan **su propio golden dataset** de transcripciones completas (seguimientos, cambios de tema, longitudes reales).

**Caso:** un equipo cambió el prompt de resumen sin actualizar las evals; todo pasaba y a los dos días las frases legales multicláusula salían truncadas. El eval set era anterior al cambio. **Mantén el eval set al día con el sistema que mide.**

**C·C·R:** cada eval model-based es una llamada, pero el riesgo mayor es **evaluar de menos**; dimensiona por confianza y trata el coste como secundario. La infraestructura de evals es un sistema paralelo a mantener (dataset, prompts del juez, umbrales). Referencia: Claude Cookbooks, `misc/building_evals.ipynb`. **El momento de mayor riesgo es tener evals desactualizadas**: dan falsa confianza.

### Watch Out: Eval Mismatch

Por qué pasa: si la demo funciona parece "suficiente", pero un equipo solo prueba las entradas que se le ocurren; producción trae el resto.

Asistente de revisión de contratos probado a mano con diez contratos conocidos; dos semanas después falla con contratos de estructura de obligaciones no estándar (extraía del apartado equivocado).

- El eval set existía, pero se construyó con esos diez contratos: **no representativo**.
- Tras cambiar el prompt, el golden dataset seguía con las salidas esperadas antiguas: **no actualizado**.
- Los spot-checks manuales se usaron como sustituto de evals: confirman entradas concretas, no el comportamiento en entradas desconocidas.

Ambos problemas son invisibles hasta producción: el sistema parecía sano porque solo se probaba con entradas para las que ya estaba optimizado.

### Checkpoint: Sort the eval types (respuestas)

- **Code-based:** JSON válido según esquema · longitud < 500 tokens · número de siniestro igual al del documento fuente · presencia de todas las secciones obligatorias.
- **Model-based:** solidez del razonamiento en un análisis complejo · manejo de una queja emocional · si el resumen recoge lo más importante · tono profesional adecuado a la marca.

Criterio: lo estructural o comparable con un valor conocido → código; lo que exige juicio → modelo.

---

## 03 · POC to Prod — cost, latency, reliability

El eval suite dice si se comporta bien, no si es asequible al volumen real. El hueco POC → producción tiene cuatro dimensiones invisibles en una demo: **coste, latencia, fiabilidad y modos de fallo** (EN: *failure mode*). Además, el POC debe medir ya **la métrica de negocio** que el sistema pretende mejorar: un coste dentro de presupuesto en un sistema que no mueve la métrica es un despliegue (EN: *deployment*) fallido.

| Dimensión | Por qué no se ve en la demo | Cómo falla |
|---|---|---|
| Cost | 10–50 peticiones/día dan una factura (EN: *invoice/billing*) despreciable | La factura supera el presupuesto aprobado; renegociar arquitectura tras desplegar |
| Latency | Una petición cada vez; p95 con concurrencia es otro número | Incumplimiento (EN: *breach*) de SLA y abandono |
| Reliability | Sin retries, fallback ni circuit breaker; el desarrollador refresca | Un fallo transitorio tumba todo el flujo en vez de degradarse |
| Failure modes | Solo entradas esperadas | Degradación silenciosa, salidas inventadas en casos límite (EN: *edge cases*), caída total en una clase no probada |

**Modelo de coste y latencia antes de cerrar la arquitectura.** Tres entradas: volumen de llamadas, presupuesto de tokens (EN: *token budget*) por petición (entrada + salida esperada) y tier de modelo.

- **Distribución de tokens (EN: *token distribution*) sesgada:** la mayoría de peticiones son cortas, pero una cola de peticiones largas consume una parte desproporcionada. Modelar con la media puede **subestimar el coste 2–3×**.
- **Latencia:** diseña con **p95** (el 95 % termina por debajo), no con la mediana; los incumplimientos los causa la cola lenta.
- **Prompt caching:** la palanca más eficaz de coste y latencia con system prompt largo y estable; conserva el prefijo procesado. El ahorro escala con la longitud del prefijo y su reutilización (p. ej., si la lectura de caché cuesta el 10 % de la tarifa de entrada). Riesgo: **ventana de consistencia** si el contenido cacheado debería reflejar estado vivo (EN: *live state*). Se guarda el prefijo del prompt. Tarifas actuales en platform.claude.com/docs/en/about-claude/pricing.

**Controles de fiabilidad (cada uno en su capa):**

| Control | Qué hace | Dónde va |
|---|---|---|
| **Exponential backoff** | Reintenta errores transitorios (429 rate limit, timeout, 5xx) con esperas crecientes; fija máximo de intentos y espera total según tolerancia | Cerca de la llamada a la API |
| **Fallback chains** | Si el modelo o endpoint principal no está, enruta a otro tier o a respuesta cacheada sin mostrar error; probar el fallback en el eval suite | Capa de orquestación (EN: *orchestration layer*) |
| **Circuit breakers** | Mide la tasa de error de una dependencia y, al superar un umbral (EN: *threshold*), falla inmediatamente en vez de esperar timeouts | Frontera de servicio (EN: *service boundary*) |

Ponerlos en la capa equivocada protege la parte equivocada.

**Modos de fallo por arquitectura** (los agentes hacen lo que una llamada no puede: usar tools, observar, replanificar; Claude Code es el ejemplo en producción):

| Arquitectura | Qué se rompe primero | Mitigación |
|---|---|---|
| **Agent** | Uso de tools sin límite y contexto creciente; coste y latencia invisibles hasta que una petición rompe el techo | Presupuesto de tokens por turno, máximo de tool calls, criterios de parada (EN: *stopping criteria*) explícitos, mínimo de tools; **evaluar el comportamiento de parada**, no solo la calidad |
| **RAG** | Deriva (EN: *drift*) de la calidad de recuperación (EN: *retrieval*) (documentos añadidos/quitados sin reindexar, consulta y representación desalineadas, refresco que deja obsoletas consultas de estado vivo) | Recuperación dentro del eval loop; monitorizar precision y recall de recuperación como métricas de sistema; separar consultas de estado vivo y de conocimiento estático |
| **Document processing pipeline (Evaluator-optimizer)** | Sin camino de excepción para extracciones de baja confianza (EN: *low confidence*) | Puntuación de confianza (EN: *confidence score*) en la extracción; baja confianza → cola de revisión (EN: *review queue*) humana; casos difíciles en el eval set |
| **Orchestrator-workers** | Fronteras de fallo difusas, trazas (EN: *trace*) fragmentadas, subagente (EN: *subagent*) perdido en silencio | Fronteras recuperables (subagente: reintentar o avisar) vs irrecuperables (orquestador (EN: *orchestrator*)); trace ID común; reconciliar cobertura en la síntesis |

**Model version pinning** (disciplina operativa, para toda arquitectura): fija la versión en configuración, vigila la página de deprecaciones (platform.claude.com/docs/en/about-claude/model-deprecations) y ten un **runbook de actualización de versión**.

**C·C·R:** no asumas que el coste del POC se parece al de producción; retries, fallbacks y circuit breakers son mucho más difíciles de añadir después; sin fallback ni circuit breaker hay un único punto de fallo (el endpoint principal).

### Watch Out: Demo Cost Profile

Revisión a 60 días de un sistema de triaje documental:

1. Usar costes brutos de una demo de 10–50 peticiones/día sin extrapolar al volumen real con márgenes de error.
2. Suponer distribución uniforme de tokens: los documentos largos de la cola consumían **el 80 % del gasto**.
3. Un **529** en hora punta el tercer día tumbó todo: no había fallback porque nunca se probó qué pasa si la llamada falla.

Raíz común: tratar el POC como modelo de coste y fiabilidad. Un POC responde "¿puede hacerlo?", no "¿cuánto cuesta a escala?" ni "¿qué pasa si falla una dependencia?".

### Checkpoint: Cost & reliability calculator (respuesta)

La calculadora solo muestra cifras (modelo, caching, `max_tokens`, multiplicador de volumen) y no puntúa; el objetivo es cumplir **a la vez** techo de coste (EN: *cost ceiling*) y p95. Cifras representativas: confirmar tarifas vigentes.

Escenario: 50.000 peticiones/mes, system prompt estable de 5.000 tokens, entrada media 300, salida media 400, techo 800 $/mes, p95 ≤ 3 s. Respuesta: **B, activar prompt caching**, porque el prefijo de 5.000 tokens se lee en las 50.000 llamadas y es el principal motor del coste de entrada. Con caché, Haiku o Sonnet cumplen ambos objetivos. A (Opus) rompe el techo; C (subir `max_tokens`) empeora coste y latencia.

---

## 04 · Sizing — Use-case sizing and feasibility

Producción exige calidad de salida (evals) **y** fiabilidad del sistema (controles de arquitectura). El dimensionado (EN: *sizing*) dice si un problema concreto puede alcanzar ese listón. Tres veredictos (EN: *verdict*): **feasible as scoped**, **feasible with constraints**, **not feasible**.

**Cómo dimensionar (cuatro entradas: volumen, tokens por petición, tier y sensibilidad).** El modelo de coste no tiene que ser preciso, pero sí lo bastante exacto para validar la arquitectura contra el presupuesto y sacar a la luz los supuestos (EN: *assumption*) de distribución de tokens (EN: *token distribution*) antes de formalizarlos:

1. **Volumen de llamadas:** del requisito de negocio y del dueño de negocio (EN: *business owner*), no de la intuición ni de un dataset de muestra (1.000 conversaciones/día = 1.000 llamadas + continuaciones multiturno).
2. **Presupuesto de tokens (EN: *token budget*):** entrada (system prompt, contexto recuperado, mensaje) + salida. Modela **la distribución**, no la media. Caching: requiere marcadores **`cache_control`** explícitos; la **escritura en caché cuesta más** que la entrada normal; el **TTL por defecto es 5 minutos**, así que con peticiones menos frecuentes no habrá ahorro consistente.
3. **Coste mensual:** volumen × tokens de entrada × tarifa de entrada, más volumen × tokens de salida × tarifa de salida (tarifas distintas); tokens cacheados a tarifa de lectura de caché. Si supera el techo, la arquitectura cambia antes de escribir código. **Batch API** (p. ej., 50 % de descuento y hasta 100.000 peticiones por lote (EN: *batch*)) como alternativa si el SLA permite asíncrono; en cargas reguladas, verificar que el batch está cubierto por el BAA.
4. **Análisis de sensibilidad (EN: *sensitivity analysis*):** ¿qué pasa si se dobla el volumen o la distribución se desplaza a la cola? Indica cuán frágil es el modelo.

**Cómo acotar (scoping) en cuatro pasos:**

1. **Requisito → lista de capacidades** separadas ("procesar siniestros" es un objetivo; las capacidades son extraer, consultar cobertura, enrutar (EN: *routing*), redactar).
2. **Capacidades → boceto de arquitectura** (decomposition del M1: Claude, sistema o humano).
3. **Boceto → condiciones de contorno (EN: *boundary condition*):** cuándo funciona y cuándo no (p. ej. hasta 20 páginas). **Viabilidad (EN: *feasibility*) = veredicto + restricciones (EN: *constraint*) que lo hacen cierto.**
4. **Condiciones → alcance en el SOW**, para que equipo y negocio sepan qué está dentro y fuera.

**Viabilidad técnica con las cuatro propiedades:**

| Propiedad | Pregunta de viabilidad | Dónde compensa el diseño |
|---|---|---|
| Next-token prediction | ¿Generación probabilística o precisión en valores concretos? Valores autoritativos (EN: *authoritative source*) (cuentas, fechas de póliza, importes) hay que verificarlos | Generator-verifier, evals code-based sobre valores extraídos, tool calls para datos cuantitativos |
| Knowledge | ¿Depende de información rara, discutida, reciente o de dominio? Entonces hay que meterla en el contexto | RAG para conocimiento estable, tool calls para estado vivo (EN: *live state*), señalar incertidumbre |
| Working memory | ¿Caben las entradas o en conjunto superan la ventana? (documentos largos, multidocumento, conversaciones largas) | Chunking, carga progresiva (EN: *progressive context loading*), resúmenes entre turnos, pipeline para entradas que superan el límite |
| Steerability | ¿Instrucciones concretas y verificables? | System prompts con esquema de salida, structured outputs, code execution, evaluator-optimizer |

**Veredictos:**

| Veredicto | Significa | Qué documentar |
|---|---|---|
| **Feasible as scoped** | Las propiedades favorecen a Claude, coste dentro del techo, p95 dentro del SLA, ningún control compensatorio cambia la arquitectura | Los supuestos (si cambian, pasa a "with constraints") |
| **Feasible with constraints** | Funciona bajo condiciones que hay que imponer (longitud máxima, refresco del índice, puerta (EN: *gate*) humana por umbral (EN: *threshold*) de confianza). Las restricciones **son** arquitectura | Cada restricción y el modo de fallo (EN: *failure mode*) si se viola |
| **Not feasible** | Una limitación no se puede compensar dentro de alcance y presupuesto, o el coste supera el techo sin arreglo posible. Es un acierto que evita un fallo más caro | Qué restricción descalifica y por qué; si una reducción de alcance cambia el veredicto, presentarla como opción |

**Valor de negocio y ROI.** La viabilidad dice "se puede"; el ROI dice "merece la pena", en las unidades del dueño (EN: *owner*) de negocio (horas ahorradas, errores, tiempo de ciclo, ingresos protegidos).

**Cinco pilares del business case:** **efficiency** (lo mismo más rápido o barato), **transformation** (algo antes inviable), **productivity** (más output por persona), **solution cost** (coste de ejecución) y **performance SLAs** (niveles de servicio). Asocia cada afirmación de ROI a su pilar.

Mecanismo: **estado base** (EN: *baseline state*) vs **estado proyectado** (EN: *projected state*) en la misma unidad; valor = diferencia − coste de ejecución (que sale del modelo de sizing).

1. **Línea base (EN: *baseline*) en unidad de negocio**, con datos operativos del dueño (horas de analista por siniestro, días hasta resolución). Una base intuitiva no la acepta finanzas.
2. **Estado posterior en la misma unidad**, incluyendo el coste de la revisión humana (EN: *human review*) si el diseño la exige (reduce trabajo, no lo elimina).
3. **Restar el coste recurrente** del modelo de sizing (el coste de construcción va aparte, en el payback). Así un cambio de tokens o tier actualiza coste y valor a la vez.
4. **Payback period y sensibilidad:** tiempo hasta que la ganancia acumulada cubre construcción y operación, y cómo se mueve si fallan los supuestos de volumen o ganancia por tarea.

Salida: una breve **value statement** que viaja con el veredicto de viabilidad al SOW.

| Error de ROI | Por qué pasa y dónde aparece |
|---|---|
| Línea base estimada, no medida | Sin datos limpios se rellena con intuición; aflora cuando finanzas pide la fuente y hay que rehacer el caso |
| Se proyecta automatización total aunque el diseño exige revisión humana | Aflora en el primer periodo operativo, cuando las horas no bajan lo prometido |
| Coste de ejecución con la media y no con la distribución | Subestima el coste y sobreestima el valor; sobre todo con entradas de cola pesada |

**C·C·R:** dimensionar con medias subestima el coste; saltarse una propiedad deja fuera una restricción (**working memory es la más olvidada**: no aparece con entradas pequeñas en desarrollo); un veredicto "with constraints" no documentado se vuelve inviable cuando se violan las restricciones.

### Watch Out: Scoping Call

Se confirmó la viabilidad ("podemos, seis semanas") antes de preguntar restricciones. A las dos semanas: **800 contratos/día**, algunos de **300 páginas**, resultados en **< 30 s**.

- Que un contrato largo quepa depende del tier: con ventana de **1M tokens** cabe sin chunking; con **200k** puede requerir chunking para los más largos. La capacidad de ventana es parte de la decisión de tier.
- 800/día es una petición cada ~108 s: el procesamiento secuencial es viable; el volumen presiona el **coste**, no la latencia. La latencia la marcan complejidad, tamaño de modelo y longitud de salida.
- Confirmar capacidad es el primer paso necesario, pero aquí fue el último. Volumen, latencia y tamaño de entrada son **entradas** del veredicto.

### Checkpoint: Feasibility (respuestas)

| Escenario | Respuesta | Clave |
|---|---|---|
| 1 · Resúmenes de informes de 10–40 páginas, 50/semana, 24 h, 500 $/mes | **B · Feasible as scoped** | Cabe en ventana; volumen, latencia y coste holgados en Sonnet; ninguna propiedad descalifica |
| 2 · 5.000 emails/día de transportistas, extraer motivos y ETA y escribir en el sistema de pedidos, < 10 s, 1.000 $/mes | **C · Feasible with constraints** | Restricción clave: precisión de extracción en una **escritura transaccional** (EN: *transactional write*) → eval code-based de extracción + puerta humana en baja confianza (EN: *low confidence*) antes de escribir (A es parcialmente cierta en volumen pero no ve esto) |
| 3 · Recomendaciones de trading en tiempo real en < 2 s | **A · Not feasible as described** | Hueco de conocimiento de estado vivo: hace falta tool call a un feed en tiempo real y validar que el round trip cabe en 2 s antes de dar veredicto |

---

## 05 · Integration — identity, auth, data, observability

**Selección del punto de integración** (la compliance descarta opciones primero):

| Entry point | Úsalo cuando | Contrapartida |
|---|---|---|
| **Direct API** | Control total sobre peticiones, respuestas y errores | Construyes y mantienes retries, streaming, orquestación de tools y errores |
| **SDK (Python/TypeScript)** | Capa de conveniencia con tipos, sin ceder el diseño; la orquestación sigue siendo tuya | Menos control fino; una subida de versión del SDK puede cambiar comportamiento (revisar antes de desplegar) |
| **Claude Code** | El usuario principal es desarrollador y la tarea es de código | **No** sirve como backend de un producto embebido, multiusuario o de cara al cliente (para eso API, SDK o Agent SDK) |
| **Agent SDK** | Claude actuando en varios turnos dentro de tu producto, con tu app controlando el flujo; bucle gestionado (iteración, tools, terminación), Python y TypeScript | No es para una petición/respuesta; cedes control de cada iteración (si necesitas lógica propia entre turnos, bucle propio sobre la API) |
| **MCP** | Conectar Claude a tools o servicios internos de forma estándar, separando integración y orquestación | Añade una capa de protocolo: depurar tool calls es más complejo que llamadas a funciones directas |

**Matriz restricción (EN: *constraint*) → integración** (no es asesoramiento legal; trabajar con el equipo legal):

| Restricción | Dónde corre (ruta) | Cómo conecta | En quién confía (identidad) | Datos | Logs |
|---|---|---|---|---|---|
| **Privilegio abogado-cliente*** | API tras la app del despacho y un gateway aprobado que registra todo | El gateway guarda la API key, controla accesos y produce un log propiedad del despacho | SSO; identidad y permisos asignados por el servidor, no declarables por el usuario | Todo el contenido privilegiado pasa por el gateway (registro oficial) | Cada petición y respuesta en el gateway, retención según la política del despacho |
| **HIPAA (PHI)** | Configuración cubierta por **BAA**: API de Claude con BAA firmado con Anthropic, AWS Bedrock o Google Vertex AI; el BAA debe cubrir **esa configuración concreta** | Mediada por el proveedor cloud | Autenticación del partner; acceso a PHI al **mínimo necesario** | PHI reducida a lo imprescindible antes de la llamada; IDs de referencia en vez de campos completos | Petición, versión de modelo, identidad y alcance de datos, retenidos según HIPAA |
| **GDPR y residencia** (EN: *data residency*) | Ejecución confinada a una región: ruta cloud (Bedrock o Vertex) o API directa con el parámetro **`inference_geo`** (hoy admite **"us"** y **"global"**; **no permite fijar UE**). GDPR no exige residencia en la UE (las transferencias son lícitas con mecanismo válido), pero si hay requisito de residencia UE, usar ruta cloud. DPA con Anthropic si es API directa; heredado del contrato cloud si es ruta CSP. Foundry: residencia UE "Coming 2026" sin fecha confirmada, verificar | Región bloqueada en la capa de integración y comprobada en cada petición | Usuarios verificados en la región aprobada | Datos personales solo en la región; transferencias solo con base legal documentada | Quién accedió, base legal y cuándo se borrará |
| **FedRAMP / gobierno** | Configuración autorizada al nivel requerido: **Claude for Government, Bedrock GovCloud, Vertex Assured Workloads**. **Claude Enterprise en la API directa no está autorizado FedRAMP** | Limitada a la nube y configuración autorizadas | IdP aprobado por la agencia; roles y políticas de la agencia | Según clasificación de la agencia; CUI dentro del límite autorizado | Según monitorización continua de la agencia |
| **Política interna de residencia** | El proveedor cloud ya aprobado (lo que haya autorizado el CIO) | Limitada por lo que aprobó procurement | SSO estándar del partner | Esquema de clasificación existente; Claude hereda los controles | En la infraestructura de logs existente |

\* La preservación del privilegio depende también de términos contractuales, retención y políticas internas.

Orden de trabajo: identificar la norma → ver qué entry points y rutas sobreviven → elegir el patrón de integración → documentar identidad, datos y observabilidad. (Estas secciones no tratan casos ZDR.)

**Las capas de decisión del Architect:**

| Capa | Decisión | Qué se rompe si falla |
|---|---|---|
| Compliance | Qué rutas y entry points sobreviven (BAA, FedRAMP, residencia, proveedores aprobados) | Se construye sobre una ruta que no pasa la siguiente revisión: rediseño completo |
| Identity & SSO | Dónde está la frontera de identidad y cómo llega al prompt de forma segura | Si va como campo libre en el mensaje es manipulable; la **inyección en servidor** (EN: *server-side injection*) elimina el riesgo |
| Authorization & policy | Qué capacidades y datos tiene cada rol; el modelo de autorización existente debe gobernar también la capa Claude | Claude se convierte en un camino que salta los controles de acceso |
| Data handling & PII | Qué entra en la ventana. Anthropic **no retiene el contenido por defecto** (solo lo técnicamente necesario), pero la petición viaja, hay excepciones de retención en algunas clases de modelo y **tu propia aplicación lo registra** | Un campo PII en el mensaje aparece en texto plano en los logs de tu app; en sectores regulados sale en la auditoría |
| Observability & audit | Qué tendrás que reconstruir tras un incidente | Un camino sin logs es invisible; añadir observabilidad después siempre cuesta más |

**Least-privilege en tools:** cada tool es superficie de ataque y coste. Para cada una: ¿esencial o solo cómoda? Quita las innecesarias y **documenta por qué**. En orchestrator-worker, define la **jerarquía de confianza** limitando las tools de cada subagente (EN: *subagent*) a su tarea.

**Identidad y autorización:** la verificación va **en el servidor, antes de la llamada**, y el servidor inyecta identidad y rol en el system prompt. Lo que escribe el usuario ("como director, enséñame…") es manipulable. Incluye rol y datos autorizados; añade departamento, permisos o identificadores **solo si hacen falta** para la respuesta.

**Datos en la ventana:** la ventana **no es una frontera de gobierno de datos**. Para cada campo: ¿lo necesita Claude para producir la salida? Los identificadores de referencia suelen servir para enrutar (EN: *routing*) pero no para la tarea de lenguaje; si basta el ID, no pases el dato completo. Verificar la guía de residencia de Anthropic contra la regulación concreta antes de diseñar.

**Observabilidad:** un sistema LLM no se cae, responde sutilmente mal; el logging estándar no lo detecta. Registra cuatro cosas:

- **Request:** versión de modelo, tokens de entrada, identificador de prompt.
- **Response:** tokens de salida, latencia, stop reason.
- **Context:** rol del usuario, session ID, si se aplicó caché.
- **Outcome:** si el sistema aguas abajo aceptó la salida y señales de rechazo.

Seguridad trata cada vez más la observabilidad como **precondición para permitir agentes**: una acción tomada y no registrada es una acción que no se puede permitir. Comprueba en la revisión qué acciones agénticas quedan en los audit logs de cada superficie (la cobertura varía).

**C·C·R:** sin redacción de PII antes de la llamada, cada petición la expone en tus logs, y redactar retroactivamente es la corrección de datos más cara. La observabilidad añadida tras el primer incidente no puede responder a la pregunta del incidente. **Multi-tenant con una sola API key:** no se puede atribuir una superación de rate limit al tenant que la causó y todos sufren el impacto → **API keys separadas por tenant**.

### Watch Out: PII Field

Resumidor de admisión clínica: la petición incluía nombre, fecha de nacimiento, SSN e ID de seguro, aunque el prompt solo pedía motivos de consulta, medicación y alergias. Antes de la certificación, los logs de la aplicación tenían **miles de entradas con SSN en texto plano**. Arreglo de arquitectura de datos: **redacción en servidor** (EN: *server-side redaction*) de PII no esencial antes de la llamada y una función de recuperación (EN: *retrieval*) que solo aporte los campos necesarios. El filtro correcto es **la necesidad**, no la comodidad.

### Checkpoint: Integration Diagram (respuestas, SaaS multi-tenant)

- **Problemas:** Claude Code como backend del chat de clientes · una API key compartida para todos los tenants · comprobar capacidades con "soy cliente premium" en el mensaje · número de cuenta y email en el mensaje y en los logs · respuesta enviada al CRM sin logging en la capa de integración.
- **Correctos:** capa de autenticación en servidor delante de la API · datos aislados por tenant en almacenamiento.
- Detalle de la solución para tenants: **Workspaces**. Las API keys se limitan a un workspace, con gasto y rate limits por workspace. Hay un máximo de **100 workspaces por organización**, así que con muchos tenants hay que agruparlos. **Workload Identity Federation** es un mecanismo de autenticación (tokens de corta vida emitidos por el IdP dentro de un workspace), no de aislamiento.

---

## 06 · A/B & Observability at scale

**A/B testing de un sistema Claude:** hipótesis, tratamiento, control, métrica y tamaño de muestra (EN: *sample size*). Diferencia con software clásico: salidas probabilísticas → más ruido y efectos de interacción.

**Hipótesis concreta y falsable:** nombra el tratamiento, la métrica, el umbral (EN: *threshold*) y la restricción (EN: *constraint*). Ejemplo: cambiar "resume" por "extrae las tres acciones más importantes" subirá la tasa de éxito al menos 5 puntos sin empeorar la latencia p95.

| Componente | Qué exige | Qué falla si falta |
|---|---|---|
| Hypothesis | Tratamiento, dirección esperada de la métrica principal (EN: *primary metric*) y límites a las secundarias | Cualquier resultado parece victoria (siempre hay alguna métrica que se movió bien) |
| Treatment / control | Asignación **aleatoria**, **consistente por usuario o sesión** | Grupos no comparables (si uno recibe consultas más complejas, la "mejora" es artefacto) |
| Primary metric | **Una**, definida antes (éxito de tarea, coste por tarea completada, p95, proxy de satisfacción) | Elegirla después es "outcome-shopping"; queda en correlación retrospectiva |
| Sample size | Según efecto mínimo detectable (EN: *minimum detectable effect*), valor base y confianza; en LLM la varianza es mayor → muestra mayor | Experimento sin potencia: no distingue efecto real de ruido; "parar cuando sale lo que quiero" |

**Leer sin exagerar:** significación estadística (EN: *statistical significance*) ≠ relevancia práctica. Dos preguntas antes de declarar ganador: ¿el efecto compensa el coste operativo de mantener la nueva versión? ¿se degradó alguna métrica secundaria (EN: *secondary metrics*)? (subir el éxito con +30 % de coste puede no ser ganancia). Efectos de interacción: un cambio que mejora entradas típicas puede empeorar casos límite (EN: *edge cases*) raros en el periodo de prueba pero frecuentes en un pico estacional; **alinear periodo y distribución de entradas**.

**Shadow testing:** la nueva versión corre en paralelo con una copia del tráfico real; el usuario siempre recibe la versión actual; las salidas nuevas se registran y se puntúan offline. Se decide antes de que ningún usuario la vea.

- **A/B en vivo:** cuando se puede absorber una exposición pequeña y acotada a una versión peor y hay tráfico suficiente; mide comportamiento real (aceptación, seguimientos).
- **Shadow:** cuando una sola salida mala es demasiado riesgo o el tráfico es bajo; pierdes la señal de usuario (puntúas con rúbrica o golden answers). En sectores regulados suele ser **la única opción aceptable**.

**Observabilidad a escala (cuatro capas):**

1. **Request-level tracing:** modelo, versión, tokens de entrada y salida, latencia, stop reason, tool calls.
2. **Metric aggregation:** coste por petición, latencia p50 y p95, tasa de éxito (si hay señal de aceptación), errores por tipo. Imprescindible el **desglose por petición** (EN: *per-request decomposition*): el agregado puede parecer sano mientras una fracción pequeña consume casi todo el presupuesto.
3. **Anomaly detection:** alertas por umbral (p. ej. coste > 150 % de la media de 7 días; p95 que cruza el SLA). La deriva (EN: *drift*) de modelo se detecta mejor comparando distribuciones periódicamente.
4. **Change attribution:** distinguir **model drift** (cambia el comportamiento con entradas estables), **data drift** (cambia la distribución de entradas) y **model update effects** (nueva versión). Cada una tiene un arreglo distinto.

**Taxonomía de fallos (clasificar antes de atribuir):**

- **Prompt failure:** instrucción ambigua; el arreglo está en el prompt.
- **Hallucination:** contenido seguro y fluido sin base; arreglo: grounding (retrieval, tools, verificación), no instrucciones más fuertes.
- **Model mismatch:** tier equivocado o cambiado sin reevaluar; arreglo: selección de modelo con eval.
- **Orchestrator-workers failure:** trazar orquestador (EN: *orchestrator*) y subagentes (EN: *subagent*); un fallo recuperable de subagente se ve distinto de uno irrecuperable del orquestador.

**Discernment** (competencia de AI Fluency): juzgar la calidad de lo producido en vez de aceptarlo. En producción: clasificar cada salida como **aceptable, necesita revisión o necesita override** y devolver ese juicio a las evals y la monitorización.

**De métricas técnicas a valor de negocio:** quien financia mira KPIs (tiempo medio de gestión, resolución en primer contacto, satisfacción). Hace falta una **capa de traducción** (EN: *translation layer*) (p. ej. éxito de tarea → resolución en primer contacto; latencia → tiempo de gestión), construida **en el diseño**, no tras la primera revisión de negocio.

**C·C·R:** sin métrica principal prefijada siempre encuentras lo que buscas; los experimentos sin potencia dan falsos positivos y acabas manteniendo una versión que no es mejor. Instrumentar tras el primer incidente es más complejo que hacerlo bien desde el principio. Solo métricas agregadas protegen de lo obvio; el desglose por petición, de lo no obvio.

### Watch Out: 50-session Winner

Tras 50 sesiones con cada versión: 68 % vs 62 % de éxito; se desplegó y a las dos semanas estaba en 61 %. Tres problemas, cada uno suficiente:

1. **Muestra demasiado pequeña:** 6 puntos con alta varianza requiere cientos de sesiones; estaba dentro del ruido.
2. **Distribución de entradas no controlada:** el grupo tratamiento tuvo menos casos límite.
3. **Métrica no prefijada:** se miró la que se movió bien.

Resultado: confirmación, no evidencia.

### Checkpoint: Experiment Plane (respuestas)

| Escenario | Zona | Por qué |
|---|---|---|
| A · Cambio menor de redacción en un FAQ bot de bajo riesgo | Efecto pequeño · confianza **baja** | Efecto pequeño y equivocarse cuesta poco: comparación rápida |
| B · Cambio de arquitectura de prompt en un resumidor de admisión médica | Efecto pequeño (o desconocido) · confianza **alta** | La confianza la marca la consecuencia del error, no el tamaño del efecto (trampa típica) |
| C · Nueva categoría de enrutado (EN: *routing*) que captará el 30 % del volumen | Efecto **grande** · confianza **alta** | Afecta a una fracción grande de peticiones |
| D · Pasar de Sonnet a Haiku en una tarea simple de formato | Efecto **grande** (en coste) · confianza **moderada** | El efecto en coste es grande y fácil de medir; vigilar la calidad |
| E · Pequeño cambio en el prompt de retrieval con 200 peticiones/día | Efecto pequeño · confianza **moderada** | Efectos sutiles y poco tráfico: tardar en llegar a significación sube el listón efectivo |

---

## 07 · Exercise: define the evaluation framework (respuesta modelo resumida)

Aseguradora: extraer campos (reclamante, póliza, importe, fecha), resumir para el perito, marcar posible fraude; segundos de respuesta, coste por siniestro acotado, **nunca mezclar datos de reclamantes** y **nunca denegar automáticamente**.

| Dimensión | Método | Por qué |
|---|---|---|
| Precisión de extracción | Code-based | Valores conocidos, comparación exacta o por esquema |
| Latencia | Code-based | p95 es un número contra un objetivo |
| Seguridad: fidelidad (EN: *faithfulness*) del resumen y no auto-deny | **Dos métodos:** code-based para el auto-deny (binario) y LLM judge para la fidelidad (interpretativo) | Es la clave del ejercicio: partir la dimensión |
| Seguridad de datos: sin fuga (EN: *data leakage*) entre reclamantes | Code-based | Escanear cada resumen buscando identificadores de otras reclamaciones; determinista aunque el riesgo sea alto |
| Coste por siniestro | Code-based | Numérico, contra el techo |

Errores comunes: usar un juez (EN: *judge model*) para la extracción, o tratar el auto-deny como interpretativo.

---

## 08 · Cumulative: Production readiness builder (respuesta modelo resumida)

Consultora de 600 personas: asistente de conocimiento sobre **12.000 documentos de 5–80 páginas**, pico de **800 peticiones/día**, techo **3.000 $/mes**, **p95 < 8 s**, SSO (p. ej. Okta), gestor documental (p. ej. SharePoint) y documentos con NDA de clientes.

1. **Eval strategy:** code-based para el esquema de las citas extraídas (documento, página, sección); model-based para relevancia y adecuación del borrador de RFP. Golden dataset con RFPs pasadas con nombres de cliente redactados; documentos confidenciales excluidos salvo aprobación explícita del cliente.
2. **POC → producción:** 800 × 30 = **24.000 peticiones/mes**; entrada ≈ 2.000 (system prompt) + 3.000 (contexto) + 200 (consulta) = **~5.200 tokens**; salida ~600. Con Sonnet y caché del prefijo estable queda dentro del techo, **pero** son medias planas: con documentos de 5 a 80 páginas el contexto recuperado probablemente es bimodal y una cola de extractos grandes subestimaría el coste; validar con análisis de sensibilidad (EN: *sensitivity analysis*). Fiabilidad: **fallback Sonnet → Haiku** ante picos de latencia. Fallo más preocupante: **deriva (EN: *drift*) de calidad de recuperación** (EN: *retrieval*) si los documentos nuevos se indexan de forma inconsistente.
3. **Viabilidad (EN: *feasibility*):** un documento de 80 páginas son ~29.000 tokens y cabe de sobra en ventanas de 1M; la media es ~14.600 tokens y el corpus total **~175M tokens**: la restricción (EN: *constraint*) de working memory es **la escala del corpus**, lo que obliga a RAG. Knowledge: las metodologías propias no están en el entrenamiento → indexarlas en la misma capa RAG; medir la precisión de recuperación (EN: *retrieval precision*) de metodología como métrica separada. Veredicto (EN: *verdict*): **feasible with constraints**. Condición de contorno (EN: *boundary condition*) clave: **cobertura y frescura del índice**, como restricción operativa en el SOW.
4. **Integración:** token de Okta verificado en servidor; rol y conjuntos de documentos autorizados inyectados por el servidor. Documentos confidenciales recuperables solo por consultores con el rol del cliente, con el control de acceso aplicado **en la capa de recuperación** antes de pasar contenido a Claude. Nombres de cliente anonimizados antes de entrar en la ventana. Logs: versión de modelo, tokens de entrada (hit/miss de caché), precisión de recuperación por petición, tokens de salida, rol y sesión, y como señal de resultado la aceptación o revisión del borrador. Alertas: p95 > 8 s y caída de precisión de recuperación.
5. **A/B:** hipótesis de 70 % a ≥ 75 % de aceptación sin revisión mayor, sin pasar de 8 s de p95 ni subir el coste por petición más del 10 %. Con potencia del 80 % y significación del 5 %, unas **1.500 sesiones por grupo**; con 800/día repartidas, **~4 días**. Controlar la distribución por complejidad de RFP (longitud, número de documentos recuperados) y segmentar por tipo.

Las buenas respuestas dan números concretos y encadenan decisiones: el sizing alimenta el techo de coste (EN: *cost ceiling*), la condición de contorno alimenta la observabilidad y la eval alimenta la métrica del A/B.

---

## Glossary (con mis palabras)

- **5xx errors:** fallos del servidor (500, 503, **529 Overloaded**); normalmente transitorios y se resuelven con retry y backoff, a diferencia de los 4xx (problema del cliente).
- **BAA:** contrato HIPAA entre la entidad y el proveedor que trata PHI. En Claude la cobertura **depende de la configuración**: compruébala por configuración, no por producto.
- **Caching:** guardar contenido reutilizable del prompt para no reprocesarlo; la respuesta es idéntica a la que darías sin caché.
- **Circuit breaker:** corta las peticiones a una dependencia degradada durante un periodo cuando su tasa de error supera un umbral; va en la frontera de servicio.
- **Data-residency pinning:** fijar la región de ejecución en la capa de integración y verificarla en cada petición.
- **DPA:** contrato responsable/encargado del tratamiento de datos personales.
- **Eval:** conjunto de pruebas que mide si el sistema rinde lo suficiente y permite comparar versiones antes de producción.
- **Exponential backoff:** reintentos con esperas cada vez más largas (normalmente el doble).
- **GDPR:** reglamento de la UE de protección de datos; multas de hasta el 4 % de la facturación global.
- **Generator-verifier loop:** una segunda pasada (código o modelo) comprueba la salida antes de usarla.
- **Hallucination rate:** porcentaje de respuestas con información no respaldada por la entrada o las fuentes.
- **Live state:** datos que cambian durante el proceso; requieren consulta directa a la fuente de verdad.
- **Median latency (p50):** mitad de peticiones por debajo, mitad por encima.
- **p95:** el 95 % de las peticiones termina por debajo; objetivo de diseño porque la cola lenta causa los incumplimientos.
- **PHI:** información sanitaria identificable bajo HIPAA.
- **RAG:** corpus troceado e indexado; en consulta se recuperan los chunks relevantes. Para conocimiento estable, no para estado transaccional.
- **Rate limit:** límite de peticiones por ventana (normalmente **429**); transitorio, se resuelve con backoff.
- **Regex:** patrón para encontrar o validar texto con un formato.
- **Schema:** estructura, tipos y reglas obligatorias de la salida.
- **SSO:** iniciar sesión una vez en un proveedor de identidad central.
- **Structured fields:** datos discretos con formato definido (nombre, factura, fecha, importe, póliza).
- **Timeout:** la petición no recibe respuesta a tiempo y se corta; normalmente transitorio.
- **Tool use:** Claude llama funciones o servicios durante la respuesta.
- **Transient error:** fallo temporal que se resuelve solo; repetir tras una espera suele funcionar.

## Five takeaways

1. **Evals como criterios de aceptación:** antes del código, golden dataset al día y puerta (EN: *gate*) para todo cambio.
2. **POC → producción:** coste y latencia al volumen real antes de cerrar arquitectura; retries, fallbacks y circuit breakers desde el diseño; modo de fallo (EN: *failure mode*) por arquitectura documentado.
3. **Sizing y viabilidad (EN: *feasibility*):** las cuatro propiedades antes del veredicto (EN: *verdict*); veredicto en una de tres formas; condición de contorno (EN: *boundary condition*) documentada.
4. **Integración enterprise:** identidad en servidor, mínimo dato necesario en la ventana, observabilidad desde el diseño.
5. **A/B y observabilidad:** métrica principal (EN: *primary metric*) y muestra antes de experimentar; desglose por petición (EN: *per-request decomposition*) además del agregado; capa de traducción (EN: *translation layer*) a métricas de negocio.

**Fuentes que cita el módulo:** Skilljar (Building with the Claude API; Claude 101; Claude Code in Action; AI Capabilities and Limitations), platform.claude.com/docs (modelos, precios, prompt caching), *Building Effective Agents* y Anthropic Cookbook.

---

## Repaso rápido M2

**Lista de comprobación**

- [ ] Sé las 5 etapas del eval workflow y la grading ladder (código → juez (EN: *judge model*) calibrado (EN: *calibration*) → humano).
- [ ] Sé convertir un requisito en umbrales (EN: *threshold*) medibles con modos de fallo (EN: *failure mode*) y entradas adversariales (EN: *adversarial inputs*).
- [ ] Sé por qué hacen falta multi-turn evals con su propio dataset.
- [ ] Sé las 4 dimensiones POC → producción y por qué usar p95 y la distribución de tokens (EN: *token distribution*).
- [ ] Sé dónde va cada control de fiabilidad (backoff, fallback, circuit breaker).
- [ ] Conozco el fallo típico y la mitigación de Agent, RAG, Document pipeline y Orchestrator-workers.
- [ ] Sé dimensionar (EN: *sizing*) (cache_control, TTL de 5 min, escritura más cara, Batch API) y hacer sensibilidad.
- [ ] Sé los 3 veredictos (EN: *verdict*) de viabilidad (EN: *feasibility*) y el ROI en 4 pasos con los 5 pilares.
- [ ] Sé la matriz restricción (EN: *constraint*) → integración (incluido `inference_geo` y FedRAMP).
- [ ] Sé por qué la identidad se inyecta en servidor y qué registrar (request, response, context, outcome).
- [ ] Sé diseñar un A/B y cuándo usar shadow testing.
- [ ] Sé distinguir model drift, data drift y model update effects, y la taxonomía de fallos.

**Preguntas de repaso**

1. ¿Qué tres cosas fuerza escribir las evals antes del código?
2. ¿Por qué un juez sin calibrar es peor que no tener nota automática?
3. Tu modelo de coste usa la media de tokens. ¿Qué riesgo corres?
4. ¿Dónde colocas retries, circuit breakers y fallback chains?
5. ¿Cuál es el TTL por defecto de la caché y qué implica?
6. ¿Qué permite hoy `inference_geo` y qué haces si necesitas residencia (EN: *data residency*) en la UE?
7. ¿Es válido Claude Enterprise en la API directa para FedRAMP?
8. ¿Cómo aíslas tenants y atribuyes rate limits?
9. ¿Cuándo eliges shadow testing frente a un A/B en vivo?
10. Una métrica se mueve. ¿Qué tres causas distingues?

**Respuestas:** 1) Definir el éxito medible, exponer supuestos (EN: *assumption*) pronto y tener una puerta (EN: *gate*) para cada cambio. 2) Da notas seguras que pueden ser malas y parecen fiables. 3) Subestimar el coste 2–3× por la cola de peticiones largas. 4) Retries junto a la llamada, circuit breaker en la frontera de servicio (EN: *service boundary*) y fallback en la orquestación. 5) 5 minutos: con peticiones menos frecuentes no hay ahorro consistente. 6) "us" y "global"; para residencia UE, ruta cloud (Bedrock o Vertex) con región fijada. 7) No: Claude for Government, Bedrock GovCloud o Vertex Assured Workloads. 8) Workspaces con API keys por workspace (máximo 100 por organización; agrupar si hay más). 9) Cuando una salida mala es inaceptable (regulado) o hay poco tráfico. 10) Model drift, data drift y model update effects.

---

## Términos clave ES → EN

Equivalencias de los términos en español de estos apuntes con el término en inglés que verás en el examen.

| En estos apuntes | En el examen (EN) |
|---|---|
| alucinación | **hallucination** |
| análisis de sensibilidad | **sensitivity analysis** |
| autopreferencia | **self-preference** |
| baja confianza | **low confidence** |
| calibrar | **calibration** |
| campos estructurados | **structured fields** |
| capa de orquestación | **orchestration layer** |
| capa de traducción | **translation layer** |
| carga progresiva | **progressive context loading** |
| casos límite | **edge cases** |
| cola de revisión | **review queue** |
| condiciones de contorno | **boundary condition** |
| criterios de parada | **stopping criteria** |
| datos autoritativos | **authoritative source** |
| deriva | **drift** |
| desglose por petición | **per-request decomposition** |
| despliegue | **deployment** |
| dimensionar | **sizing** |
| distribución de tokens | **token distribution** |
| dueño | **owner** |
| dueño de negocio | **business owner** |
| efecto mínimo detectable | **minimum detectable effect** |
| enrutar | **routing** |
| entradas adversariales | **adversarial inputs** |
| escritura transaccional | **transactional write** |
| estado base | **baseline state** |
| estado proyectado | **projected state** |
| estado vivo | **live state** |
| estrategia de contexto | **context strategy** |
| factura | **invoice/billing** |
| fidelidad | **faithfulness** |
| frontera de servicio | **service boundary** |
| fuga | **data leakage** |
| incumplimiento | **breach** |
| inyección en servidor | **server-side injection** |
| lote | **batch** |
| línea base | **baseline** |
| modelo juez | **judge model** |
| modos de fallo | **failure mode** |
| métrica principal | **primary metric** |
| métrica secundaria | **secondary metrics** |
| orquestador | **orchestrator** |
| precisión de recuperación | **retrieval precision** |
| presupuesto de tokens | **token budget** |
| puerta | **gate** |
| puntuación de confianza | **confidence score** |
| recuperación | **retrieval** |
| redacción en servidor | **server-side redaction** |
| residencia | **data residency** |
| restricciones | **constraint** |
| revisión humana | **human review** |
| significación estadística | **statistical significance** |
| subagente | **subagent** |
| supuestos | **assumption** |
| tamaño de muestra | **sample size** |
| techo de coste | **cost ceiling** |
| trazas | **trace** |
| umbral | **threshold** |
| veredictos | **verdict** |
| veredictos acotados | **constrained verdicts** |
| viabilidad | **feasibility** |
