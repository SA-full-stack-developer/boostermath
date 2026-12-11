---
type: progress
title: Revisión de código
topic: sdd
slug: revision-codigo
timestamp: 2026-12-11
---

# Revisión de código

Intención: la persona revisa el código hecho hasta ahora y pide arreglos o explicaciones. Va antes de `tools`. Cambio pequeño, lane FTD.

## Hecho (2026-12-11)

- [x] Rama `feature/revision-codigo` abierta desde `develop`.
- [x] Color `purple` en `.claude/agents/architect.md`.
- [x] Test `release-upgrade.spec.ts`: una versión nueva de la web conserva los datos del usuario (4 casos). `check:fast` en verde.
- [x] Regla en `arquitectura.md` §5.2: `upgrade` al cambiar un formato, ids estables, rollback.
- [x] `tools/check-catalog-ids.mjs` (`npm run check:ids`, O10, en `check`): falla si desaparece un id de juego, expansión o producto de `tools/catalog-ids.json`; los nuevos solo avisan y `--update` los añade sin borrar. Replica el `productId` de `catalog.ts` (`<expansión>/<slug>`) sin dependencias.
- [x] `core/data` dividido por tema en `catalog/`, `user/`, `product/`, `finding/`, `library/` y `lists/` (ADR-055). 32 ficheros movidos con `git mv`, imports arreglados, sin cambios de lógica.
- [x] `DEFAULT_ENTRY_COLOR` movido de `catalog/catalog.ts` a `lists/entry-color.ts` (es del calendario; fichero propio para evitar un ciclo con `lists/calendar.ts`).
- [x] Cobertura obligatoria (90 % por fichero) ampliada a `src/app/shared/pipes/**` en `angular.json`; specs nuevos de `AmountPipe` y `PercentPipe` (locale es-ES fijo, sin cambiar los pipes).

## Pendiente

- [ ] Arreglos y explicaciones que pida la persona.
