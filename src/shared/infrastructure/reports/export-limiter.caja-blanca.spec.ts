import { cajaBlanca, rechazo } from '../../../../test/helpers/caja-blanca';
import { exportLimiterStats, withExportSlot } from './export-limiter';

const TREINTA_SEGUNDOS = 30_000;

function ocupar(cantidad: number) {
  const soltar: (() => void)[] = [];
  const tareas = Array.from({ length: cantidad }, () =>
    withExportSlot(
      () => new Promise<void>((resolver) => soltar.push(resolver)),
    ),
  );
  return {
    async terminar() {
      const pendientes = Promise.all(tareas);
      while (exportLimiterStats().running > 0) {
        soltar.splice(0).forEach((f) => f());
        await new Promise(setImmediate);
      }
      await pendientes;
    },
  };
}

async function estado() {
  const { running, waiting } = exportLimiterStats();
  return { enCurso: running, enEspera: waiting };
}

async function esperarCupo(ms: number) {
  jest.useFakeTimers({ doNotFake: ['setImmediate', 'performance'] });
  const ocupados = ocupar(2);
  let resultado: unknown = 'sigue esperando';
  const tercero = withExportSlot(async () => 'reporte').then(
    (valor) => (resultado = valor),
    (e) => (resultado = rechazo(e.getStatus(), e.message)),
  );
  await jest.advanceTimersByTimeAsync(ms);
  const alCorte = resultado;
  await ocupados.terminar();
  await tercero;
  jest.useRealTimers();
  return alCorte;
}

cajaBlanca(
  {
    codigo: 'CB-15',
    nombre: 'Cupo de reportes simultáneos',
    archivo: 'src/shared/infrastructure/reports/export-limiter.ts',
    funcion: 'withExportSlot',
  },
  [
    {
      id: 'CB-15.1',
      tipo: 'Camino feliz',
      camino: '1-6-7-8',
      caso: 'Hay cupo: genera el reporte y lo libera',
      entrada: '1 reporte',
      esperado: { valor: 'reporte', enCurso: 0, enEspera: 0 },
      ejecutar: async () => ({
        valor: await withExportSlot(async () => 'reporte'),
        ...(await estado()),
      }),
    },
    {
      id: 'CB-15.2',
      tipo: 'Límite',
      camino: '1-2-4-6-7-8',
      caso: 'El tercer reporte espera su turno',
      entrada: '3 reportes con 2 cupos',
      esperado: { enCurso: 2, enEspera: 1 },
      ejecutar: async () => {
        const ocupados = ocupar(3);
        const durante = await estado();
        await ocupados.terminar();
        return durante;
      },
    },
    {
      id: 'CB-15.3',
      tipo: 'Límite',
      camino: '1-2-4-6-7-8',
      caso: 'La cola admite hasta 20 en espera',
      entrada: '22 reportes (2 en curso y 20 en cola)',
      esperado: { enCurso: 2, enEspera: 20 },
      ejecutar: async () => {
        const ocupados = ocupar(22);
        const durante = await estado();
        await ocupados.terminar();
        return durante;
      },
    },
    {
      id: 'CB-15.4',
      tipo: 'Límite',
      camino: '1-2-3-8',
      caso: 'El reporte número 23 se rechaza',
      entrada: '23 reportes',
      esperado: rechazo(
        503,
        'Demasiados exportes en curso. Intenta de nuevo en unos segundos.',
      ),
      ejecutar: async () => {
        const ocupados = ocupar(22);
        try {
          return await withExportSlot(async () => 'reporte');
        } finally {
          await ocupados.terminar();
        }
      },
    },
    {
      id: 'CB-15.5',
      tipo: 'Límite',
      camino: '1-2-4-6-7-8',
      caso: 'A los 29,999 s todavía espera',
      entrada: '2 cupos ocupados, 29 999 ms',
      esperado: 'sigue esperando',
      ejecutar: () => esperarCupo(TREINTA_SEGUNDOS - 1),
    },
    {
      id: 'CB-15.6',
      tipo: 'Límite',
      camino: '1-2-4-5-8',
      caso: 'A los 30 s abandona la cola con un aviso',
      entrada: '2 cupos ocupados, 30 000 ms',
      esperado: rechazo(
        503,
        'El exporte tardó demasiado en obtener un cupo. Intenta de nuevo.',
      ),
      ejecutar: () => esperarCupo(TREINTA_SEGUNDOS),
    },
    {
      id: 'CB-15.7',
      tipo: 'Error',
      camino: '1-6-7-8',
      caso: 'El reporte falla: el cupo se libera igual',
      entrada: 'Tarea que lanza un error',
      esperado: { error: 'sin plantilla', enCurso: 0, enEspera: 0 },
      ejecutar: async () => {
        const error = await withExportSlot(async () => {
          throw new Error('sin plantilla');
        }).catch((e: Error) => e.message);
        return { error, ...(await estado()) };
      },
    },
  ],
);
