---
type: progress
title: Progreso — Coste fijo por petición y reglas de los agentes
description: Registro del recorte de tokens por petición y de la alineación de las reglas de los agentes.
tags: [sdd, progress]
topic: sdd
slug: harness-tokens
---

# Progreso — Coste fijo por petición y reglas de los agentes

Rama `feature/harness-tokens`. Sin spec, plan ni análisis: es un cambio de harness autorizado. La decisión y el alcance están en `02-DOCS/wiki/harness/decisions.md` (2026-12-10), «Menos peticiones y menos contexto: reglas de gasto». No hay FTD propio.

## Estado — 2026-12-10

- **Integrada en `develop`** (PR #27, merge `5eb79d1`). Los diez checks de GitHub en verde (O1–O9 y GitGuardian).
- Solo cambia el harness y su documentación. Ningún fichero de `src/`.
- `npm run check:fast` en verde sobre el resultado del merge: estilo, capas, tipos, `ng build` y 646 tests unitarios.
- `prettier --check .` limpio; `.mcp.json`, `.claude/settings.json` y `package.json` parsean.

## Hecho

- `02-DOCS/wiki/sdd/config.yaml`: `models.enabled: true`; `plan` y `debug` en `heavy`; el resto en `balanced`, incluidos `constitution`, `analyze` y `review`. La tabla pasa a ser la única fuente de la política de modelos.
- `02-DOCS/wiki/sdd/constitution.md` 1.5 (2026-12-10):
  - art. 10.6: se lee el artículo del área; la lista completa, solo con cambios de alcance, arquitectura o decisión; de `decisions.md`, el índice y el ADR.
  - arts. 11.3–11.4: la política vive en `config.yaml`; `models.enabled` activo; la constitución no duplica la tabla.
  - arts. 11.8–11.9: una sesión principal por rama (worktree si hay otra); una fase por subagente; el coordinador no ejecuta `npm`, `npx`, `ng` ni `playwright`; `check:fast` por tarea y `check` completo una vez al cerrar.
- `.claude/agents/architect.md`: Sonnet por defecto (`model: sonnet`); se invoca con `model: opus` en `plan`; lee por rangos de línea y devuelve las dudas al coordinador.
- `.claude/commands/nueva-tarea.md`: una llamada por fase, `plan` en Opus.
- El `developer` ya lee su fila del plan, las secciones que cita y §9–§12 de `arquitectura.md`, y escribe las decisiones en `progress/<slug>.md`; la regla queda fijada en `AGENTS.md`. `developer.md` es local (`.gitignore`) y no forma parte de la PR.
- `AGENTS.md`: tabla de índices de lectura, tabla de modelos, reglas de sesión y fase, presupuesto de subagentes (dos por tarea más diseño y panel), `check:fast` por tarea y `check` al cerrar, y sección MCP con la medición real.
- `CONTRIBUTING.md`: documenta `check:fast` como comprobación de tarea.
- `package.json`: `check:fast` añade tipos y compilación (unos 17 s) a estilo, capas y unitarios.
- `REVIEW.md`: solo la guía del revisor, 1.364 → 484 tokens. El estado de `bootstrap` pasa a `02-DOCS/wiki/harness/estado-2026-12-08.md`.
- `02-DOCS/wiki/harness/estado-2026-12-08.md` (nuevo): cierre de `bootstrap` con decisiones, documentos, comprobaciones, riesgos y siguiente tarea.
- `.claude/settings.json`: 11 de las 12 skills `anthropic-skills` apagadas con `skillOverrides` (2.294 de los 7.898 tokens del listado); se queda `skill-creator`. No son un plugin: viven en `~/.claude/skills/synced/`.
- `.mcp.json` y `.claude/settings.local.json`: `context7` fuera; `angular-cli` es el único MCP del repo. Enmienda a ADR-030 registrada en `harness/decisions.md`; el paquete y su auditoría siguen en `01-TOOLS/MCP`.
- `02-DOCS/wiki/product/documentacion.md` §0.2: la comprobación previa al código remite al artículo del área, no a la lista completa.
- `02-DOCS/wiki/product/rsc-harness.md` §6.1: la tabla de tiers refleja la política real (`models.enabled: true`, `plan` y `debug` en heavy, el resto en balanced), con `config.yaml` como única fuente.
- `02-DOCS/wiki/harness/comandos.md`: skills `anthropic-skills` apagadas, MCP activo y medición de las 13 llamadas reales.
- `02-DOCS/wiki/harness/decisions.md`: entrada del 2026-12-10 con la medición (58,3 M, 705 peticiones, 7 tareas, 8,3 M por tarea), las decisiones y los descartes.
- `02-DOCS/wiki/index.md`: fila de este progreso y estado de la rama.

## Decidido (registrado en `harness/decisions.md`, 2026-12-10)

- El panel de cierre en tier 2 lo hacen los tres refutadores en Sonnet, una sola vez; las rondas 2 y 3 revisan solo el delta con un `finding-verifier`.
- `architect` en Sonnet por defecto y Opus solo en `plan`; cada dispatch de subagente lleva `model` explícito.
- Piloto automático: rama, commit, push y PR contra `develop` sin preguntar; el merge es de la persona.
- Se mantiene el gate `userprompt-gate.mjs` (248 tokens por turno); el usuario descarta `.rsc/.no-feature-gate`.
- No se parten `decisions.md` ni `arquitectura.md`: se leen por índice y por rangos.
- No se borran skills de `.rsc.json`: el `DEFAULT_SKILL_FLOOR` de RSC las reinstala. El ahorro va por `skillOverrides`.
- No se sube `autoCompactWindow` de 180.000: el límite real de la ventana no cambia y un umbral mayor encarece cada petición y puede impedir la compactación. Se comprueba con `/context` antes de tocarlo.

## Documentado — 2026-12-10 (OpenCode)

- `progress/harness-tokens.md` creado con el estado real, la medición y los pendientes; no existía.
- Documentación canónica actualizada en el repo: fila y estado en `index.md` (además del orden de lectura, alineado con el art. 10.6); §0.2 de `product/documentacion.md`; §6.1 de `product/rsc-harness.md`; `actualizado` de los tres. Se corrigen además dos estados atrasados que contradecían la política nueva: ADR-007 del índice de `sdd/decisions.md` (sustituida por ADR-034) y `models.enabled` en `sdd/todo.md`.
- Vault de Obsidian sincronizado conservando su frontmatter y sus `[[wikilinks]]`:
  - `00 - Indice.md`: fila `harness-tokens` en «Otras features», estado actual, fila de `estado-2026-12-08.md` y rutas de lectura del agente.
  - `Documentacion.md`: §0.2, versión 1.2 y fecha.
  - `Constitucion.md`: 1.5 (art. 10.6, arts. 11.3–11.4, arts. 11.8–11.9) y fila del historial.
  - `Comandos.md`: párrafo de las 11 skills `anthropic-skills`, MCP activo y medición de las 13 llamadas reales.
  - `RSC Harness - Analisis y uso.md`: §6.1 y nota de estado de la política de modelos.
  - `TO-DO.md`: `models.enabled` activo.
  - `Decisiones (ADR).md`: ADR-007 marcada como sustituida por ADR-034; ADR-050 ya estaba.
- No se tocó `Flujo OpenCode - Claude Code.md`: no cambia en esta rama.

## Pendiente de confirmar

- Medir el efecto real: cerrar la siguiente feature en sesión nueva y comparar con 58,3 M, 705 peticiones y 8,3 M por tarea.
- Validar en una sesión nueva que `architect` devuelve bien sus dudas y que la compactación salta cerca de 150 k tokens.
- Decidir qué hacer con los conectores de claude.ai que no se usan (Gmail, Claude Docs, Drive, Calendar, Spotify): se apagan en la cuenta, no en el repo.
- Revisar si alguna de las 11 skills `anthropic-skills` hace falta al llegar a `seo-geo-base` o `pwa-release`.

## Archivos tocados

- `.claude/agents/architect.md`
- `.claude/commands/nueva-tarea.md`
- `.claude/settings.json`
- `.claude/settings.local.json` (local, fuera de git)
- `.mcp.json`
- `AGENTS.md`
- `CONTRIBUTING.md`
- `REVIEW.md`
- `package.json`
- `02-DOCS/wiki/index.md`
- `02-DOCS/wiki/harness/comandos.md`
- `02-DOCS/wiki/harness/decisions.md`
- `02-DOCS/wiki/harness/estado-2026-12-08.md` (nuevo)
- `02-DOCS/wiki/product/documentacion.md`
- `02-DOCS/wiki/product/rsc-harness.md`
- `02-DOCS/wiki/sdd/config.yaml`
- `02-DOCS/wiki/sdd/constitution.md`
- `02-DOCS/wiki/sdd/progress/harness-tokens.md` (este progreso)

## Siguiente paso

La rama está integrada. Este progreso y la sincronización del vault se documentaron después del merge, así que van en una rama de documentación aparte contra `develop`. Después, medir la siguiente feature con `npx ccusage` y comparar con la referencia.

## Decision queue

Sin entradas abiertas.
