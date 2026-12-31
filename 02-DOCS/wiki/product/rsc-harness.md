---
tags:
  - boostermath
  - harness
  - rsc
  - claude-code
  - modelos
  - mcp
estado: referencia
actualizado: 2026-12-10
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

Datos del harness (recuentos verificados en el manifiesto 4.2.4, 2026-12-09):

- Repo: `ericrisco/rsc-harness`, licencia MIT.
- Instalación: `npx @ericrisco/rsc@latest onboard`.
- 19 asistentes soportados (dato de 4.2.3, sin volver a comprobar); el oficial aquí es **Claude Code**.
- Catálogo 4.2.4: 273 skills, 34 agentes y 53 comandos, igual que en 4.2.3.
- Instalado en BoosterMath: 48 skills (43 de RSC y 5 externas), 6 agentes y 8 comandos (6 de RSC y 2 propios); hooks y memoria activos.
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
2. **`AGENTS.md` / `CLAUDE.md`** con reglas Angular 22, componentes propios, i18n, datos, rutas y SEO.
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
> Hechos: MCPs de fase 1, constitución, `AGENTS.md`/`CLAUDE.md`, `config.yaml`, CI/seguridad, `bootstrap` integrado y comandos `/estado` y `/nueva-tarea`. Pendientes: skills, agentes y comandos de dominio. La política de modelos está definida y activa desde el 2026-12-10 (`models.enabled: true`).

## 5. Instalación (fase 0, ejecutada)

> [!success] Instalado el 2026-12-07
> RSC 4.2.3 se instaló con target `claude` en la rama `feature/bootstrap`, plan complejo (`ae1e069…`). Quedan pendientes las herramientas de dominio.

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

### 5.1 Actualizar RSC sin perder lo nuestro

Una actualización reescribe las skills, los hooks, los agentes y los comandos de RSC, y puede volver a instalar skills que quitamos.

> [!important] Automatizado desde el 2026-12-09
> Se actualiza con `/actualizar-rsc <versión>` (`.claude/commands/actualizar-rsc.md`). `tools/rsc-upgrade.mjs backup` hace la copia del paso 2, y `check` compara con ella todo lo nuestro: hooks, `skillOverrides`, permisos, `optOuts`, comandos, agentes, skills externas, `AGENTS.md`, `CLAUDE.md`, `REVIEW.md` y `.mcp.json`. Un hook bloquea la actualización si no hay copia reciente. La actualización automática de RSC está apagada con `.rsc/.no-auto-update`. Los pasos de abajo quedan como referencia de lo que el script no comprueba (`risk`, `doctor` y `.gitignore`).

Antes de actualizar, siempre:

1. **Comparar.** Descargar con `npm pack`, en el scratchpad, el paquete de la versión instalada (`catalogVersion` en `.rsc.json`) y el de la nueva. Comparar el paquete instalado con lo que hay en disco: `.rsc/skills/`, todo `.rsc/` salvo `memory/` y `backups/`, `.claude/agents/` y `.claude/commands/`. Lo que difiera es nuestro y hay que conservarlo. Anotar también las carpetas reales (no enlaces) de `.claude/skills/`: son skills externas.
2. **Copiar.** Copiar `.claude/`, `.rsc/`, `.rsc.json`, `AGENTS.md`, `CLAUDE.md` y `REVIEW.md` a una carpeta hermana del proyecto, `../.rsc-backups/boostermath-<versión>-<fecha>/`. `.rsc/` no está en git, salvo `sello-config.json`: sin esta copia no se recupera.
3. **Actualizar** con `npx @ericrisco/rsc@<versión>`, fijando la versión; nunca `@latest`.
4. **Reaplicar y comprobar** lo que es nuestro:
   - El tronco es `develop`, no `main`: `.rsc/sello-config.json` dice `"trunk": "origin/develop"` y `npx @ericrisco/rsc risk` muestra `base: origin/develop`. Es el único fichero de `.rsc/` que está en git (excepción en `.gitignore`); si la actualización lo cambia, `git diff` lo muestra.
   - La skill `angular` de RSC no está instalada (spec `harness-skills`, AC1): ni en `.claude/skills/` ni en la lista `skills` de `.rsc.json`. Si vuelve, `npx @ericrisco/rsc uninstall angular`.
   - Siguen las 5 skills externas versionadas en `.claude/skills/`: `angular-developer`, `codebase-design`, `ngrx-signals`, `vitest` y `web-design-guidelines`.
   - Siguen los comandos propios `estado` y `nueva-tarea`, que comparan con `develop`.
   - `.claude/settings.json` conserva:
     - los cuatro hooks `PreToolUse` de guarda (`ship-guard`, `branch-guard`, `gitmoji-guard` y `danger-guard`) y los demás hooks de `rsc-bootstrap.mjs`;
     - `"skillOverrides": {"ship-local": "off"}`;
     - `attribution` con `commit` y `pr` vacíos;
     - los permisos `allow` de `git commit`, `git push` y `gh pr create`, y `ask` para `git push --force`.
   - `.rsc.json` mantiene `optOuts` (`emoji`, `knowledge-sync` y `trunk-open`), `gitPermissions: true` y el bloque `onboarding` con el plan aceptado.
   - `git status` no muestra enlaces nuevos de skills sin ignorar; si aparecen, añadirlos a la lista de `.gitignore`.
   - `git diff` solo muestra cambios esperados y `npx @ericrisco/rsc doctor` da `"healthy": true`.
5. **Guardar** el cambio en una rama corta con PR a `develop`, y actualizar la versión en este documento y en el índice.

En la actualización de 4.2.3 a 4.2.4 (2026-12-09) volvió a instalarse `angular`; el resto se conservó.

> [!important] Retirada automática desde el 2026-12-23
> `/actualizar-rsc` ejecuta `node tools/rsc-upgrade.mjs prune` justo después del `sync`, sin preguntar: desinstala con `npx @ericrisco/rsc uninstall <skill>` cada skill de `BANNED_SKILLS` (hoy `angular`) que la actualización haya reinstalado. El paso manual de `angular` de la lista de arriba queda cubierto por `prune`.

En la actualización de 4.2.4 a 4.2.8 (2026-12-16) volvió a instalarse `angular` y se desinstaló otra vez; el resto se conservó.

En la actualización de 4.2.8 a 5.1.0 (2026-12-23) `angular` volvió a instalarse y `prune` la desinstaló sola; `check` salió sin diferencias y solo cambió `catalogVersion`. En la actualización de 5.1.0 a 5.1.6 (2026-12-28) `prune` retiró `angular`; la única diferencia de `check` fue una línea nueva de RSC en el comando `typescript-review`, aceptada. Los 6 agentes editados se conservaron. En la actualización de 5.1.6 a 5.1.8 (2026-12-31) `prune` retiró `angular`, `check` salió sin diferencias y solo cambió `catalogVersion`. Versión instalada: 5.1.8.

## 6. Modelos y temperatura

### 6.1 Política por capacidad

| Tier | Uso en este proyecto | Modelo sugerido |
| --- | --- | --- |
| `heavy` | `plan` y `debug`: arquitectura y root-cause | Modelo de máxima capacidad |
| `balanced` | `constitution`, `specify`, `clarify`, `tasks`, `analyze`, `implement`, `verify` y `review`; el panel de cierre en tier 2, una sola vez | Modelo equilibrado |
| `light` | `ship`, `worktrees`, `sdd-init`; scaffolding, búsquedas, git y formateo | Modelo rápido y barato |

Configuración en `02-DOCS/wiki/sdd/config.yaml`, que es la única fuente de la política (la constitución, art. 11.3, no la duplica):

```yaml
models:
  enabled: true
  tiers:
    heavy: <modelo>
    balanced: <modelo>
    light: <modelo>
  phases:
    plan: heavy
    debug: heavy
    # el resto, balanced; ship, worktrees y sdd-init, light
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
| GitHub | Issues, PRs, checks, releases | — | No se instala: lo cubre `gh` (ADR-030) |
| Angular CLI | Workspace y docs oficiales | 1 | En solo lectura |
| Supabase/Postgres | DB/auth/storage | 2 | Solo si se elige |
| Sentry/Semgrep | Errores/seguridad | 2 | Opcional |

Reglas:

- Los MCPs se configuran en `.mcp.json` del proyecto o con `claude mcp add`.
- Los tokens van en variables de entorno, nunca en el repo.
- Permisos mínimos; lectura por defecto.
- Un MCP que no se usa se desactiva.
- Máximo recomendado en fase 1: 5–6 MCPs.

> [!success] Instalados el 2026-12-08
> `angular-cli` y `context7`, declarados en `.mcp.json` (ADR-030). `playwright` y `chrome-devtools` se retiraron el 2026-12-09 (ver `harness/decisions.md`). Uso: [Comandos y skills](../harness/comandos.md). Instalación: `01-TOOLS/MCP/README.md`.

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
- Knowledge sync: apagada; los documentos llegan a `develop` con las PR.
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

Stack: `angular-developer`, `vitest`, `ngrx-signals`, `codebase-design`, `web-design-guidelines` (externas, versionadas en `.claude/skills/`), `typescript`, `testing-web`, `e2e-testing`, `accessibility`, `performance`, `seo-geo`, `design`, `ux`, `translation-l10n`, `technical-writing`, `github-actions`, `deployment`.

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

Chrome DevTools, Playwright, Context7 y Angular CLI. Supabase/Postgres solo en fase 2.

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
- [x] MCPs de fase 1 configurados.
- [x] `gitleaks` en CI.
- [x] Spec inicial de migración (`bootstrap`).
- [x] Prueba de flujo SDD completa con una spec pequeña (`bootstrap`, integrado).

## 16. Tutoriales

- Tutorial de RSC con Claude Code — instalación y uso paso a paso (vault de Obsidian del proyecto).
- Masterclass de RSC — fundamentos, arquitectura, SDD, agentes y seguridad (vault de IA).
