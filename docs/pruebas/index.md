# Pruebas

Cómo se prueba la plataforma y qué resultado dio cada prueba. Corrida del 16 de diciembre de 2026
sobre la rama `test/caja-blanca`, con los defectos de esa fecha ya corregidos.

## Resumen

| Conjunto | Herramienta | Archivos | Casos | Aprobados | Fallidos |
|---|---|---|---|---|---|
| [Servidor, unitarias](servidor-unitarias.md) | Jest | 34 | 390 | 390 | 0 |
| [Servidor, integración](servidor-integracion.md) | Jest, Supertest y PostgreSQL | 11 | 71 | 71 | 0 |
| [Web](web.md) | Vitest y Testing Library | 20 | 99 | 99 | 0 |
| **Total** | | **65** | **560** | **560** | **0** |

De ellos, 155 son de [caja blanca](caja-blanca.md): 44 de camino feliz, 46 de error y
65 de límite, con la entrada, el valor esperado y el obtenido de cada uno.

Aparte, 93 pruebas recorren la [interfaz](interfaz.md) con un navegador, todas aprobadas.

Ningún caso se omitió. Algunas pruebas se repiten con varios datos (por ejemplo,
cada nota del 1 al 10), por eso el catálogo tiene menos filas que casos ejecutados.

Además: [mutación](#mutacion), [cobertura](#cobertura) y
[pruebas no funcionales](no-funcionales.md) (carga, tiempo del reporte, seguridad,
equivalencia con las hojas originales, dispositivos y navegadores).

## Tipos de prueba

| Tipo | Qué comprueba | Ejemplo |
|---|---|---|
| Unitaria | Una pieza sola, sin base ni red | La nota 5 es crítica y la 6 no |
| Caja blanca | Cada camino de una función y sus valores límite | Un token reutilizado a los 30 000 ms renueva; a los 30 001 ms cierra la sesión |
| Integración | La API completa contra una base PostgreSQL real | Un evaluador no llega a una organización que no tiene asignada |
| Componente | Una pantalla de la web, sin servidor | Al cambiar la nota se vacía la observación |
| Interfaz | Un flujo completo en el navegador | Registrar, calificar, completar y descargar el reporte |
| Mutación | Que las pruebas detecten errores sembrados a propósito | Si alguien cambia `<=` por `<`, ¿alguna prueba falla? |
| No funcional | Tiempo, carga, seguridad y compatibilidad | 20 personas guardando a la vez |

## Cómo se ejecutan

```bash
# Servidor
npm test                    # unitarias
npm run test:cov            # con cobertura
npm run test:e2e            # integración (PostgreSQL migrada y con seed)
npm run test:mutation       # mutación
npm run caja-blanca         # casos de caja blanca; reescribe su página

# Web
npm test
npm run e2e                 # interfaz; ver su página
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
| IA | `evaluation-tool-ai.types.ts` | 65 % | 69,8 % |
| Cálculos (web) | `section-average.ts`, `simulator.ts` | 75 % | 89,4 % |
| Sincronización (web) | `offline-queue.ts` | 90 % | 96,3 % |
| Fechas (web) | `date-only.ts` | 85 % | 91,7 % |

## Cobertura {#cobertura}

Porcentaje del código que recorren las pruebas **unitarias**. Las de integración
recorren además controladores, guardas y repositorios, que aquí no se cuentan.

| Servidor | % |
|---|---|
| Líneas | 51,23 % |
| Sentencias | 50,76 % |
| Funciones | 48,03 % |
| Ramas | 47,54 % |

Mínimos que exige el pipeline: 45 % líneas, 44 % sentencias, 40 % funciones y ramas.

| Módulo del servidor | Líneas cubiertas |
|---|---|
| `assessment-ai` | 92.6 % |
| `assessment-session` | 82.0 % |
| `evaluation-tool` | 65.2 % |
| `shared` | 63.1 % |
| `capacity-tool` | 56.4 % |
| `organizational-tool` | 56.4 % |
| `risk-tool` | 55.0 % |
| `assessment-core` | 50.5 % |
| `identity` | 29.1 % |
| `assessment-analytics` | 22.4 % |
| `audit` | 11.5 % |

`identity` y `audit` se prueban sobre todo con integración (sesión, usuarios,
proyectos y la revisión de todas las rutas), que esta cifra no cuenta.

En la web la cobertura es de 9,1 % de líneas: tienen pruebas la lógica (cálculos,
cola sin conexión, sesión, fechas) y los componentes de calificación, no las
páginas. Las páginas se revisan con las pruebas de sistema y el taller piloto.

## Criterios

- Una prueba nueva acompaña cada historia; un error corregido deja una prueba que lo reproduce.
- Una prueba que falla bloquea la integración. No se marcan pruebas como omitidas.
- Los mínimos de cobertura y mutación solo suben.
- Las pruebas de integración crean sus datos y los borran al terminar.
