# Interfaz, de extremo a extremo

Un navegador real recorre la plataforma completa (web, servidor y base de datos) como
lo haría una persona. Cada prueba lleva el código del caso de aceptación que comprueba.

Corrida del 16 de diciembre de 2026: **93 pruebas, 93 aprobadas**. La corrida anterior del mismo
día encontró los [defectos](#defectos) que aquí ya están corregidos.

## Resumen

| Archivo | Flujo | Historias | Pruebas | Aprobadas |
|---|---|---|---|---|
| `00-catalogos.e2e.ts` | Catálogos y panel consolidado | HU-01, HU-02 | 3 | 3 |
| `01-acceso.e2e.ts` | Acceso, sesión y roles | HU-14 a HU-21, HU-25, HU-41, HU-71 | 31 | 31 |
| `02-organizaciones.e2e.ts` | Organizaciones e indicadores aplicables | HU-24, HU-26, HU-27, HU-28 | 12 | 12 |
| `03-plantillas.e2e.ts` | Plantillas, pesos y umbrales | HU-43, HU-44, HU-51 | 5 | 5 |
| `04-calificacion.e2e.ts` | Calificación y cierre | HU-22, HU-23, HU-29, HU-30, HU-31, HU-36, HU-39, HU-41, HU-42 | 20 | 20 |
| `05-riesgos-y-medidas.e2e.ts` | Riesgos y medidas | HU-32, HU-33, HU-34, HU-37, HU-38, HU-40 | 11 | 11 |
| `06-reportes.e2e.ts` | Reportes, historial y analítica | HU-35, HU-45, HU-46, HU-47 | 9 | 9 |
| `07-adaptable.e2e.ts` | Teléfono y tableta | HU-58 | 2 | 2 |
| **Total** | | | **93** | **93** |

## Defectos encontrados {#defectos}

Corregidos, cada uno con una prueba que lo reproduce o una revisión repetida:

| Código | Defecto | Caso | Corrección |
|---|---|---|---|
| DEF-01 | Registrar una organización sin teléfono, que es opcional, respondía 400 | CP-24.1 | El prefijo del país solo se envía si hay número |
| DEF-02 | El texto propuesto por la IA se guardaba sin que el evaluador lo aceptara | CP-39.1 | La propuesta se muestra aparte, con **Usar esta redacción** y **Descartar** |
| DEF-03 | La pantalla de calificación se desbordaba 12 px en un teléfono de 375 px | CP-58.1 | Los botones pasan a otra línea si no caben |
| DEF-04 | `npm audit`: servidor con 1 crítica y 5 altas; web con 1 crítica y 2 altas | CP-70.2 | Dependencias actualizadas: 0 críticas y 0 altas |
| DEF-05 | `evaluation-tool-ai.types.ts`, en `domain`, importaba `@nestjs/common` | CP-09.2 | El dominio usa su propio error |
| DEF-06 | El inicio con Google rechazaba tokens de más de 255 caracteres; los reales pasan de 1000 | CP-16.1 | El límite es de 4096 |
| DEF-07 | Un token de Google inválido respondía 500 | CP-16.2 | Responde 401 |

Abiertos. No son errores del código: dependen de una configuración o de una decisión.

| Código | Qué falta | Caso | Qué se necesita |
|---|---|---|---|
| DEF-08 | Heroku y Vercel publican sin esperar a las pruebas | CP-62.2 | Activar la espera en los dos paneles |
| DEF-09 | `develop` no se publica en ningún entorno de pruebas en la nube | CP-63.2 | Crear ese entorno o ajustar el criterio |
| DEF-10 | Ocho tablas dependientes llegan al proyecto por su tabla principal, sin columna propia | CP-10.1 | Ajustar el criterio o agregar la columna |

## Casos de aceptación

De los 172 casos de las historias de usuario:

| Resultado | Casos | Por qué |
|---|---|---|
| Aprobado | 154 | Por la interfaz, con la evidencia de otra prueba o revisando el documento que pide |
| Fallido | 3 | DEF-08, DEF-09 y DEF-10 |
| Pendiente | 15 | 10 esperan evidencia escrita de la fundación; 4, el despliegue final; 1, acceso a Heroku |

## Cómo se ejecutan

```bash
cd TesisFrontend
docker compose -f e2e/docker-compose.yml up -d --build --wait
npm run e2e
docker compose -f e2e/docker-compose.yml down
```

Usa su propia base, vacía y temporal, en los puertos 3200 y 5273: no toca los datos de
desarrollo. La IA y Google se simulan, así que no se llama a ninguno de los dos: el inicio con
una cuenta real de Google falta probarlo en producción. El reporte queda en
`TesisFrontend/reports/e2e/html`.

## TestPlanIt {#testplanit}

Los requerimientos, los casos y sus resultados se consultan en
[TestPlanIt](https://github.com/TestPlanIt/testplanit), una herramienta de código abierto que corre
en el equipo, en `http://localhost:30000`. Contiene:

- 232 requerimientos en árbol: requisito, historia y criterio de aceptación.
- 734 casos: 174 de aceptación, 155 de caja blanca y 405 automatizados.
- 4 corridas, con las capturas y los archivos de cada resultado. Los casos que esperan a la
  fundación o al despliegue final están en su propia corrida.
- 10 defectos, 7 cerrados y 3 abiertos, enlazados a su caso.

Cada captura se toma en el momento que pide el criterio y su nombre dice qué muestra. Un recuadro
rojo señala el dato que se comprueba. Cuando el criterio depende de una respuesta del servidor, que
no se ve en la pantalla, la evidencia es una ficha con lo enviado y lo recibido, rotulada como
«Datos obtenidos del servidor»; las contraseñas y los tokens salen ocultos.

```bash
cd gestion-pruebas
docker compose up -d
```

El usuario y la contraseña están en `gestion-pruebas/testplanit.env`, que no se sube a Git.
Después de repetir la suite, `python3 carga/evidencias.py` y `python3 carga/actualizar.py`
reemplazan las capturas y los resultados de la interfaz. Para cargar todo desde cero se renombra el
proyecto anterior y se ejecuta `python3 carga/cargar.py`.

## Pruebas

| Prueba | Resultado |
|---|---|
| CP-01.1 Herramienta Organizativa: 73 indicadores en 6 secciones | ✅ |
| CP-02.1 Herramienta de Capacidades: 30 indicadores en 4 secciones | ✅ |
| CP-02.2 Herramienta de Riesgos: 46 indicadores en 4 secciones | ✅ |
| CP-41.2 Solo miembros del proyecto entran a la sala | ✅ |
| CP-14.1 Inicio de sesión correcto | ✅ |
| CP-14.2 Credenciales inválidas | ✅ |
| CP-14.3 Cuenta inactiva | ✅ |
| CP-15.1 La renovación rota el token | ✅ |
| CP-15.2 Reutilizar un token revoca toda la familia | ✅ |
| CP-15.3 Cerrar sesión revoca el token | ✅ |
| CP-25.1 · CP-25.2 · CP-25.3 La ventana de contraseña conserva lo escrito | ✅ |
| CP-71.1 Dos pestañas no cierran la sesión | ✅ |
| CP-71.2 La sesión se renueva sin pedir la contraseña con cookie del mismo sitio | ✅ |
| CP-17.1.1 El evaluador puede calificar un indicador | ✅ |
| CP-17.1.2 El evaluador no edita la estructura | ✅ |
| CP-17.1.3 El evaluador no elimina una organización evaluada | ✅ |
| CP-17.1.4 El evaluador no consulta la auditoría | ✅ |
| CP-17.1.5 El administrador edita la estructura | ✅ |
| CP-18.1 El evaluador solo ve sus organizaciones | ✅ |
| CP-18.2 Nadie entra a un proyecto del que no es miembro | ✅ |
| CP-19.1 · CP-19.2.1 Un proyecto nuevo queda listo para usarse | ✅ |
| CP-19.2.2 El identificador «Cooperativa Norte» se rechaza con 400 | ✅ |
| CP-19.2.3 El identificador «assessments» se rechaza con 400 | ✅ |
| CP-19.2.4 El identificador «demo» se rechaza con 409 | ✅ |
| CP-19.3 Solo el superadministrador gestiona proyectos | ✅ |
| CP-20.1 Crear un usuario con rol | ✅ |
| CP-20.2.1 Un correo que ya existe se rechaza con 409 | ✅ |
| CP-20.2.2 Una contraseña de menos de 8 caracteres se rechaza | ✅ |
| CP-20.3 El evaluador no gestiona usuarios | ✅ |
| CP-21.1 Un usuario desactivado ya no puede trabajar | ✅ |
| CP-21.2 El administrador no puede desactivarse a sí mismo | ✅ |
| CP-16.1 Entra una cuenta que ya existe y queda vinculada a Google | ✅ |
| CP-16.2 No entran cuentas que nadie creó | ✅ |
| CP-16.2 (token ajeno) Un token para otra aplicación o alterado se rechaza con 401 | ✅ |
| CP-24.1 Registro correcto | ✅ |
| CP-24.1 (con teléfono) Se registra con teléfono y después se puede quitar | ✅ |
| CP-24.2.1 Un nombre repetido se rechaza con 409 | ✅ |
| CP-24.2.2 El número de socios 0 se rechaza | ✅ |
| CP-24.2.3 El teléfono «+593 999999999» se registra | ✅ |
| CP-24.2.4 El teléfono «+593999999999» se rechaza con 400 | ✅ |
| CP-26.1 Una asociación de nivel 2 agrupa miembros | ✅ |
| CP-26.2 Una organización no puede ser su propio miembro | ✅ |
| CP-27.1 · CP-27.2 El borrador se recupera y se borra al guardar | ✅ |
| CP-28.1 Un indicador excluido no se evalúa | ✅ |
| CP-28.2 Excluir una sección excluye sus indicadores | ✅ |
| CP-28.3 La exclusión vale en todas las versiones y solo en esa organización | ✅ |
| CP-43.1 Una plantilla sin evaluaciones se edita directamente | ✅ |
| CP-43.2 · CP-43.3 Una plantilla usada exige confirmación y genera una versión nueva | ✅ |
| CP-44.1 Un indicador nunca se borra | ✅ |
| CP-51.1 El botón de exportar del listado funciona | ✅ |
| CP-51.2 Eliminar una sección la desactiva | ✅ |
| CP-31.1 Se devuelve la evaluación abierta | ✅ |
| CP-41.1 Los cambios de otro evaluador aparecen sin recargar | ✅ |
| CP-29.1 La calificación se guarda y actualiza el puntaje | ✅ |
| CP-29.2.1 Se rechaza nota 0 con 400 | ✅ |
| CP-29.2.2 Se rechaza nota 11 con 400 | ✅ |
| CP-29.2.3 Se rechaza nota 7.5 con 400 | ✅ |
| CP-29.2.4 Se rechaza una observación vacía con 400 | ✅ |
| CP-22.1 · CP-22.2 Puntajes ponderados de sección y global | ✅ |
| CP-23.1.1 Nota 5, marcado a mano: no | ✅ |
| CP-23.1.2 Nota 6, marcado a mano: no | ✅ |
| CP-23.1.3 Nota 9, marcado a mano: sí | ✅ |
| CP-30.1 No se puede completar con indicadores sin calificar | ✅ |
| CP-30.2 Completar congela los puntajes | ✅ |
| CP-36.1 La herramienta tiene su estructura completa | ✅ |
| CP-36.2 Se aplica la misma regla de cálculo | ✅ |
| CP-39.1 La sugerencia no se guarda sola (proveedor simulado) | ✅ |
| CP-39.2 El pedido número 11 en un minuto responde 429 | ✅ |
| CP-39.3 Si el servicio falla la plataforma sigue funcionando | ✅ |
| CP-42.1 · CP-42.2 Sin red queda en cola y al volver la red se envía | ✅ |
| CP-42.3 Un rechazo del servidor no se encola | ✅ |
| CP-33.1.1 · CP-33.1.2 · CP-33.1.3 El estado se calcula a partir del avance | ✅ |
| CP-32.1 Crear una medida para un indicador crítico | ✅ |
| CP-32.2.1 Una medida para un indicador con nota 8 se rechaza con 422 | ✅ |
| CP-32.2.2 La fecha de fin anterior a la de inicio se rechaza con 400 | ✅ |
| CP-34.1 · CP-34.2 Cada cambio queda en la auditoría y se consulta por páginas | ✅ |
| CP-38.1.1 · CP-37.1.1 · CP-37.1.2 El administrador fija el umbral de Ecuador y los riesgos se clasifican con él | ✅ |
| CP-37.1.3 Sin umbral propio se usa el de la plantilla | ✅ |
| CP-38.1.2 El evaluador no configura el umbral | ✅ |
| CP-38.2 Umbrales inválidos se rechazan | ✅ |
| CP-40.1 Solo se mitigan riesgos no despreciables | ✅ |
| CP-40.2 La fecha de fin se calcula sola | ✅ |
| CP-35.1 La matriz se exporta en hoja de cálculo | ✅ |
| CP-00.1 Panel consolidado: muestra y exporta las organizaciones del proyecto | ✅ |
| CP-46.1 El historial compara dimensión por dimensión | ✅ |
| CP-46.2 Sin evaluaciones completadas se ofrece empezar | ✅ |
| CP-45.1 La analítica está disponible | ✅ |
| CP-45.2.1 Comparar una organización inexistente responde 404 | ✅ |
| CP-45.2.2 Un filtro no permitido responde 400 | ✅ |
| CP-47.1.1 · CP-47.1.2 · CP-47.1.3 · CP-47.3 El cronograma tiene el alcance elegido | ✅ |
| CP-47.2.1 · CP-47.2.2 · CP-47.2.3 Los velocímetros usan la escala de colores | ✅ |
| CP-58.1 (teléfono) Registro, calificación y plan de acción sin desplazamiento horizontal | ✅ |
| CP-58.1 (tableta) Registro, calificación y plan de acción sin desplazamiento horizontal | ✅ |
