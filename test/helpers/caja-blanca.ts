import * as fs from 'node:fs';
import * as path from 'node:path';

export type TipoCaso = 'Camino feliz' | 'Error' | 'Límite';

export interface UnidadProbada {
  codigo: string;
  nombre: string;
  archivo: string;
  funcion: string;
}

export interface CasoCajaBlanca {
  id: string;
  tipo: TipoCaso;
  camino: string;
  caso: string;
  entrada: string;
  esperado: unknown;
  ejecutar: () => unknown;
}

interface ErrorConEstado extends Error {
  getStatus?: () => number;
}

export interface ResultadoError {
  error: number | string;
  mensaje: string;
}

export function rechazo(
  error: number | string,
  mensaje: string,
): ResultadoError {
  return { error, mensaje };
}

interface CoberturaArchivo {
  s: Record<string, number>;
  b: Record<string, number[]>;
}

function contadores(archivo: string): CoberturaArchivo | undefined {
  const cobertura = (
    globalThis as { __coverage__?: Record<string, CoberturaArchivo> }
  ).__coverage__;
  return cobertura?.[path.resolve(archivo)];
}

function copiar(c?: CoberturaArchivo): CoberturaArchivo | undefined {
  return c && JSON.parse(JSON.stringify({ s: c.s, b: c.b }));
}

function diferencia(
  antes: CoberturaArchivo,
  despues: CoberturaArchivo,
): CoberturaArchivo {
  return {
    s: Object.fromEntries(
      Object.entries(despues.s).map(([k, n]) => [k, n - antes.s[k]]),
    ),
    b: Object.fromEntries(
      Object.entries(despues.b).map(([k, ns]) => [
        k,
        ns.map((n, i) => n - antes.b[k][i]),
      ]),
    ),
  };
}

async function obtener(ejecutar: () => unknown): Promise<unknown> {
  try {
    return await ejecutar();
  } catch (e) {
    const error = e as ErrorConEstado;
    return rechazo(error.getStatus?.() ?? error.name, error.message);
  }
}

export function cajaBlanca(
  unidad: UnidadProbada,
  casos: CasoCajaBlanca[],
): void {
  const registro: Record<string, unknown>[] = [];
  const recorrido: Record<string, CoberturaArchivo> = {};

  describe(`${unidad.codigo} ${unidad.nombre}`, () => {
    it.each(casos.map((c) => [c.id, c.tipo, c.caso, c] as const))(
      '%s · %s · %s',
      async (_id, _tipo, _caso, caso) => {
        const antes = copiar(contadores(unidad.archivo));
        const inicio = performance.now();
        const obtenido = await obtener(caso.ejecutar);
        const ms = performance.now() - inicio;
        const despues = copiar(contadores(unidad.archivo));
        if (antes && despues) {
          recorrido[caso.id] = diferencia(antes, despues);
        }
        let aprobado = false;
        try {
          expect(obtenido).toEqual(caso.esperado);
          aprobado = true;
        } finally {
          registro.push({
            id: caso.id,
            tipo: caso.tipo,
            camino: caso.camino,
            caso: caso.caso,
            entrada: caso.entrada,
            esperado: caso.esperado,
            obtenido,
            resultado: aprobado ? 'Aprobado' : 'Fallido',
            ejecutado: new Date(performance.timeOrigin + inicio).toISOString(),
            ms: Number(ms.toFixed(2)),
          });
        }
      },
    );

    afterAll(() => {
      const carpeta = process.env.CAJA_BLANCA_SALIDA;
      if (!carpeta) return;
      fs.mkdirSync(carpeta, { recursive: true });
      fs.writeFileSync(
        path.join(carpeta, `${unidad.codigo}.json`),
        JSON.stringify({ ...unidad, casos: registro }, null, 2),
      );
      const mapa = contadores(unidad.archivo);
      if (mapa) {
        fs.writeFileSync(
          path.join(carpeta, `${unidad.codigo}.recorrido.json`),
          JSON.stringify({ mapa, recorrido }),
        );
      }
    });
  });
}
