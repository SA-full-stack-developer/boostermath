---
type: progress
title: Progreso — RSC 4.2.4 y regla para actualizar
description: Registro de la actualización de RSC 4.2.3 a 4.2.4 y del procedimiento de actualización.
tags: [sdd, progress]
topic: sdd
slug: rsc-4.2.4
---

# Progreso — RSC 4.2.4 y regla para actualizar

Rama `chore/rsc-4.2.4`. [FTD](../../ftd/rsc-4.2.4.md). Sin spec, plan ni análisis: es un cambio pequeño autorizado (FTD).

## Estado — 2026-12-09

- **Lista para integrar.** No hay PR abierta todavía.
- Evidencia registrada en el FTD: `npm run check` termina con 0 (339 unitarias, 54 de navegador y 2 de accesibilidad); `npx @ericrisco/rsc doctor` da `"healthy": true`; `npx @ericrisco/rsc risk` muestra `base: origin/develop`.
- Esas comprobaciones no se han ejecutado en esta sesión de documentación: se toman del FTD.

## Hecho

- `.rsc.json`: `catalogVersion` de `4.2.3` a `4.2.4`.
- `AGENTS.md`: sección «Actualizar RSC» que remite al procedimiento de `rsc-harness.md` §5.1.
- `02-DOCS/wiki/product/rsc-harness.md`: §5.1 «Actualizar RSC sin perder lo nuestro», con comparación, copia de seguridad, actualización, reaplicación y comprobación; nota de la actualización 4.2.3 a 4.2.4.
- `02-DOCS/wiki/index.md`: versión instalada a 4.2.4 y enlaces al FTD y a este progreso.
- `.gitignore`: excepción para versionar `.rsc/sello-config.json`; el resto de `.rsc/` sigue local.
- `.rsc/sello-config.json`: nuevo, con `"trunk": "origin/develop"`.
- Hooks que cambiaron (`danger-guard`, `gitmoji-guard`, `shell-unwrap`): idénticos a los del paquete 4.2.4, según el FTD.
- Skill `angular` de RSC: se reinstaló al actualizar y se desinstaló otra vez (spec `harness-skills`, AC1), según el FTD.
- `02-DOCS/wiki/ftd/rsc-4.2.4.md`: documento del FTD (nuevo).
- `02-DOCS/wiki/sdd/progress/rsc-4.2.4.md`: este archivo.

## Decidido

- El tronco del proyecto es `origin/develop`: queda en `.rsc/sello-config.json`, versionado, no solo local.
- Toda actualización de RSC sigue el procedimiento de `rsc-harness.md` §5.1 y comprueba lo que es nuestro (tronco, `angular` fuera, las 5 skills externas, comandos propios, `.claude/settings.json` y `.rsc.json`).
- La versión se fija con `npx @ericrisco/rsc@<versión>`; el cambio va en rama corta con PR a `develop`.

## Pendiente de confirmar

- La apertura de la PR a `develop`: el FTD la anuncia como siguiente paso, pero no hay número de PR.

## Decision queue

Sin entradas abiertas propias del FTD. ADR-019 (base de datos de fase 2) sigue abierta en [Decisiones](../decisions.md), fuera de este cambio.

## Archivos tocados

- `.gitignore`
- `.rsc.json`
- `.rsc/sello-config.json` (nuevo)
- `AGENTS.md`
- `02-DOCS/wiki/ftd/rsc-4.2.4.md` (nuevo)
- `02-DOCS/wiki/index.md`
- `02-DOCS/wiki/product/rsc-harness.md`
- `02-DOCS/wiki/sdd/progress/rsc-4.2.4.md` (este archivo)

## Siguiente paso

- Abrir la PR a `develop` cuando la persona lo pida. Sin número de PR todavía.

## Cierre — 2026-12-10 (OpenCode)

- **Integrada en `develop`** (PR #17, merge `8799529`). La entrada anterior describe el estado previo a la PR y se conserva.
- Documentación de cierre: `index.md` y vault actualizados. Sin cambios en spec, plan, análisis ni verificación.
- Los `review-after` de la cola siguen abiertos: los cierra la persona.
