# Servidor: pruebas de integración

La API completa contra PostgreSQL con migraciones y datos base (`test/*.e2e-spec.ts`). Crean y borran sus propios datos. Corrida del 30 de noviembre de 2026.

## Por archivo

| Archivo | Qué prueba | Historias | Casos | Resultado |
|---|---|---|---|---|
| [`admin-config.e2e-spec.ts`](#admin-config-e2e-spec-ts) | Umbrales por país y auditoría | HU-38, HU-20 | 3 | ✅ 3/3 |
| [`assessment-analytics.e2e-spec.ts`](#assessment-analytics-e2e-spec-ts) | Analítica | HU-45 | 5 | ✅ 5/5 |
| [`assessment-profiles.e2e-spec.ts`](#assessment-profiles-e2e-spec-ts) | Organizaciones y acceso | HU-24, HU-18 | 14 | ✅ 14/14 |
| [`auth-session.e2e-spec.ts`](#auth-session-e2e-spec-ts) | Sesión | HU-14, HU-25, HU-71 | 7 | ✅ 7/7 |
| [`capacity-risk-flow.e2e-spec.ts`](#capacity-risk-flow-e2e-spec-ts) | Flujo de Capacidades y Riesgos | HU-50 | 3 | ✅ 3/3 |
| [`measures-and-exports.e2e-spec.ts`](#measures-and-exports-e2e-spec-ts) | Medidas y reportes | HU-52 | 10 | ✅ 10/10 |
| [`organisation-management.e2e-spec.ts`](#organisation-management-e2e-spec-ts) | Proyectos | HU-17 | 6 | ✅ 6/6 |
| [`organizational-tool-flow.e2e-spec.ts`](#organizational-tool-flow-e2e-spec-ts) | Flujo de la Herramienta Organizativa | HU-49 | 2 | ✅ 2/2 |
| [`project-access.e2e-spec.ts`](#project-access-e2e-spec-ts) | Proyectos, superadministradores y visualizadores | HU-17, HU-18 | 7 | ✅ 7/7 |
| [`security-routes.e2e-spec.ts`](#security-routes-e2e-spec-ts) | Seguridad de todas las rutas | HU-70, HU-72 | 7 | ✅ 7/7 |
| [`user-management.e2e-spec.ts`](#user-management-e2e-spec-ts) | Usuarios | HU-19, HU-20 | 7 | ✅ 7/7 |

## Casos

### admin-config.e2e-spec.ts {#admin-config-e2e-spec-ts}

`test/admin-config.e2e-spec.ts` · Umbrales por país y auditoría · HU-38, HU-20

| # | Caso | Resultado |
|---|---|---|
| S212 | lets an admin configure the risk threshold per country and audits it | ✅ |
| S213 | rejects invalid thresholds and denies evaluators | ✅ |
| S214 | paginates the activity log | ✅ |

### assessment-analytics.e2e-spec.ts {#assessment-analytics-e2e-spec-ts}

`test/assessment-analytics.e2e-spec.ts` · Analítica · HU-45

| # | Caso | Resultado |
|---|---|---|
| S215 | rejects unauthenticated access | ✅ |
| S216 | returns the overview with per-tool statistics | ✅ |
| S217 | returns gaps, correlations, segments, effectiveness and clusters | ✅ |
| S218 | validates query parameters | ✅ |
| S219 | returns 404 for a benchmark of an unknown profile | ✅ |

### assessment-profiles.e2e-spec.ts {#assessment-profiles-e2e-spec-ts}

`test/assessment-profiles.e2e-spec.ts` · Organizaciones y acceso · HU-24, HU-18

| # | Caso | Resultado |
|---|---|---|
| S220 | rejects unauthenticated requests | ✅ |
| S221 | rejects an invalid login | ✅ |
| S222 | returns the current user with Assessment roles | ✅ |
| S223 | creates, lists, updates and soft-deletes a profile as admin | ✅ |
| S224 | edits every field captured by the wizard, including applicability | ✅ |
| S225 | rejects duplicated profile names within the organisation | ✅ |
| S226 | validates the body (whitelist + forbidNonWhitelisted) | ✅ |
| S227 | requires the member count (at least 1) | ✅ |
| S228 | validates the contact phone with the digits of its country | ✅ |
| S229 | scopes an evaluator to the profiles assigned to them | ✅ |
| S230 | keeps an evaluator out of every route of an unassigned profile | ✅ |
| S231 | denies delete to an evaluator (needs assessment-core:delete) | ✅ |
| S232 | denies the superadmin-only route to a regular user | ✅ |
| S233 | denies access to an organisation the user does not belong to | ✅ |

### auth-session.e2e-spec.ts {#auth-session-e2e-spec-ts}

`test/auth-session.e2e-spec.ts` · Sesión · HU-14, HU-25, HU-71

| # | Caso | Resultado |
|---|---|---|
| S234 | login sets an HttpOnly refresh cookie scoped to /auth and returns a short access token | ✅ |
| S235 | refresh rotates the cookie, and reusing the old one later revokes the family | ✅ |
| S236 | two tabs refreshing at the same time both keep the session | ✅ |
| S237 | logout closes the session for every tab, even within the grace period | ✅ |
| S238 | renews without the password after more than 24 hours | ✅ |
| S239 | limits password attempts per account without blocking other accounts | ✅ |
| S240 | refresh without cookie answers an anonymous session; logout revokes it | ✅ |

### capacity-risk-flow.e2e-spec.ts {#capacity-risk-flow-e2e-spec-ts}

`test/capacity-risk-flow.e2e-spec.ts` · Flujo de Capacidades y Riesgos · HU-50

| # | Caso | Resultado |
|---|---|---|
| S241 | [
    ['capacity', 30],
    ['risk', 46],
  ] | ✅ |
| S242 | classifies risks with the country threshold and falls back to the template threshold | ✅ |

### measures-and-exports.e2e-spec.ts {#measures-and-exports-e2e-spec-ts}

`test/measures-and-exports.e2e-spec.ts` · Medidas y reportes · HU-52

| # | Caso | Resultado |
|---|---|---|
| S243 | creates a measure for a critical KPI and derives its status from the progress | ✅ |
| S244 | rejects a measure for a non-critical KPI (422) and an end date before the start (400) | ✅ |
| S245 | creates mitigation measures only for non-negligible risks and computes the end date | ✅ |
| S246 | lists the measures of every tool of that organisation and nothing from others | ✅ |
| S247 | answers 404 for an organisation that does not exist in the project | ✅ |
| S248 | exports the evaluation matrix as a spreadsheet | ✅ |
| S249 | exports the executive presentation with the %s Gantt scope | ✅ |
| S250 | exports the risk mitigation plan as a spreadsheet and as a presentation | ✅ |

### organisation-management.e2e-spec.ts {#organisation-management-e2e-spec-ts}

`test/organisation-management.e2e-spec.ts` · Proyectos · HU-17

| # | Caso | Resultado |
|---|---|---|
| S251 | denies organisation management to non-superadmins | ✅ |
| S252 | creates an organisation ready to use: templates, KPI and administrator | ✅ |
| S253 | rejects invalid, reserved and duplicated identifiers | ✅ |
| S254 | assigns an existing user as administrator without touching their password | ✅ |
| S255 | renames an organisation and records the change in the audit log | ✅ |
| S256 | re-applies the base templates without duplicating anything | ✅ |

### organizational-tool-flow.e2e-spec.ts {#organizational-tool-flow-e2e-spec-ts}

`test/organizational-tool-flow.e2e-spec.ts` · Flujo de la Herramienta Organizativa · HU-49

| # | Caso | Resultado |
|---|---|---|
| S257 | creates, scores, completes and summarises an evaluation; rejects missing KPI (422) and scoring a completed one (409) | ✅ |
| S258 | rejects an out-of-range score with 400 | ✅ |

### project-access.e2e-spec.ts {#project-access-e2e-spec-ts}

`test/project-access.e2e-spec.ts` · Proyectos, superadministradores y visualizadores · HU-17, HU-18

| # | Caso | Resultado |
|---|---|---|
| S259 | lets a superadmin create a project and see only their own projects | ✅ |
| S260 | keeps a superadmin out of projects created by someone else | ✅ |
| S261 | assigns an existing user to a project, who gets in without a new token | ✅ |
| S262 | treats a superadmin added to someone else’s project as a regular member | ✅ |
| S263 | shows a viewer only the organisations enabled for them, read only | ✅ |
| S264 | only sets visibility for viewers and only with organisations of the project | ✅ |
| S265 | keeps an organisation admin inside their projects and away from superadmin | ✅ |

### security-routes.e2e-spec.ts {#security-routes-e2e-spec-ts}

`test/security-routes.e2e-spec.ts` · Seguridad de todas las rutas · HU-70, HU-72

| # | Caso | Resultado |
|---|---|---|
| S266 | every route requires a session, except the declared public ones | ✅ |
| S267 | every project route rejects someone who is not a member | ✅ |
| S268 | every global route rejects a project administrator | ✅ |
| S269 | an administrator cannot take over the account of someone from another project | ✅ |
| S270 | losing superadmin or the membership takes effect at once, not when the token expires | ✅ |
| S271 | health exposes only the status and the error count | ✅ |
| S272 | does not let the client write its own IP or request id in the records | ✅ |

### user-management.e2e-spec.ts {#user-management-e2e-spec-ts}

`test/user-management.e2e-spec.ts` · Usuarios · HU-19, HU-20

| # | Caso | Resultado |
|---|---|---|
| S273 | denies user management to an evaluator | ✅ |
| S274 | creates a user with a role, lists it and lets it log in | ✅ |
| S275 | rejects a duplicated email in the same organisation (409) | ✅ |
| S276 | rejects a weak password (400) | ✅ |
| S277 | deactivates a user and blocks their token afterwards | ✅ |
| S278 | prevents an admin from deactivating or removing themselves (409) | ✅ |
| S279 | removes a member from the organisation | ✅ |
