# Pipeline

Las pruebas, sus resultados y el catálogo de cada caso están en [pruebas](pruebas/index.md).

```mermaid
flowchart LR
  C[cambios] --> E[estilo y comentarios]
  C --> T[tipos]
  C --> U[unitarias y cobertura] --> S[sonar]
  C --> M[migraciones]
  C --> I[integración]
  C --> X[mutación]
  C --> B[compilación]
  V[convención] --> G[Estilo, tipos y pruebas]
  Q[seguridad] --> G
  E --> G
  T --> G
  U --> G
  M --> G
  I --> G
  X --> G
  B --> G
```

| Workflow | Cuándo | Qué hace |
|---|---|---|
| `ci.yml` | Pull request y push a `develop` y `main` | Todas las etapas. La última es la que exige la protección de ramas |
| `codeql.yml` | Pull request, push y semanal | Análisis de código |
| `despliegue.yml` | Al terminar el CI de `main` | Espera a Heroku y verifica salud, acceso y CORS |
| `documentacion.yml` | Al cambiar la documentación | Compila el sitio y, si está activado, lo publica |
| `vigilancia.yml` | Cada 15 minutos | Comprueba producción y abre un aviso si falla |

- **cambios** salta las pruebas si solo cambió documentación.
- **convención**: título y commits con Conventional Commits.
- **seguridad**: falla si se agregan vulnerabilidades altas o críticas.
- **migraciones**: se aplican desde cero y deben coincidir con el esquema.
- **sonar**: se activa con `SONAR_ORGANIZATION` y `SONAR_TOKEN`.
- Un push nuevo cancela el CI anterior del pull request, pero nunca el de `develop` o
  `main`.
- El último trabajo acepta etapas omitidas, no fallidas ni canceladas.

Las pruebas no usan secretos: generan su clave y levantan su propia base.
