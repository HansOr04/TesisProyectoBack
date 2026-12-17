import { cajaBlanca, rechazo } from '../../../../test/helpers/caja-blanca';
import { RiskToolService } from './risk-tool.service';

interface Escenario {
  umbralPais: number | null;
  umbralPlantilla: number | null;
  nota: number;
  estado?: string;
}

async function clasificar(e: Escenario) {
  let clase = '';
  const evaluacion = {
    id: 'ev-1',
    organisation: 'demo',
    profileId: 'org-1',
    status: e.estado ?? 'IN_PROGRESS',
    profile: { country: 'EC' },
    template: {
      riskThreshold: e.umbralPlantilla,
      sections: [{ id: 'P1', weight: 1, indicators: [{ id: 'r1' }] }],
    },
    responses: [],
  };
  const servicio = new RiskToolService(
    {} as never,
    { findWithStructure: async () => evaluacion } as never,
    {
      findCountryThreshold: async () => e.umbralPais,
      upsertResponsesWithRisks: async (
        _id: string,
        respuestas: { class: string }[],
      ) => {
        clase = respuestas[0].class;
      },
    } as never,
    {} as never,
    { record: async () => undefined } as never,
    {} as never,
    {
      resolveExcludedSectionIds: async () => new Set(),
      resolveExcludedIndicatorIds: async () => new Set(),
    } as never,
    { emitScoreUpdated: () => undefined } as never,
  );
  await servicio.upsertResponses('demo', 'ev-1', {
    responses: [
      {
        indicatorId: 'r1',
        score: e.nota,
        observation: 'Revisado',
        riskDescription: 'Sin georreferencia',
      },
    ],
  });
  return clase;
}

const caso = (
  n: number,
  tipo: 'Camino feliz' | 'Error' | 'Límite',
  camino: string,
  titulo: string,
  escenario: Escenario,
  esperado: unknown,
) => ({
  id: `CB-09.${n}`,
  tipo,
  camino,
  caso: titulo,
  entrada: `País ${escenario.umbralPais ?? 'sin umbral'}, plantilla ${escenario.umbralPlantilla ?? 'sin umbral'}, nota ${escenario.nota}`,
  esperado,
  ejecutar: () => clasificar(escenario),
});

cajaBlanca(
  {
    codigo: 'CB-09',
    nombre: 'Umbral de riesgo del país, de la plantilla o por defecto',
    archivo: 'src/modules/risk-tool/application/risk-tool.service.ts',
    funcion: 'resolveRiskThreshold',
  },
  [
    caso(
      1,
      'Camino feliz',
      '1-2-6-7',
      'Manda el umbral del país',
      { umbralPais: 7, umbralPlantilla: 5, nota: 9 },
      'NEGLIGIBLE',
    ),
    caso(
      2,
      'Camino feliz',
      '1-3-4-6-7',
      'Sin umbral del país, usa el de la plantilla',
      { umbralPais: null, umbralPlantilla: 6, nota: 9 },
      'NEGLIGIBLE',
    ),
    caso(
      3,
      'Límite',
      '1-2-6-7',
      'Nota igual al umbral del país',
      { umbralPais: 7, umbralPlantilla: 5, nota: 7 },
      'NON_NEGLIGIBLE',
    ),
    caso(
      4,
      'Límite',
      '1-2-6-7',
      'Un punto sobre el umbral del país',
      { umbralPais: 7, umbralPlantilla: 5, nota: 8 },
      'NEGLIGIBLE',
    ),
    caso(
      5,
      'Límite',
      '1-3-4-6-7',
      'Nota igual al umbral de la plantilla',
      { umbralPais: null, umbralPlantilla: 6, nota: 6 },
      'NON_NEGLIGIBLE',
    ),
    caso(
      6,
      'Límite',
      '1-3-5-6-7',
      'Sin ningún umbral, nota igual al valor por defecto (5)',
      { umbralPais: null, umbralPlantilla: null, nota: 5 },
      'NON_NEGLIGIBLE',
    ),
    caso(
      7,
      'Límite',
      '1-3-5-6-7',
      'Sin ningún umbral, un punto sobre el valor por defecto',
      { umbralPais: null, umbralPlantilla: null, nota: 6 },
      'NEGLIGIBLE',
    ),
    caso(
      8,
      'Error',
      'No entra',
      'Evaluación completada: no llega a clasificar',
      { umbralPais: 7, umbralPlantilla: 5, nota: 9, estado: 'COMPLETED' },
      rechazo(409, 'Cannot score a completed or archived evaluation'),
    ),
  ],
);
