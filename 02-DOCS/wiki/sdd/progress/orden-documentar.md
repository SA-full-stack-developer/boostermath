---
type: progress
title: Progreso — Documentar antes de la PR
description: Registro de la tarea que mueve la documentación al cierre, antes de la PR.
tags: [sdd, progress]
topic: sdd
slug: orden-documentar
---

# Progreso — Documentar antes de la PR

Rama `feature/orden-documentar`. [FTD](../../ftd/orden-documentar.md). Sin spec, plan ni análisis: es un cambio pequeño autorizado (FTD).

## Estado — 2026-12-08

- **Lista para integrar.**
- Documentada con el orden nuevo y revisada por Claude. Commit y PR autorizados por el usuario.

## Hecho

- `AGENTS.md`: nueva sección «Documentar antes de la PR (lo lanza Claude)» con el comando `opencode run --command documentar <slug> --auto`.
- `.opencode/command/documentar.md`: compara con `$(git merge-base origin/develop HEAD)`; no borra entradas de progreso; no cierra decisiones; escribe «lista para integrar»; sincroniza al vault todo documento cambiado en la rama.
- `02-DOCS/wiki/harness/flujo-opencode-claude.md`: el cierre pasa a documentar antes de la PR.
- `02-DOCS/wiki/harness/decisions.md`: dos entradas del 2026-12-08 (documentar antes de la PR y protección frente a `develop`).
- `02-DOCS/wiki/index.md`: enlace a `ftd/orden-documentar.md`.
- `02-DOCS/wiki/ftd/orden-documentar.md`: documento de la tarea (nuevo).

## Decidido

- Documentar con el código verificado, antes de la PR, y que Claude revise el resultado; una sola PR por tarea (`harness/decisions.md`, 2026-12-08).
- La protección de RSC compara con `origin/develop` mediante `.rsc/sello-config.json` (`{"trunk":"origin/develop"}`); ajuste local, no versionado (`.rsc/` está en `.gitignore`).

## Pendiente de confirmar

- Si `02-DOCS/wiki/harness/decisions.md` debe tener espejo en el vault: no figura en la tabla de sincronización ni existe `Decisiones del harness.md` en el vault.

## Decision queue

Sin entradas abiertas.

## Archivos tocados

- `AGENTS.md`
- `.opencode/command/documentar.md`
- `02-DOCS/wiki/harness/decisions.md`
- `02-DOCS/wiki/harness/flujo-opencode-claude.md`
- `02-DOCS/wiki/index.md`
- `02-DOCS/wiki/ftd/orden-documentar.md` (nuevo)
- `02-DOCS/wiki/sdd/progress/orden-documentar.md` (este archivo)

## Siguiente paso

- Integrar la PR en `develop`, con permiso del usuario.

## Cierre — 2026-12-10 (OpenCode)

- **Integrada en `develop`** (PR #13, merge `eeeeb32`). La entrada anterior describe el estado previo a la PR y se conserva.
- Documentación de cierre: `index.md` y vault actualizados. Sin cambios en spec, plan, análisis ni verificación.
- Los `review-after` de la cola siguen abiertos: los cierra la persona.
