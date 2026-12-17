import { cajaBlanca, rechazo } from '../../../../test/helpers/caja-blanca';
import { AuthService } from './auth.service';
import { AuthorizationService } from './authorization.service';
import {
  RefreshTokenService,
  ROTATION_GRACE_MS,
} from './refresh-token.service';

const CUENTA = {
  id: 'u-1',
  email: 'ana@prueba.local',
  name: 'Ana',
  isSuperAdmin: false,
  isActive: true,
  deletedAt: null,
  passwordHash: 'hash:correcta',
  memberships: [{ organisationId: 'demo' }],
};

function acceso(cuenta: Partial<typeof CUENTA> | null) {
  const comparaciones: string[] = [];
  let hashes = 0;
  const servicio = new AuthService(
    {
      user: {
        findUnique: async ({ where }: { where: { email: string } }) =>
          cuenta && where.email === CUENTA.email
            ? { ...CUENTA, ...cuenta }
            : null,
      },
    } as never,
    {
      hash: async () => {
        hashes += 1;
        return 'hash:señuelo';
      },
      compare: async (clave: string, hash: string) => {
        comparaciones.push(hash === 'hash:señuelo' ? 'señuelo' : 'cuenta');
        return hash === `hash:${clave}`;
      },
    } as never,
    { sign: async () => 'token-acceso' } as never,
    {} as never,
    {
      issue: async () => ({
        token: 'token-renovacion',
        expiresAt: new Date(0),
      }),
    } as never,
  );
  return { servicio, comparaciones, hashes: () => hashes };
}

async function entrar(
  cuenta: Partial<typeof CUENTA> | null,
  correo = CUENTA.email,
  clave = 'correcta',
) {
  const { servicio } = acceso(cuenta);
  const sesion = await servicio.loginWithPassword(correo, clave);
  return { usuario: sesion.user.id, proyectos: sesion.user.organisations };
}

const SESION = { usuario: 'u-1', proyectos: ['demo'] };
const INVALIDAS = rechazo(401, 'Credenciales inválidas');

cajaBlanca(
  {
    codigo: 'CB-10',
    nombre: 'Inicio de sesión con contraseña',
    archivo: 'src/modules/identity/application/auth.service.ts',
    funcion: 'loginWithPassword',
  },
  [
    {
      id: 'CB-10.1',
      tipo: 'Camino feliz',
      camino: '1-2-3-4-6-8-9',
      caso: 'Correo y contraseña correctos',
      entrada: 'ana@prueba.local con su contraseña',
      esperado: SESION,
      ejecutar: () => entrar({}),
    },
    {
      id: 'CB-10.2',
      tipo: 'Camino feliz',
      camino: '1-2-3-4-6-8-9',
      caso: 'El correo se acepta en mayúsculas',
      entrada: 'ANA@PRUEBA.LOCAL',
      esperado: SESION,
      ejecutar: () => entrar({}, 'ANA@PRUEBA.LOCAL'),
    },
    {
      id: 'CB-10.3',
      tipo: 'Error',
      camino: '1-2-3-4-6-7-9',
      caso: 'Contraseña equivocada',
      entrada: 'Contraseña «otra»',
      esperado: INVALIDAS,
      ejecutar: () => entrar({}, CUENTA.email, 'otra'),
    },
    {
      id: 'CB-10.4',
      tipo: 'Error',
      camino: '1-5-9',
      caso: 'El correo no tiene cuenta',
      entrada: 'nadie@prueba.local',
      esperado: INVALIDAS,
      ejecutar: () => entrar({}, 'nadie@prueba.local'),
    },
    {
      id: 'CB-10.5',
      tipo: 'Error',
      camino: '1-2-5-9',
      caso: 'Cuenta desactivada con la contraseña correcta',
      entrada: 'isActive = false',
      esperado: INVALIDAS,
      ejecutar: () => entrar({ isActive: false }),
    },
    {
      id: 'CB-10.6',
      tipo: 'Error',
      camino: '1-2-3-5-9',
      caso: 'Cuenta eliminada con la contraseña correcta',
      entrada: 'deletedAt con fecha',
      esperado: INVALIDAS,
      ejecutar: () => entrar({ deletedAt: new Date() as never }),
    },
    {
      id: 'CB-10.7',
      tipo: 'Error',
      camino: '1-2-3-4-5-9',
      caso: 'Cuenta que solo entra con Google',
      entrada: 'passwordHash = null',
      esperado: INVALIDAS,
      ejecutar: () => entrar({ passwordHash: null as never }),
    },
    {
      id: 'CB-10.8',
      tipo: 'Límite',
      camino: '1-5-9',
      caso: 'Dos correos inexistentes: compara contra un señuelo y lo reutiliza',
      entrada: 'Dos intentos seguidos sin cuenta',
      esperado: { comparaciones: ['señuelo', 'señuelo'], señuelosCreados: 1 },
      ejecutar: async () => {
        const { servicio, comparaciones, hashes } = acceso(null);
        await servicio.loginWithPassword('a@x.ec', 'x').catch(() => undefined);
        await servicio.loginWithPassword('b@x.ec', 'x').catch(() => undefined);
        return { comparaciones, señuelosCreados: hashes() };
      },
    },
  ],
);

const AHORA = new Date('2026-12-15T15:00:00.000Z').getTime();

interface TokenGuardado {
  existe?: boolean;
  venceEn?: number;
  rotadoHace?: number;
  ganaLaCarrera?: boolean;
  otrosActivos?: number;
}

async function rotar(t: TokenGuardado) {
  const reloj = jest.spyOn(Date, 'now').mockReturnValue(AHORA);
  const familiasRevocadas: string[] = [];
  const emitidosEn: string[] = [];
  const refreshToken = {
    findUnique: async () =>
      t.existe === false
        ? null
        : {
            id: 't-1',
            userId: 'u-1',
            familyId: 'familia-1',
            expiresAt: new Date(AHORA + (t.venceEn ?? 60_000)),
            revokedAt:
              t.rotadoHace === undefined
                ? null
                : new Date(AHORA - t.rotadoHace),
          },
    updateMany: async ({ where }: { where: { familyId?: string } }) => {
      if (where.familyId) familiasRevocadas.push(where.familyId);
      return { count: t.ganaLaCarrera === false ? 0 : 1 };
    },
    count: async () => t.otrosActivos ?? 0,
    create: async ({ data }: { data: { familyId: string } }) =>
      void emitidosEn.push(data.familyId),
  };
  const servicio = new RefreshTokenService(
    {
      refreshToken,
      $transaction: async (f: (tx: unknown) => unknown) => f({ refreshToken }),
    } as never,
    { get: () => 7 } as never,
  );
  try {
    const { userId } = await servicio.rotate('token-del-navegador');
    return { usuario: userId, emitidosEn, familiasRevocadas };
  } catch (e) {
    const error = e as { getStatus: () => number; message: string };
    return {
      ...rechazo(error.getStatus(), error.message),
      familiasRevocadas,
    };
  } finally {
    reloj.mockRestore();
  }
}

const RENOVADA = {
  usuario: 'u-1',
  emitidosEn: ['familia-1'],
  familiasRevocadas: [],
};
const REUTILIZADO = {
  error: 401,
  mensaje: 'Sesión inválida',
  familiasRevocadas: ['familia-1'],
};

cajaBlanca(
  {
    codigo: 'CB-11',
    nombre: 'Rotación del token de renovación',
    archivo: 'src/modules/identity/application/refresh-token.service.ts',
    funcion: 'rotate',
  },
  [
    {
      id: 'CB-11.1',
      tipo: 'Camino feliz',
      camino: '1-3-5-6-7-12',
      caso: 'Token vigente y sin usar: emite otro de la misma familia',
      entrada: 'Vence en 60 s, sin rotar',
      esperado: RENOVADA,
      ejecutar: () => rotar({}),
    },
    {
      id: 'CB-11.2',
      tipo: 'Camino feliz',
      camino: '1-3-5-8-9-11-12',
      caso: 'Dos pestañas a la vez: la segunda también renueva',
      entrada: 'Rotado hace 2 s, con otro token activo',
      esperado: RENOVADA,
      ejecutar: () => rotar({ rotadoHace: 2_000, otrosActivos: 1 }),
    },
    {
      id: 'CB-11.3',
      tipo: 'Camino feliz',
      camino: '1-3-5-6-8-9-11-12',
      caso: 'Pierde la carrera dentro de la transacción',
      entrada: 'Sin rotar al leer, rotado al actualizar',
      esperado: RENOVADA,
      ejecutar: () => rotar({ ganaLaCarrera: false, otrosActivos: 1 }),
    },
    {
      id: 'CB-11.4',
      tipo: 'Límite',
      camino: '1-3-4-12',
      caso: 'Vence en este mismo instante',
      entrada: 'Vence en 0 ms',
      esperado: {
        error: 401,
        mensaje: 'Sesión expirada',
        familiasRevocadas: [],
      },
      ejecutar: () => rotar({ venceEn: 0 }),
    },
    {
      id: 'CB-11.5',
      tipo: 'Límite',
      camino: '1-3-5-6-7-12',
      caso: 'Le queda un milisegundo de vida',
      entrada: 'Vence en 1 ms',
      esperado: RENOVADA,
      ejecutar: () => rotar({ venceEn: 1 }),
    },
    {
      id: 'CB-11.6',
      tipo: 'Límite',
      camino: '1-3-5-8-9-11-12',
      caso: 'Reutilizado justo al final del margen de 30 s',
      entrada: 'Rotado hace 30 000 ms, con otro token activo',
      esperado: RENOVADA,
      ejecutar: () => rotar({ rotadoHace: ROTATION_GRACE_MS, otrosActivos: 1 }),
    },
    {
      id: 'CB-11.7',
      tipo: 'Límite',
      camino: '1-3-5-8-10-12',
      caso: 'Un milisegundo después del margen: revoca toda la familia',
      entrada: 'Rotado hace 30 001 ms, con otro token activo',
      esperado: REUTILIZADO,
      ejecutar: () =>
        rotar({ rotadoHace: ROTATION_GRACE_MS + 1, otrosActivos: 1 }),
    },
    {
      id: 'CB-11.8',
      tipo: 'Error',
      camino: '1-3-5-8-9-10-12',
      caso: 'Reutilizado después de cerrar la sesión',
      entrada: 'Rotado hace 2 s, sin ningún token activo',
      esperado: REUTILIZADO,
      ejecutar: () => rotar({ rotadoHace: 2_000, otrosActivos: 0 }),
    },
    {
      id: 'CB-11.9',
      tipo: 'Error',
      camino: '1-2-12',
      caso: 'Token desconocido',
      entrada: 'No está en la base',
      esperado: {
        error: 401,
        mensaje: 'Sesión inválida',
        familiasRevocadas: [],
      },
      ejecutar: () => rotar({ existe: false }),
    },
  ],
);

async function puede(permisos: string[], accion: string, superadmin = false) {
  let consultas = 0;
  const servicio = new AuthorizationService({
    authUserRole: {
      findMany: async () => {
        consultas += 1;
        return permisos.length === 0
          ? []
          : [
              {
                id: 'r-1',
                organisation: 'demo',
                userId: 'u-1',
                role: {
                  id: 'rol',
                  code: 'rol',
                  name: 'Rol',
                  permissions: permisos.map((p) => {
                    const [module, code] = p.split(':');
                    return { permission: { code, module: { code: module } } };
                  }),
                },
              },
            ];
      },
    },
  } as never);
  const r = await servicio.canPerformAction(
    'demo',
    'u-1',
    'risk-tool',
    accion,
    superadmin,
  );
  return { permitido: r.allowed, motivo: r.reason, consultas };
}

cajaBlanca(
  {
    codigo: 'CB-12',
    nombre: 'Permiso para ejecutar una acción',
    archivo: 'src/modules/identity/application/authorization.service.ts',
    funcion: 'canPerformAction',
  },
  [
    {
      id: 'CB-12.1',
      tipo: 'Camino feliz',
      camino: '1-3-4-5-9',
      caso: 'El rol tiene el permiso exacto',
      entrada: 'Permiso risk-tool:write; acción write',
      esperado: { permitido: true, motivo: undefined, consultas: 1 },
      ejecutar: () => puede(['risk-tool:write'], 'write'),
    },
    {
      id: 'CB-12.2',
      tipo: 'Camino feliz',
      camino: '1-3-4-6-7-9',
      caso: 'Administrar el módulo incluye las demás acciones',
      entrada: 'Permiso risk-tool:admin; acción delete',
      esperado: {
        permitido: true,
        motivo: 'Module admin access',
        consultas: 1,
      },
      ejecutar: () => puede(['risk-tool:admin'], 'delete'),
    },
    {
      id: 'CB-12.3',
      tipo: 'Camino feliz',
      camino: '1-2-9',
      caso: 'El superadministrador pasa sin consultar roles',
      entrada: 'Superadministrador sin roles; acción delete',
      esperado: {
        permitido: true,
        motivo: 'Super admin access',
        consultas: 0,
      },
      ejecutar: () => puede([], 'delete', true),
    },
    {
      id: 'CB-12.4',
      tipo: 'Error',
      camino: '1-3-4-6-8-9',
      caso: 'Tiene leer, pero intenta borrar',
      entrada: 'Permiso risk-tool:read; acción delete',
      esperado: { permitido: false, motivo: 'Permission denied', consultas: 1 },
      ejecutar: () => puede(['risk-tool:read'], 'delete'),
    },
    {
      id: 'CB-12.5',
      tipo: 'Error',
      camino: '1-3-4-6-8-9',
      caso: 'Administra otro módulo, no este',
      entrada: 'Permiso capacity-tool:admin; acción read',
      esperado: { permitido: false, motivo: 'Permission denied', consultas: 1 },
      ejecutar: () => puede(['capacity-tool:admin'], 'read'),
    },
    {
      id: 'CB-12.6',
      tipo: 'Límite',
      camino: '1-3-4-6-8-9',
      caso: 'Miembro del proyecto sin ningún rol',
      entrada: 'Cero permisos; acción read',
      esperado: { permitido: false, motivo: 'Permission denied', consultas: 1 },
      ejecutar: () => puede([], 'read'),
    },
  ],
);
