# Pruebas no funcionales

## Resumen

| Prueba | Requisito | Criterio | Resultado | Fecha |
|---|---|---|---|---|
| [Guardado con carga](#guardado-con-carga) | RNF-04, HU-68 | 95 % de guardados en menos de 1 s con 20 personas | 396 de 396; p95 57 ms | 25 nov 2026 |
| [Tiempo del reporte](#tiempo-del-reporte) | RNF-04, HU-69 | Menos de 10 s con alcance de proyecto | Máximo 8,1 s | 25 nov 2026 |
| [Seguridad](#seguridad) | RNF-01, HU-70 | Sin hallazgos altos ni vulnerabilidades altas | 0 y 0 | 25 nov 2026 |
| [Sesión en pestañas y navegadores](#sesion-en-pestanas-y-navegadores) | RNF-02, HU-71 | No perder la sesión | 0 pérdidas en 69 cargas | 25 nov 2026 |
| [Alertas](#alertas) | RNF-07, HU-72 | El equipo recibe aviso de una falla | Aviso abierto y cerrado solo | 25 nov 2026 |
| [Equivalencia de puntajes](#equivalencia-de-puntajes) | HU-54, HU-55 | Igual a las hojas originales | Coincide a dos decimales | 25 oct 2026 |
| [Teléfono y tableta](#telefono-y-tableta) | HU-58 | Sin desplazamiento horizontal | 0 pantallas | 25 oct 2026 |
| [Ajustes del piloto](#ajustes-del-piloto) | HU-57 | Cada hallazgo resuelto | 6 de 6 | 25 oct 2026 |
| [Respaldos](#respaldos) | HU-66, HU-67 | 7 días y restauración probada | 7 respaldos; restaurado | 25 nov 2026 |

## Guardado con carga

20 cuentas distintas inician sesión a la vez y califican la misma evaluación durante
60 s, con un guardado cada 3 s como el guardado automático. Desde la misma red, como
en un taller. Script: `scripts/carga-guardado.mjs`.

| Medición | Inicios de sesión | Guardados | p50 | p95 | p99 |
|---|---|---|---|---|---|
| 8 nov, antes de corregir los límites | 9 de 20 | 300 de 396 | | 59 ms | |
| 8 nov, después | 20 de 20 | 391 de 391 | | 61 ms | |
| 25 nov, versión publicada | 20 de 20 | 396 de 396 | 47 ms | 57 ms | 62 ms |

Medido en el entorno local por decisión del equipo; no mide la red ni la capacidad de
Heroku. La primera medición encontró un error real: los límites contaban por IP y un
taller compartía la misma, así que 11 de 20 personas no podían entrar.

## Tiempo del reporte

PowerPoint con cronograma de todo el proyecto, sobre evaluaciones completas.
Script: `scripts/medir-reporte.mjs`.

| Caso | Organizativa | Capacidades | Riesgos |
|---|---|---|---|
| Primera vez (la IA redacta) | 4,9 a 6,1 s | 4,1 a 4,7 s | 3,9 a 4,5 s |
| Repetido (caché) | 0,06 s | 0,05 s | 0,05 s |
| IA colgada | 8,1 s | 8,1 s | 8,1 s |

## Seguridad

Revisión de todas las rutas contra el OWASP Top 10 y auditoría de dependencias.
Detalle en [seguridad](../seguridad.md).

- 10 hallazgos corregidos; el más grave, que un administrador tomara la cuenta de
  alguien de otro proyecto.
- Una prueba automática recorre las 126 rutas: sin sesión, 401; quien no es miembro, 403.
- `npm audit`, con dependencias de desarrollo: 0 altas y 0 críticas en los dos
  repositorios. Antes eran 5 en el servidor y 8 en la web.
- CodeQL analiza cada cambio.

## Sesión en pestañas y navegadores {#sesion-en-pestanas-y-navegadores}

| Prueba | Resultado |
|---|---|
| 3 pestañas recargando a la vez, 15 veces | 0 sesiones perdidas |
| Lo mismo sin Web Locks (navegador antiguo), 8 veces | 0 sesiones perdidas |
| Navegador que bloquea cookies de terceros, tokens que vencen cada 4 s | 4 de 4 renovaciones sin contraseña |
| La CSP nueva en todas las pantallas | 0 errores |

## Alertas

Un simulacro en producción abrió el aviso, lo asignó al equipo y la revisión siguiente
lo cerró al ver todo en orden. Ver [monitoreo](../monitoreo.md).

## Equivalencia de puntajes

Las pruebas de integración recalculan los puntajes como las hojas de la fundación, de
forma independiente del motor, y los comparan a dos decimales.

| Herramienta | KPI | Resultado |
|---|---|---|
| Organizativa | 73 en 6 dimensiones | Coincide por dimensión y global |
| Capacidades | 30 en 4 áreas | Coincide por área y global |
| Riesgos | 46 en 4 principios | Coincide; clasifica bien con el umbral del país y con el de la plantilla |
| Motor | Ejemplos de HU-22 y HU-23 | Pesos 1, 1 y 2 con notas 4, 6 y 8 = 6,50; global de 6,50 y 8,00 = 7,25; 5 crítico y 6 no |

La validación presencial con la fundación (HU-55) se registra en el informe firmado.

## Teléfono y tableta {#telefono-y-tableta}

14 pantallas revisadas a 375 px (teléfono) y 768 px (tableta), midiendo si el contenido
desborda la ventana.

| Ancho | Antes | Después |
|---|---|---|
| 375 px | 5 pantallas con desplazamiento horizontal | 0 |
| 768 px | 2 | 0 |

El sitio de documentación también se revisó a 390 px, sin desbordes.

## Ajustes del piloto

| Hallazgo del taller | Prueba | Resultado |
|---|---|---|
| Plan consolidado por organización | Abrir el plan de «Cacaoteros del Valle» | 64 medidas de las tres herramientas |
| Editar desde la vista global | Editar una organización | Abre el proyecto correcto |
| Guardar y seguir | Guardar sin salir | Se guarda y el formulario sigue abierto |
| Guardado automático | Calificar y esperar | Se envía una vez y muestra la hora |
| Ver evaluaciones anteriores | Abrir una del historial | Solo lectura, con las notas de ese día |
| Concluir medidas | Llevar una medida a concluida | Exige describir lo implementado |

## Respaldos

Siete respaldos diarios seguidos (19 al 25 de noviembre) y un respaldo restaurado en
una base aparte, con los conteos iguales a producción. Ver [respaldos](../respaldos.md).

## Después de cada publicación

El workflow «Despliegue» verifica en producción salud, acceso protegido, CORS, la
página, sus recursos, sus rutas, la sesión por el dominio de la web y las cabeceras de
seguridad. La [lista de verificación](../lista-verificacion.md) completa el resto a mano.
