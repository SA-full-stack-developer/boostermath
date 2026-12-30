---
type: progress
title: Progreso — Aviso al guardar extras y lentitud en favoritos
description: Seguimiento del aviso al fallar el guardado de extras y de la lentitud de filtro y búsqueda en favoritos.
tags: [sdd, progress]
topic: sdd
slug: extras-y-favoritos
---

# Progreso — Aviso al guardar extras y lentitud en favoritos

Rama `feature/extras-y-favoritos`. [FTD](../../ftd/extras-y-favoritos.md). Sin spec, plan ni análisis: es un cambio pequeño autorizado (FTD) que recoge dos pendientes salidos al cerrar `visual-review-2`.

## Estado — 2026-12-30

- **Integrado en `develop`** (PR #91), CI en verde.
- Extras: implementado y probado.
- Lentitud en `/favorites`: el usuario decide dejarla como está (límite en 200 ms; si la CI falla por poco con carga, se relanza).

## Hecho

- `product-panel.ts`: `saveExtras` comprueba el resultado de `data.save` y lo pasa a `outcome().settle`, de modo que un guardado fallido (por ejemplo, almacenamiento lleno) muestra el mismo aviso que las demás acciones; el cambio sigue viéndose en pantalla hasta recargar.
- `product-panel.spec.ts`: nuevo test `reports a failed extras save and keeps the change on screen`, que falló antes del cambio (`expected null to be 'failed'`) y pasa después.
- Lentitud: comparación con el estado previo a `visual-review-2` (`5007266`): con 6x de CPU, filtrar pasa de 195,4 ms a 212,1 ms y escribir una letra no cambia (185,2 frente a 186,2); sin frenar apenas hay diferencia (35,0 frente a 35,4). El coste es casi todo maquetado y pintado del navegador, no JavaScript de la app.
- Descartados en el FTD: `content-visibility: auto` en fichas (fichas en blanco al desplazar rápido y salto de 177 px con 360 px de ancho), `contain: layout style` en `.product-list__item` (no mejora el filtro y cambia capturas) y quitar la perspectiva 3D en reposo (afecta a la animación de giro).
- Comprobaciones registradas en el FTD: `npm run check:fast` en 0 (1724 unitarios); e2e de `search-filter-sort`, `product-`, `marks`, `catalog` y `findings` 332 en verde (incluidos los tres INP); a11y de los mismos grupos 81 en verde; `npm run check` completo en 0. Sin ejecutar: `check:perf` y la CI de la PR.

## Decidido

- Extras: mantener `data.save` en lugar del guardado atómico de las marcas, porque la spec `catalog` pide que la pantalla siga funcionando cuando no se puede guardar (e2e `AC10 keeps working when it cannot save`). Sin ADR.
- Lentitud: no se aplica ningún cambio visible sin permiso; el FTD descarta debilitar la prueba o subir el umbral de 200 ms sin preguntar antes.

## Pendiente de confirmar

- `check:perf` no ejecutado.

## Decision queue

Vacía.

## Archivos tocados

- `src/app/features/catalog/products/product-panel/product-panel.ts`
- `src/app/features/catalog/products/product-panel/product-panel.spec.ts`
- `02-DOCS/wiki/ftd/extras-y-favoritos.md` (nuevo)
- `02-DOCS/wiki/sdd/progress/extras-y-favoritos.md` (este archivo)
- `02-DOCS/wiki/index.md`

## Siguiente paso

Ninguno.
