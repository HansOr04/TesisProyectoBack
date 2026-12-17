# Servidor: pruebas de integración

La API completa contra PostgreSQL con migraciones y datos base (`test/*.e2e-spec.ts`). Crean y borran sus propios datos. Corrida del 16 de diciembre de 2026.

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
| S221 | lets an admin configure the risk threshold per country and audits it | ✅ |
| S222 | rejects invalid thresholds and denies evaluators | ✅ |
| S223 | paginates the activity log | ✅ |

### assessment-analytics.e2e-spec.ts {#assessment-analytics-e2e-spec-ts}

`test/assessment-analytics.e2e-spec.ts` · Analítica · HU-45

| # | Caso | Resultado |
|---|---|---|
| S224 | rejects unauthenticated access | ✅ |
| S225 | returns the overview with per-tool statistics | ✅ |
| S226 | returns gaps, correlations, segments, effectiveness and clusters | ✅ |
| S227 | validates query parameters | ✅ |
| S228 | returns 404 for a benchmark of an unknown profile | ✅ |

### assessment-profiles.e2e-spec.ts {#assessment-profiles-e2e-spec-ts}

`test/assessment-profiles.e2e-spec.ts` · Organizaciones y acceso · HU-24, HU-18

| # | Caso | Resultado |
|---|---|---|
| S229 | rejects unauthenticated requests | ✅ |
| S230 | rejects an invalid login | ✅ |
| S231 | returns the current user with Assessment roles | ✅ |
| S232 | creates, lists, updates and soft-deletes a profile as admin | ✅ |
| S233 | edits every field captured by the wizard, including applicability | ✅ |
| S234 | rejects duplicated profile names within the organisation | ✅ |
| S235 | validates the body (whitelist + forbidNonWhitelisted) | ✅ |
| S236 | requires the member count (at least 1) | ✅ |
| S237 | validates the contact phone with the digits of its country | ✅ |
| S238 | scopes an evaluator to the profiles assigned to them | ✅ |
| S239 | keeps an evaluator out of every route of an unassigned profile | ✅ |
| S240 | denies delete to an evaluator (needs assessment-core:delete) | ✅ |
| S241 | denies the superadmin-only route to a regular user | ✅ |
| S242 | denies access to an organisation the user does not belong to | ✅ |

### auth-session.e2e-spec.ts {#auth-session-e2e-spec-ts}

`test/auth-session.e2e-spec.ts` · Sesión · HU-14, HU-25, HU-71

| # | Caso | Resultado |
|---|---|---|
| S243 | login sets an HttpOnly refresh cookie scoped to /auth and returns a short access token | ✅ |
| S244 | refresh rotates the cookie, and reusing the old one later revokes the family | ✅ |
| S245 | two tabs refreshing at the same time both keep the session | ✅ |
| S246 | logout closes the session for every tab, even within the grace period | ✅ |
| S247 | renews without the password after more than 24 hours | ✅ |
| S248 | limits password attempts per account without blocking other accounts | ✅ |
| S249 | refresh without cookie answers an anonymous session; logout revokes it | ✅ |

### capacity-risk-flow.e2e-spec.ts {#capacity-risk-flow-e2e-spec-ts}

`test/capacity-risk-flow.e2e-spec.ts` · Flujo de Capacidades y Riesgos · HU-50

| # | Caso | Resultado |
|---|---|---|
| S250 | [
    ['capacity', 30],
    ['risk', 46],
  ] | ✅ |
| S251 | classifies risks with the country threshold and falls back to the template threshold | ✅ |

### measures-and-exports.e2e-spec.ts {#measures-and-exports-e2e-spec-ts}

`test/measures-and-exports.e2e-spec.ts` · Medidas y reportes · HU-52

| # | Caso | Resultado |
|---|---|---|
| S252 | creates a measure for a critical KPI and derives its status from the progress | ✅ |
| S253 | rejects a measure for a non-critical KPI (422) and an end date before the start (400) | ✅ |
| S254 | creates mitigation measures only for non-negligible risks and computes the end date | ✅ |
| S255 | lists the measures of every tool of that organisation and nothing from others | ✅ |
| S256 | answers 404 for an organisation that does not exist in the project | ✅ |
| S257 | exports the evaluation matrix as a spreadsheet | ✅ |
| S258 | exports the executive presentation with the %s Gantt scope | ✅ |
| S259 | exports the risk mitigation plan as a spreadsheet and as a presentation | ✅ |

### organisation-management.e2e-spec.ts {#organisation-management-e2e-spec-ts}

`test/organisation-management.e2e-spec.ts` · Proyectos · HU-17

| # | Caso | Resultado |
|---|---|---|
| S260 | denies organisation management to non-superadmins | ✅ |
| S261 | creates an organisation ready to use: templates, KPI and administrator | ✅ |
| S262 | rejects invalid, reserved and duplicated identifiers | ✅ |
| S263 | assigns an existing user as administrator without touching their password | ✅ |
| S264 | renames an organisation and records the change in the audit log | ✅ |
| S265 | re-applies the base templates without duplicating anything | ✅ |

### organizational-tool-flow.e2e-spec.ts {#organizational-tool-flow-e2e-spec-ts}

`test/organizational-tool-flow.e2e-spec.ts` · Flujo de la Herramienta Organizativa · HU-49

| # | Caso | Resultado |
|---|---|---|
| S266 | creates, scores, completes and summarises an evaluation; rejects missing KPI (422) and scoring a completed one (409) | ✅ |
| S267 | rejects an out-of-range score with 400 | ✅ |

### project-access.e2e-spec.ts {#project-access-e2e-spec-ts}

`test/project-access.e2e-spec.ts` · Proyectos, superadministradores y visualizadores · HU-17, HU-18

| # | Caso | Resultado |
|---|---|---|
| S268 | lets a superadmin create a project and see only their own projects | ✅ |
| S269 | keeps a superadmin out of projects created by someone else | ✅ |
| S270 | assigns an existing user to a project, who gets in without a new token | ✅ |
| S271 | treats a superadmin added to someone else’s project as a regular member | ✅ |
| S272 | shows a viewer only the organisations enabled for them, read only | ✅ |
| S273 | only sets visibility for viewers and only with organisations of the project | ✅ |
| S274 | keeps an organisation admin inside their projects and away from superadmin | ✅ |

### security-routes.e2e-spec.ts {#security-routes-e2e-spec-ts}

`test/security-routes.e2e-spec.ts` · Seguridad de todas las rutas · HU-70, HU-72

| # | Caso | Resultado |
|---|---|---|
| S275 | every route requires a session, except the declared public ones | ✅ |
| S276 | every project route rejects someone who is not a member | ✅ |
| S277 | every global route rejects a project administrator | ✅ |
| S278 | an administrator cannot take over the account of someone from another project | ✅ |
| S279 | losing superadmin or the membership takes effect at once, not when the token expires | ✅ |
| S280 | health exposes only the status and the error count | ✅ |
| S281 | does not let the client write its own IP or request id in the records | ✅ |

### user-management.e2e-spec.ts {#user-management-e2e-spec-ts}

`test/user-management.e2e-spec.ts` · Usuarios · HU-19, HU-20

| # | Caso | Resultado |
|---|---|---|
| S282 | denies user management to an evaluator | ✅ |
| S283 | creates a user with a role, lists it and lets it log in | ✅ |
| S284 | rejects a duplicated email in the same organisation (409) | ✅ |
| S285 | rejects a weak password (400) | ✅ |
| S286 | deactivates a user and blocks their token afterwards | ✅ |
| S287 | prevents an admin from deactivating or removing themselves (409) | ✅ |
| S288 | removes a member from the organisation | ✅ |
