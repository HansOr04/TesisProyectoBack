# Web: pruebas

Lógica y componentes de la web con Vitest y Testing Library (`*.test.ts(x)` junto al código). Corrida del 16 de diciembre de 2026.

Aquí están los 69 casos por comportamiento. Los 30 de [caja blanca](caja-blanca.md) tienen su propia página.

## Por archivo

| Archivo | Qué prueba | Historias | Casos | Resultado |
|---|---|---|---|---|
| [`simulator.test.ts`](#simulator-test-ts) | Simulador de la analítica | HU-45 | 2 | ✅ 2/2 |
| [`rescore.test.ts`](#rescore-test-ts) | Observación al cambiar la nota | HU-29 | 3 | ✅ 3/3 |
| [`section-average.test.ts`](#section-average-test-ts) | Promedio de una sección | HU-29 | 3 | ✅ 3/3 |
| [`consolidated-table.test.tsx`](#consolidated-table-test-tsx) | Estado traducido en el Panel Consolidado | HU-28 | 8 | ✅ 8/8 |
| [`evolution-history.test.tsx`](#evolution-history-test-tsx) | Historial de evaluaciones | HU-43 | 3 | ✅ 3/3 |
| [`gauge.test.tsx`](#gauge-test-tsx) | Velocímetro y semáforo | HU-29 | 5 | ✅ 5/5 |
| [`kpi-score-row.test.tsx`](#kpi-score-row-test-tsx) | Tarjeta de calificación de un KPI | HU-29 | 9 | ✅ 9/9 |
| [`measure-progress-dialog.test.tsx`](#measure-progress-dialog-test-tsx) | Avance de una medida | HU-34 | 3 | ✅ 3/3 |
| [`section-panel.test.tsx`](#section-panel-test-tsx) | Formulario de una dimensión | HU-29 | 3 | ✅ 3/3 |
| [`session-expired-dialog.test.tsx`](#session-expired-dialog-test-tsx) | Sesión vencida | HU-25 | 4 | ✅ 4/4 |
| [`wording-proposal.test.tsx`](#wording-proposal-test-tsx) | Redacción propuesta por la IA | HU-39 | 8 | ✅ 8/8 |
| [`critical-card.test.tsx`](#critical-card-test-tsx) | Tarjeta roja del panel de cada herramienta | HU-28 | 3 | ✅ 3/3 |
| [`offline-queue.test.ts`](#offline-queue-test-ts) | Cola sin conexión | HU-42 | 4 | ✅ 4/4 |
| [`session-token.test.ts`](#session-token-test-ts) | Renovación de la sesión | HU-71 | 6 | ✅ 6/6 |
| [`date-only.test.ts`](#date-only-test-ts) | Fechas de calendario | HU-34 | 3 | ✅ 3/3 |
| [`web-url.test.ts`](#web-url-test-ts) | Enlaces de evidencia | HU-70 | 2 | ✅ 2/2 |

## Casos

### simulator.test.ts {#simulator-test-ts}

`src/modules/analytics/domain/simulator.test.ts` · Simulador de la analítica · HU-45

| # | Caso | Resultado |
|---|---|---|
| W1 | recomputes section and global scores with targets | ✅ |
| W2 | marginal gain reflects KPI and section weights | ✅ |

### rescore.test.ts {#rescore-test-ts}

`src/modules/assessment-core/domain/rescore.test.ts` · Observación al cambiar la nota · HU-29

| # | Caso | Resultado |
|---|---|---|
| W3 | vacía la observación cuando cambia una nota ya puesta | ✅ |
| W4 | la conserva en la primera nota del KPI | ✅ |
| W5 | la conserva si se pulsa la misma nota | ✅ |

### section-average.test.ts {#section-average-test-ts}

`src/modules/assessment-core/domain/section-average.test.ts` · Promedio de una sección · HU-29

| # | Caso | Resultado |
|---|---|---|
| W6 | pondera cada KPI por su peso | ✅ |
| W7 | acepta el peso como texto, como lo envía el servidor | ✅ |
| W8 | ignora los KPI sin calificar y devuelve 0 si no hay ninguno | ✅ |

### consolidated-table.test.tsx {#consolidated-table-test-tsx}

`src/modules/assessment-core/presentation/components/consolidated-table.test.tsx` · Estado traducido en el Panel Consolidado · HU-28

| # | Caso | Resultado |
|---|---|---|
| W9 | en es muestra DRAFT como «Borrador» | ✅ |
| W10 | en es muestra IN_PROGRESS como «En Progreso» | ✅ |
| W11 | en es muestra COMPLETED como «Completada» | ✅ |
| W12 | en es muestra ARCHIVED como «Archivada» | ✅ |
| W13 | en en muestra DRAFT como «Draft» | ✅ |
| W14 | en en muestra IN_PROGRESS como «In Progress» | ✅ |
| W15 | en en muestra COMPLETED como «Completed» | ✅ |
| W16 | en en muestra ARCHIVED como «Archived» | ✅ |

### evolution-history.test.tsx {#evolution-history-test-tsx}

`src/modules/assessment-core/presentation/components/evolution-history.test.tsx` · Historial de evaluaciones · HU-43

| # | Caso | Resultado |
|---|---|---|
| W17 | offers to open every other evaluation and marks the current one | ✅ |
| W18 | passes the id of the chosen evaluation up | ✅ |
| W19 | hides the row when the page does not allow opening evaluations | ✅ |

### gauge.test.tsx {#gauge-test-tsx}

`src/modules/assessment-core/presentation/components/gauge.test.tsx` · Velocímetro y semáforo · HU-29

| # | Caso | Resultado |
|---|---|---|
| W20 | renders the value rounded to one decimal | ✅ |
| W21 | clamps out-of-range values to the 0-10 scale | ✅ |
| W22 | is red (critical) at score <= 5 | ✅ |
| W23 | is yellow between 5 (exclusive) and 7 (exclusive) | ✅ |
| W24 | is green at 7 and above | ✅ |

### kpi-score-row.test.tsx {#kpi-score-row-test-tsx}

`src/modules/assessment-core/presentation/components/kpi-score-row.test.tsx` · Tarjeta de calificación de un KPI · HU-29

| # | Caso | Resultado |
|---|---|---|
| W25 | starts collapsed and expands on click | ✅ |
| W26 | calls onChange with the selected score, keeping the current observation | ✅ |
| W27 | shows the observation warning only when a score is selected but no observation is set | ✅ |
| W28 | does not show the warning once an observation is present | ✅ |
| W29 | shows a colored score badge on the collapsed header once answered | ✅ |
| W30 | in read-only mode shows what was recorded and ignores clicks | ✅ |
| W31 | vacía la observación y deja recuperarla | ✅ |
| W32 | recuerda la nota y el texto originales tras varios cambios | ✅ |
| W33 | no muestra el aviso al escribir una observación nueva | ✅ |

### measure-progress-dialog.test.tsx {#measure-progress-dialog-test-tsx}

`src/modules/assessment-core/presentation/components/measure-progress-dialog.test.tsx` · Avance de una medida · HU-34

| # | Caso | Resultado |
|---|---|---|
| W34 | does not let a measure be concluded without describing what was implemented | ✅ |
| W35 | saves the conclusion with what was implemented | ✅ |
| W36 | keeps partial progress optional to describe | ✅ |

### section-panel.test.tsx {#section-panel-test-tsx}

`src/modules/assessment-core/presentation/components/section-panel.test.tsx` · Formulario de una dimensión · HU-29

| # | Caso | Resultado |
|---|---|---|
| W37 | shows every KPI of the dimension and how many are already scored | ✅ |
| W38 | passes the KPI id, the new score and the observation up when a score is chosen | ✅ |
| W39 | uses the labels of the tool that reuses the form | ✅ |

### session-expired-dialog.test.tsx {#session-expired-dialog-test-tsx}

`src/modules/auth/presentation/session-expired-dialog.test.tsx` · Sesión vencida · HU-25

| # | Caso | Resultado |
|---|---|---|
| W40 | asks for the password of the current account | ✅ |
| W41 | resumes the session with the typed password, also with Enter | ✅ |
| W42 | stays open and shows the error when the password is wrong | ✅ |
| W43 | cannot be dismissed with Escape, only by resuming or logging out | ✅ |

### critical-card.test.tsx {#critical-card-test-tsx}

`src/modules/indicator-tool/presentation/pages/critical-card.test.tsx` · Tarjeta roja del panel de cada herramienta · HU-28

| # | Caso | Resultado |
|---|---|---|
| W44 | Organizativa: «Dimensiones Críticas» con el número del servidor | ✅ |
| W45 | Capacidades: «Áreas Críticas» con el número del servidor | ✅ |
| W46 | Riesgos: «Riesgos Críticos sin Medida» con el número del servidor | ✅ |

### offline-queue.test.ts {#offline-queue-test-ts}

`src/modules/realtime/infrastructure/offline-queue.test.ts` · Cola sin conexión · HU-42

| # | Caso | Resultado |
|---|---|---|
| W47 | queues a save made without network and keeps it per evaluation | ✅ |
| W48 | sends the pending saves when the network comes back and empties the queue | ✅ |
| W49 | keeps in the queue what still fails and does not touch other evaluations | ✅ |
| W50 | only queues network errors, never a rejection from the server | ✅ |

### session-token.test.ts {#session-token-test-ts}

`src/shared/api/session-token.test.ts` · Renovación de la sesión · HU-71

| # | Caso | Resultado |
|---|---|---|
| W51 | dos pestañas se turnan para renovar (CA-71.1) | ✅ |
| W52 | renueva aunque el navegador no tenga Web Locks | ✅ |
| W53 | varias peticiones de una pestaña comparten la misma renovación | ✅ |
| W54 | si el servidor rechaza la renovación, la sesión queda sin token | ✅ |
| W55 | en Vercel usa el dominio de la propia web | ✅ |
| W56 | en los demás entornos usa la API configurada o el proxy | ✅ |

### date-only.test.ts {#date-only-test-ts}

`src/shared/lib/date-only.test.ts` · Fechas de calendario · HU-34

| # | Caso | Resultado |
|---|---|---|
| W57 | toma el día guardado por el servidor, no el de la zona horaria | ✅ |
| W58 | formatea el mismo día que se ingresó | ✅ |
| W59 | arma la fecha del campo con el día local | ✅ |

### web-url.test.ts {#web-url-test-ts}

`src/shared/lib/web-url.test.ts` · Enlaces de evidencia · HU-70

| # | Caso | Resultado |
|---|---|---|
| W60 | acepta direcciones http y https | ✅ |
| W61 | rechaza lo demás | ✅ |

### wording-proposal.test.tsx {#wording-proposal-test-tsx}

`src/modules/assessment-core/presentation/components/wording-proposal.test.tsx` · Redacción propuesta por la IA · HU-39

| # | Caso | Resultado |
|---|---|---|
| W62 | no cambia la observación hasta aceptarla, en las dos tarjetas de calificación | ✅ |
| W63 | se puede descartar, en las dos tarjetas | ✅ |
| W64 | desaparece si cambia la nota, en las dos tarjetas | ✅ |
| W65 | si la IA falla no muestra propuesta, en las dos tarjetas | ✅ |
