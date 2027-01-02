---
type: progress
title: Progreso — Modelos y fases sin pasos manuales
description: Registro del cambio de harness que automatiza modelos y fases.
tags: [sdd, progress]
topic: sdd
slug: auto-modelos
---

# Progreso — Modelos y fases sin pasos manuales

Rama `feature/auto-modelos`. [FTD](../../ftd/auto-modelos.md). Sin spec ni plan: es un cambio de harness autorizado.

## Estado real (2026-12-10)

**Hecho**

- Subagente `architect` en Opus para `specify`, `clarify`, `plan`, `tasks` y `analyze` (`.claude/agents/architect.md`): lee `AGENTS.md` y la fuente de verdad, devuelve dudas al coordinador y no escribe código ni usa git.
- `AGENTS.md`: coordinador siempre en Sonnet, tabla de trabajo/modelo, piloto automático (rama, commit, push y PR contra `develop` sin preguntar; el merge lo hace la persona) y avisos de parada.
- `/nueva-tarea`: pasa la fase de diseño al subagente `architect` y arranca la cadena en piloto automático.
- `.claude/settings.json`: `model: sonnet` y `autoCompactWindow: 180000`; fuera el hook `tools/context-guard.mjs`.
- Borrados `tools/context-guard.mjs` y `tools/context-guard.test.mjs`.
- `02-DOCS/wiki/harness/decisions.md`: ADR del 2026-12-10 sobre el coordinador en Sonnet y el piloto automático.
- `02-DOCS/wiki/harness/flujo-opencode-claude.md`: el arranque de tarea ya no pide `/clear`.
- `npm run check` en verde (2026-12-10).

**Decidido (registrado en `harness/decisions.md`, 2026-12-10)**

- La sesión principal va en Sonnet y solo coordina; el diseño, a `architect` (Opus); código y revisiones, a Sonnet; revisión final, a Opus; recados, a Haiku.
- La compactación automática (`autoCompactWindow: 180000`) sustituye al hook `context-guard`.
- En piloto automático se crea rama, commit, push y PR contra `develop`; el merge sigue siendo de la persona.

**Pendiente de confirmar**

- Que `architect` devuelva bien sus dudas y que la compactación salte cerca de 150 k tokens (requiere sesión nueva; ver FTD).

**Archivos tocados**

- `.claude/agents/architect.md` (nuevo)
- `AGENTS.md`
- `.claude/commands/nueva-tarea.md`
- `.claude/settings.json`
- `tools/context-guard.mjs` y `tools/context-guard.test.mjs` (borrados)
- `02-DOCS/wiki/harness/decisions.md`
- `02-DOCS/wiki/harness/flujo-opencode-claude.md`
- `02-DOCS/wiki/index.md`
- `02-DOCS/wiki/ftd/auto-modelos.md` y este progreso (documentación)

**Siguiente paso:** integrar la PR contra `develop` y, en una sesión nueva, usar `/nueva-tarea` con la próxima spec para validar `architect` y la compactación. Rama **lista para integrar**.

## Para `/documentar auto-modelos` (OpenCode)

- Solo cambia el harness. No toques `sdd/todo.md`, `specs/`, `plans/` ni `Guia de codigo/`.
- Añade la fila de `ftd/auto-modelos.md` en `index.md`.
- Sincroniza al vault `index.md` y `harness/flujo-opencode-claude.md`.
- `harness/decisions.md` no tiene espejo en el vault. No lo crees.

## Cierre — 2026-12-10 (OpenCode)

- **Integrada en `develop`** (PR #25, merge `431380d`). La entrada anterior describe el estado previo a la PR y se conserva.
- Documentación de cierre: `index.md` y vault actualizados. Sin cambios en spec, plan, análisis ni verificación.
- Los `review-after` de la cola siguen abiertos: los cierra la persona.
