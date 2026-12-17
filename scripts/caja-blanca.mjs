import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { createCoverageMap } = require('istanbul-lib-coverage');
const { createSourceMapStore } = require('istanbul-lib-source-maps');

const raiz = path.resolve(import.meta.dirname, '..');
const web = path.resolve(raiz, process.env.WEB_DIR ?? '../TesisFrontend');
const salida = path.resolve(
  raiz,
  process.env.CAJA_BLANCA_SALIDA ?? 'coverage/caja-blanca',
);
const grafos = JSON.parse(
  fs.readFileSync(path.join(raiz, 'test/caja-blanca/grafos.json'), 'utf8'),
);
const TIPOS = ['Camino feliz', 'Error', 'Límite'];

function ejecutar(carpeta, args) {
  execFileSync('npx', args, {
    cwd: carpeta,
    stdio: 'inherit',
    env: { ...process.env, CAJA_BLANCA_SALIDA: salida },
  });
}

function leer(codigo, sufijo = '') {
  const archivo = path.join(salida, `${codigo}${sufijo}.json`);
  return fs.existsSync(archivo)
    ? JSON.parse(fs.readFileSync(archivo, 'utf8'))
    : undefined;
}

function nodosDe(camino) {
  return /^\d/.test(camino) ? camino.split('-') : [];
}

function revisarGrafo(codigo, grafo, casos) {
  const aristas = new Set(grafo.aristas);
  const ultimo = Object.keys(grafo.nodos).at(-1);
  const recorridas = new Set();
  for (const caso of casos) {
    const nodos = nodosDe(caso.camino);
    if (nodos.length === 0) continue;
    if (nodos[0] !== '1' || nodos.at(-1) !== ultimo) {
      throw new Error(`${caso.id}: el camino no va del inicio al fin`);
    }
    nodos.slice(1).forEach((n, i) => {
      const arista = `${nodos[i]}-${n}`;
      if (!aristas.has(arista)) {
        throw new Error(`${caso.id}: la arista ${arista} no existe`);
      }
      recorridas.add(arista);
    });
  }
  const faltan = [...aristas].filter((a) => !recorridas.has(a));
  if (faltan.length > 0) {
    throw new Error(`${codigo}: aristas sin probar: ${faltan.join(', ')}`);
  }
  return aristas.size - Object.keys(grafo.nodos).length + 2;
}

function ubicar(fuente, fragmento, inicio) {
  const en = fuente.indexOf(fragmento, inicio);
  if (en < 0 || !/^(const|let) /.test(fragmento)) return en;
  return en + /^[^=]*=\s*(await\s+)?/.exec(fuente.slice(en))[0].length;
}

function desplazamiento(lineas, { line, column }) {
  return Number.isFinite(column) ? lineas[line - 1] + column : lineas[line] - 1;
}

async function zonasEjecutadas(cobertura, fuente) {
  const mapa = await createSourceMapStore().transformCoverage(
    createCoverageMap({ [cobertura.path]: cobertura }),
  );
  const archivo = mapa.fileCoverageFor(mapa.files()[0]).toJSON();
  const lineas = [0];
  for (const linea of fuente.split('\n')) {
    lineas.push(lineas.at(-1) + linea.length + 1);
  }
  const zona = (l, n) => ({
    desde: desplazamiento(lineas, l.start),
    hasta: desplazamiento(lineas, l.end),
    n,
  });
  return [
    ...Object.entries(archivo.statementMap).map(([k, l]) =>
      zona(l, archivo.s[k]),
    ),
    ...Object.entries(archivo.branchMap).flatMap(([k, b]) =>
      b.type === 'if' || b.type === 'default-arg'
        ? []
        : b.locations.map((l, i) => zona(l, archivo.b[k][i])),
    ),
  ];
}

async function revisarRecorrido(unidad, grafo) {
  const datos = leer(unidad.codigo, '.recorrido');
  if (!datos || !grafo.desde) return 0;
  const fuente = fs.readFileSync(path.join(raiz, unidad.archivo), 'utf8');
  const inicio = fuente.indexOf(grafo.desde);
  let comprobados = 0;
  for (const caso of unidad.casos) {
    if (nodosDe(caso.camino).length === 0) continue;
    const camino = new Set(nodosDe(caso.camino));
    const zonas = await zonasEjecutadas(
      { ...datos.mapa, ...datos.recorrido[caso.id] },
      fuente,
    );
    for (const [nodo, { texto, codigo = [] }] of Object.entries(grafo.nodos)) {
      for (const fragmento of codigo) {
        const en = ubicar(fuente, fragmento, inicio);
        if (en < 0) throw new Error(`${unidad.codigo}: no está «${fragmento}»`);
        const zona = zonas
          .filter((z) => z.desde <= en && en < z.hasta)
          .sort((a, b) => a.hasta - a.desde - (b.hasta - b.desde))[0];
        if (!zona) throw new Error(`${unidad.codigo}: sin zona «${fragmento}»`);
        const ajeno = zona.n > 0 && grafo.simultaneo;
        if (zona.n > 0 !== camino.has(nodo) && !ajeno) {
          throw new Error(
            `${caso.id}: el nodo ${nodo} (${texto}) ${zona.n > 0 ? 'se ejecutó y no está en el camino' : 'no se ejecutó'}`,
          );
        }
      }
    }
    comprobados += 1;
  }
  return comprobados;
}

function plano(v) {
  return v !== null && typeof v === 'object' ? JSON.stringify(v) : valor(v);
}

function valor(v) {
  if (v === '') return '(vacío)';
  if (typeof v === 'number') {
    return v.toLocaleString('es-EC', { maximumFractionDigits: 3 });
  }
  if (Array.isArray(v)) {
    return v.length > 0 ? v.map(plano).join(', ') : 'nada';
  }
  if (v === null || typeof v !== 'object') return String(v);
  if ('mensaje' in v) {
    const { error, mensaje, ...resto } = v;
    const detalle = Object.keys(resto).length > 0 ? `; ${valor(resto)}` : '';
    return `Error ${error}: ${mensaje}${detalle}`;
  }
  const campos = Object.entries(v).map(
    ([k, x]) => `${k}: ${Array.isArray(x) ? valor(x) : plano(x)}`,
  );
  return campos.length > 0 ? campos.join('; ') : 'sin restricción';
}

const celda = (texto) => texto.replaceAll('|', '\\|');

const cuenta = (casos, tipo) => casos.filter((c) => c.tipo === tipo).length;

function diagrama(grafo) {
  const nodos = Object.entries(grafo.nodos).map(([id, { texto }]) => {
    const etiqueta = `"${id} · ${texto}"`;
    if (texto === 'Fin') return `  n${id}([${etiqueta}])`;
    return texto.startsWith('¿')
      ? `  n${id}{{${etiqueta}}}`
      : `  n${id}[${etiqueta}]`;
  });
  const aristas = grafo.aristas.map((a) => {
    const [de, hacia] = a.split('-');
    const decide =
      grafo.aristas.filter((x) => x.startsWith(`${de}-`)).length > 1;
    const respuesta = grafo.si.includes(a) ? 'Sí' : 'No';
    return `  n${de} -->${decide ? `|${respuesta}|` : ''} n${hacia}`;
  });
  return ['```mermaid', 'flowchart TD', ...nodos, ...aristas, '```'];
}

function pagina(unidades) {
  const casos = unidades.flatMap((u) => u.casos);
  const fecha = new Date(casos[0].ejecutado).toLocaleDateString('es-EC', {
    dateStyle: 'long',
  });
  const lineas = [
    '# Pruebas de caja blanca',
    '',
    'Casos diseñados mirando el código: un caso por cada camino de la función, más los',
    'valores límite. La columna «Obtenido» es lo que devolvió el código en la corrida,',
    'no lo que se esperaba.',
    '',
    `Corrida del ${fecha}. Se repite con \`npm run caja-blanca\`, que vuelve a ejecutar`,
    'los casos y reescribe esta página.',
    '',
    '## Resumen',
    '',
    '| Código | Qué se prueba | V(G) | Camino feliz | Error | Límite | Aprobados |',
    '|---|---|---|---|---|---|---|',
    ...unidades.map(
      (u) =>
        `| [${u.codigo}](#${u.codigo.toLowerCase()}) | ${u.nombre} | ${u.complejidad} | ${TIPOS.map((t) => cuenta(u.casos, t)).join(' | ')} | ${u.casos.filter((c) => c.resultado === 'Aprobado').length} de ${u.casos.length} |`,
    ),
    `| **Total** | | | ${TIPOS.map((t) => `**${cuenta(casos, t)}**`).join(' | ')} | **${casos.filter((c) => c.resultado === 'Aprobado').length} de ${casos.length}** |`,
    '',
    '## Cómo leerlo',
    '',
    '- **V(G)** es la complejidad ciclomática: aristas − nodos + 2. Indica cuántos caminos',
    '  independientes tiene la función.',
    '- **Camino** es la secuencia de nodos del grafo que recorre el caso. El programa',
    '  comprueba que cada camino exista y que entre todos recorran todas las aristas.',
    '- En el servidor, además, se mide qué instrucciones ejecutó cada caso y se compara',
    '  con su camino: si no coinciden, la página no se genera.',
    '- Los datos se simulan en memoria; la base y la red se prueban en',
    '  [integración](servidor-integracion.md).',
  ];
  for (const u of unidades) {
    const grafo = grafos[u.codigo];
    lineas.push(
      '',
      `## ${u.codigo} ${u.nombre} {#${u.codigo.toLowerCase()}}`,
      '',
      `\`${u.funcion}\` en \`${u.archivo}\` (${u.repositorio}). V(G) = ${u.complejidad}.`,
      ...(grafo.nota ? ['', grafo.nota] : []),
      '',
      ...diagrama(grafo),
      '',
      '| Caso | Tipo | Qué comprueba | Entrada | Camino | Esperado | Obtenido | Resultado |',
      '|---|---|---|---|---|---|---|---|',
      ...u.casos.map(
        (c) =>
          `| ${c.id} | ${c.tipo} | ${c.caso} | ${celda(c.entrada)} | ${c.camino} | ${celda(c.textoEsperado)} | ${celda(c.textoObtenido)} | ${c.resultado} |`,
      ),
    );
  }
  return `${lineas.join('\n')}\n`;
}

if (!process.argv.includes('--sin-ejecutar')) {
  fs.rmSync(salida, { recursive: true, force: true });
  ejecutar(raiz, [
    'jest',
    'caja-blanca',
    '--coverage',
    `--coverageDirectory=${salida}/cobertura`,
    '--coverageReporters=json-summary',
    '--coverageThreshold={}',
  ]);
  ejecutar(web, ['vitest', 'run', 'caja-blanca']);
}

const unidades = [];
let comprobados = 0;
for (const codigo of Object.keys(grafos)) {
  const unidad = leer(codigo);
  if (!unidad) throw new Error(`${codigo} no se ejecutó`);
  const enServidor = fs.existsSync(path.join(raiz, unidad.archivo));
  unidad.repositorio = enServidor ? 'servidor' : 'web';
  unidad.complejidad = revisarGrafo(codigo, grafos[codigo], unidad.casos);
  for (const caso of unidad.casos) {
    caso.textoEsperado = valor(caso.esperado);
    caso.textoObtenido = valor(caso.obtenido);
  }
  comprobados += await revisarRecorrido(unidad, grafos[codigo]);
  unidades.push(unidad);
}
fs.writeFileSync(
  path.join(salida, 'resultados.json'),
  JSON.stringify(unidades, null, 2),
);
fs.writeFileSync(
  path.join(raiz, 'docs/pruebas/caja-blanca.md'),
  pagina(unidades),
);
const total = unidades.reduce((n, u) => n + u.casos.length, 0);
console.log(
  `${unidades.length} unidades, ${total} casos; ${comprobados} con el camino medido.`,
);
