---
type: progress
title: Progreso — Comprobaciones versionadas del paquete inicial
description: Medidas de T001 y estado de la sesión 1 de bundle-checks.
tags: [sdd, progress, rendimiento]
timestamp: 2026-12-23T00:00:00Z
topic: sdd
slug: bundle-checks
---

# Progreso — bundle-checks

## T001 (medido en un build real)

- `statsJson` escribe `dist/boostermath/browser-stats.json` (metafile de esbuild: `outputs["main-*.js"].inputs`, rutas con `/`).
- En `main` entran `es.json` y, de la migración, solo `legacy-prefix.ts` y `migration.service.ts`.
- BC-4: `legacy-data.ts` no entra en `main` (`LEGACY_PREFIX` vive en su propio fichero), así que se prohíben los cuatro: `en.json`, `convert-legacy.ts`, `merge-data.ts` y `legacy-data.ts`.

## Sesión 1 (T001 a T004)

Hecha: presupuesto `initial` con error a 500 kB, `statsJson`, `tools/check-bundle.mjs` con tests y enganche al final de `check:build`.

## Sesión 2 (T005 a T007)

Hecha: `preview-server.mjs` acepta carpeta como tercer argumento; `playwright.hydration.config.ts` y `e2e/hydration.hydration.spec.ts` (rutas leídas de `dist/hydration/browser`, es y en, más el control del `<h1>`); `check:hydration` en `check`; O12 en `checks.yml` y `CONTRIBUTING.md`; informes sin referencias al scratchpad. CI no ejecutada en local: se mira el primer run.
