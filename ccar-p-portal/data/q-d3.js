window.QB = window.QB || [];
window.QB.push(
{id:"D3-01", d:3, s:"Least-Privilege Tool Configuration", t:"single", lv:2,
 q:"An insurer deploys a tier-1 support agent. According to the role analysis, human tier-1 agents only read tickets and draft replies; refunds and account closures are handled by the back office. The agent's current configuration is shown below. Which change best applies least privilege?",
 art:`tools: [read_ticket, draft_reply, issue_refund, delete_account, run_sql]
issue_refund: limit EUR 5,000
run_sql: read/write connection to the customer DB
usage over 30 days: read_ticket 41,210 · draft_reply 39,877 · issue_refund 3 · delete_account 0 · run_sql 12`,
 o:["Keep all tools and require explicit user confirmation in the chat before executing issue_refund, delete_account, or run_sql","Remove issue_refund, delete_account, and run_sql from the agent's configuration, leaving only read_ticket and draft_reply","Record every call to issue_refund, delete_account, and run_sql in an audit log and review it weekly","Add to the system prompt that issue_refund and delete_account may only be used when the customer explicitly asks"],
 a:[1],
 e:"Least privilege means removing capabilities the role does not need, so the attack surface disappears instead of being managed. Actual usage confirms those tools add no value to the use case but do add risk (injection, model error). The alternatives keep the capability reachable.",
 w:["A confirmation leaves the capability reachable and shifts the risk to a user who can be deceived.","Correct: it removes unnecessary capabilities and also reduces tokens and tool-selection errors.","Logging is a detective control: it discovers the damage afterwards; it does not prevent it.","A prompt instruction is advisory; it does not stop an injection or a model error from invoking the tool."],
 trap:"detective-instead-of-preventive"},

{id:"D3-02", d:3, s:"Least-Privilege Tool Configuration", t:"single", lv:3,
 q:"A due-diligence multi-agent system has an orchestrator and three research subagents that read web sources and data-room documents. The orchestrator drafts the final report and sends it to the client. Review the configuration. Which change is most appropriate?",
 art:`orchestrator.tools  = [spawn_subagent, write_report, send_email]
researcher.tools    = [web_fetch, dataroom_search, dataroom_read,
                       write_file, send_email, spawn_subagent]
note: the researchers process untrusted external content`,
 o:["Keep the configuration and add an output filter that blocks emails with attachments sent by the researchers to external recipients","Replace the researchers with a single monolithic agent holding all tools to simplify auditing","Give the researchers a higher-tier model so they resist malicious content in the sources better","Limit the researchers to web_fetch, dataroom_search, and dataroom_read; the orchestrator keeps write_report and send_email"],
 a:[3],
 e:"Subagents that read untrusted content are the entry point for an injection; giving them side-effecting tools (sending email, writing, spawning subagents) widens the possible damage. Minimal footprint: each subagent receives only the tools of its task, and effects stay in the component that holds the responsibility.",
 w:["Filtering one channel leaves write_file and spawn_subagent intact and does not remove the capability.","A mega-agent concentrates every capability next to untrusted content: it makes the risk worse.","A more capable model is not an authorization control; the injection can still use the tools.","Correct: it separates reading from effects and applies least privilege per subagent."],
 trap:"bigger-model fix"},

{id:"D3-03", d:3, s:"Least-Privilege Tool Configuration", t:"multi", lv:2,
 q:"A sales agent connects to a corporate CRM MCP server that exposes 85 tools (create, edit, delete, and export entities of every kind). The agent only looks up opportunities and records meeting notes. Frequent tool-selection errors and high token consumption per request are observed. Which TWO changes best apply least privilege and minimal footprint? (Choose 2)",
 o:["Expose to the agent, through a host-side allowlist, only the opportunity lookup and note creation tools","Add a human confirmation step to every delete and export tool on the MCP server","Replace execute_crm_query with narrow, typed tools such as get_opportunity(id) and add_meeting_note(id, text)","Move to a higher-capability model to reduce selection errors among the 85 tools","Record every invocation of delete and export tools in the corporate SIEM"],
 a:[0,2],
 e:"Reducing the visible tools to the necessary ones improves selection accuracy, lowers cost per request, and narrows the attack surface. Replacing a generic tool (arbitrary query) with specific tools limits what the model can do even if it is manipulated.",
 w:["Correct: it removes from context and from scope the tools the role does not use.","Confirmation keeps the capability and adds friction; it reduces neither tokens nor selection errors.","Correct: a narrow, typed tool replaces an open-ended capability.","A larger model does not fix the excess of tools or the risk; it increases cost.","The SIEM detects, it does not prevent, and it does not reduce selection errors."],
 trap:"monolithic MCP with all tools",
 es:{"q":"Un agente de ventas se conecta a un servidor MCP de CRM corporativo que expone 85 herramientas (crear, editar, borrar y exportar entidades de todo tipo). El agente solo consulta oportunidades y registra notas de reunión. Se observan errores frecuentes de selección de herramienta y un consumo alto de tokens por pedido. ¿Qué DOS cambios aplican mejor el mínimo privilegio (least privilege) y la huella mínima (minimal footprint)? (Elegí 2)","o":["Exponer al agente, mediante una allowlist del lado del host, solo las herramientas de consulta de oportunidades y de creación de notas","Agregar una confirmación humana a cada herramienta de borrado y exportación del servidor MCP","Reemplazar execute_crm_query por herramientas angostas y tipadas como get_opportunity(id) y add_meeting_note(id, text)","Pasar a un modelo de mayor capacidad para reducir los errores de selección entre las 85 herramientas","Registrar cada invocación de las herramientas de borrado y exportación en el SIEM corporativo"],"e":"Reducir las herramientas visibles a las necesarias mejora la precisión de selección, baja el costo por pedido y angosta la superficie de ataque. Reemplazar una herramienta genérica (consulta arbitraria) por herramientas específicas limita lo que el modelo puede hacer incluso si lo manipulan.","w":["Correcto: saca del contexto y del alcance las herramientas que el rol no usa.","La confirmación mantiene la capacidad y agrega fricción; no reduce ni los tokens ni los errores de selección.","Correcto: una herramienta angosta y tipada reemplaza una capacidad abierta.","Un modelo más grande no arregla el exceso de herramientas ni el riesgo; aumenta el costo.","El SIEM detecta, no previene, y no reduce los errores de selección."]}},

{id:"D3-04", d:3, s:"Least-Privilege Tool Configuration", t:"single", lv:2,
 q:"A team uses Claude Code in headless mode inside CI to review pull requests: it reads the repository's code and posts review comments. The pipeline uses the token below. Which change best applies least privilege without breaking the workflow?",
 art:`GITHUB_TOKEN: classic PAT belonging to an administrator
scopes: repo, admin:org, delete_repo, workflow
expiration: never`,
 o:["Use a fine-grained, short-lived token limited to that repository, with code read and PR comment write access","Keep the token and restrict, in the prompt and in Claude Code's CLAUDE.md, the allowed actions to reading code and commenting on pull requests","Keep the token and raise alerts whenever admin:org or delete_repo is used from the CI runner","Replace the token with that of a service account shared by every pipeline in the organization"],
 a:[0],
 e:"The credential must cover exactly what the task needs: read code and comment on PRs in one repository. A fine-grained, short-lived token removes the ability to delete repositories or change the organization, even if the agent is induced to try.",
 w:["Correct: minimal scope, a single repository, and short expiration.","The prompt does not limit what the token allows; it is a guarantee based on model behavior.","Alerts detect abuse after it happens; the capability is still present.","A shared account widens the blast radius and breaks per-pipeline traceability."],
 trap:"prompt-as-guarantee"},

{id:"D3-05", d:3, s:"Least-Privilege Tool Configuration", t:"single", lv:3,
 q:"A finance agent has 38 almost identical tools (get_report_sales_q1, get_report_sales_q2, get_report_margin_by_region, and so on), each with its own description. The definitions take about 22,000 tokens per request and the agent confuses similar reports. All of them are read-only against the same data warehouse. Which access pattern is most appropriate?",
 o:["Keep the 38 tools and add few-shot examples to the system prompt showing which one to use in each case","Give the agent a run_sql tool with read and write credentials so it can build any query","Replace them with a single parameterized read-only tool over a curated view, with report_type and period as enums","Split the 38 tools among four subagents specialized by finance area and let the orchestrator decide which one to delegate each query to"],
 a:[2],
 e:"A context-efficient access pattern consolidates redundant tools into a single narrow, typed one. The enum restricts valid values (fewer errors and less surface) and drastically reduces definition tokens, without opening arbitrary access.",
 w:["Examples add even more tokens and do not remove the redundancy that causes the confusion.","An arbitrary query with write access expands the capability far beyond the need.","Correct: one tool, limited read scope, and values controlled by the schema.","Distributing tools among subagents adds latency and coordination without reducing the redundancy."],
 trap:"context-stuffing",
 es:{"q":"Un agente de finanzas tiene 38 herramientas casi idénticas (get_report_sales_q1, get_report_sales_q2, get_report_margin_by_region, etc.), cada una con su descripción. Las definiciones ocupan unos 22.000 tokens por pedido y el agente confunde reportes parecidos. Todas son de solo lectura contra el mismo data warehouse. ¿Qué patrón de acceso es el más adecuado?","o":["Mantener las 38 herramientas y agregar ejemplos few-shot en el system prompt que muestren cuál usar en cada caso","Darle al agente una herramienta run_sql con credenciales de lectura y escritura para que arme cualquier consulta","Reemplazarlas por una única herramienta de solo lectura y parametrizada sobre una vista curada, con report_type y period como enums","Repartir las 38 herramientas entre cuatro subagentes especializados por área de finanzas y dejar que el orquestador decida a cuál delegar cada consulta"],"e":"Un patrón de acceso eficiente en contexto (context-efficient access pattern) consolida herramientas redundantes en una sola, angosta y tipada. El enum restringe los valores válidos (menos errores y menos superficie) y reduce drásticamente los tokens de definiciones, sin abrir acceso arbitrario.","w":["Los ejemplos agregan todavía más tokens y no eliminan la redundancia que causa la confusión.","Una consulta arbitraria con permiso de escritura amplía la capacidad mucho más allá de la necesidad.","Correcto: una herramienta, alcance de solo lectura y valores controlados por el esquema.","Repartir herramientas entre subagentes suma latencia y coordinación sin reducir la redundancia."]}},

{id:"D3-06", d:3, s:"Authentication and Authorization Posture", t:"single", lv:3,
 q:"An HR assistant uses an internal MCP server to query the personnel database. An audit finds that any employee can obtain another employee's salary by asking the assistant. Review the design. What is the correct mitigation?",
 art:`MCP server hr-data
auth to the DB: service account svc-hr-ai (SELECT on all tables)
end-user identity: passed as text in the prompt
authorization: none on the server`,
 o:["Add to the system prompt a rule not to reveal other people's salaries unless the requester is that employee's HR manager","Filter the assistant's output with a regular expression that hides amounts that look like salaries","Propagate the end user's identity (OAuth on-behalf-of) and enforce authorization in the MCP server with that user's permissions","Rotate the svc-hr-ai password every week and store it in the corporate secrets manager"],
 a:[2],
 e:"This is a confused deputy: the server acts with broad privileges on behalf of whoever asks. The mitigation is for every call to carry the user's verified identity and for authorization to be enforced at the tool boundary, not by the model.",
 w:["The prompt is advisory, and an injection or a clever question gets around it.","Output filtering is fragile and does not fix the fact that the server reads data the user may not see.","Correct: per-user identity and authorization enforced in the server.","Rotating the secret does not change the fact that the shared account can read everything."],
 trap:"shared service account"},

{id:"D3-07", d:3, s:"Authentication and Authorization Posture", t:"single", lv:2,
 q:"A startup launches a mobile app that calls the Claude API directly from the device. A security review finds the organization's API key embedded in the binary. Which mitigation resolves the exposure?",
 o:["Move the calls to a backend with the key in a secrets manager, authenticate users with short-lived tokens, and rotate the key","Obfuscate the app binary and encrypt the key with a key derived from the device identifier, decrypting it only in memory","Keep the key in the app and set a low monthly spend limit in the organization's console","Ask users to enter their own API key on the application's first launch"],
 a:[0],
 e:"Any secret distributed in a client must be considered compromised. The key must live on the server; the client authenticates with short-lived user credentials, and the leaked key is revoked and rotated.",
 w:["Correct: the key leaves the client, per-user control is applied, and the exposed key is rotated.","Obfuscation delays extraction, but the key remains in an environment the attacker controls.","A spend limit bounds the financial damage, not the exposure or the abuse.","It shifts the problem to the user and is not viable for a consumer product."],
 trap:"obfuscation-as-security"},

{id:"D3-08", d:3, s:"Authentication and Authorization Posture", t:"multi", lv:3,
 q:"A team publishes a remote MCP server (Streamable HTTP) that provides access to a billing API. The security review finds the issues below. Which TWO mitigations correct the main risks? (Choose 2)",
 art:`- the server accepts any bearer token from the corporate IdP, without validating the audience
- it forwards the client's token unchanged to the billing API (token passthrough)
- access tokens are valid for 30 days
- the billing API trusts any token from the IdP`,
 o:["Add an instruction to the host's system prompt never to share tokens with other tools","Validate that the token was issued for this MCP server (audience) and obtain a separate, limited-scope token for the billing API","Restrict access to the MCP server by IP to the egress addresses of authorized hosts as the only control","Issue short-lived, minimum-scope access tokens with refresh instead of 30-day tokens","Log the full token of every request so that abuse can be audited"],
 a:[1,3],
 e:"Token passthrough without audience validation allows tokens issued for another service to be reused and hides the real identity from the API. The fix is to validate the audience and use a separate, scoped token for the downstream service; in addition, shortening token lifetimes limits the damage of a leak.",
 w:["An instruction to the model does not control which tokens the server accepts or forwards.","Correct: it validates the audience and removes passthrough with a separate token.","IP filtering is defense in depth; it does not replace token validation.","Correct: it reduces the exploitation window and the scope of each token.","Storing tokens in logs creates a new credential exposure path."],
 trap:"prompt-as-guarantee"},

{id:"D3-09", d:3, s:"Authentication and Authorization Posture", t:"single", lv:3,
 q:"A multi-tenant SaaS offers an assistant that searches a shared vector database. The tool is defined as shown. A penetration test gets the model to query another customer's documents. What is the correct mitigation?",
 art:`tool search_docs(query: string, tenant_id: string)
  -> filters the shared vector index by tenant_id
the model fills tenant_id from the conversation context`,
 o:["Reinforce the system prompt with the user's correct tenant_id and an explicit order never to change it, even if asked","Encrypt each tenant's embeddings with a different key stored alongside the shared index","Validate with a regular expression that tenant_id has the correct format before running the search","Remove tenant_id from the tool's parameters and set it on the server from the authenticated session"],
 a:[3],
 e:"A value that defines the authorization boundary must never depend on what the model generates. The tenant is derived from the authenticated identity on the server, so no manipulation of the context can cross tenant isolation.",
 w:["The prompt still leaves the value in the hands of the model, which can be manipulated.","If the key sits next to the index and the tool uses it, encryption does not prevent cross-tenant access.","A valid format does not guarantee that it is the user's tenant.","Correct: isolation is enforced at the tool boundary, not by the model."],
 trap:"prompt-as-guarantee"},

{id:"D3-10", d:3, s:"Authentication and Authorization Posture", t:"single", lv:2,
 q:"While reviewing an operations agent's traces, the security team finds database credentials in plain text. Review the excerpt. Which change fixes the root cause?",
 art:`span: tool_call query_inventory
args: {"connection_string": "postgres://ops_admin:P4ss...@db01/inv",
       "sql": "SELECT ..."}
origin: the system prompt includes the connection string so the model can pass it`,
 o:["Apply automatic secret redaction in the trace collector to mask connection strings and passwords before storing them","Remove the credentials from the parameters and the prompt; the tool's server retrieves them from the secrets manager","Shorten trace retention to 7 days and limit access to the platform team","Change the ops_admin password and put the new one back in the system prompt"],
 a:[1],
 e:"The model must never see or carry secrets: anything that enters the context can end up in traces or responses, or be extracted by injection. Credentials are resolved on the tool server side. Redaction is a useful additional layer, but not the fix.",
 w:["Masking in traces does not prevent the secret from being in the model's context.","Correct: the secret leaves the context and is resolved on the server.","Less retention reduces exposure over time, but the secret keeps circulating.","Rotating without changing the design reproduces the same exposure."],
 trap:"detective-instead-of-preventive"},

{id:"D3-11", d:3, s:"Relieving the Binding Performance Constraint", t:"single", lv:3,
 q:"A voice booking assistant must respond with a p95 under 2 s. Accuracy is 6 points above the required threshold. Review the telemetry. Which change relieves the dominant constraint at the least cost to the other dimension?",
 art:`total p95: 4.8 s (target < 2 s)
  retrieval: 0.3 s
  TTFT: 0.6 s (cached prefix, hit rate 94%)
  generation: 3.6 s (large tier, ~420 output tokens)
eval accuracy: 92% (threshold 86%)`,
 o:["Move to a faster tier after confirming on the eval set that accuracy stays above the threshold, and shorten the output","Increase retrieval depth from top-5 to top-20 to compensate for any possible loss of accuracy","Add a cross-encoder reranker before generation to improve relevance and pass less input context to the model","Send requests through the Batch API to benefit from the lower cost per token"],
 a:[0],
 e:"The dominant constraint is latency, and almost all of it is in generation. There is accuracy headroom that can be spent on a faster tier, always verified with evals; shortening the output also reduces generation time. Caching already works.",
 w:["Correct: it targets the dominant component and uses the available accuracy headroom, verified with evals.","More context increases latency and does not address generation.","The reranker adds latency to improve an accuracy that already passes.","The Batch API is asynchronous: incompatible with a voice interaction."],
 trap:"optimizing the non-binding constraint"},

{id:"D3-12", d:3, s:"Relieving the Binding Performance Constraint", t:"single", lv:3,
 q:"An internal regulations assistant has 78% accuracy against a 90% target. The latency budget has 1.5 s of slack. The error analysis is shown below. Which change is most appropriate?",
 art:`errors analyzed: 200
- relevant chunk retrieved at positions 6-30 (top-5 is passed): 61%
- relevant chunk not retrieved: 14%
- relevant chunk in top-5 but wrong answer: 25%
current p95 latency: 2.1 s (limit 3.6 s)`,
 o:["Pass the top-30 chunks directly to the model so the relevant chunk always enters the context","Switch to a higher model tier while keeping the current retrieval","Retrieve the top-30 candidates, reorder them with a reranker, and pass only the best 5 of the new order to the model","Rewrite the system prompt asking the model to reason step by step before answering"],
 a:[2],
 e:"The dominant failure is ranking: the correct chunk is retrieved but falls outside the top-5. A reranker over a wider candidate set fixes that ranking in exchange for moderate latency, which fits within the available slack.",
 w:["Passing 30 chunks dilutes the signal and increases tokens and latency; it is not the minimal fix.","A better model does not see the chunk it is not given; it only addresses the smaller 25%.","Correct: it fixes the majority cause at an acceptable latency cost.","Reasoning does not compensate for the relevant chunk being absent from the context."],
 trap:"increasing top-k blindly"},

{id:"D3-13", d:3, s:"Relieving the Binding Performance Constraint", t:"single", lv:2,
 q:"An internal support copilot must show the first token in under 1.5 s. Accuracy is good. The telemetry shows the following. Which change relieves the dominant constraint?",
 art:`TTFT p95: 3.9 s (target < 1.5 s)
input per request: ~46,000 tokens
  system prompt + policies: 38,000 (identical in every request)
  tool definitions: 5,000 (identical)
  conversation: ~3,000
cache_read_input_tokens: 0`,
 o:["Move to a smaller tier even though the evaluation shows a 5-point drop in accuracy","Summarize the policies down to 4,000 tokens and accept the loss of regulatory detail","Move the policies into a RAG pipeline and retrieve only the three most similar fragments","Enable prompt caching with a cache breakpoint after the stable block of tools and system prompt"],
 a:[3],
 e:"TTFT is dominated by processing 43,000 identical tokens in every request, with no cache hits at all. Prompt caching of the stable prefix reduces latency and cost without changing the content or the accuracy.",
 w:["It sacrifices accuracy when an option exists that does not touch it.","It loses information relevant to the task; this is unnecessary.","It changes the architecture and adds the risk of not retrieving the right policy.","Correct: the stable prefix is cached and almost all of the prefill cost disappears."],
 trap:"context-stuffing"},

{id:"D3-14", d:3, s:"Relieving the Binding Performance Constraint", t:"multi", lv:3,
 q:"A claims intake pipeline makes four sequential model calls per case and must drop from 9 s to under 5 s without losing accuracy. Review the trace. Which TWO changes best relieve latency? (Choose 2)",
 art:`1. classify_claim     1.6 s  (input: claim report text)
2. extract_fields     2.9 s  (input: claim report text)
3. check_fraud_rules  2.2 s  (input: claim report text)
4. summarize          2.1 s  (input: outputs of 1-3)
Calls 1-3 do not depend on each other.`,
 o:["Run calls 1, 2, and 3 in parallel, since they do not depend on each other","Move all calls to a higher tier to reduce errors and retries","Increase max_tokens in extract_fields to avoid truncated responses","Merge classify_claim and extract_fields into a single call with structured output","Add a fifth verification call after summarize to guarantee accuracy"],
 a:[0,3],
 e:"The latency comes from sequential execution. Parallelizing independent calls shortens the critical path, and merging two tasks over the same input into a single structured-output call removes a full round trip. Neither changes the content processed.",
 w:["Correct: the critical path goes from the sum to the maximum of the three calls.","A higher tier is usually slower and does not address the sequencing.","max_tokens does not reduce latency; at most it increases it.","Correct: it removes a full call by processing the same input once.","It adds another call to the critical path."],
 trap:"bigger-model fix"},

{id:"D3-15", d:3, s:"Relieving the Binding Performance Constraint", t:"single", lv:2,
 q:"A nightly process extracts indemnification clauses from complex contracts. It must finish before 7:00 and currently finishes at 2:30. Accuracy on clauses with cross-references is 81% and the target is 92%. Which change is most appropriate?",
 o:["Move to a smaller tier to free up budget and repeat each extraction three times","Enable native thinking with a higher reasoning effort for the extraction, validating the gain on the eval set","Send the contracts through the Batch API to reduce the process's cost per token","Split each contract into 500-token fragments and extract clauses from each fragment separately and in parallel to gain accuracy"],
 a:[1],
 e:"The dominant constraint is accuracy; latency has plenty of slack (more than four hours). Spending that slack on more reasoning is the right lever for cross-references, verifying the improvement with evals.",
 w:["A smaller tier tends to lower accuracy, which is precisely the constraint.","Correct: it uses the latency slack to improve the dominant dimension.","The Batch API reduces cost; it does not improve accuracy.","Fragmenting breaks the cross-references that cause the errors."],
 trap:"optimizing the non-binding constraint"},

{id:"D3-16", d:3, s:"Instrumentation and Monitoring Gaps", t:"single", lv:3,
 q:"For three weeks, a RAG assistant answered the Procurement department's questions generically because the reindexing of its collection failed. Nobody noticed until complaints arrived. This was the monitoring dashboard. Which strategy would have detected it?",
 art:`Dashboard (all green during the incident):
- API availability: 99.98%
- p95 latency: 1.9 s
- 5xx errors: 0.02%
- tokens/day: stable
- global CSAT: -1 point`,
 o:["Add CPU, memory, and disk metrics for the vector store cluster, with saturation alerts and dashboards per document collection","Measure the rate of empty or low-score retrieval per collection and sample groundedness with an evaluator","Increase log retention from 30 to 180 days to be able to investigate older incidents","Alert when p95 latency exceeds 2.5 s for more than ten consecutive minutes"],
 a:[1],
 e:"The failure was semantic and silent: HTTP 200, normal latency, answers with no document support. Only signals from the retrieval itself (empty or low-score results per segment) and quality evaluations sampled in production reveal it.",
 w:["Infrastructure metrics do not detect an empty collection that responds quickly.","Correct: it monitors retrieval quality per segment and the grounding of answers.","More retention helps investigation, not detection.","Latency did not change during the incident."],
 trap:"infra dashboard for a semantic failure"},

{id:"D3-17", d:3, s:"Instrumentation and Monitoring Gaps", t:"single", lv:2,
 q:"A report-generation multi-agent system spent a night retrying a subagent that kept failing output validation. That night's spend was 14 times the usual amount and was discovered on the invoice. Which monitoring would have detected the problem in time?",
 art:`run 8841: orchestrator -> writer_subagent x 47 attempts
each attempt: ~60,000 tokens
available metrics: API requests/min, HTTP errors, average latency`,
 o:["Per-run metrics for number of steps and tokens or cost per task, with anomaly alerts and a maximum iteration limit","A dashboard of API requests per minute broken down by deployment region","Alerts on HTTP 5xx errors in the orchestrator's calls to the subagent","Manually review, every morning, a random sample of the generated reports and of the previous night's execution log"],
 a:[0],
 e:"Every call was technically correct; the failure was a task-level loop. Instrumentation must be at run granularity (steps, tokens, and cost per task) with anomaly alerts, plus an enforced iteration cap.",
 w:["Correct: it measures the real unit of work and would have alerted within minutes.","Aggregate requests per minute do not isolate the run that is looping.","There were no HTTP errors: the subagent responded, but its output failed validation.","The morning review comes too late and does not look at cost."],
 trap:"infra metrics for a task-level failure"},

{id:"D3-18", d:3, s:"Instrumentation and Monitoring Gaps", t:"multi", lv:3,
 q:"A vendor changed the response format of its shipping API without notice. The agent's tool started returning null fields, and for five days the agent invented plausible delivery dates. Every call returned HTTP 200. Which TWO monitoring controls would have detected the failure? (Choose 2)",
 o:["An availability ping every minute against the vendor's endpoint","Raise the application log level to DEBUG in production and keep every tool payload","Schema validation of the tool's responses with a metric and an alert on validation failures","CPU and memory dashboards for the service that hosts the tool","Online sampling with an LLM evaluator that compares each answer with the tool's results (groundedness)"],
 a:[2,4],
 e:"This is a silent failure: schema drift plus hallucination. It is detected by controls that look at content: validating the shape of tool results and measuring whether answers are grounded in them.",
 w:["The endpoint was available; the ping would stay green.","More logs without a metric and an alert detect nothing by themselves.","Correct: the schema drift would have triggered the alert from the first response.","The infrastructure was operating normally.","Correct: it detects answers that are not supported by the tool's data."],
 trap:"infra dashboard for a semantic failure"},

{id:"D3-19", d:3, s:"Instrumentation and Monitoring Gaps", t:"single", lv:2,
 q:"After a prompt change, a customer service agent's global resolution rate remained stable. Six weeks later it is discovered that resolution on Portuguese-language tickets fell from 71% to 52%, offset by an improvement in English. Which monitoring gap explains why it was not detected?",
 o:["The lack of distributed traces between the agent and its tools","The absence of per-language latency alerts on the inference endpoint","Aggregating quality metrics without a breakdown by segments such as language, channel, or ticket type","A log retention period too short to compare the periods before and after the prompt change across all languages"],
 a:[2],
 e:"A global average can hide sharp regressions in minority segments. Quality metrics must be sliced by the business-relevant segments, with per-segment alerts after every change.",
 w:["Traces help diagnose a single request, not to see a trend per segment.","Latency was not the problem; quality was.","Correct: without a per-segment breakdown the regression is masked by the average.","The data existed; it just needed to be sliced the right way."],
 trap:"aggregate-only metrics"},

{id:"D3-20", d:3, s:"Instrumentation and Monitoring Gaps", t:"single", lv:2,
 q:"An incident in a purchasing agent took four days to diagnose: the orchestrator, three subagents, and two MCP servers write logs to different systems, and there is no way to know which tool call belongs to which conversation. Which strategy fixes the gap?",
 o:["Centralize all logs from the orchestrator, subagents, and MCP servers in a single bucket with the same date and level format","Ask each subagent to summarize its actions in the final response to the user","Add p50 and p99 latency metrics for each component of the system","Distributed tracing with a trace id propagated across orchestrator, subagents, model calls, and tools"],
 a:[3],
 e:"What is missing is correlation: without an identifier that travels through the whole flow, an execution cannot be reconstructed. Distributed tracing (for example, with OpenTelemetry) joins model calls, tools, and subagents into a single queryable trace.",
 w:["Centralizing helps, but without a common identifier the events still cannot be correlated.","The model's summary is not a source of truth and is useless for debugging.","Aggregate latencies do not reconstruct a specific execution.","Correct: it allows a conversation to be followed end to end."],
 trap:"centralize without correlation"},

{id:"D3-21", d:3, s:"Retrieval Architecture Selection", t:"single", lv:2,
 q:"A hotel chain wants an assistant for its employee policy handbook: about 120 pages (about 90,000 tokens), updated once per quarter, with thousands of daily queries that often combine several sections. Which retrieval architecture is most appropriate?",
 o:["A RAG pipeline with 300-token chunking, dense embeddings, and the top-3 fragments injected into each query","Agentic search with keyword search tools over the handbook","Load the full handbook into context and apply prompt caching to that stable prefix","Fine-tune a model on the handbook's content"],
 a:[2],
 e:"A small, stable corpus that fits comfortably in the context window is best served whole: the model sees all related sections and there are no retrieval failures. Prompt caching makes the high volume affordable in cost and latency.",
 w:["It adds the risk of not retrieving one of the combined sections, for no reason.","It adds iterations and latency for a corpus that fits entirely.","Correct: full-corpus context with caching for a small, stable corpus.","Fine-tuning is not a reliable mechanism for updatable factual knowledge."],
 trap:"RAG-by-default"},

{id:"D3-22", d:3, s:"Retrieval Architecture Selection", t:"single", lv:2,
 q:"A developer assistant must answer questions about a 4-million-line monorepo that receives hundreds of commits per day. Typical questions are \"where is the IBAN validated?\" or \"who calls this function?\". Which retrieval architecture is most appropriate?",
 o:["Agentic search: give the model grep, symbol search, and file read tools to explore the code iteratively","A vector index of the entire repository, rebuilt once a week with fixed-size chunks and path metadata","Load the files modified most often in the last month into context on every request","A RAG pipeline with embeddings of the repository's README files and documentation"],
 a:[0],
 e:"In code that changes constantly, an index quickly goes stale and fixed chunks break the structure. Agentic search with grep and symbols works on the current state and follows references the way a developer would.",
 w:["Correct: it is always up to date and follows calls and definitions iteratively.","A weekly index falls behind with hundreds of daily commits.","It fills the context with files that may not be relevant.","Documentation does not answer where something is implemented in the code."],
 trap:"stale index"},

{id:"D3-23", d:3, s:"Retrieval Architecture Selection", t:"single", lv:3,
 q:"A machinery manufacturer has 2 million technical documents. Technicians' queries often include exact codes (E-4471, ref. HX-220B). The current embeddings-only RAG fails in those cases. Review the evaluation. Which configuration is most appropriate?",
 art:`recall@20 by query type (embeddings only)
- natural language: 0.88
- with an error code or exact reference: 0.41
query volume: high · target latency: < 3 s`,
 o:["Increase top-k from 20 to 100 and pass all results to the model","Load into context the complete manuals for the machine family in the query","Switch to a larger, multilingual embeddings model, reindex the entire corpus, and increase the vector dimension","Hybrid BM25 + embeddings search, with contextual retrieval at indexing time and reranking of the fused candidates"],
 a:[3],
 e:"Exact codes are the territory of lexical search; embeddings dilute them. Hybrid search covers both query types, the context added to each chunk improves both indexes, and the reranker orders the fused candidates within the latency budget.",
 w:["More candidates without a lexical signal do not retrieve the codes and inflate tokens.","For 2 million documents it is not viable and does not solve exact search.","A larger embeddings model is still weak on exact code matches.","Correct: it combines exact and semantic matching, improves the chunks, and reorders."],
 trap:"increasing top-k blindly"},

{id:"D3-24", d:3, s:"Retrieval Architecture Selection", t:"multi", lv:3,
 q:"In a RAG system over quarterly financial reports, many retrieved chunks are ambiguous outside their document, for example: \"Revenue grew 3% compared with the previous quarter\", with no company or period. Which TWO changes most improve retrieval quality within a reasonable budget? (Choose 2)",
 o:["Before indexing, prepend to each chunk a short context of its own (company, period, section) in both the embedding and BM25","Use the whole document as a single chunk so context is never lost","Increase top-k to 50 so the correct chunk eventually enters the context","Add a reranking stage over the retrieved candidates before passing them to the model","Switch to a higher-tier generation model that better infers the missing context"],
 a:[0,3],
 e:"Contextual retrieval addresses exactly the loss of context caused by chunking: each fragment is indexed together with an explanation of where it comes from. Combined with reranking, it improves both what is retrieved and what reaches the model.",
 w:["Correct: contextual embeddings + contextual BM25 disambiguate each chunk.","Document-sized chunks worsen retrieval precision and cost.","More ambiguous candidates do not resolve the ambiguity and add noise.","Correct: the reranker prioritizes the truly relevant candidates.","The model cannot reliably infer a company that is not in the text."],
 trap:"bigger-model fix"},

{id:"D3-25", d:3, s:"Retrieval Architecture Selection", t:"single", lv:3,
 q:"A legal research tool has an explicit requirement: never answer without citing a source from the corpus. With infrequent queries, the reranker returns low scores and the model answers from memory. Which fallback configuration best meets the requirement?",
 o:["When the score is low, increase the model's temperature so it explores alternative answers","Below a threshold, retry with BM25 and query expansion; if there are still no valid results, answer \"no source\" and route to a person","Add to the system prompt a strict order never to answer without a citation from the corpus and trust the model to always comply","Pass the 50 best results to the model even if they score low, so that the model chooses the most appropriate source to cite"],
 a:[1],
 e:"The fallback is designed into the pipeline: first an alternative retrieval path and, if that also yields no valid results, an explicit \"no source\" path with routing to a person. This way the requirement is enforced deterministically and does not depend on the model.",
 w:["More temperature increases variability, not documentary support.","Correct: retrieval fallback plus a safe, deterministic exit.","The prompt is advisory; it is precisely what fails in these cases.","Flooding the context with irrelevant results encourages forced citations."],
 trap:"prompt-as-guarantee"},

{id:"D3-26", d:3, s:"Connection Mechanism Selection", t:"single", lv:2,
 q:"A company's technical knowledge base must be available to five internal Claude applications, to developers in Claude Code, and to analysts in Claude Desktop. Today each team builds its own integration. Which connection mechanism do these constraints favor?",
 o:["A direct call to the knowledge base API, implemented separately in each application and each tool","A dedicated search agent to which each application delegates through an agent-to-agent handoff","Export the knowledge base to files and attach it to the context of each application","An MCP server that exposes search with a common schema and common authentication for all hosts"],
 a:[3],
 e:"A capability reused by many different clients and hosts is the MCP use case: it is implemented and governed once, with standard discovery, and any compatible host consumes it.",
 w:["Seven different integrations multiply maintenance and security failures.","An intermediate agent adds unnecessary reasoning and latency for a search.","Static files go out of date and consume context.","Correct: one standard, reusable integration for all clients."],
 trap:"N custom integrations"},

{id:"D3-27", d:3, s:"Connection Mechanism Selection", t:"single", lv:2,
 q:"A nightly batch process asks Claude to classify products and, for each one, must query a single internal pricing endpoint with a fixed schema that has not changed in years. Only this process uses it, and per-item latency is critical. Which mechanism is most appropriate?",
 o:["Deploy an MCP server for the pricing endpoint and connect it to the batch process to standardize tool discovery","Call the endpoint directly from the application code (or as a fixed local tool) with no additional layer","Create an independent pricing agent and delegate each query through a handoff","Expose the endpoint through Claude Managed Agents with its own isolated environment"],
 a:[1],
 e:"A single, fixed, tightly controlled integration needs neither discovery nor reuse. A direct call minimizes latency, moving parts, and attack surface.",
 w:["MCP adds value through reuse and discovery, which do not exist here; it adds a layer.","Correct: the simplest and fastest option for a single, stable consumer.","An agent adds reasoning and latency for a deterministic query.","It oversizes a simple query with a managed runtime."],
 trap:"MCP-by-default"},

{id:"D3-28", d:3, s:"Connection Mechanism Selection", t:"single", lv:3,
 q:"A bank's customer service agent needs to decide whether to unblock a card. The fraud team has its own agent, with proprietary risk models, historical context that cannot leave its perimeter, and regulatory responsibility for the decision. Which connection mechanism do the constraints favor?",
 o:["Agent-to-agent handoff: the support agent delegates the case and receives the fraud agent's decision","An MCP server that exposes the risk tables and fraud history to the support agent so it can decide with full information","A direct call to the scoring API, with the support agent making the final decision","Copy the current fraud rules into the support agent's system prompt every night"],
 a:[0],
 e:"When the other system needs its own reasoning and its own context and retains responsibility for the decision, the right approach is to delegate the whole task to it. This also respects the fraud team's data perimeter.",
 w:["Correct: the decision, the context, and the responsibility stay in the fraud domain.","It takes sensitive data out of its perimeter and moves the decision to someone who is not responsible.","The support agent would end up deciding without context or responsibility.","It exposes sensitive rules and becomes outdated between updates."],
 trap:"data-exfiltration-by-design"},

{id:"D3-29", d:3, s:"Connection Mechanism Selection", t:"multi", lv:2,
 q:"An architect must justify to the technical committee why an integration with the ticketing system should be built as an MCP server rather than a direct API call. Which TWO facts in the scenario favor MCP? (Choose 2)",
 o:["Only a one-off migration script will use the integration, a single time, and it will then be retired from the system","The same capability will be consumed by several different hosts: Claude Code, internal applications, and Claude Desktop","The call must complete in a few milliseconds inside a high-throughput loop","The target system needs to reason with its own context before responding","A common schema, capability discovery, and authentication model, centrally governed, is desired"],
 a:[1,4],
 e:"MCP pays off when a capability is reused across clients and hosts and a standard contract (discovery, schemas, and authentication) governed once is desired. A one-off use or extreme latency favors the direct call; the target's own reasoning favors agent-to-agent.",
 w:["A one-off use does not justify the MCP layer.","Correct: several hosts consuming the same capability.","Extreme latency favors the direct call.","The target's own reasoning favors agent-to-agent.","Correct: standard contract and centralized governance."],
 trap:"MCP-by-default"},

{id:"D3-30", d:3, s:"Connection Mechanism Selection", t:"single", lv:2,
 q:"A platform team wants Claude Code, in its CI pipelines, to query the status of Kubernetes deployments and open issues on GitHub. The runners already have kubectl and gh installed and authenticated with read-only, limited-scope credentials. Which approach is most appropriate?",
 o:["Develop two custom MCP servers that wrap the Kubernetes and GitHub APIs","Create a separate operations agent to which Claude Code delegates each query","Use the existing CLIs through the Bash tool, with an allowlist of permitted commands in the project configuration","Paste the full output of kubectl get all and of the open issues into the context at the start of each run"],
 a:[2],
 e:"When mature CLIs already exist and are authenticated with the right scope, using them directly is the simplest and cheapest option in context. The command allowlist maintains control without building and maintaining new servers.",
 w:["Building and maintaining new servers adds no value over the existing CLIs.","It adds a component with reasoning and latency for no reason.","Correct: it reuses authenticated tools and limits the permitted commands.","Context-stuffing: it loads data that may not be used and goes stale."],
 trap:"MCP-by-default"},

{id:"D3-31", d:3, s:"Progressive Discovery vs. Monolithic Context Loading", t:"single", lv:2,
 q:"An IT operations agent is connected to 12 MCP servers with 310 tools in total. In a typical session it uses between 3 and 6. Review the telemetry. Which strategy fits best?",
 art:`tool definition tokens per request: ~55,000
conversation tokens per request: ~6,000
tool selection errors: 9%
latency tolerance: moderate (tasks take minutes)`,
 o:["Progressive discovery: a tool search that loads relevant definitions on demand, with a small core always loaded","Keep the 310 tools in context and enable prompt caching on their definitions to make the tokens repeated in every request cheaper","Merge the 12 MCP servers into a single one exposing the 310 tools with shorter names","Move to a model with a larger context window so more tools fit comfortably"],
 a:[0],
 e:"With hundreds of tools and actual use of only a few, loading all of them wastes context and worsens selection. Progressive discovery loads only what is needed; the moderate latency tolerates the extra search round.",
 w:["Correct: it reduces tokens and selection errors, and latency allows it.","Caching makes the tokens cheaper but does not fix selection errors among 310 options.","A monolith with short names keeps the same excess of options.","A larger window does not improve selection; it only allows more noise."],
 trap:"context-stuffing"},

{id:"D3-32", d:3, s:"Progressive Discovery vs. Monolithic Context Loading", t:"single", lv:3,
 q:"An e-commerce checkout assistant always uses the same 6 tools (cart, stock, shipping, coupons, payment, and order status), whose definitions total 2,500 tokens. It must respond in under 1 s. A colleague proposes introducing tool search to save context. What do you recommend?",
 o:["Adopt tool search, because loading definitions on demand always reduces token consumption and, with it, total latency as well","Split the 6 tools between two subagents to reduce each one's context","Load the 6 tools up front with prefix caching: they are used almost always and search would add a round of latency","Remove the definitions and describe the tools in natural language in the system prompt"],
 a:[2],
 e:"Progressive discovery pays off when there are many capabilities used infrequently. With few tools used in almost every request and strict latency, loading them up front is more efficient; caching makes the prefix cheaper.",
 w:["Not always: here it adds a round and saves almost no tokens.","Subagents add coordination and latency without benefit.","Correct: the context economics favor monolithic loading in this profile.","Without structured definitions, tool use loses reliability."],
 trap:"progressive-discovery-everywhere"},

{id:"D3-33", d:3, s:"Progressive Discovery vs. Monolithic Context Loading", t:"single", lv:2,
 q:"A consulting firm wants its agent to apply 40 internal procedures (accounting close, reconciliations, supplier audits, and so on), each about 3,000 tokens with scripts and templates. In each task it applies only one or two. Which packaging makes the best use of context?",
 o:["Include the 40 complete procedures in the system prompt and cache that prefix so the cost per request is low","Fine-tune the model on the 40 procedures, scripts, and templates so they never need to be loaded into context again","Index the procedures in a RAG pipeline with 200-token chunks","Package them as Agent Skills: only name and description are loaded at the start, and the full content when needed"],
 a:[3],
 e:"Agent Skills apply progressive disclosure: the model sees a short summary of each skill and loads instructions, scripts, and templates only when they are relevant. Context is saved without fragmenting the procedures.",
 w:["About 120,000 fixed tokens, most of them irrelevant to each task.","Fine-tuning does not reliably reproduce detailed procedures and is not easy to update.","Chunking procedures step by step breaks their sequence and their scripts.","Correct: progressive disclosure of complete procedures."],
 trap:"context-stuffing"},

{id:"D3-34", d:3, s:"Progressive Discovery vs. Monolithic Context Loading", t:"multi", lv:3,
 q:"Which TWO characteristics of a workload favor loading all context up front over progressive discovery? (Choose 2)",
 o:["A catalog of hundreds of tools of which each session uses only a few","Long sessions with highly varied tasks throughout the day","Small, stable context that fits comfortably and is needed in almost every request","Strict latency where an extra search round would break the budget","A corpus that is updated every hour and grows without limit"],
 a:[2,3],
 e:"Monolithic loading wins when what is loaded is small, stable, and almost always needed, and when each additional round is expensive in latency. Large catalogs, varied tasks, and growing corpora favor progressive discovery.",
 w:["It favors progressive discovery.","Task variety favors loading on demand.","Correct: low context cost and almost constant use.","Correct: it avoids the additional discovery round.","A growing corpus does not fit in context and cannot be kept up to date there."],
 trap:"one-size-fits-all"},

{id:"D3-35", d:3, s:"Progressive Discovery vs. Monolithic Context Loading", t:"single", lv:3,
 q:"After introducing tool search in an agent with 200 tools, tokens fell by 70%, but in 12% of tasks the agent cannot find the right tool. Review the excerpt. Which change is most appropriate?",
 art:`agent query: "update billing address"
tool search results: [update_user_profile, get_invoice, list_addresses]
correct tool: crm_acct_upd_v2  (description: "Updates account.")`,
 o:["Load all 200 tools into context up front again to completely eliminate tool search failures","Improve names and descriptions so the tools are searchable, and keep a core of frequently used tools loaded","Increase to 30 the number of results the tool search returns for each query","Move to a higher-tier model that formulates better search queries"],
 a:[1],
 e:"Progressive discovery depends on tools being findable: a cryptic name and an empty description make them invisible. Fixing the metadata and pinning a core of frequently used tools preserves the savings and restores reliability.",
 w:["It loses all the savings and reintroduces selection errors.","Correct: it addresses the cause (poor metadata) without giving up the savings.","More results return more noise and do not find a poorly described tool.","The model formulated the query well; the problem is the tool's description."],
 trap:"bigger-model fix"},

{id:"D3-36", d:3, s:"Production Reliability Controls", t:"single", lv:2,
 q:"During the 9:00 peaks, a summarization service receives bursts of 429 errors. Review the trace. Which control resolves the pattern without creating new side effects?",
 art:`09:00:01 429 rate_limit_error  retry-after: 12
09:00:01 retry #1 (immediate) -> 429
09:00:01 retry #2 (immediate) -> 429
... 400 workers retry in the same millisecond
09:00:15 success rate: 31%`,
 o:["Retry each failed request indefinitely until it gets a response, to guarantee that no request from the peak is lost","Switch to a smaller tier during the peak to consume less quota","Increase the number of workers to 50 to process the queue faster","Honor retry-after, apply exponential backoff with jitter and bounded retries, and regulate the rate with a client-side queue"],
 a:[3],
 e:"This is a thundering herd: immediate, synchronized retries that worsen the limit. Honoring retry-after, spacing retries with exponential backoff and jitter, bounding retries, and limiting the rate at the source spreads the load within the quota.",
 w:["Unlimited retries amplify the storm and may never end.","Switching tier without evaluation affects quality and does not fix the synchronization.","More concurrency makes the rate limit worse.","Correct: the standard pattern for 429s without duplicating effects."],
 trap:"retry storm"},

{id:"D3-37", d:3, s:"Production Reliability Controls", t:"single", lv:3,
 q:"An IT agent opens tickets in the incident manager with the create_ticket tool. When the tool takes longer than 10 s, the host returns a timeout error to the model and the model calls it again. Review the traces. Which control resolves this without reintroducing the problem?",
 art:`conv 7731 · create_ticket(summary="VPN down Bilbao office") -> timeout (10 s)
conv 7731 · create_ticket(summary="VPN down at the Bilbao office") -> 201 INC-55120
incident manager: INC-55119 created at 11.2 s (first attempt)`,
 o:["Assign an idempotency key per logical action in the orchestration layer, send it with every call, and deduplicate in the service","State in the tool description that the model must not retry create_ticket after a timeout","Increase the host timeout to 60 s so the first call always completes","Have the model compare the summary with tickets opened in the last hour and not create a new one if it finds a similar one"],
 a:[0],
 e:"The tool has side effects and the retry arrives after the first call completed. A stable idempotency key per logical action, assigned outside the model (which rephrases the arguments), lets the service return the ticket that was already created.",
 w:["Correct: deduplication is deterministic and independent of how the model phrases things.","It depends on model behavior: it is not a guarantee.","It reduces how often the race occurs, but the duplication mechanism still exists.","Similarity comparison is fragile and depends on the model."],
 trap:"retry-the-side-effect"},

{id:"D3-38", d:3, s:"Production Reliability Controls", t:"multi", lv:3,
 q:"A booking assistant must meet 99.9% availability. During a degradation of the provider's primary region, requests fail with 5xx errors and timeouts for 40 minutes. Which TWO controls are most appropriate? (Choose 2)",
 o:["Retry indefinitely against the primary region until it recovers","Fallback routing to a secondary region or deployment surface with the same model, validated beforehand with evals","Silently switch to a smaller model at another provider without prior evaluation","Add to the system prompt an apology message to use when there are errors","A circuit breaker that stops sending traffic to the degraded endpoint and probes it to detect recovery"],
 a:[1,4],
 e:"During a prolonged degradation, you must stop hammering the failing endpoint (circuit breaker) and divert traffic to an equivalent, validated alternative route (fallback routing). Together they keep the service running without aggravating the outage.",
 w:["Retrying without limit worsens the degradation and exhausts resources.","Correct: an equivalent alternative route tested in advance.","Changing model without evaluation risks quality and behavior.","It does not improve availability.","Correct: it stops cascading failures and detects recovery."],
 trap:"retry storm"},

{id:"D3-39", d:3, s:"Production Reliability Controls", t:"single", lv:2,
 q:"A bank shares API quota between its customer chat and the generation of regulatory reports. Review the throughput data. Which control resolves the pattern?",
 art:`10:00-11:00  tokens/min used: 98-100% of the limit
  - interactive chat: 35%
  - regulatory reports (result needed the next day): 65%
429s on interactive chat: 14% of requests in that window`,
 o:["Increase chat retries from 3 to 10 so more requests eventually get answered","Move the chat to a smaller model so it consumes less quota","Move the reports to the Message Batches API or to an off-peak queue, and prioritize interactive traffic","Split the quota equally between both workloads with a fixed tokens-per-minute limit for each of them"],
 a:[2],
 e:"The non-interactive workload, with a one-day deadline, competes with the interactive one at peak time. Processing it asynchronously (batch or off-peak) frees quota for the chat and usually also reduces cost.",
 w:["More retries increase pressure on an already saturated quota.","It degrades the quality of the critical channel instead of moving the workload that can wait.","Correct: it separates the asynchronous workload and protects the interactive one.","A fixed split ignores the fact that the reports can wait."],
 trap:"retry storm"},

{id:"D3-40", d:3, s:"Production Reliability Controls", t:"single", lv:3,
 q:"A supplier onboarding workflow has six steps. One of the first steps sends a welcome email to the supplier. When a later step fails, the system relaunches the entire workflow. Review the log. Which control resolves this?",
 art:`wf 2209 attempt 1: validate_tax_id OK · send_welcome OK · erp_create OK · bank_create FAIL (timeout)
wf 2209 attempt 2: validate_tax_id OK · send_welcome OK · erp_create OK (duplicate) · bank_create OK
supplier complaint: 2 welcome emails; ERP has two records`,
 o:["Add an instruction for the agent to check the history to see whether the welcome email was already sent before resending it","Persist the state of each step and resume from the failed step, with idempotency keys on the side-effecting steps","Remove the welcome step from the workflow and send the emails manually every week","Increase the bank_create timeout so the workflow never fails at that step"],
 a:[1],
 e:"Relaunching the whole flow repeats effects that have already been executed. Durable execution with checkpoints resumes only what is pending, and idempotency keys protect the side-effecting steps against any residual repetition.",
 w:["It depends on the model and does not cover the duplicate ERP record.","Correct: resume from the failure and idempotent effects.","It removes functionality instead of fixing the mechanism.","It reduces the probability of failure, but any other failure would reproduce the duplications."],
 trap:"retry-the-side-effect"}
);
