# Spanish (220 pages)

Source: https://code.claude.com/docs/_llms/es.txt

> Primeros pasos, Crea con Claude Code, Plugins, Administración, Configuración, Referencia, Agent SDK, Recursos.

# Claude Code Docs: Spanish

> Official documentation for Claude Code, Anthropic's agentic coding tool available in the terminal, IDE, desktop app, and browser. Covers installation, configuration, skills, subagents, hooks, MCP, the Agent SDK, and reference material.

## Spanish

### Primeros pasos

#### Primeros pasos

- [Descripción general](https://code.claude.com/docs/es/overview.md): Claude Code es una herramienta de codificación agencial que lee tu base de código, edita archivos, ejecuta comandos e integra con tus herramientas de desarrollo. Disponible en tu terminal, IDE, aplicación de escritorio y navegador.
- [Inicio rápido](https://code.claude.com/docs/es/quickstart.md): Instala Claude Code en tu terminal, inicia sesión y usa la CLI para explorar tu base de código y hacer tu primer cambio de código.
- [Registro de cambios](https://code.claude.com/docs/es/changelog.md)

#### Conceptos básicos

- [Cómo funciona Claude Code](https://code.claude.com/docs/es/how-claude-code-works.md): Comprenda el bucle agentico, las herramientas integradas y cómo Claude Code interactúa con su proyecto.
- [Extender Claude Code](https://code.claude.com/docs/es/features-overview.md): Comprenda cuándo usar CLAUDE.md, Skills, subagents, hooks, MCP y plugins.
- [Explorar el directorio .claude](https://code.claude.com/docs/es/claude-directory.md): Dónde Claude Code lee CLAUDE.md, settings.json, hooks, skills, commands, subagents, workflows, rules y auto memory. Explore el directorio .claude en su proyecto y ~/.claude en su directorio de inicio.
- [Explorar la ventana de contexto](https://code.claude.com/docs/es/context-window.md): Una simulación interactiva de cómo se llena la ventana de contexto de Claude Code durante una sesión. Vea qué se carga automáticamente, cuánto cuesta cada lectura de archivo y cuándo se activan las reglas y hooks.
- [Cómo Claude Code utiliza la caché de prompts](https://code.claude.com/docs/es/prompt-caching.md): Descubre por qué un cambio de modelo desencadena un turno lento sin caché en Claude Code, qué cuesta `/compact` y cómo verificar tu tasa de aciertos de la caché de prompts.

#### Usar Claude Code

- [Cómo Claude recuerda tu proyecto](https://code.claude.com/docs/es/memory.md): Dale a Claude instrucciones persistentes con archivos CLAUDE.md o AGENTS.md, y deja que Claude acumule aprendizajes automáticamente con la memoria automática.
- [Gestionar sesiones](https://code.claude.com/docs/es/sessions.md): Nombre, reanude, ramifique y cambie entre conversaciones de Claude Code. Cubre `--continue`, `--resume`, `--from-pr`, el selector `/resume`, nombres de sesión, exportación de transcripciones y dónde se almacenan las transcripciones.
- [Flujos de trabajo comunes](https://code.claude.com/docs/es/common-workflows.md): Guías paso a paso para explorar bases de código, corregir errores, refactorizar, probar y otras tareas cotidianas con Claude Code.
- [Biblioteca de prompts](https://code.claude.com/docs/es/prompt-library.md): Prompts para copiar y pegar en Claude Code, etiquetados por tarea y rol.
- [Mejores prácticas para Claude Code](https://code.claude.com/docs/es/best-practices.md): Aprovecha más Claude Code: dile a Claude lo que no puede ver, dale una verificación que ejecutar y aplica las reglas que no pueden tener excepciones.

#### Plataformas e integraciones

- [Plataformas e integraciones](https://code.claude.com/docs/es/platforms.md): Elija dónde ejecutar Claude Code y qué conectar. Compare la CLI, Desktop, VS Code, JetBrains, web, móvil e integraciones como Chrome, Slack e CI/CD.
- [Continúe sesiones locales desde cualquier dispositivo con Remote Control](https://code.claude.com/docs/es/remote-control.md): Continúe una sesión local de Claude Code desde su teléfono, tableta o cualquier navegador usando Remote Control. Funciona con claude.ai/code y la aplicación móvil de Claude.
- [Deje que Claude coordine el trabajo en curso con Projects](https://code.claude.com/docs/es/claude-projects.md): Proporcione a Claude un conjunto de trabajo relacionado en una conversación y deje que coordine sesiones en la nube paralelas que compartan repositorios, instrucciones y memoria.
- [Claude Code en dispositivos móviles](https://code.claude.com/docs/es/mobile.md): Inicie, supervise y dirija tareas de Claude Code desde su teléfono con la aplicación Claude para iOS y Android.
- [Usar Claude Code con Chrome](https://code.claude.com/docs/es/chrome.md): Conecta Claude Code a tu navegador Chrome para probar aplicaciones web, depurar con registros de consola, automatizar el relleno de formularios y extraer datos de páginas web.
- [Permite que Claude use tu computadora desde la CLI](https://code.claude.com/docs/es/computer-use.md): Habilita computer use en la CLI de Claude Code para que Claude pueda abrir aplicaciones, hacer clic, escribir y ver tu pantalla en macOS. Prueba aplicaciones nativas, depura problemas visuales y automatiza herramientas solo GUI sin salir de tu terminal.
- [Usar Claude Code en VS Code](https://code.claude.com/docs/es/vs-code.md): Instala y configura la extensión Claude Code para VS Code. Obtén asistencia de codificación con IA con diffs en línea, menciones @, revisión de planes y atajos de teclado.
- [JetBrains IDEs](https://code.claude.com/docs/es/jetbrains.md): Utiliza Claude Code con JetBrains IDEs incluyendo IntelliJ, PyCharm, WebStorm y más
- [Claude Tag](https://code.claude.com/docs/es/claude-tag.md): Integra Claude en los canales de Slack de tu equipo con Claude Tag y encuentra su documentación de configuración y uso en claude.com.

##### Claude Code en la nube

- [Comienza con Claude Code en la nube](https://code.claude.com/docs/es/web-quickstart.md): Ejecuta Claude Code en la nube desde tu navegador o teléfono. Conecta un repositorio de GitHub, envía una tarea y revisa el PR sin configuración local.
- [Usar Claude Code en la nube](https://code.claude.com/docs/es/claude-code-on-the-web.md): Ejecuta sesiones de Claude Code en la nube desde tu navegador, teléfono, aplicación de escritorio o terminal, muévelas con `--cloud` y `--teleport`, y corrige automáticamente pull requests.
- [Compartir una sesión en la nube o de Remote Control](https://code.claude.com/docs/es/share-sessions.md): Revisa lo que pueden leer los destinatarios de una sesión compartida de Claude Code, elige quién puede abrir el enlace y deja de compartir.
- [Automatizar el trabajo con tareas programadas](https://code.claude.com/docs/es/routines.md): Pon Claude Code en piloto automático. Crea tareas programadas, antes llamadas rutinas, que se ejecutan en la nube según un horario, mediante llamadas a la API o ante eventos de GitHub.

##### Claude Code en el escritorio

- [Comenzar con la aplicación de escritorio](https://code.claude.com/docs/es/desktop-quickstart.md): Instale la aplicación de escritorio de Claude, abra la pestaña Code e inicie su primera sesión de Claude Code en una carpeta de proyecto en su computadora.
- [Aplicación de escritorio](https://code.claude.com/docs/es/desktop.md): Aproveche al máximo Claude Code Desktop: sesiones paralelas con aislamiento de Git, diseño de panel de arrastrar y soltar, terminal integrada y editor de archivos, chats laterales, uso de computadora, envíe sesiones desde su teléfono, revisión visual de diferencias, vistas previas de aplicaciones, m…
- [Claude Desktop en Linux (beta)](https://code.claude.com/docs/es/desktop-linux.md): Instala y actualiza la aplicación de escritorio Claude en Ubuntu y Debian
- [Claude Code Desktop en WSL](https://code.claude.com/docs/es/desktop-wsl.md): Ejecutar sesiones de Code dentro de una distribución WSL 2 en Windows
- [Programar tareas recurrentes en Claude Code Desktop](https://code.claude.com/docs/es/desktop-scheduled-tasks.md): Configure tareas programadas en Claude Code Desktop para ejecutar Claude automáticamente de forma recurrente para revisiones de código diarias, auditorías de dependencias o resúmenes matutinos.
- [Prueba aplicaciones iOS en el simulador](https://code.claude.com/docs/es/desktop-ios-simulator.md): Claude Code Desktop abre tu aplicación en el panel del Simulador de iOS cuando Claude la compila, ejecuta o verifica.

#### Revisión de código y pull requests

- [Claude Ship](https://code.claude.com/docs/es/claude-ship.md): Conoce los agentes de Claude Ship para pull requests de GitHub: Code Review, PR Steward y Claude Approvals
- [Claude Code con GitHub Enterprise Server](https://code.claude.com/docs/es/github-enterprise-server.md): Conecte Claude Code a su instancia de GitHub Enterprise Server autohospedada para sesiones en la nube, revisión de código y mercados de plugins.

##### Code Review

- [Code Review](https://code.claude.com/docs/es/code-review.md): Detecta errores en pull requests de GitHub con Code Review: Claude revisa cada cambio, verifica sus hallazgos y comenta en línea. Para los planes Team y Enterprise
- [Configurar Code Review](https://code.claude.com/docs/es/code-review-setup.md): Activa Code Review para tu organización de Claude: conecta GitHub, instala la Claude GitHub App, elige los repositorios y establece cuándo se ejecutan las revisiones
- [Personalizar Code Review](https://code.claude.com/docs/es/code-review-customize.md): Ajusta lo que Code Review señala en tus pull requests con REVIEW.md y CLAUDE.md: recalibra la severidad, omite rutas, agrega comprobaciones y consulta qué copia se aplica.
- [Leer y solicitar revisiones en un pull request](https://code.claude.com/docs/es/code-review-pull-requests.md): Lee los hallazgos de Code Review en tu pull request de GitHub, respóndelos o descártalos, y solicita una revisión con `@claude review`.
- [Costos y uso de Code Review](https://code.claude.com/docs/es/code-review-costs.md): Estima y limita lo que tu organización gasta en Claude Code Review: cómo se facturan las revisiones mediante créditos de uso, qué determina el costo y dónde hacer seguimiento del uso.
- [Solución de problemas de Code Review](https://code.claude.com/docs/es/code-review-troubleshooting.md): Corrige una revisión de Code Review que no se inició, falló o se omitió por presupuesto, encuentra hallazgos que faltan y resuelve problemas de configuración y de `REVIEW.md`.

##### Gestor de PR

- [PR Steward](https://code.claude.com/docs/es/pr-steward.md): Deja que PR Steward envíe correcciones a tus pull requests de GitHub para checks fallidos, conflictos de fusión y comentarios de revisión
- [Configurar PR Steward](https://code.claude.com/docs/es/pr-steward-setup.md): Activa PR Steward para tu organización de Claude: exige revisiones, agrega un repositorio, establece límites de gasto y elige cuándo se inicia y para qué autores
- [Trabaja con PR Steward en un pull request](https://code.claude.com/docs/es/pr-steward-pull-requests.md): Consulta lo que PR Steward agrega a tu pull request de GitHub, dale instrucciones, inícialo o detenlo con un comentario o una etiqueta, y limita lo que hace por ti
- [A qué puede acceder PR Steward](https://code.claude.com/docs/es/pr-steward-security.md): Comprueba qué identidad de GitHub, permisos y repositorios usa PR Steward, dónde se ejecutan sus sesiones y qué limita las aprobaciones y las fusiones
- [Solución de problemas de PR Steward](https://code.claude.com/docs/es/pr-steward-troubleshooting.md): Corrige un PR Steward que no se inició, se detuvo o se pausó en un pull request de GitHub, y resuelve los mensajes que ve un Owner mientras lo configura

##### Aprobaciones de Claude

- [Claude Approvals](https://code.claude.com/docs/es/approvals.md): Define cuántas personas necesita una ruta de tu repositorio de GitHub, y dónde puede aprobar Claude, con un archivo de política y una verificación en los pull requests
- [Configurar Claude Approvals](https://code.claude.com/docs/es/approvals-setup.md): Activa Claude Approvals en un repositorio de GitHub: empieza en modo de observación, aplica la política, exige la verificación, limita lo que gasta y desactívalo
- [Trabajar con Claude Approvals en un pull request](https://code.claude.com/docs/es/approvals-pull-requests.md): Averigua qué significa el título de una comprobación de Claude Approvals y qué hacer a continuación, usa los comandos de comentario y gestiona los pull requests de Claude y de forks
- [Claude Approvals y tus reglas de GitHub](https://code.claude.com/docs/es/approvals-github-rules.md): Descubre cómo funciona la comprobación de Claude Approvals con las revisiones obligatorias, CODEOWNERS y las colas de fusión, qué puede fusionarse sin revisión humana y quién puede cambiar una política
- [Referencia del archivo de políticas de Claude Approvals](https://code.claude.com/docs/es/approvals-policy.md): Referencia del archivo de políticas de Claude Approvals, `.claude/approvals.yml`: sus claves, cómo se combinan sus reglas, cómo se cuentan las aprobaciones y una política de ejemplo.
- [Clasificadores de Claude Approvals](https://code.claude.com/docs/es/approvals-classifiers.md): Haz que una regla de Claude Approvals dependa de la respuesta de Code Review o de una pregunta que tú definas. Agrega un clasificador, lee su respuesta y limita lo que cuesta una ejecución.
- [Solución de problemas de Claude Approvals](https://code.claude.com/docs/es/approvals-troubleshooting.md): Corrige una comprobación de Claude Approvals que no apareció o no pasa, un archivo de política que Approvals rechaza y un clasificador que no da respuesta

##### /ship y /steward

- [Prepara un pull request con /ship y /steward](https://code.claude.com/docs/es/ship-command.md): Ejecuta `/ship` para abrir un pull request de GitHub, obtener una revisión y hacer que Claude trabaje en los comentarios y las comprobaciones fallidas, o `/steward` para omitir la revisión en uno ya abierto.
- [Solución de problemas de /ship y /steward](https://code.claude.com/docs/es/ship-command-troubleshooting.md): Busca un mensaje o un síntoma de `/ship` o `/steward`: un comando que falta, nada con commit ni push, una vigilancia que no se inició o una que se detuvo.

##### Revisiones bajo demanda

- [Revisa localmente con /code-review](https://code.claude.com/docs/es/code-review-local.md): Ejecuta `/code-review` en una sesión de Claude Code para encontrar bugs en los cambios de tu rama, apunta la revisión a un pull request o una ruta, y haz que Claude aplique las correcciones.
- [Encuentra errores con ultrareview](https://code.claude.com/docs/es/ultrareview.md): Ejecuta una revisión de código profunda y multiagente en la nube con /code-review ultra para encontrar y verificar errores antes de fusionar.

##### Análisis de seguridad

- [Detectar problemas de seguridad mientras Claude escribe código](https://code.claude.com/docs/es/security-guidance.md): Instale el plugin security-guidance para que Claude revise sus propios cambios de código en busca de vulnerabilidades y las corrija en la misma sesión.
- [Escanea tu base de código en busca de vulnerabilidades](https://code.claude.com/docs/es/claude-security.md): Instala el plugin Claude Security para escanear tu base de código en busca de vulnerabilidades en una sesión de Claude Code y convertir los hallazgos en parches que revisas y aplicas.

##### Ejecuta Claude en tu propio CI

- [Claude Code GitHub Actions](https://code.claude.com/docs/es/github-actions.md): Ejecute Claude Code en flujos de trabajo de GitHub Actions para responder a menciones @claude, automatizar tareas y convertir problemas en solicitudes de extracción
- [Usar Claude Code GitHub Actions con proveedores en la nube](https://code.claude.com/docs/es/github-actions-cloud-providers.md): Ejecute Claude Code GitHub Actions a través de Amazon Bedrock, Google Cloud's Agent Platform o Microsoft Foundry en lugar de la API de Claude
- [Claude Code GitLab CI/CD](https://code.claude.com/docs/es/gitlab-ci-cd.md): Aprenda a integrar Claude Code en su flujo de trabajo de desarrollo con GitLab CI/CD

### Crea con Claude Code

#### Agentes y trabajo en paralelo

- [Ejecutar agentes en paralelo](https://code.claude.com/docs/es/agents.md): Compare las formas en que Claude Code puede realizar múltiples tareas simultáneamente: subagentes, vista de agentes, equipos de agentes, flujos de trabajo dinámicos y proyectos.
- [Crear subagentes personalizados](https://code.claude.com/docs/es/sub-agents.md): Cree y utilice subagentes de IA especializados en Claude Code para flujos de trabajo específicos de tareas y una mejor gestión del contexto.
- [Gestionar múltiples agentes con la vista de agentes](https://code.claude.com/docs/es/agent-view.md): Distribuya y gestione muchas sesiones de Claude Code desde una pantalla. La vista de agentes muestra qué está haciendo cada sesión y cuáles necesitan su entrada.
- [Orquestar equipos de sesiones de Claude Code](https://code.claude.com/docs/es/agent-teams.md): Coordine múltiples instancias de Claude Code trabajando juntas como un equipo, con tareas compartidas, mensajería entre agentes y gestión centralizada.
- [Mensajería entre tus otras sesiones de Claude Code](https://code.claude.com/docs/es/cross-session-messaging.md): Permite que Claude liste y envíe mensajes a tus otras sesiones de Claude Code en esta máquina, y alcance tus sesiones en otras máquinas o en la web.
- [Orquestar subagentes a escala con flujos de trabajo dinámicos](https://code.claude.com/docs/es/workflows.md): Los dynamic workflows orquestan muchos subagentes a partir de un script que Claude escribe y que puede volver a ejecutar. Úselos para auditorías de base de código, migraciones grandes e investigación con verificación cruzada.
- [Ejecutar sesiones paralelas con worktrees](https://code.claude.com/docs/es/worktrees.md): Aisle sesiones paralelas de Claude Code en worktrees de git separados para que los cambios no colisionen. Cubre la bandera `--worktree`, aislamiento de subagentes, `.worktreeinclude`, limpieza y hooks de VCS no-git.

#### MCP

- [Conectarse a servidores MCP](https://code.claude.com/docs/es/mcp-quickstart.md): Agregue un servidor MCP a Claude Code, verifique la conexión y encuentre la configuración en el disco.
- [Conectar Claude Code a herramientas mediante MCP](https://code.claude.com/docs/es/mcp.md): Aprende cómo conectar Claude Code a tus herramientas con el Model Context Protocol.

#### Skills

- [Extender Claude con skills](https://code.claude.com/docs/es/skills.md): Cree, gestione y comparta skills para extender las capacidades de Claude en Claude Code. Incluye comandos personalizados y skills agrupados.

#### Artefactos

- [Compartir salida de sesión como artefactos](https://code.claude.com/docs/es/artifacts.md): Los artefactos convierten el trabajo de Claude Code en páginas interactivas en vivo en claude.ai que puede mantener privadas, compartir con su organización o publicar en un enlace público.

#### Automatización

- [Automatizar acciones con hooks](https://code.claude.com/docs/es/hooks-guide.md): Ejecuta comandos de shell automáticamente cuando Claude Code edita archivos, finaliza tareas o necesita entrada. Formatea código, envía notificaciones, valida comandos y aplica reglas del proyecto.
- [Enviar eventos a una sesión en ejecución con channels](https://code.claude.com/docs/es/channels.md): Utilice channels para enviar mensajes, alertas y webhooks a su sesión de Claude Code desde un servidor MCP. Reenvíe resultados de CI, mensajes de chat y eventos de monitoreo para que Claude pueda reaccionar mientras está fuera.
- [Ejecutar prompts en un horario](https://code.claude.com/docs/es/scheduled-tasks.md): Utilice /loop y las herramientas de programación cron para ejecutar prompts repetidamente, sondear el estado o establecer recordatorios únicos dentro de una sesión de Claude Code.
- [Mantener a Claude trabajando hacia un objetivo](https://code.claude.com/docs/es/goal.md): Establezca una condición de finalización con /goal y Claude seguirá trabajando hasta que se cumpla, un modelo juzgue que es imposible, o un error que deba corregir borre el objetivo.
- [Ejecutar Claude Code mediante programación](https://code.claude.com/docs/es/headless.md): Utilice el Agent SDK para ejecutar Claude Code mediante programación desde la CLI, Python o TypeScript.
- [Iniciar sesiones desde enlaces](https://code.claude.com/docs/es/deep-links.md): Abre una sesión de Claude Code en la terminal desde una URL. Inserta enlaces `claude-cli://` en runbooks, alertas y paneles para que un clic abra Claude Code en el repositorio correcto con el prompt correcto.

#### Guías

- [Configurar Claude Code en un monorepo o codebase grande](https://code.claude.com/docs/es/large-codebases.md): Configure Claude Code para monorepos y codebases de árbol único grande con archivos CLAUDE.md anidados, worktrees dispersos, inteligencia de código y skills por paquete para que Claude se mantenga enfocado en el código en el que está trabajando.

#### Solución de problemas

- [Solucionar problemas de instalación e inicio de sesión](https://code.claude.com/docs/es/troubleshoot-install.md): Corrige errores de comando no encontrado, PATH, permisos, red y autenticación al instalar o iniciar sesión en Claude Code.
- [Solución de problemas](https://code.claude.com/docs/es/troubleshooting.md): Corrige el alto uso de CPU o memoria, cuelgues, thrashing de auto-compact, y problemas de búsqueda en Claude Code, y encuentra la página correcta para otros problemas.
- [Depura tu configuración](https://code.claude.com/docs/es/debug-your-config.md): Diagnostica por qué CLAUDE.md, configuración, hooks, servidores MCP o skills no están surtiendo efecto. Usa /context, /doctor, /hooks y /mcp para ver qué se cargó realmente.
- [Referencia de errores](https://code.claude.com/docs/es/errors.md): Busca mensajes de error en tiempo de ejecución de Claude Code con lo que cada uno significa y cómo solucionarlo.

### Plugins

#### Plugins

- [Descripción general de plugins](https://code.claude.com/docs/es/plugins/overview.md): Comprenda qué es un plugin de Claude Code, cuándo necesita uno en lugar de una skill independiente o un servidor MCP, y qué página leer para instalar o crear uno.

#### Usa plugins

- [Instalar y administrar plugins](https://code.claude.com/docs/es/plugins/install.md): Instale plugins de Claude Code desde un marketplace en cualquier superficie que utilice, elija un alcance de instalación y actualícelos o elimínelos más tarde.
- [Los marketplaces de Anthropic](https://code.claude.com/docs/es/plugins/anthropic-marketplaces.md): Los marketplaces de plugins oficial y comunitario de Anthropic para Claude Code: sus nombres, repositorios, cómo agregar cada uno y dónde explorar sus plugins.
- [Plugins de inteligencia de código](https://code.claude.com/docs/es/plugins/code-intelligence.md): Instale un plugin de servidor de lenguaje para que Claude vea errores de tipo después de ediciones y navegue el código por símbolo, y responda al diálogo de recomendación del plugin LSP.
- [Seguridad y confianza de plugins](https://code.claude.com/docs/es/plugins/security.md): Decide si confiar en un plugin antes de instalarlo, desde lo que un plugin puede hacer en tu máquina hasta cómo revisar uno y eliminarlo.

#### Crear plugins

- [Crear un plugin de Claude Code](https://code.claude.com/docs/es/plugins/create.md): Construya su primer plugin de Claude Code desde un directorio vacío, pruébelo sin un marketplace y convierta una configuración .claude/ existente.
- [Agregar componentes a un plugin](https://code.claude.com/docs/es/plugins/components.md): Agrega skills, hooks, servidores MCP y otros tipos de componentes a un plugin de Claude Code, con un ejemplo que valida cada uno.
- [Dependencias de plugins](https://code.claude.com/docs/es/plugins/dependencies.md): Declare los plugins de los que depende su plugin, con rangos de versión como ^1.2, y vea cómo Claude Code instala, resuelve y elimina las dependencias.
- [Prueba plugins con evals](https://code.claude.com/docs/es/plugin-evals.md): Escriba casos de eval para su plugin de Claude Code, ejecútelos con claude plugin eval, califique los resultados, compare con una línea base sin plugin y controle CI en la puntuación.
- [Publicar y distribuir un plugin](https://code.claude.com/docs/es/plugins/publish.md): Publique un plugin de Claude Code a través de su propio marketplace o del directorio de Anthropic, con una lista de verificación previa al lanzamiento y cómo los usuarios reciben actualizaciones.
- [Medir el costo y el uso del plugin](https://code.claude.com/docs/es/plugins/measure.md): Mida el costo de tokens de un plugin de Claude Code, descubra si la gente aún lo usa y seleccione los eventos de telemetría para preguntas de plugins en toda la organización.
- [Recomienda tu plugin desde tu CLI](https://code.claude.com/docs/es/plugins/cli-hints.md): Solicita a los usuarios de Claude Code que instalen tu plugin del marketplace oficial emitiendo una etiqueta claude-code-hint desde tu CLI o SDK.

#### Mods

- [Descripción general de los mods](https://code.claude.com/docs/es/plugins/mods/overview.md): Agrega paneles, comandos y reglas para llamadas a herramientas a Claude Code con un mod. Descubre lo que puede hacer un mod, cómo crear o instalar uno y dónde se ejecutan los mods.
- [Crear un mod](https://code.claude.com/docs/es/plugins/mods/create.md): Pídele a Claude que escriba un mod de Claude Code a partir de una descripción, o escribe tú mismo uno que cuente las llamadas a herramientas y agregue un comando. Aprende el ciclo de recarga y validación.
- [Referencia de mods](https://code.claude.com/docs/es/plugins/mods/reference.md): Encuentra las declaraciones de tipos que enumeran cada evento, método y prop de los mods, y consulta la estructura de archivos, qué app dibuja qué y los límites.

##### Crear

- [Dibuja en la interfaz con un mod](https://code.claude.com/docs/es/plugins/mods/interface.md): Dibuja paneles, una franja sobre el prompt, botones y campos de texto desde un mod de Claude Code, gestiona pulsaciones y entradas, y conserva el estado entre redibujados y sesiones.
- [Galería de interfaz para mods](https://code.claude.com/docs/es/plugins/mods/gallery.md): Consulta los elementos de interfaz que puede dibujar un mod de Claude Code, como texto, botones, campos, Markdown, código y diffs, con código de ejemplo y capturas de pantalla de la terminal.
- [Reaccionar a eventos con un mod](https://code.claude.com/docs/es/plugins/mods/events.md): Maneja eventos de Claude Code desde un mod: observa, reescribe o responde llamadas a herramientas, prompts y turnos, filtra qué eventos maneja un hook y planifica para otros mods.
- [Usa la API de mods](https://code.claude.com/docs/es/plugins/mods/api.md): Llama a la API de mods desde un mod de Claude Code para agregar comandos y herramientas, llamar a un modelo, ejecutar trabajo con un temporizador, enviar mensajes a otras sesiones y acceder a archivos y a la red.

##### Prueba y soluciona problemas

- [Probar un mod](https://code.claude.com/docs/es/plugins/mods/test.md): Escribe pruebas automatizadas para un mod de Claude Code que disparan eventos, simulan las respuestas de Claude Code y presionan botones, sin sesión, inicio de sesión ni red.
- [Solucionar problemas de un mod](https://code.claude.com/docs/es/plugins/mods/troubleshoot.md): Descubre por qué un mod de Claude Code no hace nada: relaciona el síntoma o mensaje con su causa, consulta los mensajes de rechazo y lee el registro de depuración.

#### Administrar un marketplace

- [Crear un marketplace](https://code.claude.com/docs/es/plugins/create-marketplace.md): Cree un marketplace de plugins a partir de un archivo marketplace.json y pruébelo localmente antes de alojarlo.
- [Alojar y mantener un marketplace](https://code.claude.com/docs/es/plugins/host-marketplace.md): Publique un marketplace de plugins donde los usuarios puedan acceder a él, otorgue acceso a uno privado y lance actualizaciones y cambios de nombre sin romper las instalaciones.
- [Recomendar plugins para su organización](https://code.claude.com/docs/es/plugins/relevance.md): Agregue un bloque de relevancia a las entradas de plugins del marketplace para que Claude Code los sugiera cuando el trabajo de un usuario coincida, y permita el marketplace en la configuración administrada.

#### Administra los plugins de tu organización

- [Administrar plugins de Claude Code para su organización](https://code.claude.com/docs/es/plugins/org.md): Controle qué plugins instala Claude Code y permite en todas las máquinas de su organización mediante configuración administrada.
- [Administra los mods de tu organización](https://code.claude.com/docs/es/plugins/mods/admin.md): Controla los mods de Claude Code con la configuración administrada: detén los mods instalados por los usuarios, permite solo los tuyos, revisa lo que puede hacer un mod y aplica políticas con tu propio mod.

#### Solución de problemas

- [Solucionar problemas de plugins](https://code.claude.com/docs/es/plugins/troubleshooting.md): Corrija errores de plugins en Claude Code. Encuentre el mensaje exacto que vio, agrupado por etapa desde donde /plugin se ejecuta hasta la instalación y la política de la organización.
- [Referencia de carga de plugins](https://code.claude.com/docs/es/plugins/loading.md): Rastrear desde dónde Claude Code carga cada plugin, qué archivo de configuración decide si se carga, y por qué una actualización no cambió nada.

#### Referencia

- [Referencia del manifiesto de plugins](https://code.claude.com/docs/es/plugins/manifest-reference.md): Referencia de plugin.json: campos con tipos y valores predeterminados, formas de ruta aceptadas y los esquemas de userConfig y de variables de entorno.
- [Referencia de marketplace](https://code.claude.com/docs/es/plugins/marketplace-reference.md): Referencia de los campos de marketplace.json, las entradas de plugins y los objetos de origen de plugin y marketplace, con dónde es válido cada uno.
- [Referencia de comandos de plugins](https://code.claude.com/docs/es/plugins/cli-reference.md): Referencia de los comandos de shell claude plugin, /plugin y /reload-plugins en una sesión, y las banderas que cargan un plugin para una sesión.

### Administración

#### Configuración y acceso

- [Configurar Claude Code para su organización](https://code.claude.com/docs/es/admin-setup.md): Un mapa de decisiones para administradores que implementan Claude Code, cubriendo proveedores de API, configuración administrada, aplicación de políticas, monitoreo de uso y manejo de datos.
- [Configuración avanzada](https://code.claude.com/docs/es/setup.md): Requisitos del sistema, instalación específica de plataforma, gestión de versiones y desinstalación para Claude Code.
- [Autenticación](https://code.claude.com/docs/es/authentication.md): Inicie sesión en Claude Code y configure la autenticación para individuos, equipos y organizaciones.
- [Implementar configuración administrada](https://code.claude.com/docs/es/managed-settings.md): Implementar configuración administrada en la máquina de cada desarrollador: mecanismos de entrega por SO, cómo Claude Code combina fuentes administradas y cómo verificar la aplicación.
- [Configurar la configuración administrada por servidor](https://code.claude.com/docs/es/server-managed-settings.md): Configure Claude Code centralmente para su organización a través de configuración entregada por servidor, sin requerir infraestructura de administración de dispositivos.
- [Controlar el acceso a servidores MCP para su organización](https://code.claude.com/docs/es/managed-mcp.md): Restrinja qué servidores MCP pueden agregar o conectar los usuarios, o proporcione servidores a todos los usuarios, con archivos de configuración administrados, configuración administrada, listas de permitidos y listas de denegados.
- [Configurar el modo automático](https://code.claude.com/docs/es/auto-mode-config.md): Indica al clasificador del modo automático en qué repositorios, buckets y dominios confía tu organización, establece tus propias reglas de bloqueo y permiso, e inspecciona tu configuración.

#### Despliegue

- [Descripción general de implementación empresarial](https://code.claude.com/docs/es/third-party-integrations.md): Aprenda cómo Claude Code puede integrarse con varios servicios de terceros e infraestructura para cumplir con los requisitos de implementación empresarial.
- [Disponibilidad de características](https://code.claude.com/docs/es/feature-availability.md): Compara qué características de Claude Code funcionan en cada plan de suscripción de Anthropic, la Consola de Anthropic y proveedores de nube como Amazon Bedrock y Google Cloud.
- [Claude Code en Amazon Bedrock](https://code.claude.com/docs/es/amazon-bedrock.md): Aprenda a configurar Claude Code a través de Amazon Bedrock, incluyendo configuración, configuración de IAM y solución de problemas.
- [Claude Code en Claude Platform on AWS](https://code.claude.com/docs/es/claude-platform-on-aws.md): Configura Claude Code para usar la API de Claude operada por Anthropic con autenticación de AWS, control de acceso IAM y facturación de AWS Marketplace.
- [Claude Code con modelos de Claude en Google Cloud (administrados por Anthropic)](https://code.claude.com/docs/es/claude-models-on-google-cloud-anthropic-managed.md): Configura Claude Code para usar la API de Claude que Anthropic ejecuta a través de tu proyecto de Google Cloud, con credenciales de Google Cloud, IAM y facturación de Marketplace.
- [Claude Code en la Plataforma de Agentes de Google Cloud](https://code.claude.com/docs/es/google-vertex-ai.md): Aprenda a configurar Claude Code a través de la Plataforma de Agentes de Google Cloud, anteriormente Vertex AI, incluida la configuración, la configuración de IAM y la solución de problemas.
- [Claude Code en Microsoft Foundry](https://code.claude.com/docs/es/microsoft-foundry.md): Aprende a configurar Claude Code a través de Microsoft Foundry, incluyendo configuración, instalación y solución de problemas.
- [Configuración de red empresarial](https://code.claude.com/docs/es/network-config.md): Configure Claude Code para entornos empresariales con servidores proxy, Autoridades de Certificación (CA) personalizadas y autenticación mutua de Seguridad de la Capa de Transporte (mTLS).
- [Ejecutar Claude Code detrás de un lanzador corporativo](https://code.claude.com/docs/es/corporate-launcher.md): Enrute los procesos que Claude Code inicia desde su propio binario, incluido el servicio de fondo y cada sesión de vista de agente, a través de un lanzador requerido con CLAUDE_CODE_PROCESS_WRAPPER o la configuración processWrapper.
- [Contenedores de desarrollo](https://code.claude.com/docs/es/devcontainer.md): Ejecuta Claude Code dentro de un contenedor de desarrollo para entornos consistentes e aislados en todo tu equipo.

#### Gateways

- [Ejecutar Claude Code a través de una puerta de enlace](https://code.claude.com/docs/es/gateways.md): Enrute Claude Code a través de una puerta de enlace autohospedada para credenciales centralizadas, seguimiento de uso y controles de costos. Cubre la arquitectura, la puerta de enlace de aplicaciones Claude de Anthropic y el uso de otros productos de puerta de enlace.

##### Gateway de apps de Claude

- [Puerta de enlace de aplicaciones Claude para Amazon Bedrock, Claude Platform en AWS, Google Cloud y Microsoft Foundry](https://code.claude.com/docs/es/claude-apps-gateway.md): Ejecute Claude Code a través de Amazon Bedrock, Claude Platform en AWS, Google Cloud o Microsoft Foundry detrás de una puerta de enlace autohospedada con inicio de sesión SSO, acceso a modelos por grupo y telemetría OTLP.
- [Configuración de la puerta de enlace de aplicaciones Claude](https://code.claude.com/docs/es/claude-apps-gateway-config.md): Referencia para cada opción de gateway.yaml: listener y TLS, OIDC, sesión, almacén Postgres, upstream de Bedrock, Claude Platform en AWS, Agent Platform de Google Cloud y Microsoft Foundry, enrutamiento de modelos, políticas administradas y telemetría.
- [Límites de gasto de la puerta de enlace de aplicaciones Claude](https://code.claude.com/docs/es/claude-apps-gateway-spend-limits.md): Limite el gasto de cada desarrollador a través de la puerta de enlace de aplicaciones Claude por día, semana o mes. Establezca límites con una API de administrador y la puerta de enlace los aplica en vivo en cada solicitud.
- [Implementación y operaciones de la puerta de enlace de aplicaciones Claude](https://code.claude.com/docs/es/claude-apps-gateway-deploy.md): Registre la puerta de enlace con su IdP, construya el contenedor, implemente en Kubernetes o Cloud Run, y opérelo: verificaciones de salud, rotación de secretos, actualizaciones y seguridad.
- [Implementar Claude apps gateway en AWS](https://code.claude.com/docs/es/claude-apps-gateway-on-aws.md): Un ejemplo práctico de ejecutar Claude apps gateway en AWS: ECS Fargate o EKS, Amazon RDS para PostgreSQL, AWS Secrets Manager, y autenticación basada en roles de IAM a Amazon Bedrock.
- [Desplegar Claude apps gateway en Google Cloud](https://code.claude.com/docs/es/claude-apps-gateway-on-gcp.md): Un ejemplo práctico de ejecutar Claude apps gateway en Google Cloud: Cloud Run o GKE, Cloud SQL para PostgreSQL, Secret Manager y autenticación de cuenta de servicio en Agent Platform de Google Cloud.

##### Otros gateways

- [Otras puertas de enlace LLM](https://code.claude.com/docs/es/llm-gateway.md): Enrute Claude Code a través de una puerta de enlace LLM que su organización ya ejecuta. Cubre la conexión de Claude Code a una puerta de enlace, el despliegue de una para su organización, y qué envía Claude Code a una puerta de enlace.
- [Conectar Claude Code a una puerta de enlace LLM](https://code.claude.com/docs/es/llm-gateway-connect.md): Apunte Claude Code a la puerta de enlace LLM de su organización. Compruebe si su administrador ya la configuró, o establezca la URL base y las credenciales usted mismo, luego verifique la conexión y corrija los errores de la puerta de enlace.
- [Implementar una puerta de enlace LLM para su organización](https://code.claude.com/docs/es/llm-gateway-rollout.md): Implemente un producto de puerta de enlace para Claude Code: configúrelo para reenviar lo que Claude Code envía, emita credenciales de desarrollador, distribuya la configuración a través de ajustes administrados y verifique la implementación.
- [Guía de compatibilidad de Claude Code gateway](https://code.claude.com/docs/es/llm-gateway-protocol.md): Mantenga un gateway LLM compatible con Claude Code: los endpoints que llama, los encabezados y campos de cuerpo a reenviar, y qué se rompe cuando se eliminan.

#### Uso y costos

- [Monitoreo](https://code.claude.com/docs/es/monitoring-usage.md): Aprende cómo habilitar y configurar OpenTelemetry para Claude Code.
- [Gestionar costos de manera efectiva](https://code.claude.com/docs/es/costs.md): Realice un seguimiento del uso de tokens, establezca límites de gasto del equipo y reduzca los costos de Claude Code con la gestión del contexto, la selección de modelos, la configuración del pensamiento extendido y los hooks de preprocesamiento.
- [Rastrear el uso del equipo con análisis](https://code.claude.com/docs/es/analytics.md): Ver métricas de uso de Claude Code, rastrear la adopción y medir la velocidad de ingeniería en el panel de análisis.

#### Seguridad y datos

- [Seguridad](https://code.claude.com/docs/es/security.md): Aprenda sobre las medidas de seguridad de Claude Code y las mejores prácticas para un uso seguro.
- [Uso de datos](https://code.claude.com/docs/es/data-usage.md): Conozca las políticas de uso de datos de Anthropic para Claude
- [Retención cero de datos](https://code.claude.com/docs/es/zero-data-retention.md): Obtén información sobre la Retención Cero de Datos (ZDR) para Claude Code, disponible para cuentas calificadas en Claude for Enterprise, incluido el alcance, las características deshabilitadas y cómo solicitar la habilitación.
- [Configura Claude Code (local mode) para una organización preparada para HIPAA](https://code.claude.com/docs/es/hipaa-setup.md): Prepara las computadoras de los desarrolladores para ejecutar Claude Code (local mode) con la configuración de HIPAA. Abarca versiones, acceso de red, configuración administrada y datos locales.

#### Adopción

- [Kit de comunicaciones](https://code.claude.com/docs/es/communications-kit.md): Anuncios de lanzamiento, mensajes de campaña de goteo y respuestas de preguntas frecuentes para implementar Claude Code en su organización de ingeniería.
- [Kit de campeón](https://code.claude.com/docs/es/champion-kit.md): Un manual para ingenieros que defienden Claude Code internamente: qué compartir, cómo responder preguntas y cómo aumentar la adopción en su equipo.

### Configuración

#### Configuración

- [Archivos de configuración y precedencia](https://code.claude.com/docs/es/settings.md): Cambie la configuración de Claude Code, elija el ámbito al que pertenece una clave, verifique el cambio y aprenda qué valor usa Claude Code cuando una clave se establece en varios lugares.
- [Toda la configuración](https://code.claude.com/docs/es/settings-reference.md): Referencia de las claves settings.json de Claude Code: dónde va cada una, su tipo y valor predeterminado, y un ejemplo listo para pegar, con un índice de claves.
- [Archivos de configuración de ejemplo](https://code.claude.com/docs/es/settings-example.md): Archivos settings.json realistas para un desarrollador, un equipo y una organización: copie uno, mantenga las claves que desee y cambie los valores.

#### Permisos y sandboxing

- [Configurar permisos](https://code.claude.com/docs/es/permissions.md): Controla a qué puede acceder Claude Code y qué puede hacer con reglas de permisos granulares, modos y políticas administradas.
- [Elige un modo de permisos](https://code.claude.com/docs/es/permission-modes.md): Controla si Claude pregunta antes de actuar. Cambia de modo de permisos con Shift+Tab en la CLI, el indicador de modo en VS Code o el selector de modo en Desktop.
- [Cargos por solicitudes del clasificador del modo automático](https://code.claude.com/docs/es/auto-mode-classifier-billing.md): Resuelve el aviso de Claude Code que indica que esta sesión no es elegible para las solicitudes sin cargo del clasificador del modo automático: qué significa, por qué aparece y qué hacer.
- [Configura la herramienta Bash en el sandbox](https://code.claude.com/docs/es/sandboxing.md): Restringe los archivos y hosts de red a los que pueden acceder los comandos de shell de Claude Code con el sandbox integrado. Actívalo, define el límite y corrige lo que deje de funcionar.
- [Elegir un entorno sandbox](https://code.claude.com/docs/es/sandbox-environments.md): Compare las opciones de sandbox de Claude Code: la herramienta Bash aislada integrada, el tiempo de ejecución sandbox, contenedores de desarrollo, Docker y máquinas virtuales. Elija el aislamiento adecuado para su modelo de amenaza.

#### Entornos

- [Configurar entornos en la nube](https://code.claude.com/docs/es/cloud-environments.md): Configure entornos en la nube para sesiones en la nube de Claude Code: niveles de acceso a la red, variables de entorno, scripts de configuración y almacenamiento en caché de entornos.

##### Entornos autoalojados

- [Entornos autohospedados](https://code.claude.com/docs/es/self-hosted-environments.md): Ejecute sesiones en la nube de Claude Code en la infraestructura que controla: configure un entorno autohospedado, implemente ejecutores y enrute sesiones a su propio cómputo.
- [Guía de inicio rápido de entornos autohospedados](https://code.claude.com/docs/es/self-hosted-environments-quickstart.md): Configure su primer entorno autohospedado: instale Claude Code, cree el entorno, inicie un runner y enrute una sesión hacia él.
- [Implementar entornos autohospedados en producción](https://code.claude.com/docs/es/self-hosted-environments-deploy.md): Ejecutar runners autohospedados en producción: endurecimiento de seguridad, control de salida de red, credenciales de git, recetas de Kubernetes y Compose, y solución de problemas.
- [Personalizar sesiones en entornos autohospedados](https://code.claude.com/docs/es/self-hosted-environments-configuration.md): Personaliza sesiones de entornos autohospedados con scripts contenedores para credenciales por sesión, hooks de ciclo de vida y generación de ejecutores bajo demanda.
- [Probar entornos autohospedados de extremo a extremo](https://code.claude.com/docs/es/self-hosted-environments-testing.md): Verifique una imagen de ejecutor autohospedado desde CI: envíe una sesión con la CLI, lea las respuestas de Claude a través de un hook Stop y ejecute el bucle completo.
- [Referencia de entornos autohospedados](https://code.claude.com/docs/es/self-hosted-environments-reference.md): Referencia para el ejecutor y el orquestador autohospedados: flags de CLI, variables de entorno y métricas de Prometheus.
- [Verificar la identidad de la sesión en entornos autohospedados](https://code.claude.com/docs/es/self-hosted-environments-identity.md): Verifique el JWT CLAUDE_CODE_SESSION_ACCESS_TOKEN para que los servicios en su red puedan confiar en las solicitudes de sesiones en su entorno autohospedado.

#### Modelo y respuestas

- [Configuración del modelo](https://code.claude.com/docs/es/model-config.md): Configure qué modelo utiliza Claude Code, niveles de esfuerzo, contexto extendido y la ventana de auto-compact
- [Acelera las respuestas con el modo rápido](https://code.claude.com/docs/es/fast-mode.md): Obtén respuestas más rápidas de Opus y Fable en Claude Code al activar o desactivar el modo rápido con `/fast`.
- [Escalar decisiones difíciles con la herramienta advisor](https://code.claude.com/docs/es/advisor.md): Empareje su modelo principal con un modelo advisor más fuerte que Claude consulta en momentos clave durante una tarea.
- [Ejecuta llamadas a herramientas desde código con Code Mode](https://code.claude.com/docs/es/code-mode.md): Prueba Code Mode, una función experimental en la que Claude escribe JavaScript que realiza varias llamadas a herramientas en un solo paso.
- [Estilos de salida](https://code.claude.com/docs/es/output-styles.md): Cambie el rol, tono y formato de respuesta de Claude Code con un estilo de salida integrado como Conciso o Explicativo, o escriba un estilo personalizado.

#### Interfaz

- [Configura tu terminal para Claude Code](https://code.claude.com/docs/es/terminal-config.md): Corrige Shift+Enter para saltos de línea, obtén una campana de terminal cuando Claude termine, configura tmux, coincide con el tema de color y habilita el modo Vim en la CLI de Claude Code.
- [Renderizado a pantalla completa](https://code.claude.com/docs/es/fullscreen.md): Habilite un modo de renderizado más suave y sin parpadeos con soporte de ratón y uso de memoria estable en conversaciones largas.
- [Usar Claude Code con un lector de pantalla](https://code.claude.com/docs/es/accessibility.md): Configure Claude Code para lectores de pantalla como VoiceOver y NVDA, además de configuración para ampliadores de pantalla, movimiento reducido y temas seguros para daltónicos.
- [Dictado de voz](https://code.claude.com/docs/es/voice-dictation.md): Hable sus indicaciones en la CLI de Claude Code con dictado de voz de mantener para grabar o tocar para grabar.
- [Personaliza tu línea de estado](https://code.claude.com/docs/es/statusline.md): Configura una barra de estado personalizada para monitorear el uso de la ventana de contexto, costos y estado de git en Claude Code
- [Personalizar atajos de teclado](https://code.claude.com/docs/es/keybindings.md): Personaliza atajos de teclado en Claude Code con un archivo de configuración de keybindings.

### Referencia

#### Referencia

- [Referencia de CLI](https://code.claude.com/docs/es/cli-reference.md): Referencia de la interfaz de línea de comandos de Claude Code, incluidos comandos y flags.
- [Comandos](https://code.claude.com/docs/es/commands.md): Referencia de los comandos disponibles en Claude Code, incluidos los comandos integrados y los skills incluidos.
- [Variables de entorno](https://code.claude.com/docs/es/env-vars.md): Referencia para variables de entorno que controlan el comportamiento de Claude Code.
- [Referencia de herramientas](https://code.claude.com/docs/es/tools-reference.md): Referencia de las herramientas que Claude Code puede usar, incluidos los requisitos de permisos y el comportamiento por herramienta.
- [Modo interactivo](https://code.claude.com/docs/es/interactive-mode.md): Referencia de atajos de teclado, modos de entrada y características interactivas en sesiones de Claude Code.
- [Checkpointing](https://code.claude.com/docs/es/checkpointing.md): Realiza un seguimiento, revierte y resume las ediciones y conversaciones de Claude para gestionar el estado de la sesión.
- [Referencia de hooks](https://code.claude.com/docs/es/hooks.md): Referencia para eventos de hooks de Claude Code, esquema de configuración, formatos de entrada/salida JSON, códigos de salida, hooks asincronos, hooks HTTP, hooks de prompt y hooks de herramientas MCP.
- [Referencia de canales](https://code.claude.com/docs/es/channels-reference.md): Construye un servidor MCP que envíe webhooks, alertas y mensajes de chat a una sesión de Claude Code. Referencia para el contrato de canal: declaración de capacidad, eventos de notificación, herramientas de respuesta, compuerta de remitente y retransmisión de permisos.

#### Glosario

- [Glosario](https://code.claude.com/docs/es/glossary.md): Definiciones de terminología de Claude Code. Aprenda qué significan agentic loop, compaction, CLAUDE.md, hooks, subagents, MCP y otros conceptos centrales.

### Agent SDK

#### Agent SDK

- [Descripción general del Agent SDK](https://code.claude.com/docs/es/agent-sdk/overview.md): Construya agentes de IA en producción con Claude Code como una biblioteca
- [Inicio rápido](https://code.claude.com/docs/es/agent-sdk/quickstart.md): Comience con el SDK de Agent de Python o TypeScript para crear agentes de IA que funcionen de forma autónoma
- [Migrar a Claude Agent SDK](https://code.claude.com/docs/es/agent-sdk/migration-guide.md): Guía para migrar los SDK de TypeScript y Python de Claude Code al Claude Agent SDK
- [Solucionar problemas del Agent SDK](https://code.claude.com/docs/es/agent-sdk/troubleshooting.md): Corrige los errores del Agent SDK: la CLI de Claude Code no se inicia o se cierra, tu generador de prompts lanza una excepción, un mensaje de herramienta es demasiado grande o falta la salida estructurada.

#### Crear agentes

- [Configura tu agente](https://code.claude.com/docs/es/agent-sdk/configuration.md): Configura sesiones del Agent SDK: compone el objeto de opciones, establece el modelo, el entorno y los límites, y encuentra la página de cada opción de característica.
- [Ejemplos](https://code.claude.com/docs/es/agent-sdk/examples.md): Encuentra un proyecto completo y ejecutable del Agent SDK o una receta guiada en el Claude Cookbook que coincida con lo que deseas construir.

#### Conceptos básicos

- [Cómo funciona el bucle del agente](https://code.claude.com/docs/es/agent-sdk/agent-loop.md): Comprenda el ciclo de vida de los mensajes, la ejecución de herramientas, la ventana de contexto y la arquitectura que potencia sus agentes SDK.
- [Usar características de Claude Code en el SDK](https://code.claude.com/docs/es/agent-sdk/claude-code-features.md): Cargue instrucciones de proyecto, skills, hooks y otras características de Claude Code en sus agentes SDK.
- [Trabajar con sesiones](https://code.claude.com/docs/es/agent-sdk/sessions.md): Cómo las sesiones persisten el historial de conversación del agente, y cuándo usar continue, resume y fork para volver a una ejecución anterior.
- [Persistir sesiones en almacenamiento externo](https://code.claude.com/docs/es/agent-sdk/session-storage.md): Refleja transcripciones de sesiones del SDK de Agent en su propio almacén de objetos, almacén de clave-valor o base de datos para que otros hosts puedan reanudar sus sesiones.

#### Entrada y salida

- [Enviar mensajes a un agente en ejecución](https://code.claude.com/docs/es/agent-sdk/streaming-vs-single-mode.md): Envía mensajes de seguimiento e imágenes a una sesión del Agent SDK con entrada en streaming, lee cada respuesta e interrumpe una respuesta para redirigir a Claude.
- [Gestionar aprobaciones e entrada de usuario](https://code.claude.com/docs/es/agent-sdk/user-input.md): Presente las solicitudes de aprobación y preguntas aclaratorias de Claude a los usuarios, luego devuelva sus decisiones al SDK.
- [Transmitir respuestas en tiempo real](https://code.claude.com/docs/es/agent-sdk/streaming-output.md): Obtener respuestas en tiempo real del Agent SDK mientras el texto y las llamadas de herramientas se transmiten
- [Obtener salida estructurada de agentes](https://code.claude.com/docs/es/agent-sdk/structured-outputs.md): Devuelve JSON validado desde flujos de trabajo de agentes usando JSON Schema, Zod o Pydantic. Obtén datos estructurados seguros en tipos después del uso de herramientas de múltiples turnos.

#### Amplía con herramientas

- [Dale a Claude herramientas personalizadas](https://code.claude.com/docs/es/agent-sdk/custom-tools.md): Define herramientas personalizadas con el servidor MCP en proceso del SDK del Agente Claude para que Claude pueda llamar a sus funciones, acceder a sus APIs y realizar operaciones específicas del dominio.
- [Conectar con herramientas externas usando MCP](https://code.claude.com/docs/es/agent-sdk/mcp.md): Configure servidores MCP para extender su agente con herramientas externas. Cubre tipos de transporte, búsqueda de herramientas para conjuntos grandes de herramientas, autenticación y manejo de errores.
- [Escala a muchas herramientas con búsqueda de herramientas](https://code.claude.com/docs/es/agent-sdk/tool-search.md): Escala tu agente a miles de herramientas descubriendo y cargando solo lo que se necesita, bajo demanda.
- [Subagentes en el SDK](https://code.claude.com/docs/es/agent-sdk/subagents.md): Define e invoque subagentes para aislar contexto, ejecutar tareas en paralelo y aplicar instrucciones especializadas en sus aplicaciones de Claude Agent SDK.

#### Personalizar comportamiento

- [Modificación de indicaciones del sistema](https://code.claude.com/docs/es/agent-sdk/modifying-system-prompts.md): Elija entre el preset `claude_code` y una indicación del sistema personalizada, y personalice el comportamiento con CLAUDE.md, estilos de salida, append, o una indicación completamente personalizada.
- [Extienda agentes con skills](https://code.claude.com/docs/es/agent-sdk/skills.md): Controle qué skills puede invocar Claude en sesiones del Claude Agent SDK, despache comandos por nombre y cree skills que sus sesiones descubran
- [Plugins en el SDK](https://code.claude.com/docs/es/agent-sdk/plugins.md): Cargue plugins personalizados para extender Claude Code con skills, agentes, hooks y servidores MCP a través del Agent SDK

#### Control y observabilidad

- [Configurar permisos](https://code.claude.com/docs/es/agent-sdk/permissions.md): Controle cómo su agente utiliza herramientas con modos de permiso, hooks y reglas declarativas de permitir/denegar.
- [Interceptar y controlar el comportamiento del agente con hooks](https://code.claude.com/docs/es/agent-sdk/hooks.md): Interceptar y personalizar el comportamiento del agente en puntos clave de ejecución con hooks
- [Revertir cambios de archivos con checkpointing](https://code.claude.com/docs/es/agent-sdk/file-checkpointing.md): Rastrear cambios de archivos durante sesiones de agente y restaurar archivos a cualquier estado anterior
- [Rastrear costo y uso](https://code.claude.com/docs/es/agent-sdk/cost-tracking.md): Aprenda a rastrear el uso de tokens, estimar costos y configurar el almacenamiento en caché de prompts con el SDK del Agente Claude.
- [Observabilidad con OpenTelemetry](https://code.claude.com/docs/es/agent-sdk/observability.md): Exporte trazas, métricas y eventos del Agent SDK a su backend de observabilidad usando OpenTelemetry.
- [Rastrear tareas](https://code.claude.com/docs/es/agent-sdk/todo-tracking.md): Rastrear tareas en sesiones del SDK del Agente y renderizar el progreso de Claude en su aplicación desde llamadas de herramientas estructuradas

#### Despliegue

- [Alojamiento del Agent SDK](https://code.claude.com/docs/es/agent-sdk/hosting.md): Implemente el Agent SDK en producción: arquitectura de subprocesos, persistencia de sesiones, escalado, observabilidad e aislamiento multiinquilino para Docker, Kubernetes y proveedores de sandbox.
- [Despliegue seguro de agentes de IA](https://code.claude.com/docs/es/agent-sdk/secure-deployment.md): Una guía para asegurar despliegues de Claude Code y Agent SDK con aislamiento, gestión de credenciales y controles de red

#### Referencias del SDK

- [Referencia del SDK de Agent - TypeScript](https://code.claude.com/docs/es/agent-sdk/typescript.md): Referencia completa de la API del SDK de Agent de TypeScript, incluyendo todas las funciones, tipos e interfaces.
- [API de sesión de TypeScript SDK V2 (eliminada)](https://code.claude.com/docs/es/agent-sdk/typescript-v2-preview.md): Referencia para la API de sesión eliminada V2 del SDK del Agente TypeScript, con patrones de envío/transmisión basados en sesiones para conversaciones de múltiples turnos.
- [Referencia del SDK de Agent - Python](https://code.claude.com/docs/es/agent-sdk/python.md): Referencia completa de la API del SDK de Agent de Python, incluyendo todas las funciones, tipos y clases.

### Recursos

#### Recursos

- [Legal y cumplimiento](https://code.claude.com/docs/es/legal-and-compliance.md): Acuerdos legales, certificaciones de cumplimiento e información de seguridad para Claude Code.
