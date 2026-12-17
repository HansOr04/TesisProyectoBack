# Pruebas de caja blanca

Casos diseñados mirando el código: un caso por cada camino de la función, más los
valores límite. La columna «Obtenido» es lo que devolvió el código en la corrida,
no lo que se esperaba.

Corrida del 16 de diciembre de 2026. Se repite con `npm run caja-blanca`, que vuelve a ejecutar
los casos y reescribe esta página.

## Resumen

| Código | Qué se prueba | V(G) | Camino feliz | Error | Límite | Aprobados |
|---|---|---|---|---|---|---|
| [CB-01](#cb-01) | Promedio ponderado de sección y global | 2 | 2 | 1 | 4 | 7 de 7 |
| [CB-02](#cb-02) | Indicador crítico y clasificación del riesgo | 2 | 2 | 0 | 3 | 5 de 5 |
| [CB-03](#cb-03) | Teléfono de contacto según el país | 5 | 2 | 5 | 6 | 13 de 13 |
| [CB-04](#cb-04) | Estado de una medida según su avance | 3 | 1 | 2 | 4 | 7 de 7 |
| [CB-05](#cb-05) | Validación de la nota y la observación | 6 | 1 | 3 | 6 | 10 de 10 |
| [CB-06](#cb-06) | Guardar las calificaciones de una evaluación | 6 | 2 | 4 | 1 | 7 de 7 |
| [CB-07](#cb-07) | Completar la evaluación y congelar los puntajes | 3 | 3 | 2 | 3 | 8 de 8 |
| [CB-08](#cb-08) | Crear una medida para un indicador crítico | 5 | 2 | 2 | 3 | 7 de 7 |
| [CB-09](#cb-09) | Umbral de riesgo del país, de la plantilla o por defecto | 3 | 2 | 1 | 5 | 8 de 8 |
| [CB-10](#cb-10) | Inicio de sesión con contraseña | 6 | 2 | 5 | 1 | 8 de 8 |
| [CB-11](#cb-11) | Rotación del token de renovación | 7 | 3 | 2 | 4 | 9 de 9 |
| [CB-12](#cb-12) | Permiso para ejecutar una acción | 4 | 3 | 2 | 1 | 6 de 6 |
| [CB-13](#cb-13) | Organizaciones que ve cada rol | 6 | 5 | 1 | 2 | 8 de 8 |
| [CB-14](#cb-14) | Cortacircuitos del servicio de IA | 3 | 2 | 2 | 3 | 7 de 7 |
| [CB-15](#cb-15) | Cupo de reportes simultáneos | 4 | 1 | 1 | 5 | 7 de 7 |
| [CB-16](#cb-16) | Agregar una persona al proyecto | 9 | 2 | 4 | 2 | 8 de 8 |
| [CB-17](#cb-17) | Promedio de la dimensión mientras se califica | 4 | 2 | 1 | 2 | 5 de 5 |
| [CB-18](#cb-18) | Observación al cambiar una nota | 3 | 2 | 0 | 2 | 4 de 4 |
| [CB-19](#cb-19) | Fecha sin corrimiento de día | 3 | 1 | 2 | 2 | 5 de 5 |
| [CB-20](#cb-20) | Enlace de evidencia seguro | 4 | 2 | 2 | 2 | 6 de 6 |
| [CB-21](#cb-21) | Cuánto sube el puntaje global por cada punto | 3 | 1 | 2 | 2 | 5 de 5 |
| [CB-22](#cb-22) | Envío de lo guardado sin conexión | 3 | 1 | 2 | 2 | 5 de 5 |
| **Total** | | | **44** | **46** | **65** | **155 de 155** |

## Cómo leerlo

- **V(G)** es la complejidad ciclomática: aristas − nodos + 2. Indica cuántos caminos
  independientes tiene la función.
- **Camino** es la secuencia de nodos del grafo que recorre el caso. El programa
  comprueba que cada camino exista y que entre todos recorran todas las aristas.
- En el servidor, además, se mide qué instrucciones ejecutó cada caso y se compara
  con su camino: si no coinciden, la página no se genera.
- Los datos se simulan en memoria; la base y la red se prueban en
  [integración](servidor-integracion.md).

## CB-01 Promedio ponderado de sección y global {#cb-01}

`weightedAverage` en `src/modules/assessment-core/domain/scoring.engine.ts` (servidor). V(G) = 2.

```mermaid
flowchart TD
  n1["1 · Sumar los pesos"]
  n2{{"2 · ¿Suma de pesos ≤ 0?"}}
  n3["3 · Devolver 0"]
  n4["4 · Dividir y redondear a 2 decimales"]
  n5(["5 · Fin"])
  n1 --> n2
  n2 -->|Sí| n3
  n2 -->|No| n4
  n3 --> n5
  n4 --> n5
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-01.1 | Camino feliz | Pondera cada nota por su peso | Pesos 1, 1 y 2; notas 4, 6 y 8 | 1-2-4-5 | 6,5 | 6,5 | Aprobado |
| CB-01.2 | Camino feliz | El global pondera las secciones por su peso | Secciones con promedio 6,50 y 8,00, peso 1 cada una | 1-2-4-5 | 7,25 | 7,25 | Aprobado |
| CB-01.3 | Límite | Todas las notas en el máximo | Tres notas de 10 | 1-2-4-5 | 10 | 10 | Aprobado |
| CB-01.4 | Límite | Todas las notas en el mínimo | Tres notas de 1 | 1-2-4-5 | 1 | 1 | Aprobado |
| CB-01.5 | Límite | Redondea a dos decimales hacia arriba en la mitad exacta | Ocho notas de peso 1 que suman 49 (6,125) | 1-2-4-5 | 6,13 | 6,13 | Aprobado |
| CB-01.6 | Límite | Sección sin ningún indicador | Lista vacía | 1-2-3-5 | 0 | 0 | Aprobado |
| CB-01.7 | Error | Pesos en cero: no divide entre cero | Dos indicadores de peso 0 con notas 8 y 9 | 1-2-3-5 | 0 | 0 | Aprobado |

## CB-02 Indicador crítico y clasificación del riesgo {#cb-02}

`isCritical, classifyRisk` en `src/modules/assessment-core/domain/scoring.engine.ts` (servidor). V(G) = 2.

isCritical aplica la misma comparación con el umbral fijo 5.

```mermaid
flowchart TD
  n1{{"1 · ¿Nota > umbral?"}}
  n2["2 · Riesgo despreciable"]
  n3["3 · Crítico, riesgo no despreciable"]
  n4(["4 · Fin"])
  n1 -->|Sí| n2
  n1 -->|No| n3
  n2 --> n4
  n3 --> n4
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-02.1 | Camino feliz | Nota por encima del umbral: riesgo despreciable | Nota 9, umbral 5 | 1-2-4 | crítico: false; riesgo: NEGLIGIBLE | crítico: false; riesgo: NEGLIGIBLE | Aprobado |
| CB-02.2 | Camino feliz | Nota baja: crítico y riesgo no despreciable | Nota 2, umbral 5 | 1-3-4 | crítico: true; riesgo: NON_NEGLIGIBLE | crítico: true; riesgo: NON_NEGLIGIBLE | Aprobado |
| CB-02.3 | Límite | Nota igual al umbral: sigue siendo crítico | Nota 5, umbral 5 | 1-3-4 | crítico: true; riesgo: NON_NEGLIGIBLE | crítico: true; riesgo: NON_NEGLIGIBLE | Aprobado |
| CB-02.4 | Límite | Un punto por encima del umbral: deja de ser crítico | Nota 6, umbral 5 | 1-2-4 | crítico: false; riesgo: NEGLIGIBLE | crítico: false; riesgo: NEGLIGIBLE | Aprobado |
| CB-02.5 | Límite | Umbral máximo: ni la nota 10 es despreciable | Nota 10, umbral 10 | 1-3-4 | NON_NEGLIGIBLE | NON_NEGLIGIBLE | Aprobado |

## CB-03 Teléfono de contacto según el país {#cb-03}

`isValidContactPhone` en `src/modules/assessment-core/domain/contact-phone.ts` (servidor). V(G) = 5.

Los nodos 6 y 8 devuelven el resultado de su comparación; por eso tienen una sola salida.

```mermaid
flowchart TD
  n1{{"1 · ¿Es texto?"}}
  n2["2 · Inválido"]
  n3{{"3 · ¿Cumple «+código número»?"}}
  n4["4 · Inválido"]
  n5{{"5 · ¿País en la tabla?"}}
  n6{{"6 · ¿Longitud exacta del país?"}}
  n7{{"7 · ¿8 dígitos o más?"}}
  n8{{"8 · ¿11 dígitos o menos?"}}
  n9(["9 · Fin"])
  n1 -->|No| n2
  n1 -->|Sí| n3
  n2 --> n9
  n3 -->|No| n4
  n3 -->|Sí| n5
  n4 --> n9
  n5 -->|Sí| n6
  n5 -->|No| n7
  n6 --> n9
  n7 -->|Sí| n8
  n7 -->|No| n9
  n8 --> n9
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-03.1 | Camino feliz | Ecuador con sus nueve dígitos | "+593 991234567" | 1-3-5-6-9 | true | true | Aprobado |
| CB-03.2 | Camino feliz | País fuera de la tabla con longitud aceptada | "+34 612345678" | 1-3-5-7-8-9 | true | true | Aprobado |
| CB-03.3 | Límite | Ecuador con un dígito menos | "+593 99123456" | 1-3-5-6-9 | false | false | Aprobado |
| CB-03.4 | Límite | Ecuador con un dígito más | "+593 9912345678" | 1-3-5-6-9 | false | false | Aprobado |
| CB-03.5 | Límite | Otro país, un dígito bajo el mínimo (7) | "+34 6123456" | 1-3-5-7-9 | false | false | Aprobado |
| CB-03.6 | Límite | Otro país, justo en el mínimo (8) | "+34 61234567" | 1-3-5-7-8-9 | true | true | Aprobado |
| CB-03.7 | Límite | Otro país, justo en el máximo (11) | "+34 61234567890" | 1-3-5-7-8-9 | true | true | Aprobado |
| CB-03.8 | Límite | Otro país, un dígito sobre el máximo (12) | "+34 612345678901" | 1-3-5-7-8-9 | false | false | Aprobado |
| CB-03.9 | Error | Valor que no es texto | 593991234567 | 1-2-9 | false | false | Aprobado |
| CB-03.10 | Error | Valor ausente | null | 1-2-9 | false | false | Aprobado |
| CB-03.11 | Error | Sin el espacio tras el código de país | "+593991234567" | 1-3-4-9 | false | false | Aprobado |
| CB-03.12 | Error | Letras dentro del número | "+593 99123456a" | 1-3-4-9 | false | false | Aprobado |
| CB-03.13 | Error | Texto vacío | "" | 1-3-4-9 | false | false | Aprobado |

## CB-04 Estado de una medida según su avance {#cb-04}

`measureStatusFor` en `src/modules/evaluation-tool/application/indicator-measure-tool.service.ts` (servidor). V(G) = 3.

```mermaid
flowchart TD
  n1{{"1 · ¿Avance ≥ 100?"}}
  n2["2 · Terminada"]
  n3{{"3 · ¿Avance > 0?"}}
  n4["4 · En curso"]
  n5["5 · Pendiente"]
  n6(["6 · Fin"])
  n1 -->|Sí| n2
  n1 -->|No| n3
  n2 --> n6
  n3 -->|Sí| n4
  n3 -->|No| n5
  n4 --> n6
  n5 --> n6
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-04.1 | Camino feliz | A medio camino | Avance 50 % | 1-3-4-6 | IN_PROGRESS | IN_PROGRESS | Aprobado |
| CB-04.2 | Límite | Sin empezar | Avance 0 % | 1-3-5-6 | PENDING | PENDING | Aprobado |
| CB-04.3 | Límite | Primer punto de avance | Avance 1 % | 1-3-4-6 | IN_PROGRESS | IN_PROGRESS | Aprobado |
| CB-04.4 | Límite | Un punto antes de terminar | Avance 99 % | 1-3-4-6 | IN_PROGRESS | IN_PROGRESS | Aprobado |
| CB-04.5 | Límite | Terminada | Avance 100 % | 1-2-6 | DONE | DONE | Aprobado |
| CB-04.6 | Error | Avance negativo: no cuenta como iniciada | Avance -1 % | 1-3-5-6 | PENDING | PENDING | Aprobado |
| CB-04.7 | Error | Avance por encima de 100: no pasa de terminada | Avance 101 % | 1-2-6 | DONE | DONE | Aprobado |

## CB-05 Validación de la nota y la observación {#cb-05}

`KpiResponseDto` en `src/modules/evaluation-tool/presentation/dto/score-kpi.dto.ts` (servidor). V(G) = 6.

Son reglas declaradas, no instrucciones if: el camino muestra la primera que falla, aunque el validador informa todas.

```mermaid
flowchart TD
  n1{{"1 · ¿Nota entera?"}}
  n2{{"2 · ¿Nota ≥ 1?"}}
  n3{{"3 · ¿Nota ≤ 10?"}}
  n4{{"4 · ¿Hay observación?"}}
  n5{{"5 · ¿4000 caracteres o menos?"}}
  n6["6 · Rechazar (400)"]
  n7["7 · Aceptar"]
  n8(["8 · Fin"])
  n1 -->|Sí| n2
  n1 -->|No| n6
  n2 -->|Sí| n3
  n2 -->|No| n6
  n3 -->|Sí| n4
  n3 -->|No| n6
  n4 -->|Sí| n5
  n4 -->|No| n6
  n5 -->|No| n6
  n5 -->|Sí| n7
  n6 --> n8
  n7 --> n8
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-05.1 | Camino feliz | Nota y observación correctas | Nota 7 con observación | 1-2-3-4-5-7-8 | Aceptado | Aceptado | Aprobado |
| CB-05.2 | Límite | Nota mínima | Nota 1 | 1-2-3-4-5-7-8 | Aceptado | Aceptado | Aprobado |
| CB-05.3 | Límite | Nota máxima | Nota 10 | 1-2-3-4-5-7-8 | Aceptado | Aceptado | Aprobado |
| CB-05.4 | Límite | Un punto bajo el mínimo | Nota 0 | 1-2-6-8 | score:min | score:min | Aprobado |
| CB-05.5 | Límite | Un punto sobre el máximo | Nota 11 | 1-2-3-6-8 | score:max | score:max | Aprobado |
| CB-05.6 | Límite | Observación en el máximo de 4000 caracteres | 4000 caracteres | 1-2-3-4-5-7-8 | Aceptado | Aceptado | Aprobado |
| CB-05.7 | Límite | Observación con un carácter de más | 4001 caracteres | 1-2-3-4-5-6-8 | observation:maxLength | observation:maxLength | Aprobado |
| CB-05.8 | Error | Nota con decimales | Nota 5,5 | 1-6-8 | score:isInt | score:isInt | Aprobado |
| CB-05.9 | Error | Nota escrita como texto | Nota "8" | 1-6-8 | score:isInt, score:max, score:min | score:isInt, score:max, score:min | Aprobado |
| CB-05.10 | Error | Observación vacía | Observación "" | 1-2-3-4-6-8 | observation:isNotEmpty | observation:isNotEmpty | Aprobado |

## CB-06 Guardar las calificaciones de una evaluación {#cb-06}

`upsertResponses` en `src/modules/evaluation-tool/application/evaluation-tool.service.ts` (servidor). V(G) = 6.

La condición compuesta del nodo 3 se prueba con sus dos valores (CB-06.4 y CB-06.5).

```mermaid
flowchart TD
  n1{{"1 · ¿Existe la evaluación?"}}
  n2["2 · 404"]
  n3{{"3 · ¿Completada o archivada?"}}
  n4["4 · 409"]
  n5{{"5 · ¿Quedan respuestas por revisar?"}}
  n6{{"6 · ¿KPI de esta plantilla?"}}
  n7["7 · 400"]
  n8["8 · Guardar las notas"]
  n9{{"9 · ¿Era un borrador?"}}
  n10["10 · Pasar a «en curso»"]
  n11["11 · Auditar y avisar en vivo"]
  n12(["12 · Fin"])
  n1 -->|No| n2
  n1 -->|Sí| n3
  n2 --> n12
  n3 -->|Sí| n4
  n3 -->|No| n5
  n4 --> n12
  n5 -->|Sí| n6
  n5 -->|No| n8
  n6 -->|Sí| n5
  n6 -->|No| n7
  n7 --> n12
  n8 --> n9
  n9 -->|Sí| n10
  n9 -->|No| n11
  n10 --> n11
  n11 --> n12
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-06.1 | Camino feliz | Evaluación en curso: guarda, audita y avisa | Estado IN_PROGRESS, KPI a1 con nota 8 | 1-3-5-6-5-8-9-11-12 | guardar, auditar, avisar | guardar, auditar, avisar | Aprobado |
| CB-06.2 | Camino feliz | Primera nota de un borrador: pasa a «en curso» | Estado DRAFT, KPI a1 con nota 8 | 1-3-5-6-5-8-9-10-11-12 | guardar, IN_PROGRESS, auditar, avisar | guardar, IN_PROGRESS, auditar, avisar | Aprobado |
| CB-06.3 | Error | La evaluación no existe en el proyecto | Evaluación inexistente | 1-2-12 | Error 404: ORGANIZATIONAL evaluation not found | Error 404: ORGANIZATIONAL evaluation not found | Aprobado |
| CB-06.4 | Error | La evaluación ya se completó | Estado COMPLETED | 1-3-4-12 | Error 409: Cannot score a completed or archived evaluation | Error 409: Cannot score a completed or archived evaluation | Aprobado |
| CB-06.5 | Error | La evaluación está archivada | Estado ARCHIVED | 1-3-4-12 | Error 409: Cannot score a completed or archived evaluation | Error 409: Cannot score a completed or archived evaluation | Aprobado |
| CB-06.6 | Error | El KPI es de otra plantilla | KPI «ajeno» | 1-3-5-6-7-12 | Error 400: Indicator ajeno does not belong to this evaluation's template | Error 400: Indicator ajeno does not belong to this evaluation's template | Aprobado |
| CB-06.7 | Límite | Lista de respuestas vacía: el ciclo no se ejecuta | Cero respuestas | 1-3-5-8-9-11-12 | guardar, auditar, avisar | guardar, auditar, avisar | Aprobado |

## CB-07 Completar la evaluación y congelar los puntajes {#cb-07}

`complete` en `src/modules/evaluation-tool/application/evaluation-tool.service.ts` (servidor). V(G) = 3.

```mermaid
flowchart TD
  n1{{"1 · ¿Existe la evaluación?"}}
  n2["2 · 404"]
  n3["3 · Leer dimensiones y KPI excluidos"]
  n4["4 · Quedarse con los KPI aplicables"]
  n5{{"5 · ¿Falta alguna nota?"}}
  n6["6 · 422 con la lista de faltantes"]
  n7["7 · Calcular y congelar los puntajes"]
  n8(["8 · Fin"])
  n1 -->|No| n2
  n1 -->|Sí| n3
  n2 --> n8
  n3 --> n4
  n4 --> n5
  n5 -->|Sí| n6
  n5 -->|No| n7
  n6 --> n8
  n7 --> n8
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-07.1 | Camino feliz | Todos los KPI calificados | Sección A con 8 y 6; sección B con 10 | 1-3-4-5-7-8 | global: 8,5; secciones: 7, 10 | global: 8,5; secciones: 7, 10 | Aprobado |
| CB-07.2 | Camino feliz | El KPI que falta no aplica a la organización | a2 sin nota y excluido | 1-3-4-5-7-8 | global: 9; secciones: 8, 10 | global: 9; secciones: 8, 10 | Aprobado |
| CB-07.3 | Camino feliz | El KPI que falta está desactivado | a2 sin nota e inactivo | 1-3-4-5-7-8 | global: 9; secciones: 8, 10 | global: 9; secciones: 8, 10 | Aprobado |
| CB-07.4 | Límite | Falta exactamente un KPI | b1 sin nota | 1-3-4-5-6-8 | error: 422; faltan: B1 | error: 422; faltan: B1 | Aprobado |
| CB-07.5 | Error | Evaluación sin ninguna nota | Cero respuestas | 1-3-4-5-6-8 | error: 422; faltan: A1, A2, B1 | error: 422; faltan: A1, A2, B1 | Aprobado |
| CB-07.6 | Límite | Sección completa excluida: no baja el puntaje global | Sección B excluida y sin notas | 1-3-4-5-7-8 | global: 7; secciones: 7, 0 | global: 7; secciones: 7, 0 | Aprobado |
| CB-07.7 | Límite | Plantilla sin indicadores: puntaje cero, sin error | Secciones vacías | 1-3-4-5-7-8 | global: 0; secciones: 0, 0 | global: 0; secciones: 0, 0 | Aprobado |
| CB-07.8 | Error | La evaluación no existe en el proyecto | Evaluación inexistente | 1-2-8 | Error 404: ORGANIZATIONAL evaluation not found | Error 404: ORGANIZATIONAL evaluation not found | Aprobado |

## CB-08 Crear una medida para un indicador crítico {#cb-08}

`createMeasure` en `src/modules/evaluation-tool/application/indicator-measure-tool.service.ts` (servidor). V(G) = 5.

```mermaid
flowchart TD
  n1{{"1 · ¿Existe la evaluación?"}}
  n2["2 · 404"]
  n3{{"3 · ¿El KPI tiene nota?"}}
  n4{{"4 · ¿Es crítico?"}}
  n5["5 · 422"]
  n6{{"6 · ¿Fin antes del inicio?"}}
  n7["7 · 400"]
  n8["8 · Crear la medida y auditar"]
  n9(["9 · Fin"])
  n1 -->|No| n2
  n1 -->|Sí| n3
  n2 --> n9
  n3 -->|Sí| n4
  n3 -->|No| n5
  n4 -->|No| n5
  n4 -->|Sí| n6
  n5 --> n9
  n6 -->|Sí| n7
  n6 -->|No| n8
  n7 --> n9
  n8 --> n9
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-08.1 | Camino feliz | KPI crítico con fechas en orden | a1 con nota 3; del 1 al 31 de enero de 2027 | 1-3-4-6-8-9 | indicador: a1; días: 30 | indicador: a1; días: 30 | Aprobado |
| CB-08.2 | Camino feliz | KPI marcado crítico a mano aunque su nota sea alta | a1 con nota 8, marcado crítico | 1-3-4-6-8-9 | indicador: a1; días: 30 | indicador: a1; días: 30 | Aprobado |
| CB-08.3 | Límite | Empieza y termina el mismo día | Inicio y fin el 1 de enero de 2027 | 1-3-4-6-8-9 | indicador: a1; días: 0 | indicador: a1; días: 0 | Aprobado |
| CB-08.4 | Límite | Termina un día antes de empezar | Inicio 2 de enero, fin 1 de enero de 2027 | 1-3-4-6-7-9 | Error 400: endDate must not be before startDate | Error 400: endDate must not be before startDate | Aprobado |
| CB-08.5 | Límite | Nota 6, la primera que no es crítica | a1 con nota 6 | 1-3-4-5-9 | Error 422: Measures can only be created for a critical KPI (score <= 5) of this evaluation | Error 422: Measures can only be created for a critical KPI (score <= 5) of this evaluation | Aprobado |
| CB-08.6 | Error | El KPI todavía no tiene nota | a2 sin calificar | 1-3-5-9 | Error 422: Measures can only be created for a critical KPI (score <= 5) of this evaluation | Error 422: Measures can only be created for a critical KPI (score <= 5) of this evaluation | Aprobado |
| CB-08.7 | Error | La evaluación no existe en el proyecto | Evaluación inexistente | 1-2-9 | Error 404: ORGANIZATIONAL evaluation not found | Error 404: ORGANIZATIONAL evaluation not found | Aprobado |

## CB-09 Umbral de riesgo del país, de la plantilla o por defecto {#cb-09}

`resolveRiskThreshold` en `src/modules/risk-tool/application/risk-tool.service.ts` (servidor). V(G) = 3.

```mermaid
flowchart TD
  n1{{"1 · ¿Hay umbral del país?"}}
  n2["2 · Usar el del país"]
  n3{{"3 · ¿Hay umbral en la plantilla?"}}
  n4["4 · Usar el de la plantilla"]
  n5["5 · Usar 5"]
  n6["6 · Clasificar el riesgo"]
  n7(["7 · Fin"])
  n1 -->|Sí| n2
  n1 -->|No| n3
  n2 --> n6
  n3 -->|Sí| n4
  n3 -->|No| n5
  n4 --> n6
  n5 --> n6
  n6 --> n7
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-09.1 | Camino feliz | Manda el umbral del país | País 7, plantilla 5, nota 9 | 1-2-6-7 | NEGLIGIBLE | NEGLIGIBLE | Aprobado |
| CB-09.2 | Camino feliz | Sin umbral del país, usa el de la plantilla | País sin umbral, plantilla 6, nota 9 | 1-3-4-6-7 | NEGLIGIBLE | NEGLIGIBLE | Aprobado |
| CB-09.3 | Límite | Nota igual al umbral del país | País 7, plantilla 5, nota 7 | 1-2-6-7 | NON_NEGLIGIBLE | NON_NEGLIGIBLE | Aprobado |
| CB-09.4 | Límite | Un punto sobre el umbral del país | País 7, plantilla 5, nota 8 | 1-2-6-7 | NEGLIGIBLE | NEGLIGIBLE | Aprobado |
| CB-09.5 | Límite | Nota igual al umbral de la plantilla | País sin umbral, plantilla 6, nota 6 | 1-3-4-6-7 | NON_NEGLIGIBLE | NON_NEGLIGIBLE | Aprobado |
| CB-09.6 | Límite | Sin ningún umbral, nota igual al valor por defecto (5) | País sin umbral, plantilla sin umbral, nota 5 | 1-3-5-6-7 | NON_NEGLIGIBLE | NON_NEGLIGIBLE | Aprobado |
| CB-09.7 | Límite | Sin ningún umbral, un punto sobre el valor por defecto | País sin umbral, plantilla sin umbral, nota 6 | 1-3-5-6-7 | NEGLIGIBLE | NEGLIGIBLE | Aprobado |
| CB-09.8 | Error | Evaluación completada: no llega a clasificar | País 7, plantilla 5, nota 9 | No entra | Error 409: Cannot score a completed or archived evaluation | Error 409: Cannot score a completed or archived evaluation | Aprobado |

## CB-10 Inicio de sesión con contraseña {#cb-10}

`loginWithPassword` en `src/modules/identity/application/auth.service.ts` (servidor). V(G) = 6.

```mermaid
flowchart TD
  n1{{"1 · ¿Existe la cuenta?"}}
  n2{{"2 · ¿Está activa?"}}
  n3{{"3 · ¿No está eliminada?"}}
  n4{{"4 · ¿Tiene contraseña?"}}
  n5["5 · Comparar con un señuelo y 401"]
  n6{{"6 · ¿Coincide la contraseña?"}}
  n7["7 · 401"]
  n8["8 · Abrir la sesión"]
  n9(["9 · Fin"])
  n1 -->|Sí| n2
  n1 -->|No| n5
  n2 -->|Sí| n3
  n2 -->|No| n5
  n3 -->|Sí| n4
  n3 -->|No| n5
  n4 -->|No| n5
  n4 -->|Sí| n6
  n5 --> n9
  n6 -->|No| n7
  n6 -->|Sí| n8
  n7 --> n9
  n8 --> n9
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-10.1 | Camino feliz | Correo y contraseña correctos | ana@prueba.local con su contraseña | 1-2-3-4-6-8-9 | usuario: u-1; proyectos: demo | usuario: u-1; proyectos: demo | Aprobado |
| CB-10.2 | Camino feliz | El correo se acepta en mayúsculas | ANA@PRUEBA.LOCAL | 1-2-3-4-6-8-9 | usuario: u-1; proyectos: demo | usuario: u-1; proyectos: demo | Aprobado |
| CB-10.3 | Error | Contraseña equivocada | Contraseña «otra» | 1-2-3-4-6-7-9 | Error 401: Credenciales inválidas | Error 401: Credenciales inválidas | Aprobado |
| CB-10.4 | Error | El correo no tiene cuenta | nadie@prueba.local | 1-5-9 | Error 401: Credenciales inválidas | Error 401: Credenciales inválidas | Aprobado |
| CB-10.5 | Error | Cuenta desactivada con la contraseña correcta | isActive = false | 1-2-5-9 | Error 401: Credenciales inválidas | Error 401: Credenciales inválidas | Aprobado |
| CB-10.6 | Error | Cuenta eliminada con la contraseña correcta | deletedAt con fecha | 1-2-3-5-9 | Error 401: Credenciales inválidas | Error 401: Credenciales inválidas | Aprobado |
| CB-10.7 | Error | Cuenta que solo entra con Google | passwordHash = null | 1-2-3-4-5-9 | Error 401: Credenciales inválidas | Error 401: Credenciales inválidas | Aprobado |
| CB-10.8 | Límite | Dos correos inexistentes: compara contra un señuelo y lo reutiliza | Dos intentos seguidos sin cuenta | 1-5-9 | comparaciones: señuelo, señuelo; señuelosCreados: 1 | comparaciones: señuelo, señuelo; señuelosCreados: 1 | Aprobado |

## CB-11 Rotación del token de renovación {#cb-11}

`rotate` en `src/modules/identity/application/refresh-token.service.ts` (servidor). V(G) = 7.

```mermaid
flowchart TD
  n1{{"1 · ¿Está guardado?"}}
  n2["2 · 401 «Sesión inválida»"]
  n3{{"3 · ¿Ya venció?"}}
  n4["4 · 401 «Sesión expirada»"]
  n5{{"5 · ¿Ya se usó?"}}
  n6{{"6 · ¿Gana la actualización?"}}
  n7["7 · Emitir el token nuevo"]
  n8{{"8 · ¿Dentro del margen de 30 s?"}}
  n9{{"9 · ¿La familia sigue activa?"}}
  n10["10 · Revocar la familia y 401"]
  n11["11 · Emitir otro de la misma familia"]
  n12(["12 · Fin"])
  n1 -->|No| n2
  n1 -->|Sí| n3
  n2 --> n12
  n3 -->|Sí| n4
  n3 -->|No| n5
  n4 --> n12
  n5 -->|No| n6
  n5 -->|Sí| n8
  n6 -->|Sí| n7
  n6 -->|No| n8
  n7 --> n12
  n8 -->|Sí| n9
  n8 -->|No| n10
  n9 -->|No| n10
  n9 -->|Sí| n11
  n10 --> n12
  n11 --> n12
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-11.1 | Camino feliz | Token vigente y sin usar: emite otro de la misma familia | Vence en 60 s, sin rotar | 1-3-5-6-7-12 | usuario: u-1; emitidosEn: familia-1; familiasRevocadas: nada | usuario: u-1; emitidosEn: familia-1; familiasRevocadas: nada | Aprobado |
| CB-11.2 | Camino feliz | Dos pestañas a la vez: la segunda también renueva | Rotado hace 2 s, con otro token activo | 1-3-5-8-9-11-12 | usuario: u-1; emitidosEn: familia-1; familiasRevocadas: nada | usuario: u-1; emitidosEn: familia-1; familiasRevocadas: nada | Aprobado |
| CB-11.3 | Camino feliz | Pierde la carrera dentro de la transacción | Sin rotar al leer, rotado al actualizar | 1-3-5-6-8-9-11-12 | usuario: u-1; emitidosEn: familia-1; familiasRevocadas: nada | usuario: u-1; emitidosEn: familia-1; familiasRevocadas: nada | Aprobado |
| CB-11.4 | Límite | Vence en este mismo instante | Vence en 0 ms | 1-3-4-12 | Error 401: Sesión expirada; familiasRevocadas: nada | Error 401: Sesión expirada; familiasRevocadas: nada | Aprobado |
| CB-11.5 | Límite | Le queda un milisegundo de vida | Vence en 1 ms | 1-3-5-6-7-12 | usuario: u-1; emitidosEn: familia-1; familiasRevocadas: nada | usuario: u-1; emitidosEn: familia-1; familiasRevocadas: nada | Aprobado |
| CB-11.6 | Límite | Reutilizado justo al final del margen de 30 s | Rotado hace 30 000 ms, con otro token activo | 1-3-5-8-9-11-12 | usuario: u-1; emitidosEn: familia-1; familiasRevocadas: nada | usuario: u-1; emitidosEn: familia-1; familiasRevocadas: nada | Aprobado |
| CB-11.7 | Límite | Un milisegundo después del margen: revoca toda la familia | Rotado hace 30 001 ms, con otro token activo | 1-3-5-8-10-12 | Error 401: Sesión inválida; familiasRevocadas: familia-1 | Error 401: Sesión inválida; familiasRevocadas: familia-1 | Aprobado |
| CB-11.8 | Error | Reutilizado después de cerrar la sesión | Rotado hace 2 s, sin ningún token activo | 1-3-5-8-9-10-12 | Error 401: Sesión inválida; familiasRevocadas: familia-1 | Error 401: Sesión inválida; familiasRevocadas: familia-1 | Aprobado |
| CB-11.9 | Error | Token desconocido | No está en la base | 1-2-12 | Error 401: Sesión inválida; familiasRevocadas: nada | Error 401: Sesión inválida; familiasRevocadas: nada | Aprobado |

## CB-12 Permiso para ejecutar una acción {#cb-12}

`canPerformAction` en `src/modules/identity/application/authorization.service.ts` (servidor). V(G) = 4.

```mermaid
flowchart TD
  n1{{"1 · ¿Es superadministrador?"}}
  n2["2 · Permitir"]
  n3["3 · Leer sus permisos"]
  n4{{"4 · ¿Tiene ese permiso?"}}
  n5["5 · Permitir"]
  n6{{"6 · ¿Administra el módulo?"}}
  n7["7 · Permitir"]
  n8["8 · Denegar"]
  n9(["9 · Fin"])
  n1 -->|Sí| n2
  n1 -->|No| n3
  n2 --> n9
  n3 --> n4
  n4 -->|Sí| n5
  n4 -->|No| n6
  n5 --> n9
  n6 -->|Sí| n7
  n6 -->|No| n8
  n7 --> n9
  n8 --> n9
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-12.1 | Camino feliz | El rol tiene el permiso exacto | Permiso risk-tool:write; acción write | 1-3-4-5-9 | permitido: true; consultas: 1 | permitido: true; consultas: 1 | Aprobado |
| CB-12.2 | Camino feliz | Administrar el módulo incluye las demás acciones | Permiso risk-tool:admin; acción delete | 1-3-4-6-7-9 | permitido: true; motivo: Module admin access; consultas: 1 | permitido: true; motivo: Module admin access; consultas: 1 | Aprobado |
| CB-12.3 | Camino feliz | El superadministrador pasa sin consultar roles | Superadministrador sin roles; acción delete | 1-2-9 | permitido: true; motivo: Super admin access; consultas: 0 | permitido: true; motivo: Super admin access; consultas: 0 | Aprobado |
| CB-12.4 | Error | Tiene leer, pero intenta borrar | Permiso risk-tool:read; acción delete | 1-3-4-6-8-9 | permitido: false; motivo: Permission denied; consultas: 1 | permitido: false; motivo: Permission denied; consultas: 1 | Aprobado |
| CB-12.5 | Error | Administra otro módulo, no este | Permiso capacity-tool:admin; acción read | 1-3-4-6-8-9 | permitido: false; motivo: Permission denied; consultas: 1 | permitido: false; motivo: Permission denied; consultas: 1 | Aprobado |
| CB-12.6 | Límite | Miembro del proyecto sin ningún rol | Cero permisos; acción read | 1-3-4-6-8-9 | permitido: false; motivo: Permission denied; consultas: 1 | permitido: false; motivo: Permission denied; consultas: 1 | Aprobado |

## CB-13 Organizaciones que ve cada rol {#cb-13}

`resolveProfileScope` en `src/modules/assessment-core/application/assessment-access-scope.service.ts` (servidor). V(G) = 6.

```mermaid
flowchart TD
  n1{{"1 · ¿Es superadministrador?"}}
  n2["2 · Todas las organizaciones"]
  n3{{"3 · ¿Es administrador?"}}
  n4{{"4 · ¿Es evaluador?"}}
  n5["5 · Solo las que tiene asignadas"]
  n6{{"6 · ¿Es visualizador?"}}
  n7{{"7 · ¿Tiene todas habilitadas?"}}
  n8["8 · Solo las habilitadas"]
  n9(["9 · Fin"])
  n1 -->|Sí| n2
  n1 -->|No| n3
  n2 --> n9
  n3 -->|Sí| n2
  n3 -->|No| n4
  n4 -->|Sí| n5
  n4 -->|No| n6
  n5 --> n9
  n6 -->|No| n5
  n6 -->|Sí| n7
  n7 -->|Sí| n2
  n7 -->|No| n8
  n8 --> n9
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-13.1 | Camino feliz | El superadministrador ve todas | Superadministrador | 1-2-9 | sin restricción | sin restricción | Aprobado |
| CB-13.2 | Camino feliz | El administrador del proyecto ve todas | Rol administrador | 1-3-2-9 | sin restricción | sin restricción | Aprobado |
| CB-13.3 | Camino feliz | El evaluador ve solo las asignadas | Rol evaluador | 1-3-4-5-9 | evaluatorId: u-1 | evaluatorId: u-1 | Aprobado |
| CB-13.4 | Camino feliz | El visualizador ve las habilitadas | Rol visualizador con org-1 y org-2 | 1-3-4-6-7-8-9 | AND: {"id":{"in":["org-1","org-2"]}} | AND: {"id":{"in":["org-1","org-2"]}} | Aprobado |
| CB-13.5 | Camino feliz | El visualizador con todas habilitadas ve todas | Rol visualizador con «todas» | 1-3-4-6-7-2-9 | sin restricción | sin restricción | Aprobado |
| CB-13.6 | Límite | Visualizador sin ninguna organización habilitada: no ve nada | Rol visualizador con permisos vacíos | 1-3-4-6-7-8-9 | AND: {"id":{"in":[]}} | AND: {"id":{"in":[]}} | Aprobado |
| CB-13.7 | Límite | Con dos roles manda el de mayor alcance | Visualizador y administrador | 1-3-2-9 | sin restricción | sin restricción | Aprobado |
| CB-13.8 | Error | Sin rol de evaluación: queda en el alcance más estrecho | Cero roles | 1-3-4-6-5-9 | evaluatorId: u-1 | evaluatorId: u-1 | Aprobado |

## CB-14 Cortacircuitos del servicio de IA {#cb-14}

`isOpen, recordFailure` en `src/modules/assessment-ai/domain/llm-circuit-breaker.ts` (servidor). V(G) = 3.

```mermaid
flowchart TD
  n1{{"1 · ¿Nunca se abrió?"}}
  n2["2 · Cerrado"]
  n3{{"3 · ¿Pasaron 5 minutos?"}}
  n4["4 · Reiniciar la cuenta y cerrar"]
  n5["5 · Abierto"]
  n6(["6 · Fin"])
  n1 -->|Sí| n2
  n1 -->|No| n3
  n2 --> n6
  n3 -->|Sí| n4
  n3 -->|No| n5
  n4 --> n6
  n5 --> n6
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-14.1 | Camino feliz | Sin fallas, deja pasar las llamadas | 0 fallas | 1-2-6 | cerrado | cerrado | Aprobado |
| CB-14.2 | Camino feliz | Una respuesta correcta reinicia la cuenta | 4 fallas, 1 éxito, 4 fallas | 1-2-6 | cerrado | cerrado | Aprobado |
| CB-14.3 | Límite | Cuatro fallas seguidas: todavía no corta | 4 fallas | 1-2-6 | cerrado | cerrado | Aprobado |
| CB-14.4 | Error | La quinta falla seguida corta las llamadas | 5 fallas | 1-3-5-6 | abierto | abierto | Aprobado |
| CB-14.5 | Límite | Un milisegundo antes de los cinco minutos sigue cortado | 5 fallas y 299 999 ms | 1-3-5-6 | abierto | abierto | Aprobado |
| CB-14.6 | Límite | A los cinco minutos exactos vuelve a probar | 5 fallas y 300 000 ms | 1-3-4-6 | cerrado | cerrado | Aprobado |
| CB-14.7 | Error | La falla de un proveedor no corta al otro | 5 fallas de gemini; se consulta nvidia | 1-2-6 | cerrado | cerrado | Aprobado |

## CB-15 Cupo de reportes simultáneos {#cb-15}

`withExportSlot` en `src/shared/infrastructure/reports/export-limiter.ts` (servidor). V(G) = 4.

El camino es el del reporte que se observa; los demás reportes del caso solo ocupan los cupos.

```mermaid
flowchart TD
  n1{{"1 · ¿Los 2 cupos ocupados?"}}
  n2{{"2 · ¿Cola llena (20)?"}}
  n3["3 · 503 por cola llena"]
  n4{{"4 · ¿Se libera un cupo en 30 s?"}}
  n5["5 · 503 por espera"]
  n6["6 · Generar el reporte"]
  n7["7 · Liberar el cupo"]
  n8(["8 · Fin"])
  n1 -->|Sí| n2
  n1 -->|No| n6
  n2 -->|Sí| n3
  n2 -->|No| n4
  n3 --> n8
  n4 -->|No| n5
  n4 -->|Sí| n6
  n5 --> n8
  n6 --> n7
  n7 --> n8
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-15.1 | Camino feliz | Hay cupo: genera el reporte y lo libera | 1 reporte | 1-6-7-8 | valor: reporte; enCurso: 0; enEspera: 0 | valor: reporte; enCurso: 0; enEspera: 0 | Aprobado |
| CB-15.2 | Límite | El tercer reporte espera su turno | 3 reportes con 2 cupos | 1-2-4-6-7-8 | enCurso: 2; enEspera: 1 | enCurso: 2; enEspera: 1 | Aprobado |
| CB-15.3 | Límite | La cola admite hasta 20 en espera | 22 reportes (2 en curso y 20 en cola) | 1-2-4-6-7-8 | enCurso: 2; enEspera: 20 | enCurso: 2; enEspera: 20 | Aprobado |
| CB-15.4 | Límite | El reporte número 23 se rechaza | 23 reportes | 1-2-3-8 | Error 503: Demasiados exportes en curso. Intenta de nuevo en unos segundos. | Error 503: Demasiados exportes en curso. Intenta de nuevo en unos segundos. | Aprobado |
| CB-15.5 | Límite | A los 29,999 s todavía espera | 2 cupos ocupados, 29 999 ms | 1-2-4-6-7-8 | sigue esperando | sigue esperando | Aprobado |
| CB-15.6 | Límite | A los 30 s abandona la cola con un aviso | 2 cupos ocupados, 30 000 ms | 1-2-4-5-8 | Error 503: El exporte tardó demasiado en obtener un cupo. Intenta de nuevo. | Error 503: El exporte tardó demasiado en obtener un cupo. Intenta de nuevo. | Aprobado |
| CB-15.7 | Error | El reporte falla: el cupo se libera igual | Tarea que lanza un error | 1-6-7-8 | error: sin plantilla; enCurso: 0; enEspera: 0 | error: sin plantilla; enCurso: 0; enEspera: 0 | Aprobado |

## CB-16 Agregar una persona al proyecto {#cb-16}

`createMember` en `src/modules/identity/application/user-management.service.ts` (servidor). V(G) = 9.

```mermaid
flowchart TD
  n1{{"1 · ¿Pide superadministrador sin serlo?"}}
  n2["2 · 403"]
  n3{{"3 · ¿Existe la cuenta?"}}
  n4{{"4 · ¿Ya está en el proyecto?"}}
  n5["5 · 409"]
  n6{{"6 · ¿Trae contraseña nueva?"}}
  n7["7 · 409"]
  n8{{"8 · ¿Puede gestionar esa cuenta?"}}
  n9["9 · 403"]
  n10{{"10 · ¿Desactivada o eliminada?"}}
  n11{{"11 · ¿Puede reactivarla?"}}
  n12["12 · 403"]
  n13["13 · Reactivar la cuenta"]
  n14["14 · Crear la cuenta"]
  n15["15 · Agregar al proyecto"]
  n16{{"16 · ¿Trae rol?"}}
  n17["17 · Asignar el rol"]
  n18(["18 · Fin"])
  n1 -->|Sí| n2
  n1 -->|No| n3
  n2 --> n18
  n3 -->|Sí| n4
  n3 -->|No| n14
  n4 -->|Sí| n5
  n4 -->|No| n6
  n5 --> n18
  n6 -->|Sí| n7
  n6 -->|No| n8
  n7 --> n18
  n8 -->|No| n9
  n8 -->|Sí| n10
  n9 --> n18
  n10 -->|Sí| n11
  n10 -->|No| n13
  n11 -->|No| n12
  n11 -->|Sí| n13
  n12 --> n18
  n13 --> n15
  n14 --> n15
  n15 --> n16
  n16 -->|Sí| n17
  n16 -->|No| n18
  n17 --> n18
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-16.1 | Camino feliz | Correo nuevo con contraseña y rol | Cuenta nueva, rol evaluador | 1-3-14-15-16-17-18 | crear cuenta, agregar al proyecto, asignar rol | crear cuenta, agregar al proyecto, asignar rol | Aprobado |
| CB-16.2 | Camino feliz | La cuenta existe y se agrega sin contraseña | Cuenta activa de otro proyecto, sin rol | 1-3-4-6-8-10-13-15-16-18 | reactivar cuenta, agregar al proyecto | reactivar cuenta, agregar al proyecto | Aprobado |
| CB-16.3 | Límite | Cuenta desactivada que no está en ningún otro proyecto | Inactiva, 0 proyectos más | 1-3-4-6-8-10-11-13-15-16-18 | reactivar cuenta, agregar al proyecto | reactivar cuenta, agregar al proyecto | Aprobado |
| CB-16.4 | Límite | Cuenta desactivada que sí está en otro proyecto | Inactiva, 1 proyecto más | 1-3-4-6-8-10-11-12-18 | Error 403: Esta cuenta también pertenece a otro proyecto: solo un superadministrador puede cambiar su nombre, contraseña o estado | Error 403: Esta cuenta también pertenece a otro proyecto: solo un superadministrador puede cambiar su nombre, contraseña o estado | Aprobado |
| CB-16.5 | Error | Un administrador intenta otorgar superadministrador | Actor sin superadmin, pide superadmin | 1-2-18 | Error 403: Solo un superadministrador puede otorgar superadmin | Error 403: Solo un superadministrador puede otorgar superadmin | Aprobado |
| CB-16.6 | Error | La persona ya está en el proyecto | Cuenta que ya es miembro | 1-3-4-5-18 | Error 409: Ese correo ya pertenece a esta organización | Error 409: Ese correo ya pertenece a esta organización | Aprobado |
| CB-16.7 | Error | Intenta poner contraseña a una cuenta que ya existe | Cuenta existente con contraseña nueva | 1-3-4-6-7-18 | Error 409: Ese correo ya tiene una cuenta; asígnalo sin contraseña y conservará la suya | Error 409: Ese correo ya tiene una cuenta; asígnalo sin contraseña y conservará la suya | Aprobado |
| CB-16.8 | Error | Un administrador intenta tocar a un superadministrador | Cuenta de superadministrador, actor administrador | 1-3-4-6-8-9-18 | Error 403: Solo un superadministrador puede modificar la cuenta de otro superadministrador | Error 403: Solo un superadministrador puede modificar la cuenta de otro superadministrador | Aprobado |

## CB-17 Promedio de la dimensión mientras se califica {#cb-17}

`weightedSectionAverage` en `src/modules/assessment-core/domain/section-average.ts` (web). V(G) = 4.

```mermaid
flowchart TD
  n1["1 · Iniciar las sumas en 0"]
  n2{{"2 · ¿Quedan KPI?"}}
  n3{{"3 · ¿Tiene nota?"}}
  n4["4 · Sumar peso y nota"]
  n5{{"5 · ¿Suma de pesos > 0?"}}
  n6["6 · Dividir"]
  n7["7 · Devolver 0"]
  n8(["8 · Fin"])
  n1 --> n2
  n2 -->|Sí| n3
  n2 -->|No| n5
  n3 -->|No| n2
  n3 -->|Sí| n4
  n4 --> n2
  n5 -->|Sí| n6
  n5 -->|No| n7
  n6 --> n8
  n7 --> n8
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-17.1 | Camino feliz | Pondera las notas por su peso | Pesos 1 y 3; notas 4 y 8 | 1-2-3-4-2-3-4-2-5-6-8 | 7 | 7 | Aprobado |
| CB-17.2 | Camino feliz | Un KPI sin nota no baja el promedio | Pesos 1 y 1; notas 8 y sin calificar | 1-2-3-4-2-3-2-5-6-8 | 8 | 8 | Aprobado |
| CB-17.3 | Límite | Dimensión sin KPI: el ciclo no se ejecuta | Lista vacía | 1-2-5-7-8 | 0 | 0 | Aprobado |
| CB-17.4 | Límite | Ningún KPI calificado todavía | Un KPI sin nota | 1-2-3-2-5-7-8 | 0 | 0 | Aprobado |
| CB-17.5 | Error | Peso cero: no divide entre cero | Peso 0, nota 9 | 1-2-3-4-2-5-7-8 | 0 | 0 | Aprobado |

## CB-18 Observación al cambiar una nota {#cb-18}

`observationAfterRescore` en `src/modules/assessment-core/domain/rescore.ts` (web). V(G) = 3.

```mermaid
flowchart TD
  n1{{"1 · ¿Había nota?"}}
  n2{{"2 · ¿La nota cambió?"}}
  n3["3 · Vaciar la observación"]
  n4["4 · Conservar la observación"]
  n5(["5 · Fin"])
  n1 -->|Sí| n2
  n1 -->|No| n4
  n2 -->|Sí| n3
  n2 -->|No| n4
  n3 --> n5
  n4 --> n5
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-18.1 | Camino feliz | La nota cambia: pide una observación nueva | De 7 a 9, con observación «Cumple» | 1-2-3-5 | (vacío) | (vacío) | Aprobado |
| CB-18.2 | Camino feliz | Primera nota: conserva lo que ya se escribió | Sin nota previa, nota 6 | 1-4-5 | Cumple | Cumple | Aprobado |
| CB-18.3 | Límite | Se elige la misma nota: no borra nada | De 7 a 7 | 1-2-4-5 | Cumple | Cumple | Aprobado |
| CB-18.4 | Límite | Cambia un solo punto, de crítico a no crítico | De 5 a 6 | 1-2-3-5 | (vacío) | (vacío) | Aprobado |

## CB-19 Fecha sin corrimiento de día {#cb-19}

`parseDateOnly, formatDateOnly` en `src/shared/lib/date-only.ts` (web). V(G) = 3.

La complejidad es 3, pero solo hay dos caminos posibles: una fecha inválida (2) siempre muestra «—» (5).

```mermaid
flowchart TD
  n1{{"1 · ¿Tiene forma de fecha?"}}
  n2["2 · Fecha inválida"]
  n3["3 · Armar la fecha local"]
  n4{{"4 · ¿Fecha inválida?"}}
  n5["5 · Mostrar «—»"]
  n6["6 · Mostrar la fecha"]
  n7(["7 · Fin"])
  n1 -->|No| n2
  n1 -->|Sí| n3
  n2 --> n4
  n3 --> n4
  n4 -->|Sí| n5
  n4 -->|No| n6
  n5 --> n7
  n6 --> n7
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-19.1 | Camino feliz | Muestra el mismo día que se guardó | 2026-12-15 | 1-3-4-6-7 | 15/12/2026 | 15/12/2026 | Aprobado |
| CB-19.2 | Límite | Medianoche UTC del 1 de enero: no retrocede de año | 2027-01-01T00:00:00.000Z | 1-3-4-6-7 | 1/1/2027 | 1/1/2027 | Aprobado |
| CB-19.3 | Límite | Último día de febrero en año bisiesto | 2028-02-29 | 1-3-4-6-7 | 29/2/2028 | 29/2/2028 | Aprobado |
| CB-19.4 | Error | Texto que no es una fecha | «pendiente» | 1-2-4-5-7 | — | — | Aprobado |
| CB-19.5 | Error | Fecha vacía | Texto vacío | 1-2-4-5-7 | — | — | Aprobado |

## CB-20 Enlace de evidencia seguro {#cb-20}

`webUrl` en `src/shared/lib/web-url.ts` (web). V(G) = 4.

```mermaid
flowchart TD
  n1{{"1 · ¿Es un enlace bien formado?"}}
  n2["2 · Sin enlace"]
  n3{{"3 · ¿Es https?"}}
  n4{{"4 · ¿Es http?"}}
  n5["5 · Devolver el enlace"]
  n6["6 · Sin enlace"]
  n7(["7 · Fin"])
  n1 -->|No| n2
  n1 -->|Sí| n3
  n2 --> n7
  n3 -->|No| n4
  n3 -->|Sí| n5
  n4 -->|Sí| n5
  n4 -->|No| n6
  n5 --> n7
  n6 --> n7
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-20.1 | Camino feliz | Enlace https | https://ejemplo.org/acta.pdf | 1-3-5-7 | https://ejemplo.org/acta.pdf | https://ejemplo.org/acta.pdf | Aprobado |
| CB-20.2 | Camino feliz | Enlace http | http://ejemplo.org/ | 1-3-4-5-7 | http://ejemplo.org/ | http://ejemplo.org/ | Aprobado |
| CB-20.3 | Límite | Con espacios alrededor: los quita | «  https://ejemplo.org/  » | 1-3-5-7 | https://ejemplo.org/ | https://ejemplo.org/ | Aprobado |
| CB-20.4 | Error | Enlace que ejecuta código: no se muestra | javascript:alert(1) | 1-3-4-6-7 | null | null | Aprobado |
| CB-20.5 | Error | Texto que no es un enlace | Acta firmada | 1-2-7 | null | null | Aprobado |
| CB-20.6 | Límite | Sin enlace | null | 1-2-7 | null | null | Aprobado |

## CB-21 Cuánto sube el puntaje global por cada punto {#cb-21}

`marginalGain` en `src/modules/analytics/domain/simulator.ts` (web). V(G) = 3.

```mermaid
flowchart TD
  n1{{"1 · ¿El KPI está en una dimensión?"}}
  n2["2 · Devolver 0"]
  n3{{"3 · ¿Algún total de pesos es 0?"}}
  n4["4 · Devolver 0"]
  n5["5 · Calcular la ganancia"]
  n6(["6 · Fin"])
  n1 -->|No| n2
  n1 -->|Sí| n3
  n2 --> n6
  n3 -->|Sí| n4
  n3 -->|No| n5
  n4 --> n6
  n5 --> n6
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-21.1 | Camino feliz | Dos dimensiones de dos KPI con el mismo peso | KPI k11: 1/2 de su dimensión, que es 1/2 del total | 1-3-5-6 | 0,25 | 0,25 | Aprobado |
| CB-21.2 | Límite | Un solo KPI: cada punto sube un punto entero | Una dimensión con un KPI | 1-3-5-6 | 1 | 1 | Aprobado |
| CB-21.3 | Límite | Una dimensión sin KPI no reparte peso | Dimensión 1 con un KPI y dimensión 2 vacía | 1-3-5-6 | 1 | 1 | Aprobado |
| CB-21.4 | Error | El KPI no está en ninguna dimensión | KPI «ajeno» | 1-2-6 | 0 | 0 | Aprobado |
| CB-21.5 | Error | Pesos en cero: no divide entre cero | Dimensión con un KPI de peso 0 | 1-3-4-6 | 0 | 0 | Aprobado |

## CB-22 Envío de lo guardado sin conexión {#cb-22}

`flushAssessmentQueue` en `src/modules/realtime/infrastructure/offline-queue.ts` (web). V(G) = 3.

```mermaid
flowchart TD
  n1["1 · Leer lo pendiente"]
  n2{{"2 · ¿Quedan guardados?"}}
  n3{{"3 · ¿El envío funciona?"}}
  n4["4 · Quitarlo de la cola"]
  n5["5 · Contar enviados y pendientes"]
  n6(["6 · Fin"])
  n1 --> n2
  n2 -->|Sí| n3
  n2 -->|No| n5
  n3 -->|No| n2
  n3 -->|Sí| n4
  n4 --> n2
  n5 --> n6
```

| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |
|---|---|---|---|---|---|---|---|
| CB-22.1 | Camino feliz | Vuelve la red: envía todo y vacía la cola | Dos guardados pendientes (notas 7 y 8) | 1-2-3-4-2-3-4-2-5-6 | enviadas: 7, 8; correctas: 2; pendientes: 0 | enviadas: 7, 8; correctas: 2; pendientes: 0 | Aprobado |
| CB-22.2 | Límite | Cola vacía: no envía nada | Cero guardados pendientes | 1-2-5-6 | enviadas: nada; correctas: 0; pendientes: 0 | enviadas: nada; correctas: 0; pendientes: 0 | Aprobado |
| CB-22.3 | Error | Un envío falla: ese se queda en la cola y el otro no | Notas 7 y 8; la 8 falla por red | 1-2-3-4-2-3-2-5-6 | enviadas: 7; correctas: 1; pendientes: 1 | enviadas: 7; correctas: 1; pendientes: 1 | Aprobado |
| CB-22.4 | Límite | Lo pendiente es de otra evaluación: no se envía | Un guardado de la evaluación ev-2 | 1-2-5-6 | enviadas: nada; correctas: 0; pendientes: 0 | enviadas: nada; correctas: 0; pendientes: 0 | Aprobado |
| CB-22.5 | Error | El servidor rechazó el guardado: no se pone en la cola | Respuesta 409 frente a una falla de red | No entra | rechazo409: false; sinRed: true | rechazo409: false; sinRed: true | Aprobado |
