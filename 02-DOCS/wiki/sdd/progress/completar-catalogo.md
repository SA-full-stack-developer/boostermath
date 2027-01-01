---
type: progress
title: Progreso — Completar el catálogo con los productos del calendario
description: Ficha para cada producto del calendario, con expansiones y colección nuevas, y la copia v17 convertida.
tags: [sdd, progress]
topic: sdd
slug: completar-catalogo
---

# Progreso — Completar el catálogo

Rama `feature/completar-catalogo`, desde `develop`. [FTD](../../ftd/completar-catalogo.md). Sin spec ni plan: cambio de datos autorizado (FTD).

## Estado — 2027-01-01

- 25 productos nuevos; expansiones `productos-especiales`, `mega-sky-streak`, `mega-parade` y `ex-star`; colección «ex★».
- Copia v17 de la app antigua convertida en `resources/nav_backups/boostermath-kz-v17-nueva-app.json`.
- Pruebas de navegador ajustadas a 14 expansiones, 278 productos y 2 colecciones.
- [ADR-093](../decisions.md) en estado propuesta.
- `npm run check` en verde según el FTD; cambios sin commit en la rama. Lista para integrar, sin PR abierta todavía.

## Archivos tocados

- Datos y fotos: `public/data/*.json` (incluidos `ex-star.json`, `mega-parade.json`, `mega-sky-streak.json` y `productos-especiales.json`) y fotos en `public/assets/productos/` (`caos-creciente`, `flowing-fists` y `productos-especiales`).
- Identificadores: `tools/catalog-ids.json`.
- Portada: `src/app/features/catalog/games/home-page/home-page.html` (la explicación oculta sube tras el subtítulo por AC11 de `seo-geo-base`).
- Pruebas: `e2e/catalog.spec.ts`, `e2e/collections.spec.ts`, `e2e/home-packs.a11y.spec.ts`, `e2e/home-packs.spec.ts`, `e2e/migration.spec.ts`, `e2e/visual-review-home.capture.spec.ts`.
- Copias: `resources/nav_backups/boostermath-kz-v17.json` y `resources/nav_backups/boostermath-kz-v17-nueva-app.json`; `.prettierignore` ignora `resources/nav_backups`.
- Documentación: `02-DOCS/wiki/ftd/completar-catalogo.md`, `02-DOCS/wiki/sdd/decisions.md` (ADR-093) y `02-DOCS/wiki/index.md`.

## Límites

- Dieciséis fichas sin foto: las de Mega Sky Streak, Mega×Mega Parade, ex★ y la lata apilable de marzo (diseños sin confirmar).
- Varios productos de 2027 son rumor o sin confirmar; está marcado en `origen`.
- Los precios de San Valentín, Día de Pokémon y Wonderful Waters vienen de distribuidores.
- La importación de la copia v17 solo se ha simulado; no se ha probado en el navegador.
- La portada abre con «ex★», la colección más nueva, de un solo sobre sin logo.

## Pendiente de confirmar

- Aprobación de ADR-093 por el usuario al integrar la PR.
- Fechas, precios y fotos de los productos de 2027.
- Ideas de `02-DOCS/inbox/`: ninguna pendiente.
