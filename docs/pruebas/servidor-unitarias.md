# Servidor: pruebas unitarias

Cada pieza por separado, con la base y la red simuladas. Están junto al código (`*.spec.ts`). Corrida del 16 de diciembre de 2026.

Aquí están los 265 casos por comportamiento. Los 125 de [caja blanca](caja-blanca.md) tienen su propia página.

## Por archivo

| Archivo | Qué prueba | Historias | Casos | Resultado |
|---|---|---|---|---|
| [`assessment-llm-client.service.spec.ts`](#assessment-llm-client-service-spec-ts) | Cliente de IA: proveedor, corte por fallos y caché | HU-39 | 11 | ✅ 11/11 |
| [`statistics.spec.ts`](#statistics-spec-ts) | Estadística de la analítica | HU-45 | 6 | ✅ 6/6 |
| [`assessment-access-scope.service.spec.ts`](#assessment-access-scope-service-spec-ts) | Qué organizaciones ve cada rol | HU-18, HU-70 | 21 | ✅ 21/21 |
| [`assessment-applicability.service.spec.ts`](#assessment-applicability-service-spec-ts) | KPI aplicables por organización | HU-26, HU-27 | 8 | ✅ 8/8 |
| [`assessment-dashboard.service.spec.ts`](#assessment-dashboard-service-spec-ts) | Panel consolidado | HU-28 | 8 | ✅ 8/8 |
| [`assessment-profiles.service.spec.ts`](#assessment-profiles-service-spec-ts) | Organizaciones evaluadas | HU-24 | 8 | ✅ 8/8 |
| [`assessment-roles.service.spec.ts`](#assessment-roles-service-spec-ts) | Asignación de roles | HU-19 | 8 | ✅ 8/8 |
| [`consolidated-plan.service.spec.ts`](#consolidated-plan-service-spec-ts) | Plan consolidado y cronograma del reporte | HU-47, HU-57 | 9 | ✅ 9/9 |
| [`contact-phone.spec.ts`](#contact-phone-spec-ts) | Teléfono según el país | HU-24 | 4 | ✅ 4/4 |
| [`scoring.engine.spec.ts`](#scoring-engine-spec-ts) | Motor de puntuación | HU-22, HU-23 | 17 | ✅ 17/17 |
| [`assessmentTools.spec.ts`](#assessmenttools-spec-ts) | Catálogo de KPI de las tres herramientas | HU-01, HU-02 | 7 | ✅ 7/7 |
| [`assessment-session.gateway.spec.ts`](#assessment-session-gateway-spec-ts) | Tiempo real | HU-41 | 14 | ✅ 14/14 |
| [`capacity-tool.service.spec.ts`](#capacity-tool-service-spec-ts) | Herramienta de Capacidades | HU-36 | 3 | ✅ 3/3 |
| [`indicator-measure-tool.service.spec.ts`](#indicator-measure-tool-service-spec-ts) | Herramientas por KPI: estructura, calificación, cierre, medidas, IA y reporte | HU-29 a HU-35, HU-43 | 35 | ✅ 35/35 |
| [`organisations-overview.spec.ts`](#organisations-overview-spec-ts) | Críticos del panel general de las tres herramientas | HU-28 | 16 | ✅ 16/16 |
| [`evaluation-tool-ai.types.spec.ts`](#evaluation-tool-ai-types-spec-ts) | Lectura de las respuestas de la IA | HU-39 | 23 | ✅ 23/23 |
| [`ai-response.spec.ts`](#ai-response-spec-ts) | Respuesta ilegible de la IA | HU-39 | 3 | ✅ 3/3 |
| [`google-oauth-verifier.spec.ts`](#google-oauth-verifier-spec-ts) | Verificación del token de Google | HU-16 | 4 | ✅ 4/4 |
| [`login.dto.spec.ts`](#login-dto-spec-ts) | Datos del inicio con Google | HU-16 | 5 | ✅ 5/5 |
| [`risk-tool-ai.service.spec.ts`](#risk-tool-ai-service-spec-ts) | IA de Riesgos | HU-39 | 19 | ✅ 19/19 |
| [`risk-tool.service.spec.ts`](#risk-tool-service-spec-ts) | Herramienta de Riesgos | HU-37, HU-38, HU-40 | 32 | ✅ 32/32 |
| [`server-error-monitor.service.spec.ts`](#server-error-monitor-service-spec-ts) | Contador de errores para las alertas | HU-72 | 2 | ✅ 2/2 |
| [`export-limiter.spec.ts`](#export-limiter-spec-ts) | Cupo de reportes simultáneos | HU-35 | 2 | ✅ 2/2 |

## Casos

### assessment-llm-client.service.spec.ts {#assessment-llm-client-service-spec-ts}

`src/modules/assessment-ai/application/assessment-llm-client.service.spec.ts` · Cliente de IA: proveedor, corte por fallos y caché · HU-39

| # | Caso | Resultado |
|---|---|---|
| S1 | defaults to gemini and warns when GEMINI_API_KEY is missing | ✅ |
| S2 | selects nvidia and warns when NVIDIA_API_KEY is missing | ✅ |
| S3 | answers 503 without calling the provider when its key is missing | ✅ |
| S4 | does not warn when the active provider has its key configured | ✅ |
| S5 | opens the circuit after 5 consecutive failures and rejects immediately | ✅ |
| S6 | does not open the circuit on success after failures (resets counter) | ✅ |
| S7 | reuses the stored answer for the same prompt without calling the provider | ✅ |
| S8 | calls the provider again when the prompt changes | ✅ |
| S9 | does not read or write the cache unless asked | ✅ |
| S10 | does not store a response that the caller cannot read | ✅ |
| S11 | joins every text part of a Gemini answer, skipping thoughts | ✅ |

### statistics.spec.ts {#statistics-spec-ts}

`src/modules/assessment-analytics/domain/statistics.spec.ts` · Estadística de la analítica · HU-45

| # | Caso | Resultado |
|---|---|---|
| S12 | mean/median/stdDev | ✅ |
| S13 | percentileRank | ✅ |
| S14 | pearson detects direct and inverse relations | ✅ |
| S15 | histogram puts 10 in the last bin | ✅ |
| S16 | kMeans separates two obvious groups deterministically | ✅ |
| S17 | linearRegression fits a line | ✅ |

### assessment-access-scope.service.spec.ts {#assessment-access-scope-service-spec-ts}

`src/modules/assessment-core/application/assessment-access-scope.service.spec.ts` · Qué organizaciones ve cada rol · HU-18, HU-70

| # | Caso | Resultado |
|---|---|---|
| S18 | returns an unrestricted scope for the superadmin who owns the project without querying roles | ✅ |
| S19 | returns an unrestricted scope for assessment_admin | ✅ |
| S20 | restricts assessment_evaluator to their own assigned profiles | ✅ |
| S21 | restricts a user with no Assessment role at all to their own assigned profiles | ✅ |
| S22 | shows a viewer nothing until an administrator enables organisations | ✅ |
| S23 | limits a viewer to the organisations enabled for them | ✅ |
| S24 | lets a viewer with every organisation enabled see the whole project | ✅ |
| S25 | reads only the active Assessment roles of this user in this project | ✅ |
| S26 | keeps an evaluator who is also a viewer to their assigned profiles | ✅ |
| S27 | gives the broadest role when a user has several | ✅ |
| S28 | does not query anything for an unrestricted scope | ✅ |
| S29 | lets an evaluator reach an evaluation of an assigned profile | ✅ |
| S30 | answers 404 for a profile outside the scope | ✅ |
| S31 | checks a viewer against the organisations enabled for them | ✅ |
| S32 | answers 404 when the resource does not exist | ✅ |
| S33 | finds the organisation of a %s only inside the project | ✅ |
| S34 | answers 404 when the %s does not exist | ✅ |

### assessment-applicability.service.spec.ts {#assessment-applicability-service-spec-ts}

`src/modules/assessment-core/application/assessment-applicability.service.spec.ts` · KPI aplicables por organización · HU-26, HU-27

| # | Caso | Resultado |
|---|---|---|
| S35 | throws NotFoundException when the profile does not exist | ✅ |
| S36 | returns the excluded section and indicator ids for the profile | ✅ |
| S37 | replaces the exclusion set inside a single transaction and records an audit entry | ✅ |
| S38 | throws NotFoundException when the profile does not exist | ✅ |
| S39 | expande un KPI excluido a su equivalente en las demás versiones | ✅ |
| S40 | no se pasa a otra herramienta con el mismo código de KPI | ✅ |
| S41 | excluir una sección arrastra sus KPI en todas las versiones | ✅ |
| S42 | sin exclusiones guardadas no consulta plantillas | ✅ |

### assessment-dashboard.service.spec.ts {#assessment-dashboard-service-spec-ts}

`src/modules/assessment-core/application/assessment-dashboard.service.spec.ts` · Panel consolidado · HU-28

| # | Caso | Resultado |
|---|---|---|
| S43 | returns one row per profile with a null tool summary when no evaluation exists | ✅ |
| S44 | passes country/region filters and evaluator scope into the profile query | ✅ |
| S45 | computes globalScore and an unaddressed-critical-KPI alert for Organizational | ✅ |
| S46 | does not count a critical Organizational KPI that already has a measure | ✅ |
| S47 | counts a NON_NEGLIGIBLE Risk risk without a measure as a critical alert | ✅ |
| S48 | filters out profiles where the requested tool has no evaluation | ✅ |
| S49 | filters by status across the 3 tools | ✅ |
| S50 | filters by date range across the 3 tools | ✅ |

### assessment-profiles.service.spec.ts {#assessment-profiles-service-spec-ts}

`src/modules/assessment-core/application/assessment-profiles.service.spec.ts` · Organizaciones evaluadas · HU-24

| # | Caso | Resultado |
|---|---|---|
| S51 | throws NotFoundException when the profile does not exist | ✅ |
| S52 | creates the profile and records an audit log | ✅ |
| S53 | rejects a duplicate name still in active use with ConflictException (409) | ✅ |
| S54 | revives a soft-deleted profile with the same name instead of erroring | ✅ |
| S55 | clears stale optional fields left over from the soft-deleted profile on revive | ✅ |
| S56 | maps a duplicate-name P2002 error to ConflictException (409) | ✅ |
| S57 | throws ConflictException when there are active evaluations and confirm=false | ✅ |
| S58 | soft-deletes and skips the active-evaluation check when confirm=true | ✅ |

### assessment-roles.service.spec.ts {#assessment-roles-service-spec-ts}

`src/modules/assessment-core/application/assessment-roles.service.spec.ts` · Asignación de roles · HU-19

| # | Caso | Resultado |
|---|---|---|
| S59 | throws NotFoundException when the Assessment role is not seeded | ✅ |
| S60 | throws NotFoundException when userId does not refer to a real user | ✅ |
| S61 | throws ConflictException when the user already has the role | ✅ |
| S62 | creates the AuthUserRole and records an audit log | ✅ |
| S63 | throws NotFoundException when the assignment does not exist | ✅ |
| S64 | throws ConflictException when the user has active evaluations and confirm=false | ✅ |
| S65 | revokes (soft-delete) and skips the active-evaluation check when confirm=true | ✅ |
| S66 | combines AuthUserRole assignments (incl. revoked) with activity logs | ✅ |

### consolidated-plan.service.spec.ts {#consolidated-plan-service-spec-ts}

`src/modules/assessment-core/application/consolidated-plan.service.spec.ts` · Plan consolidado y cronograma del reporte · HU-47, HU-57

| # | Caso | Resultado |
|---|---|---|
| S67 | con alcance de evaluador, el Gantt del proyecto solo lee sus organizaciones | ✅ |
| S68 | reúne las dos tablas de medidas y las ordena por fecha de inicio | ✅ |
| S69 | agrupa por herramienta o por organización según el alcance | ✅ |
| S70 | no arma Gantt propio en el alcance de una sola herramienta | ✅ |
| S71 | resume cada grupo en una barra: rango completo, avance promedio y estado | ✅ |
| S72 | marca el grupo como concluido solo cuando todas sus medidas lo están | ✅ |
| S73 | conserva el nombre completo del grupo y separa el contador de medidas | ✅ |
| S74 | junta las medidas de las tres herramientas de la organización, en orden de herramienta | ✅ |
| S75 | no consulta indicadores cuando la organización no tiene medidas de riesgo | ✅ |

### contact-phone.spec.ts {#contact-phone-spec-ts}

`src/modules/assessment-core/domain/contact-phone.spec.ts` · Teléfono según el país · HU-24

| # | Caso | Resultado |
|---|---|---|
| S76 | exige los dígitos del país según el prefijo | ✅ |
| S77 | rechaza un número con más o menos dígitos que su país | ✅ |
| S78 | rechaza lo que no tiene el formato "+<prefijo> <número>" | ✅ |
| S79 | acepta de 8 a 11 dígitos con un prefijo fuera de la tabla | ✅ |

### scoring.engine.spec.ts {#scoring-engine-spec-ts}

`src/modules/assessment-core/domain/scoring.engine.spec.ts` · Motor de puntuación · HU-22, HU-23

| # | Caso | Resultado |
|---|---|---|
| S80 | extremo todo-10: sectionAverage y globalScore = 10, no crítico | ✅ |
| S81 | extremo todo-1: sectionAverage y globalScore = 1, crítico | ✅ |
| S82 | caso mixto ponderado por peso de KPI y de sección | ✅ |
| S83 | isCritical: score <= 5 es crítico (regla transversal RF-03/04/05) | ✅ |
| S84 | sección sin KPI no rompe el cálculo (promedio 0) | ✅ |
| S85 | score > threshold ⇒ NEGLIGIBLE (despreciable) | ✅ |
| S86 | score <= threshold ⇒ NON_NEGLIGIBLE (no despreciable, genera medidas RF-06) | ✅ |

### assessmentTools.spec.ts {#assessmenttools-spec-ts}

`src/modules/assessment-core/domain/tool-templates/assessmentTools.spec.ts` · Catálogo de KPI de las tres herramientas · HU-01, HU-02

| # | Caso | Resultado |
|---|---|---|
| S87 | Organizational has 73 KPI across 6 dimensions | ✅ |
| S88 | Capacity has 30 KPI across 4 áreas estratégicas | ✅ |
| S89 | Risk has 46 KPI across 4 principios | ✅ |
| S90 | Risk carries a default risk threshold and EC country override | ✅ |
| S91 | %s has unique indicator codes and positive weights | ✅ |

### assessment-session.gateway.spec.ts {#assessment-session-gateway-spec-ts}

`src/modules/assessment-session/infrastructure/assessment-session.gateway.spec.ts` · Tiempo real · HU-41

| # | Caso | Resultado |
|---|---|---|
| S92 | accepts a valid token and stores decoded auth on the socket | ✅ |
| S93 | reads the token from the Authorization header | ✅ |
| S94 | disconnects when no token is provided | ✅ |
| S95 | disconnects when the token is invalid | ✅ |
| S96 | joins the evaluation room when the user belongs to the org | ✅ |
| S97 | rejects a join for an org the user does not belong to | ✅ |
| S98 | lets a superadmin join a project they created, with full scope | ✅ |
| S99 | keeps a superadmin out of a project created by someone else | ✅ |
| S100 | lets a member just added to the project join without a new token | ✅ |
| S101 | ignores what the token says about a member already removed | ✅ |
| S102 | disconnects an account deactivated after connecting | ✅ |
| S103 | keeps an evaluator out of an evaluation of an unassigned profile | ✅ |
| S104 | emits to the evaluation room | ✅ |
| S105 | never throws when the server is unavailable | ✅ |

### capacity-tool.service.spec.ts {#capacity-tool-service-spec-ts}

`src/modules/capacity-tool/application/capacity-tool.service.spec.ts` · Herramienta de Capacidades · HU-36

| # | Caso | Resultado |
|---|---|---|
| S106 | declares the CAPACITY tool with area-based labels | ✅ |
| S107 | scopes template queries to the CAPACITY tool | ✅ |
| S108 | reports duplicated sections using the tool vocabulary (area) | ✅ |

### indicator-measure-tool.service.spec.ts {#indicator-measure-tool-service-spec-ts}

`src/modules/evaluation-tool/application/indicator-measure-tool.service.spec.ts` · Herramientas por KPI: estructura, calificación, cierre, medidas, IA y reporte · HU-29 a HU-35, HU-43

| # | Caso | Resultado |
|---|---|---|
| S109 | accepts an integer score between 1 and 10 with a non-empty observation | ✅ |
| S110 | rejects score=%p | ✅ |
| S111 | rejects an empty observation | ✅ |
| S112 | rejects an empty responses array | ✅ |
| S113 | creates directly on the active template when no evaluation references it | ✅ |
| S114 | clones a new template version when an evaluation already references it | ✅ |
| S115 | rejects with 409 when scored responses exist in an active evaluation and confirm is false | ✅ |
| S116 | edits in place (no new version) when confirm=true and no other evaluations exist | ✅ |
| S117 | marks isCritical=%p for score=%p at the boundary | ✅ |
| S118 | moves a DRAFT evaluation to IN_PROGRESS on first response | ✅ |
| S119 | rejects responses for an indicator outside the evaluation template | ✅ |
| S120 | computes the weighted average per section and the global score | ✅ |
| S121 | rejects with 422 when active KPI are missing a response | ✅ |
| S122 | persists the score snapshot and marks the evaluation COMPLETED when all active KPI are answered | ✅ |
| S123 | rejects creating a measure for a non-critical KPI | ✅ |
| S124 | creates a measure for a critical KPI and records an audit log | ✅ |
| S125 | derives status=%s for progressPct=%s | ✅ |
| S126 | improveObservation reads the indicator from the template and delegates to the AI service | ✅ |
| S127 | improveObservation works for a KPI that has not been saved yet (no persisted response) | ✅ |
| S128 | improveObservation throws NotFoundException for an indicator not in this evaluation template | ✅ |
| S129 | suggestMeasuresForSection only sends critical KPI without an existing measure | ✅ |
| S130 | suggestMeasuresForSection excludes critical KPI that already have a measure | ✅ |
| S131 | suggestMeasuresForSection throws NotFoundException for an unknown dimension number | ✅ |
| S132 | suggestMeasuresForEvaluation calls the AI once per dimension with critical KPI, skips dimensions with none, and returns results sorted by priority | ✅ |
| S133 | suggestMeasuresForEvaluation makes no AI call when there are no critical KPI without a measure | ✅ |
| S134 | detectInconsistencies sends all answered KPI and resolves code/name for each finding | ✅ |
| S135 | generateExecutiveNarrative builds a lightweight context (no full observations) and forwards the tone | ✅ |
| S136 | returns a non-empty pptx buffer with the expected filename and content type | ✅ |
| S137 | still returns a valid pptx buffer when the AI insights call fails | ✅ |
| S138 | decorates every HTTP route with @RequireAssessmentPermission | ✅ |

### organisations-overview.spec.ts {#organisations-overview-spec-ts}

`src/modules/evaluation-tool/application/organisations-overview.spec.ts` · Críticos del panel general de las tres herramientas · HU-28

| # | Caso | Resultado |
|---|---|---|
| S139 | Organizativa y Capacidades: cuenta secciones críticas, no los KPI críticos que contienen | ✅ |
| S140 | Organizativa y Capacidades: no cuenta una sección con algún KPI crítico y buen promedio | ✅ |
| S141 | Organizativa y Capacidades: no cuenta las secciones sin calificar ni las organizaciones sin evaluación | ✅ |
| S142 | Organizativa y Capacidades: usa los puntajes guardados de una evaluación completada | ✅ |
| S143 | Organizativa y Capacidades: en una asociación consolidada cuenta las secciones de la fila, no las suma por miembro | ✅ |
| S144 | Organizativa y Capacidades: no marca crítica una sección consolidada que ningún miembro calificó | ✅ |
| S145 | Organizativa y Capacidades: devuelve 0 cuando no hay organizaciones | ✅ |
| S146 | Riesgos: cuenta los riesgos no despreciables sin medida | ✅ |
| S147 | Riesgos: en una asociación consolidada suma los riesgos de sus miembros | ✅ |

### evaluation-tool-ai.types.spec.ts {#evaluation-tool-ai-types-spec-ts}

`src/modules/evaluation-tool/domain/evaluation-tool-ai.types.spec.ts` · Lectura de las respuestas de la IA · HU-39

| # | Caso | Resultado |
|---|---|---|
| S148 | parses a valid JSON array of suggestions | ✅ |
| S149 | tolerates surrounding prose around the JSON array | ✅ |
| S150 | drops suggestions whose indicatorId was not in the requested list (hallucinated KPI) | ✅ |
| S151 | drops malformed entries missing required fields | ✅ |
| S152 | throws BadGatewayException when the response has no JSON array at all | ✅ |
| S153 | throws BadGatewayException when the JSON is malformed | ✅ |
| S154 | parses a valid JSON array of findings | ✅ |
| S155 | tolerates surrounding prose around the JSON array | ✅ |
| S156 | drops findings referencing an indicatorId outside the requested list (hallucinated KPI) | ✅ |
| S157 | drops malformed entries missing required fields | ✅ |
| S158 | accepts an empty array when there are no findings | ✅ |
| S159 | throws BadGatewayException when the response has no JSON array at all | ✅ |
| S160 | throws BadGatewayException when the JSON is malformed | ✅ |
| S161 | parses a valid JSON object with all three fields | ✅ |
| S162 | parses general and per-section strengths and gaps, capped and validated | ✅ |
| S163 | tolerates surrounding prose around the JSON object | ✅ |
| S164 | drops sectionAnalysis keys referencing a section number outside the requested list (hallucinated dimension) | ✅ |
| S165 | defaults missing or malformed fields to empty arrays/object instead of throwing | ✅ |
| S166 | throws BadGatewayException when the response has no JSON object at all | ✅ |
| S167 | throws BadGatewayException when the JSON is malformed | ✅ |
| S168 | keeps up to four non-empty points per quadrant | ✅ |
| S169 | tolerates a stray closing brace after the object | ✅ |
| S170 | rejects an empty SWOT | ✅ |

### risk-tool-ai.service.spec.ts {#risk-tool-ai-service-spec-ts}

`src/modules/risk-tool/application/risk-tool-ai.service.spec.ts` · IA de Riesgos · HU-39

| # | Caso | Resultado |
|---|---|---|
| S171 | parses a valid JSON array of suggestions | ✅ |
| S172 | tolerates surrounding prose around the JSON array | ✅ |
| S173 | drops suggestions whose indicatorId was not in the requested list (hallucinated KPI) | ✅ |
| S174 | drops malformed entries missing required fields | ✅ |
| S175 | throws BadGatewayException when the response has no JSON array at all | ✅ |
| S176 | throws BadGatewayException when the JSON is malformed | ✅ |
| S177 | parses a valid JSON array of findings | ✅ |
| S178 | tolerates surrounding prose around the JSON array | ✅ |
| S179 | drops findings referencing an indicatorId outside the requested list (hallucinated KPI) | ✅ |
| S180 | drops malformed entries missing required fields | ✅ |
| S181 | accepts an empty array when there are no findings | ✅ |
| S182 | throws BadGatewayException when the response has no JSON array at all | ✅ |
| S183 | throws BadGatewayException when the JSON is malformed | ✅ |
| S184 | parses a valid JSON object with all three fields | ✅ |
| S185 | tolerates surrounding prose around the JSON object | ✅ |
| S186 | drops sectionAnalysis keys referencing a principle number outside the requested list (hallucinated principle) | ✅ |
| S187 | defaults missing or malformed fields to empty arrays/object instead of throwing | ✅ |
| S188 | throws BadGatewayException when the response has no JSON object at all | ✅ |
| S189 | throws BadGatewayException when the JSON is malformed | ✅ |

### risk-tool.service.spec.ts {#risk-tool-service-spec-ts}

`src/modules/risk-tool/application/risk-tool.service.spec.ts` · Herramienta de Riesgos · HU-37, HU-38, HU-40

| # | Caso | Resultado |
|---|---|---|
| S190 | accepts a valid response with score, observation and riskDescription | ✅ |
| S191 | accepts riskType as optional | ✅ |
| S192 | rejects score=%p | ✅ |
| S193 | rejects an empty riskDescription | ✅ |
| S194 | rejects an empty responses array | ✅ |
| S195 | classifies risk as %s for score=%p at the exact EC threshold (5) | ✅ |
| S196 | falls back to the template riskThreshold when the country has no config override | ✅ |
| S197 | upserts both the response and the risk with description/riskType/identifiedBy | ✅ |
| S198 | rejects responses for an indicator outside the evaluation template | ✅ |
| S199 | computes the weighted average per section and the global score (same math as Organizational) | ✅ |
| S200 | rejects with 422 when active KPI are missing a response | ✅ |
| S201 | persists the score snapshot and marks the evaluation COMPLETED when all active KPI are answered | ✅ |
| S202 | rejects creating a measure on a NEGLIGIBLE risk with 422 | ✅ |
| S203 | creates a measure on a NON_NEGLIGIBLE risk, computing endDate and logging audit | ✅ |
| S204 | derives status=%s for progressPct=%s | ✅ |
| S205 | returns measures ordered by startWeek, mapped to the Gantt payload | ✅ |
| S206 | improveObservation reads the indicator from the template and delegates to the AI service | ✅ |
| S207 | improveObservation throws NotFoundException for an indicator not in this evaluation template | ✅ |
| S208 | suggestMeasuresForPrinciple only sends NON_NEGLIGIBLE risks without a measure from the requested principle | ✅ |
| S209 | suggestMeasuresForPrinciple throws NotFoundException for an unknown principle number | ✅ |
| S210 | suggestMeasuresForEvaluation calls the AI once per principle with pending risks, skips principles with none, and returns results sorted by priority | ✅ |
| S211 | suggestMeasuresForEvaluation makes no AI call when there are no risks without a measure | ✅ |
| S212 | suggestMeasuresForEvaluation orders by impactScore (weight × brecha bajo el umbral), not by score alone | ✅ |
| S213 | detectInconsistencies sends all answered KPI and resolves code/name for each finding | ✅ |
| S214 | generateExecutiveNarrative builds a lightweight context (no full observations) and forwards the tone | ✅ |
| S215 | returns a non-empty pptx buffer with the expected filename and content type | ✅ |
| S216 | still returns a valid pptx buffer when the AI insights call fails | ✅ |

### server-error-monitor.service.spec.ts {#server-error-monitor-service-spec-ts}

`src/shared/infrastructure/logging/server-error-monitor.service.spec.ts` · Contador de errores para las alertas · HU-72

| # | Caso | Resultado |
|---|---|---|
| S217 | starts without errors | ✅ |
| S218 | counts the errors of the last hour and forgets the older ones | ✅ |

### export-limiter.spec.ts {#export-limiter-spec-ts}

`src/shared/infrastructure/reports/export-limiter.spec.ts` · Cupo de reportes simultáneos · HU-35

| # | Caso | Resultado |
|---|---|---|
| S219 | never runs more tasks than the configured concurrency | ✅ |
| S220 | releases the slot when the task throws | ✅ |

### ai-response.spec.ts {#ai-response-spec-ts}

`src/modules/evaluation-tool/application/ai-response.spec.ts` · Respuesta ilegible de la IA · HU-39

| # | Caso | Resultado |
|---|---|---|
| S289 | devuelve lo que se leyó | ✅ |
| S290 | una respuesta ilegible de la IA sale como 502 | ✅ |
| S291 | otro error no se disfraza de 502 | ✅ |

### google-oauth-verifier.spec.ts {#google-oauth-verifier-spec-ts}

`src/modules/identity/infrastructure/google-oauth-verifier.spec.ts` · Verificación del token de Google · HU-16

| # | Caso | Resultado |
|---|---|---|
| S292 | sin GOOGLE_OAUTH_CLIENT_ID responde 401 | ✅ |
| S293 | un token que no es de Google responde 401, no 500 | ✅ |
| S294 | un token sin correo responde 401 | ✅ |
| S295 | un token válido entrega la identidad con el correo en minúsculas | ✅ |

### login.dto.spec.ts {#login-dto-spec-ts}

`src/modules/identity/presentation/dto/login.dto.spec.ts` · Datos del inicio con Google · HU-16

| # | Caso | Resultado |
|---|---|---|
| S296 | acepta un token del tamaño de los que emite Google | ✅ |
| S297 | acepta hasta 4096 caracteres | ✅ |
| S298 | rechaza un token vacío | ✅ |
| S299 | rechaza la falta del token | ✅ |
| S300 | rechaza un token que no es texto | ✅ |
