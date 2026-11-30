# Web: pruebas

Lógica y componentes de la web con Vitest y Testing Library (`*.test.ts(x)` junto al código). Corrida del 30 de noviembre de 2026.

## Por archivo

| Archivo | Qué prueba | Historias | Casos | Resultado |
|---|---|---|---|---|
| [`simulator.test.ts`](#simulator-test-ts) | Simulador de la analítica | HU-45 | 2 | ✅ 2/2 |
| [`rescore.test.ts`](#rescore-test-ts) | Observación al cambiar la nota | HU-29 | 3 | ✅ 3/3 |
| [`section-average.test.ts`](#section-average-test-ts) | Promedio de una sección | HU-29 | 3 | ✅ 3/3 |
| [`evolution-history.test.tsx`](#evolution-history-test-tsx) | Historial de evaluaciones | HU-43 | 3 | ✅ 3/3 |
| [`gauge.test.tsx`](#gauge-test-tsx) | Velocímetro y semáforo | HU-29 | 5 | ✅ 5/5 |
| [`kpi-score-row.test.tsx`](#kpi-score-row-test-tsx) | Tarjeta de calificación de un KPI | HU-29 | 9 | ✅ 9/9 |
| [`measure-progress-dialog.test.tsx`](#measure-progress-dialog-test-tsx) | Avance de una medida | HU-34 | 3 | ✅ 3/3 |
| [`section-panel.test.tsx`](#section-panel-test-tsx) | Formulario de una dimensión | HU-29 | 3 | ✅ 3/3 |
| [`session-expired-dialog.test.tsx`](#session-expired-dialog-test-tsx) | Sesión vencida | HU-25 | 4 | ✅ 4/4 |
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

### evolution-history.test.tsx {#evolution-history-test-tsx}

`src/modules/assessment-core/presentation/components/evolution-history.test.tsx` · Historial de evaluaciones · HU-43

| # | Caso | Resultado |
|---|---|---|
| W9 | offers to open every other evaluation and marks the current one | ✅ |
| W10 | passes the id of the chosen evaluation up | ✅ |
| W11 | hides the row when the page does not allow opening evaluations | ✅ |

### gauge.test.tsx {#gauge-test-tsx}

`src/modules/assessment-core/presentation/components/gauge.test.tsx` · Velocímetro y semáforo · HU-29

| # | Caso | Resultado |
|---|---|---|
| W12 | renders the value rounded to one decimal | ✅ |
| W13 | clamps out-of-range values to the 0-10 scale | ✅ |
| W14 | is red (critical) at score <= 5 | ✅ |
| W15 | is yellow between 5 (exclusive) and 7 (exclusive) | ✅ |
| W16 | is green at 7 and above | ✅ |

### kpi-score-row.test.tsx {#kpi-score-row-test-tsx}

`src/modules/assessment-core/presentation/components/kpi-score-row.test.tsx` · Tarjeta de calificación de un KPI · HU-29

| # | Caso | Resultado |
|---|---|---|
| W17 | starts collapsed and expands on click | ✅ |
| W18 | calls onChange with the selected score, keeping the current observation | ✅ |
| W19 | shows the observation warning only when a score is selected but no observation is set | ✅ |
| W20 | does not show the warning once an observation is present | ✅ |
| W21 | shows a colored score badge on the collapsed header once answered | ✅ |
| W22 | in read-only mode shows what was recorded and ignores clicks | ✅ |
| W23 | vacía la observación y deja recuperarla | ✅ |
| W24 | recuerda la nota y el texto originales tras varios cambios | ✅ |
| W25 | no muestra el aviso al escribir una observación nueva | ✅ |

### measure-progress-dialog.test.tsx {#measure-progress-dialog-test-tsx}

`src/modules/assessment-core/presentation/components/measure-progress-dialog.test.tsx` · Avance de una medida · HU-34

| # | Caso | Resultado |
|---|---|---|
| W26 | does not let a measure be concluded without describing what was implemented | ✅ |
| W27 | saves the conclusion with what was implemented | ✅ |
| W28 | keeps partial progress optional to describe | ✅ |

### section-panel.test.tsx {#section-panel-test-tsx}

`src/modules/assessment-core/presentation/components/section-panel.test.tsx` · Formulario de una dimensión · HU-29

| # | Caso | Resultado |
|---|---|---|
| W29 | shows every KPI of the dimension and how many are already scored | ✅ |
| W30 | passes the KPI id, the new score and the observation up when a score is chosen | ✅ |
| W31 | uses the labels of the tool that reuses the form | ✅ |

### session-expired-dialog.test.tsx {#session-expired-dialog-test-tsx}

`src/modules/auth/presentation/session-expired-dialog.test.tsx` · Sesión vencida · HU-25

| # | Caso | Resultado |
|---|---|---|
| W32 | asks for the password of the current account | ✅ |
| W33 | resumes the session with the typed password, also with Enter | ✅ |
| W34 | stays open and shows the error when the password is wrong | ✅ |
| W35 | cannot be dismissed with Escape, only by resuming or logging out | ✅ |

### offline-queue.test.ts {#offline-queue-test-ts}

`src/modules/realtime/infrastructure/offline-queue.test.ts` · Cola sin conexión · HU-42

| # | Caso | Resultado |
|---|---|---|
| W36 | queues a save made without network and keeps it per evaluation | ✅ |
| W37 | sends the pending saves when the network comes back and empties the queue | ✅ |
| W38 | keeps in the queue what still fails and does not touch other evaluations | ✅ |
| W39 | only queues network errors, never a rejection from the server | ✅ |

### session-token.test.ts {#session-token-test-ts}

`src/shared/api/session-token.test.ts` · Renovación de la sesión · HU-71

| # | Caso | Resultado |
|---|---|---|
| W40 | dos pestañas se turnan para renovar (CA-71.1) | ✅ |
| W41 | renueva aunque el navegador no tenga Web Locks | ✅ |
| W42 | varias peticiones de una pestaña comparten la misma renovación | ✅ |
| W43 | si el servidor rechaza la renovación, la sesión queda sin token | ✅ |
| W44 | en Vercel usa el dominio de la propia web | ✅ |
| W45 | en los demás entornos usa la API configurada o el proxy | ✅ |

### date-only.test.ts {#date-only-test-ts}

`src/shared/lib/date-only.test.ts` · Fechas de calendario · HU-34

| # | Caso | Resultado |
|---|---|---|
| W46 | toma el día guardado por el servidor, no el de la zona horaria | ✅ |
| W47 | formatea el mismo día que se ingresó | ✅ |
| W48 | arma la fecha del campo con el día local | ✅ |

### web-url.test.ts {#web-url-test-ts}

`src/shared/lib/web-url.test.ts` · Enlaces de evidencia · HU-70

| # | Caso | Resultado |
|---|---|---|
| W49 | acepta direcciones http y https | ✅ |
| W50 | rechaza lo demás | ✅ |
