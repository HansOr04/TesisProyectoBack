import { cajaBlanca } from '../../../../test/helpers/caja-blanca';
import { OrganizationalStrategy, RiskStrategy } from './scoring.engine';

const motor = new OrganizationalStrategy();
const riesgo = new RiskStrategy();

const seccion = (pares: [peso: number, nota: number][], weight = 1) => ({
  sectionId: 's',
  weight,
  indicators: pares.map(([peso, score]) => ({ weight: peso, score })),
});

cajaBlanca(
  {
    codigo: 'CB-01',
    nombre: 'Promedio ponderado de sección y global',
    archivo: 'src/modules/assessment-core/domain/scoring.engine.ts',
    funcion: 'weightedAverage',
  },
  [
    {
      id: 'CB-01.1',
      tipo: 'Camino feliz',
      camino: '1-2-4-5',
      caso: 'Pondera cada nota por su peso',
      entrada: 'Pesos 1, 1 y 2; notas 4, 6 y 8',
      esperado: 6.5,
      ejecutar: () =>
        motor.sectionAverage(
          seccion([
            [1, 4],
            [1, 6],
            [2, 8],
          ]),
        ),
    },
    {
      id: 'CB-01.2',
      tipo: 'Camino feliz',
      camino: '1-2-4-5',
      caso: 'El global pondera las secciones por su peso',
      entrada: 'Secciones con promedio 6,50 y 8,00, peso 1 cada una',
      esperado: 7.25,
      ejecutar: () =>
        motor.globalScore([
          seccion([
            [1, 4],
            [1, 6],
            [2, 8],
          ]),
          seccion([[1, 8]]),
        ]),
    },
    {
      id: 'CB-01.3',
      tipo: 'Límite',
      camino: '1-2-4-5',
      caso: 'Todas las notas en el máximo',
      entrada: 'Tres notas de 10',
      esperado: 10,
      ejecutar: () =>
        motor.sectionAverage(
          seccion([
            [1, 10],
            [1, 10],
            [2, 10],
          ]),
        ),
    },
    {
      id: 'CB-01.4',
      tipo: 'Límite',
      camino: '1-2-4-5',
      caso: 'Todas las notas en el mínimo',
      entrada: 'Tres notas de 1',
      esperado: 1,
      ejecutar: () =>
        motor.sectionAverage(
          seccion([
            [1, 1],
            [1, 1],
            [2, 1],
          ]),
        ),
    },
    {
      id: 'CB-01.5',
      tipo: 'Límite',
      camino: '1-2-4-5',
      caso: 'Redondea a dos decimales hacia arriba en la mitad exacta',
      entrada: 'Ocho notas de peso 1 que suman 49 (6,125)',
      esperado: 6.13,
      ejecutar: () =>
        motor.sectionAverage(
          seccion([6, 6, 6, 6, 6, 6, 6, 7].map((n) => [1, n])),
        ),
    },
    {
      id: 'CB-01.6',
      tipo: 'Límite',
      camino: '1-2-3-5',
      caso: 'Sección sin ningún indicador',
      entrada: 'Lista vacía',
      esperado: 0,
      ejecutar: () => motor.sectionAverage(seccion([])),
    },
    {
      id: 'CB-01.7',
      tipo: 'Error',
      camino: '1-2-3-5',
      caso: 'Pesos en cero: no divide entre cero',
      entrada: 'Dos indicadores de peso 0 con notas 8 y 9',
      esperado: 0,
      ejecutar: () =>
        motor.sectionAverage(
          seccion([
            [0, 8],
            [0, 9],
          ]),
        ),
    },
  ],
);

cajaBlanca(
  {
    codigo: 'CB-02',
    nombre: 'Indicador crítico y clasificación del riesgo',
    archivo: 'src/modules/assessment-core/domain/scoring.engine.ts',
    funcion: 'isCritical, classifyRisk',
  },
  [
    {
      id: 'CB-02.1',
      tipo: 'Camino feliz',
      camino: '1-2-4',
      caso: 'Nota por encima del umbral: riesgo despreciable',
      entrada: 'Nota 9, umbral 5',
      esperado: { crítico: false, riesgo: 'NEGLIGIBLE' },
      ejecutar: () => ({
        crítico: riesgo.isCritical(9),
        riesgo: riesgo.classifyRisk(9, 5),
      }),
    },
    {
      id: 'CB-02.2',
      tipo: 'Camino feliz',
      camino: '1-3-4',
      caso: 'Nota baja: crítico y riesgo no despreciable',
      entrada: 'Nota 2, umbral 5',
      esperado: { crítico: true, riesgo: 'NON_NEGLIGIBLE' },
      ejecutar: () => ({
        crítico: riesgo.isCritical(2),
        riesgo: riesgo.classifyRisk(2, 5),
      }),
    },
    {
      id: 'CB-02.3',
      tipo: 'Límite',
      camino: '1-3-4',
      caso: 'Nota igual al umbral: sigue siendo crítico',
      entrada: 'Nota 5, umbral 5',
      esperado: { crítico: true, riesgo: 'NON_NEGLIGIBLE' },
      ejecutar: () => ({
        crítico: riesgo.isCritical(5),
        riesgo: riesgo.classifyRisk(5, 5),
      }),
    },
    {
      id: 'CB-02.4',
      tipo: 'Límite',
      camino: '1-2-4',
      caso: 'Un punto por encima del umbral: deja de ser crítico',
      entrada: 'Nota 6, umbral 5',
      esperado: { crítico: false, riesgo: 'NEGLIGIBLE' },
      ejecutar: () => ({
        crítico: riesgo.isCritical(6),
        riesgo: riesgo.classifyRisk(6, 5),
      }),
    },
    {
      id: 'CB-02.5',
      tipo: 'Límite',
      camino: '1-3-4',
      caso: 'Umbral máximo: ni la nota 10 es despreciable',
      entrada: 'Nota 10, umbral 10',
      esperado: 'NON_NEGLIGIBLE',
      ejecutar: () => riesgo.classifyRisk(10, 10),
    },
  ],
);
