import { cajaBlanca } from '../../../../test/helpers/caja-blanca';
import { measureStatusFor } from './indicator-measure-tool.service';

const caso = (
  n: number,
  tipo: 'Camino feliz' | 'Error' | 'Límite',
  camino: string,
  titulo: string,
  avance: number,
  esperado: string,
) => ({
  id: `CB-04.${n}`,
  tipo,
  camino,
  caso: titulo,
  entrada: `Avance ${avance} %`,
  esperado,
  ejecutar: () => measureStatusFor(avance),
});

cajaBlanca(
  {
    codigo: 'CB-04',
    nombre: 'Estado de una medida según su avance',
    archivo:
      'src/modules/evaluation-tool/application/indicator-measure-tool.service.ts',
    funcion: 'measureStatusFor',
  },
  [
    caso(1, 'Camino feliz', '1-3-4-6', 'A medio camino', 50, 'IN_PROGRESS'),
    caso(2, 'Límite', '1-3-5-6', 'Sin empezar', 0, 'PENDING'),
    caso(3, 'Límite', '1-3-4-6', 'Primer punto de avance', 1, 'IN_PROGRESS'),
    caso(
      4,
      'Límite',
      '1-3-4-6',
      'Un punto antes de terminar',
      99,
      'IN_PROGRESS',
    ),
    caso(5, 'Límite', '1-2-6', 'Terminada', 100, 'DONE'),
    caso(
      6,
      'Error',
      '1-3-5-6',
      'Avance negativo: no cuenta como iniciada',
      -1,
      'PENDING',
    ),
    caso(
      7,
      'Error',
      '1-2-6',
      'Avance por encima de 100: no pasa de terminada',
      101,
      'DONE',
    ),
  ],
);
