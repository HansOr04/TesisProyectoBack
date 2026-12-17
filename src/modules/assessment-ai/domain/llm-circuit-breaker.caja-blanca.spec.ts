import { cajaBlanca } from '../../../../test/helpers/caja-blanca';
import { LlmCircuitBreaker } from './llm-circuit-breaker';

const CINCO_MINUTOS = 5 * 60 * 1000;

function probar(
  pasos: (c: LlmCircuitBreaker, avanzar: (ms: number) => void) => unknown,
) {
  let ahora = 1_000_000;
  const reloj = jest.spyOn(Date, 'now').mockImplementation(() => ahora);
  try {
    return pasos(new LlmCircuitBreaker(), (ms) => {
      ahora += ms;
    });
  } finally {
    reloj.mockRestore();
  }
}

const fallar = (c: LlmCircuitBreaker, veces: number, clave = 'gemini') =>
  Array.from({ length: veces }).forEach(() => c.recordFailure(clave));

cajaBlanca(
  {
    codigo: 'CB-14',
    nombre: 'Cortacircuitos del servicio de IA',
    archivo: 'src/modules/assessment-ai/domain/llm-circuit-breaker.ts',
    funcion: 'isOpen, recordFailure',
  },
  [
    {
      id: 'CB-14.1',
      tipo: 'Camino feliz',
      camino: '1-2-6',
      caso: 'Sin fallas, deja pasar las llamadas',
      entrada: '0 fallas',
      esperado: 'cerrado',
      ejecutar: () =>
        probar((c) => (c.isOpen('gemini') ? 'abierto' : 'cerrado')),
    },
    {
      id: 'CB-14.2',
      tipo: 'Camino feliz',
      camino: '1-2-6',
      caso: 'Una respuesta correcta reinicia la cuenta',
      entrada: '4 fallas, 1 éxito, 4 fallas',
      esperado: 'cerrado',
      ejecutar: () =>
        probar((c) => {
          fallar(c, 4);
          c.recordSuccess('gemini');
          fallar(c, 4);
          return c.isOpen('gemini') ? 'abierto' : 'cerrado';
        }),
    },
    {
      id: 'CB-14.3',
      tipo: 'Límite',
      camino: '1-2-6',
      caso: 'Cuatro fallas seguidas: todavía no corta',
      entrada: '4 fallas',
      esperado: 'cerrado',
      ejecutar: () =>
        probar((c) => {
          fallar(c, 4);
          return c.isOpen('gemini') ? 'abierto' : 'cerrado';
        }),
    },
    {
      id: 'CB-14.4',
      tipo: 'Error',
      camino: '1-3-5-6',
      caso: 'La quinta falla seguida corta las llamadas',
      entrada: '5 fallas',
      esperado: 'abierto',
      ejecutar: () =>
        probar((c) => {
          fallar(c, 5);
          return c.isOpen('gemini') ? 'abierto' : 'cerrado';
        }),
    },
    {
      id: 'CB-14.5',
      tipo: 'Límite',
      camino: '1-3-5-6',
      caso: 'Un milisegundo antes de los cinco minutos sigue cortado',
      entrada: '5 fallas y 299 999 ms',
      esperado: 'abierto',
      ejecutar: () =>
        probar((c, avanzar) => {
          fallar(c, 5);
          avanzar(CINCO_MINUTOS - 1);
          return c.isOpen('gemini') ? 'abierto' : 'cerrado';
        }),
    },
    {
      id: 'CB-14.6',
      tipo: 'Límite',
      camino: '1-3-4-6',
      caso: 'A los cinco minutos exactos vuelve a probar',
      entrada: '5 fallas y 300 000 ms',
      esperado: 'cerrado',
      ejecutar: () =>
        probar((c, avanzar) => {
          fallar(c, 5);
          avanzar(CINCO_MINUTOS);
          return c.isOpen('gemini') ? 'abierto' : 'cerrado';
        }),
    },
    {
      id: 'CB-14.7',
      tipo: 'Error',
      camino: '1-2-6',
      caso: 'La falla de un proveedor no corta al otro',
      entrada: '5 fallas de gemini; se consulta nvidia',
      esperado: 'cerrado',
      ejecutar: () =>
        probar((c) => {
          fallar(c, 5);
          return c.isOpen('nvidia') ? 'abierto' : 'cerrado';
        }),
    },
  ],
);
