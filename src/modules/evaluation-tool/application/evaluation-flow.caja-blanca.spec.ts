import { cajaBlanca, rechazo } from '../../../../test/helpers/caja-blanca';
import { OrganizationalToolService } from '../../organizational-tool/application/organizational-tool.service';

type Estado = 'DRAFT' | 'IN_PROGRESS' | 'COMPLETED' | 'ARCHIVED';

interface Escenario {
  existe?: boolean;
  estado?: Estado;
  notas?: Record<string, number>;
  criticos?: string[];
  inactivos?: string[];
  excluidos?: string[];
  seccionesExcluidas?: string[];
  sinIndicadores?: boolean;
}

function preparar(e: Escenario = {}) {
  const llamadas: string[] = [];
  const kpi = (id: string) => ({
    id,
    code: id.toUpperCase(),
    name: id,
    weight: 1,
    active: !e.inactivos?.includes(id),
  });
  const notas = e.notas ?? { a1: 8, a2: 6, b1: 10 };
  const evaluacion = {
    id: 'ev-1',
    organisation: 'demo',
    profileId: 'org-1',
    status: e.estado ?? 'IN_PROGRESS',
    sectionScores: null,
    globalScore: null,
    profile: { country: 'EC' },
    template: {
      sections: [
        {
          id: 'A',
          number: 1,
          name: 'A',
          weight: 1,
          indicators: e.sinIndicadores ? [] : [kpi('a1'), kpi('a2')],
        },
        {
          id: 'B',
          number: 2,
          name: 'B',
          weight: 1,
          indicators: e.sinIndicadores ? [] : [kpi('b1')],
        },
      ],
    },
    responses: Object.entries(notas).map(([indicatorId, score]) => ({
      indicatorId,
      score,
      isCritical: e.criticos?.includes(indicatorId) ?? score <= 5,
    })),
  };
  const evaluaciones = {
    findWithStructure: async () => (e.existe === false ? null : evaluacion),
    upsertResponses: async () => void llamadas.push('guardar'),
    setStatus: async (_id: string, s: string) => void llamadas.push(s),
    complete: async (
      _id: string,
      s: { globalScore: number; sectionScores: { weightedAvg: number }[] },
    ) => ({
      global: s.globalScore,
      secciones: s.sectionScores.map((x) => x.weightedAvg),
    }),
  };
  const medidas = {
    create: async (m: Record<string, unknown>) => ({ id: 'm-1', ...m }),
  };
  const auditoria = { record: async () => void llamadas.push('auditar') };
  const aplicabilidad = {
    resolveExcludedSectionIds: async () => new Set(e.seccionesExcluidas ?? []),
    resolveExcludedIndicatorIds: async () => new Set(e.excluidos ?? []),
  };
  const tiempoReal = { emitScoreUpdated: () => void llamadas.push('avisar') };
  const servicio = new OrganizationalToolService(
    {} as never,
    evaluaciones as never,
    medidas as never,
    {} as never,
    auditoria as never,
    {} as never,
    aplicabilidad as never,
    tiempoReal as never,
  );
  return { servicio, llamadas };
}

async function calificar(e: Escenario, indicatorId = 'a1') {
  const { servicio, llamadas } = preparar(e);
  await servicio.upsertResponses(
    'demo',
    'ev-1',
    { responses: [{ indicatorId, score: 8, observation: 'Cumple' }] },
    'u-1',
  );
  return llamadas;
}

const completar = (e: Escenario) =>
  preparar(e).servicio.complete('demo', 'ev-1', 'u-1');

async function faltantes(e: Escenario) {
  try {
    return await completar(e);
  } catch (err) {
    const respuesta = (err as { getResponse: () => unknown }).getResponse() as {
      missing: { code: string }[];
    };
    return {
      error: (err as { getStatus: () => number }).getStatus(),
      faltan: respuesta.missing.map((m) => m.code),
    };
  }
}

async function crearMedida(
  e: Escenario,
  indicatorId: string,
  inicio: string,
  fin: string,
) {
  const medida = await preparar(e).servicio.createMeasure('demo', 'ev-1', {
    indicatorId,
    name: 'Medida',
    responsible: 'Presidente',
    startDate: inicio,
    endDate: fin,
  });
  return {
    indicador: medida.indicatorId,
    días: (Number(medida.endDate) - Number(medida.startDate)) / 86_400_000,
  };
}

const NO_EXISTE = rechazo(404, 'ORGANIZATIONAL evaluation not found');
const CERRADA = rechazo(409, 'Cannot score a completed or archived evaluation');
const NO_CRITICO = rechazo(
  422,
  'Measures can only be created for a critical KPI (score <= 5) of this evaluation',
);

cajaBlanca(
  {
    codigo: 'CB-06',
    nombre: 'Guardar las calificaciones de una evaluación',
    archivo:
      'src/modules/evaluation-tool/application/evaluation-tool.service.ts',
    funcion: 'upsertResponses',
  },
  [
    {
      id: 'CB-06.1',
      tipo: 'Camino feliz',
      camino: '1-3-5-6-5-8-9-11-12',
      caso: 'Evaluación en curso: guarda, audita y avisa',
      entrada: 'Estado IN_PROGRESS, KPI a1 con nota 8',
      esperado: ['guardar', 'auditar', 'avisar'],
      ejecutar: () => calificar({ estado: 'IN_PROGRESS' }),
    },
    {
      id: 'CB-06.2',
      tipo: 'Camino feliz',
      camino: '1-3-5-6-5-8-9-10-11-12',
      caso: 'Primera nota de un borrador: pasa a «en curso»',
      entrada: 'Estado DRAFT, KPI a1 con nota 8',
      esperado: ['guardar', 'IN_PROGRESS', 'auditar', 'avisar'],
      ejecutar: () => calificar({ estado: 'DRAFT' }),
    },
    {
      id: 'CB-06.3',
      tipo: 'Error',
      camino: '1-2-12',
      caso: 'La evaluación no existe en el proyecto',
      entrada: 'Evaluación inexistente',
      esperado: NO_EXISTE,
      ejecutar: () => calificar({ existe: false }),
    },
    {
      id: 'CB-06.4',
      tipo: 'Error',
      camino: '1-3-4-12',
      caso: 'La evaluación ya se completó',
      entrada: 'Estado COMPLETED',
      esperado: CERRADA,
      ejecutar: () => calificar({ estado: 'COMPLETED' }),
    },
    {
      id: 'CB-06.5',
      tipo: 'Error',
      camino: '1-3-4-12',
      caso: 'La evaluación está archivada',
      entrada: 'Estado ARCHIVED',
      esperado: CERRADA,
      ejecutar: () => calificar({ estado: 'ARCHIVED' }),
    },
    {
      id: 'CB-06.6',
      tipo: 'Error',
      camino: '1-3-5-6-7-12',
      caso: 'El KPI es de otra plantilla',
      entrada: 'KPI «ajeno»',
      esperado: rechazo(
        400,
        "Indicator ajeno does not belong to this evaluation's template",
      ),
      ejecutar: () => calificar({}, 'ajeno'),
    },
    {
      id: 'CB-06.7',
      tipo: 'Límite',
      camino: '1-3-5-8-9-11-12',
      caso: 'Lista de respuestas vacía: el ciclo no se ejecuta',
      entrada: 'Cero respuestas',
      esperado: ['guardar', 'auditar', 'avisar'],
      ejecutar: async () => {
        const { servicio, llamadas } = preparar();
        await servicio.upsertResponses('demo', 'ev-1', { responses: [] });
        return llamadas;
      },
    },
  ],
);

cajaBlanca(
  {
    codigo: 'CB-07',
    nombre: 'Completar la evaluación y congelar los puntajes',
    archivo:
      'src/modules/evaluation-tool/application/evaluation-tool.service.ts',
    funcion: 'complete',
  },
  [
    {
      id: 'CB-07.1',
      tipo: 'Camino feliz',
      camino: '1-3-4-5-7-8',
      caso: 'Todos los KPI calificados',
      entrada: 'Sección A con 8 y 6; sección B con 10',
      esperado: { global: 8.5, secciones: [7, 10] },
      ejecutar: () => completar({}),
    },
    {
      id: 'CB-07.2',
      tipo: 'Camino feliz',
      camino: '1-3-4-5-7-8',
      caso: 'El KPI que falta no aplica a la organización',
      entrada: 'a2 sin nota y excluido',
      esperado: { global: 9, secciones: [8, 10] },
      ejecutar: () =>
        completar({ notas: { a1: 8, b1: 10 }, excluidos: ['a2'] }),
    },
    {
      id: 'CB-07.3',
      tipo: 'Camino feliz',
      camino: '1-3-4-5-7-8',
      caso: 'El KPI que falta está desactivado',
      entrada: 'a2 sin nota e inactivo',
      esperado: { global: 9, secciones: [8, 10] },
      ejecutar: () =>
        completar({ notas: { a1: 8, b1: 10 }, inactivos: ['a2'] }),
    },
    {
      id: 'CB-07.4',
      tipo: 'Límite',
      camino: '1-3-4-5-6-8',
      caso: 'Falta exactamente un KPI',
      entrada: 'b1 sin nota',
      esperado: { error: 422, faltan: ['B1'] },
      ejecutar: () => faltantes({ notas: { a1: 8, a2: 6 } }),
    },
    {
      id: 'CB-07.5',
      tipo: 'Error',
      camino: '1-3-4-5-6-8',
      caso: 'Evaluación sin ninguna nota',
      entrada: 'Cero respuestas',
      esperado: { error: 422, faltan: ['A1', 'A2', 'B1'] },
      ejecutar: () => faltantes({ notas: {} }),
    },
    {
      id: 'CB-07.6',
      tipo: 'Límite',
      camino: '1-3-4-5-7-8',
      caso: 'Sección completa excluida: no baja el puntaje global',
      entrada: 'Sección B excluida y sin notas',
      esperado: { global: 7, secciones: [7, 0] },
      ejecutar: () =>
        completar({ notas: { a1: 8, a2: 6 }, seccionesExcluidas: ['B'] }),
    },
    {
      id: 'CB-07.7',
      tipo: 'Límite',
      camino: '1-3-4-5-7-8',
      caso: 'Plantilla sin indicadores: puntaje cero, sin error',
      entrada: 'Secciones vacías',
      esperado: { global: 0, secciones: [0, 0] },
      ejecutar: () => completar({ sinIndicadores: true, notas: {} }),
    },
    {
      id: 'CB-07.8',
      tipo: 'Error',
      camino: '1-2-8',
      caso: 'La evaluación no existe en el proyecto',
      entrada: 'Evaluación inexistente',
      esperado: NO_EXISTE,
      ejecutar: () => completar({ existe: false }),
    },
  ],
);

cajaBlanca(
  {
    codigo: 'CB-08',
    nombre: 'Crear una medida para un indicador crítico',
    archivo:
      'src/modules/evaluation-tool/application/indicator-measure-tool.service.ts',
    funcion: 'createMeasure',
  },
  [
    {
      id: 'CB-08.1',
      tipo: 'Camino feliz',
      camino: '1-3-4-6-8-9',
      caso: 'KPI crítico con fechas en orden',
      entrada: 'a1 con nota 3; del 1 al 31 de enero de 2027',
      esperado: { indicador: 'a1', días: 30 },
      ejecutar: () =>
        crearMedida({ notas: { a1: 3 } }, 'a1', '2027-01-01', '2027-01-31'),
    },
    {
      id: 'CB-08.2',
      tipo: 'Camino feliz',
      camino: '1-3-4-6-8-9',
      caso: 'KPI marcado crítico a mano aunque su nota sea alta',
      entrada: 'a1 con nota 8, marcado crítico',
      esperado: { indicador: 'a1', días: 30 },
      ejecutar: () =>
        crearMedida(
          { notas: { a1: 8 }, criticos: ['a1'] },
          'a1',
          '2027-01-01',
          '2027-01-31',
        ),
    },
    {
      id: 'CB-08.3',
      tipo: 'Límite',
      camino: '1-3-4-6-8-9',
      caso: 'Empieza y termina el mismo día',
      entrada: 'Inicio y fin el 1 de enero de 2027',
      esperado: { indicador: 'a1', días: 0 },
      ejecutar: () =>
        crearMedida({ notas: { a1: 5 } }, 'a1', '2027-01-01', '2027-01-01'),
    },
    {
      id: 'CB-08.4',
      tipo: 'Límite',
      camino: '1-3-4-6-7-9',
      caso: 'Termina un día antes de empezar',
      entrada: 'Inicio 2 de enero, fin 1 de enero de 2027',
      esperado: rechazo(400, 'endDate must not be before startDate'),
      ejecutar: () =>
        crearMedida({ notas: { a1: 3 } }, 'a1', '2027-01-02', '2027-01-01'),
    },
    {
      id: 'CB-08.5',
      tipo: 'Límite',
      camino: '1-3-4-5-9',
      caso: 'Nota 6, la primera que no es crítica',
      entrada: 'a1 con nota 6',
      esperado: NO_CRITICO,
      ejecutar: () =>
        crearMedida({ notas: { a1: 6 } }, 'a1', '2027-01-01', '2027-01-31'),
    },
    {
      id: 'CB-08.6',
      tipo: 'Error',
      camino: '1-3-5-9',
      caso: 'El KPI todavía no tiene nota',
      entrada: 'a2 sin calificar',
      esperado: NO_CRITICO,
      ejecutar: () =>
        crearMedida({ notas: { a1: 3 } }, 'a2', '2027-01-01', '2027-01-31'),
    },
    {
      id: 'CB-08.7',
      tipo: 'Error',
      camino: '1-2-9',
      caso: 'La evaluación no existe en el proyecto',
      entrada: 'Evaluación inexistente',
      esperado: NO_EXISTE,
      ejecutar: () =>
        crearMedida({ existe: false }, 'a1', '2027-01-01', '2027-01-31'),
    },
  ],
);
