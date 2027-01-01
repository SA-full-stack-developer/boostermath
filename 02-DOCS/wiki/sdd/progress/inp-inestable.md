---
type: progress
title: Progreso — Recorrido inestable de los 200 ms
description: La medida de filtrar y buscar con todo marcado pasa a check:perf, manual; la CI ya no la vigila.
tags: [sdd, progress]
topic: sdd
slug: inp-inestable
---

# Progreso — Recorrido inestable de los 200 ms

Rama `feature/inp-inestable`. [FTD](../../ftd/inp-inestable.md). Sin spec, plan ni análisis: es un cambio pequeño autorizado (FTD).

## Estado — 2027-01-01

- **Lista para integrar** contra `develop` (cambios en el árbol de trabajo, sin commit ni push en esta sesión).
- El recorrido `INP filters and searches in under 200 ms with everything marked` (tres vistas) vive en `e2e/list-filters.perf.spec.ts` dentro del proyecto `perf` de Playwright, que corre con un solo proceso (`fullyParallel: false`, `workers: 1`).
- El proyecto `e2e` ignora `*.perf.spec.ts`, así que la CI ya no ejecuta esa medida; se comprueba a mano con `npm run check:perf`.
- Comprobaciones registradas en el FTD: `perf` 3 de 3, `e2e` sin casos de INP y `search-filter-sort` 63 de 63. No se re-ejecutaron en esta sesión de documentación.

## Hecho

- El caso de INP y sus ayudas (`readData`, `EVERYTHING_MARKED`, `timeToPaint`) se movieron de `e2e/search-filter-sort.spec.ts` a `e2e/list-filters.perf.spec.ts`, con las tres rutas explícitas (`/favorites`, `/wishlist`, `/obtained`).
- Los selectores compartidos (`filterGroup`, `filterOption`, `productCount`, `productSearch`) pasaron a `e2e/support/filters.ts` y los usan los dos specs, sin copias.
- `search-filter-sort.spec.ts` conserva el resto de recorridos y reutiliza los selectores compartidos.

## Decidido

- El usuario elige el 2027-01-01 «Pasarlo a perf manual», ante los fallos intermitentes por poco margen (207,5 ms y 210,7 ms) en la suite completa y en la CI; a solas pasaba (35 de 35). Sustituye a la decisión de la PR #91 de relanzar la CI cuando fallara por poco.
- Consecuencia: la CI ya no vigila el límite de 200 ms en las vistas de marcados; se comprueba a mano con `npm run check:perf`. Fuera de alcance cambiar el límite, la medida o la aplicación.

## Pendiente de confirmar

- Revisión del usuario de la PR.
- Comprobaciones del FTD no re-ejecutadas en esta sesión de documentación.

## Decision queue

Vacía.

## Archivos tocados

- `e2e/list-filters.perf.spec.ts` (nuevo)
- `e2e/search-filter-sort.spec.ts`
- `e2e/support/filters.ts`
- `02-DOCS/wiki/ftd/inp-inestable.md` (nuevo)
- `02-DOCS/wiki/sdd/progress/inp-inestable.md` (este archivo)
- `02-DOCS/wiki/index.md`

## Siguiente paso

Revisión del usuario de la PR.
