import { cajaBlanca } from '../../../../test/helpers/caja-blanca';
import { AssessmentAccessScopeService } from './assessment-access-scope.service';

const alcance = (
  roles: { code: string; customPermissions?: unknown }[],
  superadmin = false,
) =>
  new AssessmentAccessScopeService({
    authUserRole: {
      findMany: async () =>
        roles.map((r) => ({
          role: { code: r.code },
          customPermissions: r.customPermissions ?? null,
        })),
    },
  } as never).resolveProfileScope('demo', 'u-1', superadmin);

cajaBlanca(
  {
    codigo: 'CB-13',
    nombre: 'Organizaciones que ve cada rol',
    archivo:
      'src/modules/assessment-core/application/assessment-access-scope.service.ts',
    funcion: 'resolveProfileScope',
  },
  [
    {
      id: 'CB-13.1',
      tipo: 'Camino feliz',
      camino: '1-2-9',
      caso: 'El superadministrador ve todas',
      entrada: 'Superadministrador',
      esperado: {},
      ejecutar: () => alcance([], true),
    },
    {
      id: 'CB-13.2',
      tipo: 'Camino feliz',
      camino: '1-3-2-9',
      caso: 'El administrador del proyecto ve todas',
      entrada: 'Rol administrador',
      esperado: {},
      ejecutar: () => alcance([{ code: 'assessment_admin' }]),
    },
    {
      id: 'CB-13.3',
      tipo: 'Camino feliz',
      camino: '1-3-4-5-9',
      caso: 'El evaluador ve solo las asignadas',
      entrada: 'Rol evaluador',
      esperado: { evaluatorId: 'u-1' },
      ejecutar: () => alcance([{ code: 'assessment_evaluator' }]),
    },
    {
      id: 'CB-13.4',
      tipo: 'Camino feliz',
      camino: '1-3-4-6-7-8-9',
      caso: 'El visualizador ve las habilitadas',
      entrada: 'Rol visualizador con org-1 y org-2',
      esperado: { AND: [{ id: { in: ['org-1', 'org-2'] } }] },
      ejecutar: () =>
        alcance([
          {
            code: 'assessment_viewer',
            customPermissions: { profileIds: ['org-1', 'org-2'] },
          },
        ]),
    },
    {
      id: 'CB-13.5',
      tipo: 'Camino feliz',
      camino: '1-3-4-6-7-2-9',
      caso: 'El visualizador con todas habilitadas ve todas',
      entrada: 'Rol visualizador con «todas»',
      esperado: {},
      ejecutar: () =>
        alcance([
          {
            code: 'assessment_viewer',
            customPermissions: { allProfiles: true },
          },
        ]),
    },
    {
      id: 'CB-13.6',
      tipo: 'Límite',
      camino: '1-3-4-6-7-8-9',
      caso: 'Visualizador sin ninguna organización habilitada: no ve nada',
      entrada: 'Rol visualizador con permisos vacíos',
      esperado: { AND: [{ id: { in: [] } }] },
      ejecutar: () => alcance([{ code: 'assessment_viewer' }]),
    },
    {
      id: 'CB-13.7',
      tipo: 'Límite',
      camino: '1-3-2-9',
      caso: 'Con dos roles manda el de mayor alcance',
      entrada: 'Visualizador y administrador',
      esperado: {},
      ejecutar: () =>
        alcance([{ code: 'assessment_viewer' }, { code: 'assessment_admin' }]),
    },
    {
      id: 'CB-13.8',
      tipo: 'Error',
      camino: '1-3-4-6-5-9',
      caso: 'Sin rol de evaluación: queda en el alcance más estrecho',
      entrada: 'Cero roles',
      esperado: { evaluatorId: 'u-1' },
      ejecutar: () => alcance([]),
    },
  ],
);
