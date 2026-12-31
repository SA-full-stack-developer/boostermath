---
type: progress
title: Progreso — Actualizar catálogo y calendario de Pokémon
description: Revisión de todos los productos y del calendario, con datos actualizados al 2027 y ADR-091 propuesta.
tags: [sdd, progress]
topic: sdd
slug: actualizar-catalogo
---

# Progreso — Actualizar catálogo y calendario de Pokémon

Rama `feature/actualizar-catalogo`. [FTD](../../ftd/actualizar-catalogo.md). Sin spec, plan ni análisis: es un cambio pequeño autorizado (FTD).

## Estado — 2026-12-31

- **Lista para integrar** contra `develop`.
- Datos: 253 productos (antes 171) y 274 entradas de calendario (antes 150), sin claves repetidas.
- `npm run check` termina con 0 según el FTD: 1753 unitarias, 1027 de navegador, 716 y 45 en las pasadas siguientes, 264 identificadores y 0 clones. No se ejecutó en esta sesión de documentación.
- `ADR-091` está en estado **propuesta**: la aprueba el usuario al integrar la PR.

## Hecho

- Revisión de las diez expansiones: productos revisados, altas, bajas y movimientos entre expansiones, con fuentes por cambio en el informe del FTD. Sin PVP: 32 productos (antes 16) porque no hay fuente fiable.
- Calendario actualizado con lo anunciado hasta 2027: 274 entradas, sin claves repetidas.
- Datos: `public/data/*.json` (diez expansiones y `calendario.json`) y `tools/catalog-ids.json`; en assets, dos imágenes borradas y cuatro movidas a su expansión nueva.
- Código mínimo obligado por los datos: `formerRel`/`formerReleases` para que una fecha vieja de una copia antigua no tape las nuevas; `noPhoto` para no pedir fotos inexistentes; marcador de la escala de precio acotado dentro de la barra (`--mark-position` y `clamp`).
- Pruebas actualizadas en `src/` y `e2e/` para los 253 productos, los recuentos de migración y las fotos ausentes.
- ADR-091 registrada como propuesta en [Decisiones](../decisions.md#adr-091--actualización-del-catálogo-bajas-y-movimientos-de-identificadores).
- `02-DOCS/raw/worklog/2026-12-31-actualizar-catalogo.md` con el resumen del trabajo.
- Vault de Obsidian sincronizado: `00 - Indice.md` y `Decisiones (ADR).md`.

## Decidido

- Solo Pokémon; sin dependencias nuevas ni cambios de app ajenos a los datos.
- El usuario dio permiso el 2026-12-31 para descargar fotos: 65 añadidas, quedan 19 productos sin foto.
- Duplicados: queda una sola copia de cada uno; los productos mal ubicados pasan a su expansión (indicado por el usuario).
- Importar una copia antigua no se adapta a los movimientos: el usuario va a cambiar esa parte.
- Lo no verificado no se inventa: queda sin PVP o marcado como estimación en `origen`.
- Propuesto en ADR-091 (pendiente de aprobación): quitar de `tools/catalog-ids.json` seis identificadores (dos duplicados y cuatro productos movidos de expansión) y añadir `formerRel` y `noPhoto` a los datos.

## Pendiente de confirmar

- Aprobación de ADR-091 por el usuario al integrar la PR.
- Segunda pasada (2026-12-31): 14 PVP, 23 valores de promos con Cardmarket, 65 fotos y las tres fechas dudosas aclaradas; detalle y límites en el FTD.
- No se ejecutó `rsc risk`. Hubo un revisor de corrección sobre `src` y `e2e` (lectura, sin ejecutar pruebas): 0 defectos.
- Control por tarea (verify): pruebas y build, `npm run check` con 0; seguridad, sin entrada de usuario ni permisos nuevos; trazabilidad, sin spec (FTD).

## Decision queue

- **ADR-091 (propuesta)** — Bajas y movimientos de identificadores del catálogo. *Estado:* propuesta (2026-12-31); la aprueba el usuario al integrar la PR. *Decisión:* se quitan de `tools/catalog-ids.json` seis identificadores: el blíster checklane de Caos Creciente repetido, la colección con póster repetida en Megaevolución, la lata Mega Moonlit (pasa a Caos Creciente) y el Enhanced 2-Pack, la lata Megapotencia y el blíster Zarude (pasan a Oscuridad Absoluta). Los datos añaden `formerRel` (fechas de salida anteriores de una expansión) y `noPhoto` (producto sin foto publicada). *Consecuencias:* las marcas y hallazgos guardados con esos identificadores dejan de verse en el producto del catálogo; al importar una copia antigua, el producto movido aparece como propio en la expansión vieja, con sus datos, y vacío en la nueva. *Alternativas:* dejarlos en la expansión equivocada o añadir una tabla de equivalencias de identificadores más adelante.

## Archivos tocados

- `public/data/*.json` (diez expansiones y `calendario.json`)
- `public/assets/productos/` (2 imágenes borradas, 4 movidas y 65 nuevas)
- `tools/catalog-ids.json`
- `src/app/core/data/catalog/catalog.ts` y `catalog.repository.spec.ts`
- `src/app/core/data/library/library-view.ts` y `library-view.spec.ts`
- `src/app/core/data/backup/backup-read.spec.ts`
- `src/app/features/catalog/products/product-item/product-item.html` y `product-item.scss`
- `e2e/catalog.spec.ts`, `e2e/marks.spec.ts`, `e2e/migration.spec.ts` y `e2e/seo.spec.ts`
- `02-DOCS/wiki/ftd/actualizar-catalogo.md`
- `02-DOCS/wiki/sdd/decisions.md` (ADR-091, propuesta)
- `02-DOCS/wiki/sdd/progress/actualizar-catalogo.md` (este archivo)
- `02-DOCS/wiki/index.md`
- `02-DOCS/raw/worklog/2026-12-31-actualizar-catalogo.md`

## Siguiente paso

- El usuario revisa la PR y la integra en `develop`.
