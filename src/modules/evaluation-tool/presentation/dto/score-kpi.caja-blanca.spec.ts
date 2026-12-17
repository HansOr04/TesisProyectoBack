import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { cajaBlanca } from '../../../../../test/helpers/caja-blanca';
import { KpiResponseDto } from './score-kpi.dto';

async function validar(cambios: Record<string, unknown>) {
  const dto = plainToInstance(KpiResponseDto, {
    indicatorId: 'kpi-1',
    score: 7,
    observation: 'Existe manual de funciones',
    ...cambios,
  });
  const errores = await validate(dto);
  const reglas = errores
    .flatMap((e) =>
      Object.keys(e.constraints ?? {}).map((r) => `${e.property}:${r}`),
    )
    .sort();
  return reglas.length > 0 ? reglas : 'Aceptado';
}

const caso = (
  n: number,
  tipo: 'Camino feliz' | 'Error' | 'Límite',
  camino: string,
  titulo: string,
  entrada: string,
  cambios: Record<string, unknown>,
  esperado: string[] | string,
) => ({
  id: `CB-05.${n}`,
  tipo,
  camino,
  caso: titulo,
  entrada,
  esperado,
  ejecutar: () => validar(cambios),
});

cajaBlanca(
  {
    codigo: 'CB-05',
    nombre: 'Validación de la nota y la observación',
    archivo: 'src/modules/evaluation-tool/presentation/dto/score-kpi.dto.ts',
    funcion: 'KpiResponseDto',
  },
  [
    caso(
      1,
      'Camino feliz',
      '1-2-3-4-5-7-8',
      'Nota y observación correctas',
      'Nota 7 con observación',
      {},
      'Aceptado',
    ),
    caso(
      2,
      'Límite',
      '1-2-3-4-5-7-8',
      'Nota mínima',
      'Nota 1',
      { score: 1 },
      'Aceptado',
    ),
    caso(
      3,
      'Límite',
      '1-2-3-4-5-7-8',
      'Nota máxima',
      'Nota 10',
      { score: 10 },
      'Aceptado',
    ),
    caso(
      4,
      'Límite',
      '1-2-6-8',
      'Un punto bajo el mínimo',
      'Nota 0',
      { score: 0 },
      ['score:min'],
    ),
    caso(
      5,
      'Límite',
      '1-2-3-6-8',
      'Un punto sobre el máximo',
      'Nota 11',
      { score: 11 },
      ['score:max'],
    ),
    caso(
      6,
      'Límite',
      '1-2-3-4-5-7-8',
      'Observación en el máximo de 4000 caracteres',
      '4000 caracteres',
      { observation: 'a'.repeat(4000) },
      'Aceptado',
    ),
    caso(
      7,
      'Límite',
      '1-2-3-4-5-6-8',
      'Observación con un carácter de más',
      '4001 caracteres',
      { observation: 'a'.repeat(4001) },
      ['observation:maxLength'],
    ),
    caso(
      8,
      'Error',
      '1-6-8',
      'Nota con decimales',
      'Nota 5,5',
      { score: 5.5 },
      ['score:isInt'],
    ),
    caso(
      9,
      'Error',
      '1-6-8',
      'Nota escrita como texto',
      'Nota "8"',
      { score: '8' },
      ['score:isInt', 'score:max', 'score:min'],
    ),
    caso(
      10,
      'Error',
      '1-2-3-4-6-8',
      'Observación vacía',
      'Observación ""',
      { observation: '' },
      ['observation:isNotEmpty'],
    ),
  ],
);
