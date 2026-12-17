import { cajaBlanca, rechazo } from '../../../../test/helpers/caja-blanca';
import { UserManagementService } from './user-management.service';

interface Escenario {
  actorSuper?: boolean;
  pideSuper?: boolean;
  clave?: string;
  rol?: 'assessment_evaluator';
  cuenta?: {
    isSuperAdmin?: boolean;
    isActive?: boolean;
    deletedAt?: Date | null;
  };
  yaEsMiembro?: boolean;
  otrosProyectos?: number;
}

async function agregar(e: Escenario) {
  const pasos: string[] = [];
  const cuenta = e.cuenta && {
    id: 'u-2',
    isSuperAdmin: false,
    isActive: true,
    deletedAt: null,
    ...e.cuenta,
  };
  const servicio = new UserManagementService(
    {
      user: {
        findUnique: async () => cuenta ?? null,
        update: async () => void pasos.push('reactivar cuenta'),
        create: async () => {
          pasos.push('crear cuenta');
          return { id: 'u-2' };
        },
        findUniqueOrThrow: async () => ({ id: 'u-2', userRoles: [] }),
      },
      organisationMember: {
        findUnique: async () => (e.yaEsMiembro ? { id: 'm' } : null),
        count: async () => e.otrosProyectos ?? 0,
        create: async () => void pasos.push('agregar al proyecto'),
      },
    } as never,
    { assign: async () => void pasos.push('asignar rol') } as never,
    { hash: async () => 'hash' } as never,
    {} as never,
    {} as never,
  );
  await servicio.createMember(
    'demo',
    {
      email: 'Luis@Prueba.local',
      name: 'Luis',
      password: e.clave,
      roleCode: e.rol,
      isSuperAdmin: e.pideSuper,
    },
    { id: 'u-1', isSuperAdmin: Boolean(e.actorSuper) },
  );
  return pasos;
}

cajaBlanca(
  {
    codigo: 'CB-16',
    nombre: 'Agregar una persona al proyecto',
    archivo: 'src/modules/identity/application/user-management.service.ts',
    funcion: 'createMember',
  },
  [
    {
      id: 'CB-16.1',
      tipo: 'Camino feliz',
      camino: '1-3-14-15-16-17-18',
      caso: 'Correo nuevo con contraseña y rol',
      entrada: 'Cuenta nueva, rol evaluador',
      esperado: ['crear cuenta', 'agregar al proyecto', 'asignar rol'],
      ejecutar: () =>
        agregar({ clave: 'Clave-segura-1', rol: 'assessment_evaluator' }),
    },
    {
      id: 'CB-16.2',
      tipo: 'Camino feliz',
      camino: '1-3-4-6-8-10-13-15-16-18',
      caso: 'La cuenta existe y se agrega sin contraseña',
      entrada: 'Cuenta activa de otro proyecto, sin rol',
      esperado: ['reactivar cuenta', 'agregar al proyecto'],
      ejecutar: () => agregar({ cuenta: {}, otrosProyectos: 1 }),
    },
    {
      id: 'CB-16.3',
      tipo: 'Límite',
      camino: '1-3-4-6-8-10-11-13-15-16-18',
      caso: 'Cuenta desactivada que no está en ningún otro proyecto',
      entrada: 'Inactiva, 0 proyectos más',
      esperado: ['reactivar cuenta', 'agregar al proyecto'],
      ejecutar: () =>
        agregar({ cuenta: { isActive: false }, otrosProyectos: 0 }),
    },
    {
      id: 'CB-16.4',
      tipo: 'Límite',
      camino: '1-3-4-6-8-10-11-12-18',
      caso: 'Cuenta desactivada que sí está en otro proyecto',
      entrada: 'Inactiva, 1 proyecto más',
      esperado: rechazo(
        403,
        'Esta cuenta también pertenece a otro proyecto: solo un superadministrador puede cambiar su nombre, contraseña o estado',
      ),
      ejecutar: () =>
        agregar({ cuenta: { isActive: false }, otrosProyectos: 1 }),
    },
    {
      id: 'CB-16.5',
      tipo: 'Error',
      camino: '1-2-18',
      caso: 'Un administrador intenta otorgar superadministrador',
      entrada: 'Actor sin superadmin, pide superadmin',
      esperado: rechazo(
        403,
        'Solo un superadministrador puede otorgar superadmin',
      ),
      ejecutar: () => agregar({ pideSuper: true }),
    },
    {
      id: 'CB-16.6',
      tipo: 'Error',
      camino: '1-3-4-5-18',
      caso: 'La persona ya está en el proyecto',
      entrada: 'Cuenta que ya es miembro',
      esperado: rechazo(409, 'Ese correo ya pertenece a esta organización'),
      ejecutar: () => agregar({ cuenta: {}, yaEsMiembro: true }),
    },
    {
      id: 'CB-16.7',
      tipo: 'Error',
      camino: '1-3-4-6-7-18',
      caso: 'Intenta poner contraseña a una cuenta que ya existe',
      entrada: 'Cuenta existente con contraseña nueva',
      esperado: rechazo(
        409,
        'Ese correo ya tiene una cuenta; asígnalo sin contraseña y conservará la suya',
      ),
      ejecutar: () => agregar({ cuenta: {}, clave: 'Otra-clave-1' }),
    },
    {
      id: 'CB-16.8',
      tipo: 'Error',
      camino: '1-3-4-6-8-9-18',
      caso: 'Un administrador intenta tocar a un superadministrador',
      entrada: 'Cuenta de superadministrador, actor administrador',
      esperado: rechazo(
        403,
        'Solo un superadministrador puede modificar la cuenta de otro superadministrador',
      ),
      ejecutar: () => agregar({ cuenta: { isSuperAdmin: true } }),
    },
  ],
);
