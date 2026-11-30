# Pruebas

Cómo se prueba la plataforma y qué resultado dio cada prueba. Corrida del 30 de noviembre de 2026
sobre `develop`, igual a la versión publicada.

## Resumen

| Conjunto | Herramienta | Archivos | Casos | Aprobados | Fallidos |
|---|---|---|---|---|---|
| [Servidor, unitarias](servidor-unitarias.md) | Jest | 19 | 237 | 237 | 0 |
| [Servidor, integración](servidor-integracion.md) | Jest, Supertest y PostgreSQL | 11 | 71 | 71 | 0 |
| [Web](web.md) | Vitest y Testing Library | 13 | 50 | 50 | 0 |
| **Total** | | **43** | **358** | **358** | **0** |

Ningún caso se omitió. Algunas pruebas se repiten con varios datos (por ejemplo,
cada nota del 1 al 10), por eso el catálogo tiene menos filas que casos ejecutados.

Además: [mutación](#mutacion), [cobertura](#cobertura) y
[pruebas no funcionales](no-funcionales.md) (carga, tiempo del reporte, seguridad,
equivalencia con las hojas originales, dispositivos y navegadores).

## Tipos de prueba

| Tipo | Qué comprueba | Ejemplo |
|---|---|---|
| Unitaria | Una pieza sola, sin base ni red | La nota 5 es crítica y la 6 no |
| Integración | La API completa contra una base PostgreSQL real | Un evaluador no llega a una organización que no tiene asignada |
| Componente | Una pantalla de la web, sin servidor | Al cambiar la nota se vacía la observación |
| Mutación | Que las pruebas detecten errores sembrados a propósito | Si alguien cambia `<=` por `<`, ¿alguna prueba falla? |
| No funcional | Tiempo, carga, seguridad y compatibilidad | 20 personas guardando a la vez |

## Cómo se ejecutan

```bash
# Servidor
npm test                    # unitarias
npm run test:cov            # con cobertura
npm run test:e2e            # integración (PostgreSQL migrada y con seed)
npm run test:mutation       # mutación

# Web
npm test
npm run test:coverage
npm run test:mutation
```

El pipeline las corre en cada pull request y en cada cambio de `develop` y `main`; si
una falla, no se puede integrar. Ver [pipeline](../pipeline.md).

## Mutación {#mutacion}

Stryker cambia el código a propósito (un `<` por `<=`, un `true` por `false`) y
mide cuántos cambios detectan las pruebas. Se aplica a la lógica crítica.

| Módulo | Archivos | Mínimo | Resultado |
|---|---|---|---|
| Puntaje | `scoring.engine.ts` y aplicabilidad | 70 % | 74,7 % |
| Acceso | `assessment-access-scope.service.ts` | 90 % | 96,2 % |
| IA | `evaluation-tool-ai.types.ts` | 65 % | 69,1 % |
| Cálculos (web) | `section-average.ts`, `simulator.ts` | 75 % | 81,2 % |
| Sincronización (web) | `offline-queue.ts` | 90 % | 96,3 % |
| Fechas (web) | `date-only.ts` | 85 % | 91,7 % |

## Cobertura {#cobertura}

Porcentaje del código que recorren las pruebas **unitarias**. Las de integración
recorren además controladores, guardas y repositorios, que aquí no se cuentan.

| Servidor | % |
|---|---|
| Líneas | 45.79 % |
| Sentencias | 45.31 % |
| Funciones | 42.14 % |
| Ramas | 41.58 % |

Mínimos que exige el pipeline: 45 % líneas, 44 % sentencias, 40 % funciones y ramas.

| Módulo del servidor | Líneas cubiertas |
|---|---|
| `assessment-ai` | 90.1 % |
| `assessment-session` | 82.0 % |
| `shared` | 62.5 % |
| `evaluation-tool` | 58.1 % |
| `capacity-tool` | 56.4 % |
| `organizational-tool` | 56.4 % |
| `risk-tool` | 52.8 % |
| `assessment-core` | 50.5 % |
| `assessment-analytics` | 22.4 % |
| `audit` | 11.5 % |
| `identity` | 3.7 % |

`identity` y `audit` se prueban sobre todo con integración (sesión, usuarios,
proyectos y la revisión de todas las rutas), que esta cifra no cuenta.

En la web la cobertura es de 7,7 % de líneas: tienen pruebas la lógica (cálculos,
cola sin conexión, sesión, fechas) y los componentes de calificación, no las
páginas. Las páginas se revisan con las pruebas de sistema y el taller piloto.

## Criterios

- Una prueba nueva acompaña cada historia; un error corregido deja una prueba que lo reproduce.
- Una prueba que falla bloquea la integración. No se marcan pruebas como omitidas.
- Los mínimos de cobertura y mutación solo suben.
- Las pruebas de integración crean sus datos y los borran al terminar.
