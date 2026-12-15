# Módulo 5 · Team Enablement and Operational Productivity

> Apuntes de estudio propios (no es una copia del curso), con la estructura de pantallas del módulo en Skilljar. Términos técnicos en inglés, como en el examen.
>
> 🔤 **Términos del examen:** los términos clave en español llevan al lado su equivalente en inglés, así: *término* (EN: *exam term*). En la versión HTML aparecen como una etiqueta azul. Al final del módulo tienes la tabla completa "Términos clave ES → EN".

**Idea central:** el sistema ya está construido. Este módulo va del **equipo** que lo rodea: que adopte Claude bien y que el sistema siga sano **sin que el Architect tenga que estar en cada incidencia**. Tres temas en orden: **preparar el entorno → elevar el flujo diario → mantener el sistema sano**.

---

## 01 · Orientation — qué serás capaz de hacer

1. **Configurar el tooling de Claude y los entornos para un equipo:** configuración compartida (EN: *shared configuration*), patrón de rollout, estrategia de distribución de **Skills** y **controles de gasto** que van en el setup del equipo.
2. **Mejorar los flujos de desarrollo con IA** y definir la **disciplina de revisión** que mantiene fiable el trabajo generado antes de producción.
3. **Dar soporte a debugging y resolución de incidencias** conectando **síntomas (EN: *symptom*) con causas de arquitectura**, y llevar al equipo hacia la **autosuficiencia** (EN: *self-sufficiency*).

Cómo encajan: las Skills que distribuyes en el setup son los mismos activos de los que tira el flujo de desarrollo; la disciplina de revisión que fijas para esos flujos es lo que una incidencia operativa pone a prueba bajo presión.

---

## 02 · Team Setup — configurar el tooling de Claude para equipos

Configurarlo para ti lleva minutos; para un equipo hace falta: **defaults compartidos** (todos parten de la misma base), **activos reutilizables** que se actualizan y revocan **centralmente**, y un **gasto acotado** al escalar a decenas de personas. Cuatro decisiones del Architect: **environment, rollout, skills distribution, spend**.

### 1. Entorno como configuración compartida

- Un entorno de equipo es una **shared configuration**: una base de la que parte cada developer, no un conjunto de setups personales.
- En **Claude Code**: baseline a nivel de proyecto con un **CLAUDE.md compartido**, un **set acordado de tools y MCP servers** y una **permission posture**. Evita que cada uno descubra ajustes ad hoc y que las configuraciones **deriven**.
- Esa base se puede **revisar, versionar y mejorar una vez para todos**.

### 2. Rollout: champions primero, luego por lotes (batches)

- La adopción rara vez funciona como un "encendido general".
- Patrón que funciona: **un champion por departamento/equipo** recibe acceso primero, **prueba el flujo en la práctica** y luego **siembra la adopción lote (EN: *batch*) a lote**. El champion absorbe la fricción inicial, crea ejemplos locales y se convierte en **primera línea de soporte** (el Architect no es el único que responde).

**Ejemplo trabajado:** org de ingeniería de **200 personas**, Claude Code en **4 departamentos**.
- Un champion por departamento; **dos semanas** para convertir un flujo real (p. ej. asistencia en code review, paso de generación de tests).
- Cada champion da una sesión de **45 minutos** a su primer lote de **cinco compañeros**.
- Al llegar el rollout amplio, cada departamento tiene un **ejemplo funcionando, un experto local y un CLAUDE.md compartido ya ajustado**.
- El mismo rollout con un email masivo habría producido un pico de prompts confusos y una vuelta silenciosa a los hábitos antiguos.

### 3. Skills distribution — la reutilización a escala de equipo

Las Skills son **procedimientos repetibles empaquetados como unidades versionadas y reutilizables**. La pregunta de arquitectura: ¿cómo se crea, versiona y publica? ¿Cómo se concede y revoca el acceso? ¿Cómo se hace **rollback** si una skill se porta mal? El mecanismo depende de **qué es**, **quién lo usa** y **quién debe gobernarlo**.

**Cuatro mecanismos:**

| Mecanismo | Cuándo | Gobernanza y rollback |
|---|---|---|
| **Org-provisioned Skill** (*Organization settings › Skills*), subida por el owner | Una capacidad debe llegar a **toda la organización** a la vez | El owner gestiona disponibilidad y retirada en toda la org; los usuarios pueden **desactivar** una skill pero **no eliminarla**. **Sin version pinning ni rollback nativo**; las actualizaciones requieren **re-subida manual** |
| **Plugin asignado a un grupo / org** (se empaquetan 1+ Skills en un plugin) | Debe llegar a **equipos concretos**, o necesita **rollout gobernado** | **Group targeting**, **install preferences** (required, installed-by-default, available, not available; etiquetas exactas según la UI de admin actual, artículo de soporte 13837433), **actualizaciones versionadas desde un repo conectado**. **La opción de gobernanza más fuerte** para distribución por grupos |
| **Claude Code project Skill** | Una herramienta/convención que **un equipo comparte en sus propios proyectos** | Artefacto de filesystem en el repo (**`.claude/skills/`**); **versiona con el repositorio** y su alcance son los proyectos que la contienen (rollback = el del repo) |
| **API Skill** (container de la Messages API) | Una capacidad que **llaman programáticamente los productos del partner** | Se gobierna en el sistema que llama; **admite version pinning explícito**; reutilización **máquina a máquina**, no orientada a personas |

- Matiz importante: el plugin no es el **único** con camino de vuelta a una versión anterior: las **API Skills** tienen version pinning y las **project Skills** hacen rollback con el repo. Lo que **no** tiene rollback nativo es la **org-provisioned Skill**.
- **Ojo:** la **configuración gestionada de Claude Code** es un canal **aparte**: los **server-managed settings** se entregan desde los servidores de Anthropic al autenticarse el usuario y se refrescan en un ciclo de **polling cada hora**. Es un mecanismo de **settings**, **no** un camino de distribución de Skills.
- Empaquetar un flujo del equipo como skill distribuible convierte una **buena práctica local en estándar de equipo**: viaja como un artefacto gobernado y las actualizaciones se propagan por **versionado**, no volviendo a explicarlo.

### 4. Spend posture antes de la primera factura

Los admins deben fijar **intencionadamente** (no heredar defaults):
- **Model defaults** (con qué modelo arranca una sesión).
- **Model allowlists / restricciones** (EN: *model restrictions*) (a qué modelos puede cambiar el equipo).
- **Effort guidance** (cuánto "trabaja" el modelo en una tarea).
- **Spend, rate y per-user caps**.

El M2 ya mostró que dejar la elección de modelo sin gestionar puede enviar trabajo a un tier más caro de lo necesario; a escala de equipo eso se multiplica por cada miembro y petición.

### Watch Out: la skill que se distribuyó sin camino de vuelta

- Un equipo de plataforma empaquetó su procedimiento de **release notes** como skill, la metió en un plugin y lo asignó a su grupo de **40 ingenieros**. Una semana después, una edición bienintencionada cambió el prompt y la skill empezó a generar notas **con el formato equivocado** en todos los equipos.
- Se empujó como **bundle plano** sin las actualizaciones versionadas y el rollback del plugin → el arreglo exigió **re-editar a mano** mientras seguía saliendo output malo.
- **Lección:** un activo compartido **sin versión y sin vuelta atrás** es un pasivo en cuanto más de una persona depende de él. Si necesita **versionado, group targeting o rollback**, distribúyelo en un **plugin gestionado por la organización** y nombra un **owner**.

**Cost · Complexity · Risk**
- *Cost:* el setup (config compartida, plan de rollout, empaquetado de skills) cuesta tiempo al principio, mucho menos que reconciliar después **40 configuraciones divergentes**.
- *Complexity:* lo difícil es la **gobernanza de la distribución**: quién puede acceder, actualizar y revocar cada activo; se decide **activo por activo**.
- *Risk:* un activo compartido (skill, config) **sin versionado ni rollback**: un cambio malo se propaga a todo el equipo antes de que nadie lo pare.

### Checkpoint: diseñar la estrategia de distribución (respuestas)

| Escenario | Mecanismo correcto | Factor que lo decide |
|---|---|---|
| **A.** Procedimiento de compliance que **todos los departamentos** deben ejecutar **igual**, **actualizable centralmente y con rollback** | **Plugin distribuido a toda la org** (o a todos los grupos relevantes) | Distribución org-wide **gobernada** (versionado + rollback) |
| **B.** Capacidad que debe estar disponible para **todos**, **sin necesidad de versionado ni rollback** | **Org-provisioned Skill** (Organization settings › Skills) | **Alcance universal** |
| **C.** Convención de código y set de tools que el **equipo de ingeniería** comparte en cada proyecto | **Claude Code project Skill** | Alcance de **un solo equipo** (versiona con el repo) |
| **D.** Capacidad reutilizable que **varios productos del partner llaman programáticamente** | **API Skill** (Messages API container) | **Reutilización programática** |

Preguntas guía: **¿quién tiene que llegar al activo?** y **¿quién debe poder actualizarlo o revocarlo?**

---

## 03 · Dev Workflows — mejorar los flujos de desarrollo con IA

Un equipo puede tener Claude perfectamente configurado y sacarle poco: la diferencia está en el **flujo** (cómo se integra la asistencia) y en la **disciplina** que mantiene fiable la salida. Objetivo: **subir el listón del flujo sin bajar el de la calidad**.

### Integrar la asistencia en el flujo que ya existe

- La IA rinde cuando vive **dentro** del flujo existente (editor, proceso de review, bucle de tests), no en una ventana de chat aparte que se visita de vez en cuando.
- Trabajo del Architect: encontrar dónde la IA **elimina fricción real**.
- La integración también **codifica el conocimiento del equipo**: convenciones, estándares de revisión y procedimientos repetidos que vivían en cabezas pasan a ser **Skills y configuración de proyecto** que Claude aplica de forma consistente; la buena práctica viaja con el tooling, no con quien esté en la sala.

| Etapa | Dónde ayuda Claude | Disciplina de revisión que sigue haciendo falta |
|---|---|---|
| **Escribir código** | Boilerplate, tests e implementaciones iniciales a partir de una spec clara | Revisión de **corrección y seguridad**; el autor **debe entender lo generado** |
| **Revisar código** | Resumir un diff, marcar posibles problemas, explicar código desconocido | **Juicio humano** en la decisión; los avisos de la IA son **input, no veredicto** (EN: *verdict*) |
| **Debugging** | Proponer hipótesis a partir de un síntoma (EN: *symptom*) y una traza (EN: *trace*) | **Verificar la hipótesis con evidencia** antes de actuar |

### Dos modos de fallo recurrentes

1. **Lumpy adoption (adopción desigual (EN: *lumpy adoption*)):** unos pocos usan mucho la IA y el resto casi nada → el equipo nunca obtiene la ganancia real y la práctica no se estandariza. Remedio: el **rollout champion + batches**.
2. **Stalling at basic chat (quedarse en el chat básico):** se usa Claude como caja de preguntas y respuestas y nunca se pasa a flujos de más valor (**tool use, asistencia consciente del repositorio, skills empaquetadas**) porque nadie los habilitó. **Dar acceso no es adopción**; hay que configurar para habilitar dentro de los flujos actuales.

### Diligence — la disciplina que mantiene fiable el trabajo generado por IA

- **Diligence** es una de las **cuatro competencias de AI Fluency**: asumir la responsabilidad de lo que hacemos con la IA y cómo. **Deployment diligence** = responsabilizarse de **verificar y responder** por las salidas que usamos o compartimos.
- En desarrollo: tratar el código generado con **los mismos estándares** que cualquier otro (**corrección, seguridad, mantenibilidad** (EN: *maintainability*)) y vigilar el fallo sutil de aceptar salida que **ya no entiendes del todo** porque "parece bien" y pasa un check.
- Entregable (EN: *deliverable*) concreto: una **verification checklist**, el conjunto explícito de comprobaciones que una salida de IA debe pasar antes de producción. La produce **el propio equipo** según sus necesidades y cubre **cuatro dimensiones: correctness, security, maintainability, human understanding**.
- **Automatiza lo automatizable:** una **suite de tests de regresión** y un **eval set** convierten la verificación de corrección y comportamiento de un juicio del revisor en una **puerta (EN: *gate*) que se ejecuta en cada cambio**. La checklist define **qué debe ser cierto**; evals y tests lo **demuestran de forma repetible**.
- Sin checklist, el equipo confía en la salida de la IA **por defecto** y espera que el revisor cace lo importante.

### Watch Out: el merge que nadie sabía explicar

- Un equipo adoptó coding asistido por IA y empezó a entregar notablemente más rápido. A las **tres semanas**, un cambio generado pasó code review y tests, llegó a producción y **filtró datos a través de un input que nunca validaba**.
- En el post-incident review el autor **no sabía explicar** por qué el código trataba así ese input: parecía plausible, tests en verde, y nadie hizo la pregunta que habría forzado la checklist: **¿la persona que lo mergea puede explicar qué hace y por qué?**
- **Lección:** la velocidad sustituyó en silencio a la comprensión → **judgment erosion**, justo lo que Diligence existe para detectar.

**Cost · Complexity · Risk**
- *Cost:* la IA abarata producir código, lo que **sube el volumen que llega a revisión**; la checklist evita que ese volumen supere el listón de calidad.
- *Complexity:* lo difícil es **cultural**, no técnico: exigir al código generado el mismo estándar que al escrito a mano, sobre todo cuando sale más rápido y parece correcto.
- *Risk:* **judgment erosion**: el equipo envía salida que ya no entiende porque pasó checks superficiales, hasta que un input que nadie razonó llega a producción.

### Ejercicio: definir la verification checklist (respuesta modelo)

| Dimensión | Check concreto |
|---|---|
| **Correctness** | Existen tests y pasan; el comportamiento cumple el requisito, **incluidos edge cases** |
| **Security** | **Sin secretos en el código**; **inputs validados**; tools y llamadas externas con **least privilege** |
| **Maintainability** | Se lee con claridad, sigue las **convenciones del equipo**, sin complejidad sin explicar |
| **Human understanding** | Quien envía el cambio **puede explicar qué hace y por qué**, incluido cómo trata inputs **contra los que no se probó explícitamente** |

El check de **human understanding** es el que separa una **quality gate** de un **sello de goma**: no se envía nada de lo que su autor no pueda responder.

---

## 04 · Operational Support — debugging y resolución de incidencias

Cuando un despliegue (EN: *deployment*) vivo sorprende al equipo, el Architect **conecta lo que ve el equipo con por qué ocurre** y además **capacita al equipo** para resolverlo solo la próxima vez.

### El rol de soporte es traducción, no apagar fuegos

- El equipo suele identificar un **síntoma** (EN: *symptom*) (subió la latencia, bajó la calidad, falla una tool), no una causa.
- El valor del Architect: conectar el **síntoma operativo con su causa de arquitectura** (la disciplina de diagnóstico del M2, ahora al servicio del equipo dueño (EN: *owner*) del despliegue).
- Resolver una incidencia tú mismo = **firefighting**. Enseñar el camino **síntoma → causa** que el equipo puede repetir = **soporte que perdura**.

### Síntoma → causa probable → primera acción

| Síntoma | Causa de arquitectura probable | Primera acción |
|---|---|---|
| **Calidad bajando gradualmente sin cambios de código** | Cambio de **modelo o prompt**, o **retrieval drift** al crecer el corpus | Comparar contra un **eval set**; revisar qué cambió en modelo, prompt o corpus |
| **Pico de latencia** | Creció el **tamaño de contexto**, una **tool se volvió lenta** o la **caché dejó de acertar** | Con **telemetría y trazas** (EN: *trace*), buscar el **span más lento**: tokens por petición, la tool call más lenta, comportamiento de la caché |
| **Fallos intermitentes de tools** | **Autorización, rate limits** o un **camino de error no gestionado** | Revisar auth y límites de la tool; **trazar una llamada fallida de punta a punta** |
| **Coste sube sin cambio de uso** | El **tier de modelo fue subiendo** o el **caching retrocedió** | Revisar el tier por petición y el **cache hit rate** frente al modelo de presupuesto |

### Autosuficiencia: runbooks y escalation paths

- **Runbook:** captura los caminos conocidos **síntoma → causa → acción** para que el equipo resuelva incidencias recurrentes sin el Architect. La tabla anterior es su base.
- **Escalation path:** define **quién se encarga de qué** y **cuándo una incidencia sale del equipo**, para que se sepa el límite de lo que se resuelve dentro y lo que se escala.
- Objetivo: un equipo que te necesite **solo para problemas nuevos**, no para los que ya le enseñaste a afrontar.

### Watch Out: el drift que esperó a la revisión trimestral

- Un equipo de soporte vio los dashboards **en verde durante todo un trimestre** mientras la calidad de las respuestas caía poco a poco. Causa: un **corpus de retrieval creciente** con el que el **índice no se había mantenido al día**.
- Los síntomas eran visibles todo el tiempo, pero faltaba la entrada del runbook "**declive gradual de calidad sin cambio de código → modelo, prompt o retrieval drift**". Con ella, un ingeniero de primera línea lo habría resuelto **en una tarde**; sin ella, esperó a la revisión.

**Cost · Complexity · Risk**
- *Cost:* enseñar el camino síntoma→causa cuesta más tiempo al principio que arreglar tú la incidencia, pero es la única forma de soporte que **reduce la carga futura**.
- *Complexity:* lo difícil es **resistir la tentación de apagar el fuego** (EN: *firefighting*): lo rápido es resolverlo tú; lo duradero es ayudar a crear la entrada del runbook y el escalation path.
- *Risk:* una **degradación lenta que nadie conecta con una causa**, que dura hasta que una revisión programada la detecta en vez de cazarla el primer día.

---

## 05 · Module quiz (respuestas)

| # | Tema | Respuesta | Por qué |
|---|---|---|---|
| 1 | Team setup: rollout a 4 departamentos con adopción desigual (EN: *lumpy adoption*) | **B** — champion por departamento, probar el flujo y sembrar por lotes (EN: *batch*) | Champion + batches convierte el acceso en adopción. (D, "dar el modelo más potente a todos", además ignora la spend posture) |
| 2 | Skills distribution: procedimiento idéntico en todos los departamentos y **revocable desde un sitio** | **B** — **plugin gestionado por la organización** distribuido a todos, con group/org targeting, actualizaciones versionadas y rollback | Una org-provisioned Skill llegaría a todos pero **no tiene versionado ni rollback** |
| 3 | Dev workflows: se envía más rápido código IA pero se cuela un fallo de seguridad | **C** — una **verification checklist** previa a producción **con dimensión de seguridad** | A es un problema de política, no de tooling; B (linter) caza patrones conocidos pero no exige que el autor entienda lo enviado; D (actualizar modelo) no sustituye la disciplina del revisor |
| 4 | Judgment: el autor no sabe explicar cómo trata un input, pero los tests pasan | **B** — **retener** hasta que el autor pueda explicar el comportamiento y su razón (check de human understanding) | Tests en verde ≠ comprensión |
| 5 | Operational support: la calidad baja durante dos meses sin cambios de código | **B** — cambio de modelo/prompt o **retrieval drift** al crecer el corpus | A (subir de tier) no arregla un índice desincronizado; C (desactivar caching): el caching por coincidencia exacta no puede servir contenido cambiado, "staleness en prompts cacheados" no es un modo de fallo (EN: *failure mode*) real, solo añade coste y latencia; D: no hubo cambio de código que revertir |

Aprobado con **4 de 5**.

---

## Glossary (con mis palabras)

- **Champion-per-department rollout:** activar primero un champion por equipo que prueba el flujo y luego siembra la adopción por lotes.
- **Escalation path:** definición de quién se encarga de qué y cuándo una incidencia sale del equipo.
- **Runbook:** caminos conocidos síntoma → causa → acción para que el equipo resuelva incidencias recurrentes sin el Architect.
- **Shared configuration:** una base de equipo (CLAUDE.md de proyecto, tools acordadas, permission posture) de la que parte todo el mundo, en vez de setups individuales que divergen.
- **Skills distribution:** hacer llegar una Skill a las personas correctas por uno de **cuatro** mecanismos con distinto acceso, versionado y rollback: org-provisioned (toda la org), plugins por grupo/org (install preferences, actualizaciones versionadas, rollback), Claude Code project Skills (versionadas con el repo, un equipo) y API Skills (programáticas, version pinning explícito).
- **Spend posture:** model defaults, allowlists/restricciones de modelos, effort guidance y caps de gasto, rate y por usuario, fijados en la configuración del equipo.
- **Verification checklist:** comprobaciones explícitas de corrección, seguridad, mantenibilidad y comprensión humana que la salida de IA debe pasar antes de producción.

---

## Recap: cuatro ideas

1. **Team setup = configuración compartida (EN: *shared configuration*) + distribución + spend posture decididas al principio.** Org-provisioned para todos; plugins para targeting por grupo/org con versionado y rollback; project Skills para un equipo; API Skills para reutilización programática; todo acotado por guardrails de modelo y presupuesto.
2. **La adopción se diseña con champions y lotes (EN: *batch*).** Acceso sin habilitación se queda en chat básico; la adopción desigual (EN: *lumpy adoption*) nunca estandariza la ganancia.
3. **Diligence mantiene fiable el trabajo asistido por IA.** Mismos estándares de corrección, seguridad y mantenibilidad (EN: *maintainability*), y el autor debe poder explicar lo enviado: todo en una verification checklist que hace de puerta (EN: *gate*) antes de producción.
4. **El soporte operativo es traducción + autosuficiencia (EN: *self-sufficiency*).** Conectar síntomas (EN: *symptom*) con causas de arquitectura y dejar runbooks y escalation paths para que el equipo te necesite solo en lo nuevo.

Con esto termina el track de Architect: de la primera frase del stakeholder, pasando por diseño, integración, gobernanza y handoff, hasta el equipo que lo adopta y opera.

**Fuentes que cita el módulo:** Building with the Claude API (Skilljar); docs de configuración de Claude Code (code.claude.com: CLAUDE.md vs settings ejecutables, permisos, hooks, MCP, managed settings); docs de Skills de Claude Code y provisioning de organization Skills; gestión de plugins de organización (marketplaces, asignación a grupos, install preferences, required/default install, ocultar/deprecar, subida manual, sincronización con GitHub, actualización y retirada).

---

## Repaso rápido M5

**Checklist:**
- [ ] Sé qué incluye una shared configuration de Claude Code (CLAUDE.md, tools/MCP, permission posture).
- [ ] Sé el patrón champion + batches y el ejemplo (200 personas, 4 departamentos, 2 semanas, sesión de 45 min con 5 compañeros).
- [ ] Sé los 4 mecanismos de distribución de Skills y cuál tiene/no tiene rollback.
- [ ] Sé que los server-managed settings (polling cada hora) **no** son distribución de Skills.
- [ ] Sé los 4 elementos de la spend posture.
- [ ] Sé los 2 modos de fallo (EN: *failure mode*) de adopción.
- [ ] Sé qué es Diligence y las 4 dimensiones de la verification checklist.
- [ ] Sé la tabla síntoma (EN: *symptom*) → causa → primera acción (4 filas).
- [ ] Sé la diferencia runbook vs escalation path.

**Preguntas tipo examen:**

1. *Una skill debe llegar a toda la org, sin necesidad de versionado.* → **Org-provisioned Skill** (Organization settings › Skills).
2. *Una skill debe ejecutarse igual en todos los departamentos y poder revertirse.* → **Plugin** gestionado por la organización (versionado desde repo + rollback + targeting).
3. *Convenciones de un equipo en sus repos.* → **Claude Code project Skill** en `.claude/skills/`.
4. *Productos del partner llaman una capacidad por API.* → **API Skill** (version pinning explícito).
5. *¿Qué mecanismo no tiene rollback nativo?* → La **org-provisioned Skill** (re-subida manual).
6. *El equipo solo usa Claude como chat de preguntas.* → **Stalling at basic chat**: habilitar tool use, asistencia consciente del repo y skills empaquetadas dentro del flujo.
7. *Tests en verde pero el autor no sabe explicar el cambio.* → **No mergear** hasta que lo explique (human understanding).
8. *Pico de latencia.* → Contexto creció, tool lenta o caché sin aciertos; buscar el span más lento en trazas (EN: *trace*).
9. *Coste sube sin más uso.* → Tier de modelo subiendo o caching retrocedido; revisar tier por petición y cache hit rate.
10. *Calidad baja gradualmente sin cambios de código.* → Modelo/prompt cambiado o **retrieval drift**; comparar contra el eval set y añadir la entrada al runbook.

---

## Términos clave ES → EN

Equivalencias de los términos en español de estos apuntes con el término en inglés que verás en el examen.

| En estos apuntes | En el examen (EN) |
|---|---|
| adopción desigual | **lumpy adoption** |
| apagar el fuego | **firefighting** |
| autosuficiencia | **self-sufficiency** |
| configuración compartida | **shared configuration** |
| despliegue | **deployment** |
| dueño | **owner** |
| entregable | **deliverable** |
| lote | **batch** |
| mantenibilidad | **maintainability** |
| modo de fallo | **failure mode** |
| puerta | **gate** |
| restricciones | **constraint** |
| síntomas | **symptom** |
| traza | **trace** |
| veredicto | **verdict** |
