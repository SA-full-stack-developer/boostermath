---
tags:
  - boostermath
  - harness
  - rsc
  - claude-code
  - modelos
  - mcp
estado: referencia
actualizado: 2026-12-08
fuente: ericrisco/rsc-harness + docs de Claude Code
---

# RSC Harness — Análisis y uso en BoosterMath

> [!info] Resumen
> RSC Harness es un **arnés de agentes** (skills, agentes, comandos, SDD, hooks y memoria) que se instala en el proyecto. En BoosterMath el target oficial es **Claude Code**. OpenCode no es el harness: se usa solo como terminal auxiliar de documentación, revisión y git (ADR-028).

Documento principal: [Documentación](documentacion.md) · Constitución: [Constitución](../sdd/constitution.md) · Arquitectura: [Arquitectura](arquitectura.md) · SEO: [SEO y GEO](seo-geo.md).

## 1. Qué es y qué aporta

| Elemento | Qué aporta | ¿Nos sirve? |
| --- | --- | --- |
| Harness | Estructura de trabajo para el agente | Sí |
| Skills | Procedimientos reutilizables | Sí, adaptar |
| Agentes | Roles especializados | Sí, adaptar |
| Comandos | Acciones invocables | Sí |
| SDD / ASDD | Spec → plan → tareas → implementar → verificar | Sí, columna vertebral |
| FTD | Flujo de tareas | Sí |
| Hooks / guards | Reglas que se aplican de verdad | Sí, exclusivo de Claude Code |
| Memoria de sesión | Contexto entre sesiones | Sí |
| Worktrees | Trabajo aislado por rama | Sí |
| Review ledger / escapes | Registro de revisiones y fallos | Sí |
| Model routing | Asignación por capacidad | Sí, configurar |
| Constitución | Reglas del proyecto | Sí, la nuestra manda |

Datos del harness (verificados en el manifiesto 4.2.3):

- Repo: `ericrisco/rsc-harness`, licencia MIT.
- Instalación: `npx @ericrisco/rsc@latest onboard`.
- 19 asistentes soportados; el oficial aquí es **Claude Code**.
- Catálogo 4.2.3: 273 skills, 34 agentes y 53 comandos.
- Instalado en BoosterMath: 46 skills (43 de RSC y 3 externas), 6 agentes y 8 comandos (6 de RSC y 2 propios); hooks y memoria activos.
- En Claude Code crea `.claude/skills/`, `.claude/agents/`, `.claude/commands/` y `.claude/settings.json` con hooks.
- Las skills reales viven una vez en `.rsc/skills/`; cada asistente enlaza a ellas.
- Los hooks y guards duros solo se ejecutan en Claude Code. En otros asistentes las reglas viajan por skills, `AGENTS.md` y memoria, pero no hay bloqueo automático.

## 2. Estructura SDD que usa

```text
02-DOCS/
  wiki/
    sdd/
      config.yaml          # configuración, modelos, rutas
      constitution.md      # constitución del proyecto
      decisions.md         # decisiones (ADR)
      specs/<slug>.md      # especificaciones
      plans/<slug>.md      # planes técnicos
      progress/            # avance
      reviews/             # revisiones y escapes
    ftd/                   # flujo de tareas
    product/               # documentación de producto (nuestra)
  raw/                     # material de entrada
  inbox/                   # material pendiente de ingerir
  attachments/             # adjuntos
01-TOOLS/                  # herramientas y notas de entorno
.rsc/skills/               # skills del harness
.claude/                   # integración con Claude Code
.rsc.json                  # configuración del harness en el repo
```

> [!note] Regla de fuente
> El repo es la fuente principal (`02-DOCS/`). El vault de Obsidian es espejo secundario. `02-DOCS/` se puede abrir como vault de Obsidian.

## 3. Comandos y flujo

Flujo canónico:

```text
specify → clarify → plan → tasks → analyze → implement → verify → review → ship
```

| Fase | Objetivo | Salida |
| --- | --- | --- |
| `specify` | Qué y por qué, requisitos EARS | `specs/<slug>.md` |
| `clarify` | Resolver ambigüedades | Spec actualizada |
| `plan` | Cómo, decisiones técnicas, riesgos | `plans/<slug>.md` |
| `tasks` | Tareas ordenadas y verificables | Lista de tareas |
| `analyze` | Consistencia spec/plan/código | Informe |
| `implement` | Código + tests | PR |
| `verify` | Criterios de aceptación | Evidencia |
| `review` | Revisión adversarial | `reviews/` |
| `ship` | Entrega/despliegue | Release |

Comandos propios: `/estado` y `/nueva-tarea`. Lista completa en [Comandos y skills](../harness/comandos.md).

Comandos de apoyo instalados: `/debug`, `/security-audit`, `/simplify-code`, `/rsc-ship`, `/learn`, `/save-session`, `/resume-session`. No existen `/refactor-clean`, `/test-coverage` ni `/update-docs`; para documentar se usa `/documentar` desde OpenCode.

> [!warning] `/ship` en Claude Code
> Claude Code ya tiene un `/ship` propio. RSC instala su procedimiento como **`/rsc-ship`** para evitar el conflicto.

## 4. Qué falta para BoosterMath

RSC trae el **cómo trabajar**, no el **qué construir**. Hay que crear:

1. **Constitución concreta** → [Constitución](../sdd/constitution.md) (aprobada) y `02-DOCS/wiki/sdd/constitution.md`.
2. **`AGENTS.md` / `CLAUDE.md`** con reglas Angular 22, PrimeNG, i18n, datos, rutas y SEO.
3. **Skills de dominio**:
   - `add-product-feature`
   - `add-finding`
   - `price-rule-change`
   - `data-migration`
   - `add-json-catalog`
   - `i18n-audit`
   - `seo-audit`
   - `reuse-audit` (adaptada)
   - `pwa-release`
4. **Agentes de dominio**:
   - `angular-reviewer`
   - `angular-build-resolver`
   - `seo-geo-reviewer`
   - `data-migration-reviewer`
   - `a11y-reviewer`
5. **Comandos de dominio**:
   - `/new-feature`
   - `/new-shared`
   - `/i18n-audit`
   - `/seo-audit`
   - `/data-migrate`
   - `/price-rule`
6. **MCPs configurados** (ver §8).
7. **Política de modelos** (ver §6).
8. **CI/seguridad**: `gitleaks`, secret scanning, lint, build, tests.
9. **Spec inicial de migración** (fase 1).
10. **Mapeo de nombres curso → RSC** (tabla en §11).

> [!note] Estado a 2026-12-08
> Hechos: constitución, `AGENTS.md`/`CLAUDE.md`, `config.yaml`, CI/seguridad, `bootstrap` integrado y comandos `/estado` y `/nueva-tarea`. Pendientes: skills, agentes y comandos de dominio; MCPs; y la política de modelos ya está definida pero desactivada (`models.enabled: false`).

## 5. Instalación (fase 0, ejecutada)

> [!success] Instalado el 2026-12-07
> RSC 4.2.3 se instaló con target `claude` en la rama `feature/bootstrap`, plan complejo (`ae1e069…`). Quedan pendientes los MCPs y las herramientas de dominio.

1. Crear rama `feature/bootstrap` desde `develop`.
2. Ejecutar `npx @ericrisco/rsc@latest onboard`.
3. Elegir target **Claude Code** (`claude`).
4. Revisar el plan completo y aceptar el SHA-256 que imprime.
5. Verificar `RSC_ONBOARDING_READY`.
6. Revisar `AGENTS.md` / `CLAUDE.md` y fusionar con la constitución.
7. Configurar `02-DOCS/wiki/sdd/config.yaml`.
8. Añadir skills/agentes/comandos de dominio en `.claude/` o `.rsc/skills/` según el harness.
9. Configurar MCPs en `.mcp.json` o con `claude mcp add`.
10. Añadir `.gitignore` (`node_modules`, `.env`, `dist`, `.angular`, claves).
11. Probar el flujo con una spec pequeña (`bootstrap` o `price-rule`).

Instalación no interactiva (recoger respuestas primero):

```bash
npx @ericrisco/rsc@latest onboard --technical-level technical \
  --project-kind software --goal "calculadora de precio por sobre TCG" \
  --software-scope complex --target claude
# Tras aceptar el plan:
npx @ericrisco/rsc@latest onboard --technical-level technical \
  --project-kind software --goal "calculadora de precio por sobre TCG" \
  --software-scope complex --target claude --accept-plan <SHA256>
```

## 6. Modelos y temperatura

### 6.1 Política por capacidad

| Tier | Uso | Modelo sugerido |
| --- | --- | --- |
| `heavy` | Arquitectura, revisión adversarial, root-cause, migraciones delicadas | Modelo de máxima capacidad |
| `balanced` | Specs, código, tests, tareas | Modelo equilibrado |
| `light` | Scaffolding, búsquedas, git, formateo | Modelo rápido y barato |

Configuración en `02-DOCS/wiki/sdd/config.yaml`:

```yaml
models:
  enabled: false
  tiers:
    heavy: <modelo>
    balanced: <modelo>
    light: <modelo>
```

> [!important] Nombres de modelo
> No fijar IDs concretos en la documentación: cambian. Usar **tiers** y elegir el ID al configurar. La guía del curso usa nombres de 2026 (Claude Fable 5.1, Opus 5, Sonnet 5, Haiku 4.5); son orientativos.

### 6.2 Temperatura

| Tarea | Temperatura |
| --- | --- |
| Specs, planes, revisión, seguridad | 0.0 – 0.2 |
| Código y tests | 0.1 – 0.3 |
| Exploración, ideas, UX | 0.4 – 0.7 |

> [!note] Claude Code
> Claude Code no expone temperatura como parámetro de configuración del harness. Si se necesita control fino, se usa la API de Anthropic con clave. Para el flujo SDD normal, no es necesario.

## 7. Claude de pago con Claude Code

Requisitos:

- Suscripción **Claude Pro/Max**.
- Claude Code **>= 2.1.248**.
- `claude auth login`.

Uso:

1. Instalar Claude Code.
2. Ejecutar `claude auth login` y autenticar con la cuenta.
3. Abrir el proyecto y arrancar Claude Code.
4. RSC carga skills, agentes, comandos, hooks y memoria.
5. `/model` para elegir modelo dentro de Claude Code.

> [!note] OpenCode como terminal auxiliar
> OpenCode no es el harness ni forma parte del stack de la app. Se usa solo para documentación, revisión y git; no implementa código ni ejecuta comandos RSC. El flujo oficial de implementación es Claude Code directo, con sus hooks y settings.

## 8. MCPs

| MCP | Para qué | Fase | Nota |
| --- | --- | --- | --- |
| Chrome DevTools | DOM, red, consola, rendimiento, depuración de PWA | 1 | Útil para CWV y PWA |
| Playwright MCP | e2e, accesibilidad y automatización de navegador | 1 | Complementa Chrome DevTools |
| Context7 | Documentación actualizada de Angular/PrimeNG/NgRx | 1 | Evita APIs obsoletas |
| GitHub | Issues, PRs, checks, releases | 1 | Token con permisos mínimos |
| Angular CLI | Workspace, builds, tests y docs oficiales | 1 | `npx -y @angular/cli mcp` |
| Supabase/Postgres | DB/auth/storage | 2 | Solo si se elige |
| Sentry/Semgrep | Errores/seguridad | 2 | Opcional |

Reglas:

- Los MCPs se configuran en `.mcp.json` del proyecto o con `claude mcp add`.
- Los tokens van en variables de entorno, nunca en el repo.
- Permisos mínimos; lectura por defecto.
- Un MCP que no se usa se desactiva.
- Máximo recomendado en fase 1: 5–6 MCPs.

Ejemplo de estructura (los comandos exactos se validan al instalar):

```jsonc
{
  "mcpServers": {
    "context7": { "command": "npx", "args": ["-y", "@upstash/context7-mcp"] },
    "playwright": { "command": "npx", "args": ["@playwright/mcp@latest"] },
    "chrome-devtools": { "command": "npx", "args": ["-y", "chrome-devtools-mcp@latest"] },
    "angular-cli": { "command": "npx", "args": ["-y", "@angular/cli", "mcp"] },
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": { "GITHUB_PERSONAL_ACCESS_TOKEN": "${GITHUB_TOKEN}" }
    }
  }
}
```

> [!warning] Verificar
> Los nombres de paquete y flags cambian. Confirmar en la documentación oficial de cada MCP antes de fijarlos. Para Angular CLI se puede empezar con `--read-only`.

## 9. Agentes y comandos

### 9.1 Agentes que trae RSC

- `developer` — implementación TDD sobre spec y plan aprobados.
- `refuter-correctness` — revisión adversarial de correctitud.
- `refuter-security` — seguridad y privacidad.
- `refuter-tests` — tests como evidencia.
- `finding-verifier` — intenta refutar un hallazgo consolidado.
- `typescript-reviewer` — revisión de TypeScript.
- Otros stack reviewers (React, Python, Go, etc.) según skills instaladas.

> [!important] No hay agente Angular específico
> RSC no trae `angular-reviewer`. Hay que crearlo. Mientras tanto, usar `typescript-reviewer` + skill `angular-developer` + revisión humana.

### 9.2 Comandos útiles

| Comando | Uso |
| --- | --- |
| `/specify` | Escribir la spec |
| `/clarify` | Resolver dudas |
| `/plan` | Plan técnico |
| `/tasks` | Desglose |
| `/analyze` | Consistencia |
| `/implement` | Implementar |
| `/verify` | Verificar |
| `/review` | Revisión adversarial |
| `/security-audit` | Auditoría de seguridad |
| `/debug` | Root cause |
| `/typescript-review` | Revisión TS |
| `/checkpoint` | Guardar checkpoint |
| `/rsc-ship` | Entrega |
| `/learn` | Guardar lección |
| `/save-session` / `/resume-session` | Memoria |

> [!note] Comandos instalados
> Los comandos fijos son `checkpoint`, `learn`, `resume-session`, `rsc-ship`, `save-session` y `typescript-review`. Las fases SDD (`specify`, `plan`, `implement`, etc.) se invocan como skills.

## 10. Memoria, worktrees y knowledge sync

- Memoria local, sin red.
- Retención: **30 días**.
- Tamaño máximo: **4096 bytes**.
- No guarda prompts, respuestas, salidas de herramientas, contenido de ficheros ni secretos.
- Worktrees: si otra sesión trabaja en la misma carpeta, el trabajo va a `.worktrees/<branch>/` y no se commitea.
- Knowledge sync: `01-TOOLS/`, `02-DOCS/wiki/` y adjuntos viajan por la rama `rsc/knowledge`.
- No hace push a `main` ni trae código de otros.

## 11. Mapeo curso → RSC

| Término del curso | En RSC |
| --- | --- |
| Harness | RSC + Claude Code |
| Contexto | `AGENTS.md`/`CLAUDE.md`, `02-DOCS`, memoria |
| SDD | `specify`/`clarify`/`plan`/`tasks`/`implement`/`verify` |
| ASDD | Variante con agentes especializados |
| Constitución | `constitution.md` |
| Reglas | `AGENTS.md` + constitución |
| Skills | `.rsc/skills/` |
| Subagentes | Agentes de RSC |
| Comandos | Comandos de RSC |
| Memoria | Memoria de sesión local |
| Revisión | `review`, `security-audit` |
| Entrega | `rsc-ship` |

## 12. Skills y MCPs recomendados para BoosterMath

### 12.1 Skills prioritarias

`harness`, `suggest`, `init`, `orient`, `ftd`, `asdd`, `constitution`, `specify`, `clarify`, `plan`, `tasks`, `analyze`, `implement`, `verify`, `review`, `debug`, `ship`, `simplify-code`, `security-audit`, `code-review`, `source-grounded-development`, `decision-records`, `knowledge-ops`, `continuous-learning`, `context-budget`, `worktrees`, `parallel`, `author-skill`.

Stack: `angular-developer`, `vitest`, `ngrx-signals` (externas, versionadas en `.claude/skills/`), `typescript`, `testing-web`, `e2e-testing`, `accessibility`, `performance`, `seo-geo`, `design`, `ux`, `translation-l10n`, `technical-writing`, `github-actions`, `deployment`.

> [!note] Estado
> Las skills de stack ya están instaladas. `code-review`, `decision-records`, `knowledge-ops`, `continuous-learning`, `context-budget` y `author-skill` siguen pendientes de valorar; se añaden con `npx @ericrisco/rsc add <id>`.

Contenido (después de la paridad): `content-engine`, `article-writing`, `landing-copy`, `analytics`.

Fase 2: `supabase` o `postgresdb`, `db-migrations`, `backups`, `monitoring`, `observability`.

### 12.2 Añadir skills

```bash
npx @ericrisco/rsc add typescript testing-web e2e-testing accessibility performance seo-geo
npx @ericrisco/rsc add design ux translation-l10n technical-writing github-actions deployment
```

Comprobar recomendaciones:

```bash
npx @ericrisco/rsc consult "Angular 22 TCG price calculator with SEO"
```

### 12.3 MCPs prioritarios

Chrome DevTools, Playwright, Context7, GitHub y Angular CLI. Supabase/Postgres solo en fase 2.

## 13. Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| El agente ignora la constitución | Hooks + revisión en `analyze` |
| Skills genéricas poco útiles | Crear skills de dominio |
| Modelo caro para todo | Model routing por tiers |
| Deriva de alcance | Spec aprobada + ADR |
| Secretos en el repo | `.gitignore` + `gitleaks` + scanning |
| MCP con permisos excesivos | Tokens mínimos + revisión |
| Memoria obsoleta | Retención 30 días + limpieza |
| Falta de agente Angular | Crear `angular-reviewer` |
| SEO olvidado | Requisitos + `/seo-audit` |

## 14. OpenCode como terminal auxiliar

| Capacidad | Claude Code | OpenCode |
| --- | --- | --- |
| Harness RSC | **Sí** | No |
| Hooks/guards duros | **Sí** | No |
| Documentación y vault | Sí, si se pide | **Sí, con `/documentar`** |
| Git | Sí | **Sí** |
| Implementación | **Sí** | No |
| Remoto | Fuera de fase 1 | `pair --remote` (no usado) |
| Setup oficial aquí | **Sí** | Terminal auxiliar |

OpenCode no se instala como harness. Se usa solo como terminal auxiliar de documentación, revisión y git (ADR-028). Si en el futuro se retoma para implementar, se decidirá con una ADR nueva.

## 15. Checklist de puesta en marcha

- [x] Aprobada [Constitución](../sdd/constitution.md).
- [x] Instalado RSC con target `claude`.
- [x] `AGENTS.md` / `CLAUDE.md` con reglas del proyecto.
- [x] `02-DOCS/wiki/sdd/constitution.md` creado.
- [x] `config.yaml` con rutas y tiers.
- [ ] Skills/agentes/comandos de dominio.
- [ ] `angular-reviewer` y `seo-geo-reviewer`.
- [ ] MCPs de fase 1 configurados.
- [x] `gitleaks` en CI.
- [x] Spec inicial de migración (`bootstrap`).
- [x] Prueba de flujo SDD completa con una spec pequeña (`bootstrap`, integrado).

## 16. Tutoriales

- Tutorial de RSC con Claude Code — instalación y uso paso a paso (vault de Obsidian del proyecto).
- Masterclass de RSC — fundamentos, arquitectura, SDD, agentes y seguridad (vault de IA).
