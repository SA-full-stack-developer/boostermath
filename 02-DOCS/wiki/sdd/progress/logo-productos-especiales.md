---
type: progress
title: Progreso — Logo del sobre de Productos especiales
description: Emblema propio en español e inglés, lata apilable renombrada y Mega Sky Streak integrada en Megaevolución.
tags: [sdd, progress]
topic: sdd
slug: logo-productos-especiales
---

# Progreso — Logo del sobre de Productos especiales

Rama `feature/logo-productos-especiales`, desde `develop`. [FTD](../../ftd/logo-productos-especiales.md). Sin spec ni plan: cambio pequeño autorizado (FTD).

## Estado — 2027-01-01

- **Lista para integrar** contra `develop` (cambios en el árbol de trabajo, sin commit ni push).
- Logo del sobre en español e inglés visible en la portada, según la captura del FTD.
- `npm run check` completo en 0 tras el último cambio de código y datos: 1884 unitarios y 1059, 722 y 51 pruebas de navegador.

## Hecho

- Originales en `resources/productos especiales esp.png` y `resources/productos especiales eng.png`.
- Versiones web en `public/assets/expansiones/productos-especiales.webp` y `productos-especiales-en.webp` (círculo sin fondo, 480 px), declaradas en `logo` y `logoEn` de `public/data/productos-especiales.json`.
- Lata apilable marzo 2027 renombrada a «Latas apilables Mega Evolución» (mismo identificador), con foto nueva y diseños Gengar, Mega Lucario y Diancie; se retira su marca `noPhoto`.
- `mega-sky-streak` deja de ser expansión y sus 8 productos pasan a «Megaevolución» en una sección propia: 13 expansiones, 278 productos. Se borra `public/data/mega-sky-streak.json` y se actualizan `public/data/games.json`, `public/data/megaevolucion.json`, `tools/catalog-ids.json` y las pruebas de `e2e/`.
- [ADR-093](../decisions.md) enmendada el 2027-01-01: la fecha de China no se añade a `rel` para no pisar fechas del catálogo al importar copias antiguas.
- `02-DOCS/wiki/sdd/todo.md`: fotos pendientes actualizadas a 15 fichas y dos tareas nuevas marcadas.

## Decidido

- Los identificadores de las 8 fichas movidas cambian; una marca guardada en ellas se pierde.
- La lata apilable conserva su identificador.
- La fuente de las latas apilables es una tienda que cita filtraciones; sigue sin confirmar.

## Pendiente de confirmar

- Fuente de las latas apilables (diseños, contenido y PVP son filtraciones sin confirmar por Pokémon).
- Revisión del usuario; commit, push y PR contra `develop` cuando lo pida.

## Decision queue

Vacía.

## Archivos tocados

- `public/assets/expansiones/productos-especiales.webp` (nuevo)
- `public/assets/expansiones/productos-especiales-en.webp` (nuevo)
- `public/assets/productos/productos-especiales/lata-apilable-marzo-2027.webp` (nuevo)
- `resources/productos especiales esp.png` (nuevo)
- `resources/productos especiales eng.png` (nuevo)
- `public/data/productos-especiales.json`
- `public/data/megaevolucion.json`
- `public/data/games.json`
- `public/data/mega-sky-streak.json` (borrado)
- `tools/catalog-ids.json`
- `e2e/catalog.spec.ts`
- `e2e/collections.spec.ts`
- `e2e/home-packs.a11y.spec.ts`
- `e2e/home-packs.spec.ts`
- `e2e/migration.spec.ts`
- `02-DOCS/wiki/ftd/logo-productos-especiales.md` (nuevo)
- `02-DOCS/wiki/sdd/decisions.md`
- `02-DOCS/wiki/sdd/todo.md`
- `02-DOCS/wiki/sdd/progress/logo-productos-especiales.md` (este archivo)
- `02-DOCS/wiki/index.md`

## Siguiente paso

Revisión del usuario; commit, push y PR contra `develop` cuando lo pida.
