---
type: progress
title: Progreso — Fotos pendientes del catálogo
description: 7 fotos nuevas en productos de cinco expansiones y retirada de sus marcas noPhoto.
tags: [sdd, progress]
topic: sdd
slug: fotos-catalogo
---

# Progreso — Fotos pendientes del catálogo (sin Flowing Fists)

Rama `feature/fotos-catalogo`. [FTD](../../ftd/fotos-catalogo.md). Sin spec, plan ni análisis: es un cambio pequeño autorizado (FTD).

## Estado — 2026-12-31

- **Lista para integrar** contra `develop` (cambios en el árbol de trabajo, sin commit ni push en esta sesión).
- 7 fotos añadidas en `public/assets/productos/` y sus 7 marcas `noPhoto` retiradas de `public/data/*.json`.
- `npm run check` termina con 0 según el FTD; no se ejecutó en esta sesión de documentación.

## Hecho

- 7 imágenes WebP (640x480, fondo blanco): Colección figura con carta ilustrada JP (30-aniversario), Blíster Premium Checklane (Pawmot) y Colección Prémium Mega-Greninja ex (caos-creciente), Lata Héroes Ascendentes y Pack 10 minilatas (Costco, EN) (heroes-ascendentes), Colección prémium Mega-Venusaur ex (megaevolucion) y Pack Compañero Mega TW/HK (oscuridad-absoluta).
- La foto del pack de Costco une dos imágenes (la caja y las 5 latas), como pidió el usuario.
- `noPhoto` retirado de los productos con foto en `30-aniversario.json`, `caos-creciente.json`, `heroes-ascendentes.json`, `megaevolucion.json` y `oscuridad-absoluta.json`.
- Quedan sin foto 12 productos: 9 de Flowing Fists (fuera del alcance) y 3 fuera de Flowing Fists: Minicarpeta con 1 sobre (Fuegos Fantasmales), Mini portafolio con 1 sobre (Oscuridad Absoluta) y Gem Pack Vol. 8 Booster Box (solo apareció un anuncio con el logotipo de una tienda).

## Decidido

- Fuera de alcance las 9 fotos de Flowing Fists.
- No se cambian precios ni datos de producto: la duda del pack de Costco queda sin tocar.

## Pendiente de confirmar

- Duda abierta del FTD: `Pack 10 minilatas (Costco, EN)` dice 10 minilatas y la caja encontrada dice «5-Pack»; el dato no se ha cambiado.
- Revisión del usuario de la PR.

## Decision queue

Vacía.

## Archivos tocados

- `public/assets/productos/30-aniversario/card-illustration-figure-collection-jp.webp` (nuevo)
- `public/assets/productos/caos-creciente/blister-premium-checklane-pawmot.webp` (nuevo)
- `public/assets/productos/caos-creciente/coleccion-premium-mega-greninja-ex.webp` (nuevo)
- `public/assets/productos/heroes-ascendentes/lata-heroes-ascendentes-mega-meganium-emboar-feraligatr.webp` (nuevo)
- `public/assets/productos/heroes-ascendentes/pack-10-minilatas-costco-en.webp` (nuevo)
- `public/assets/productos/megaevolucion/coleccion-premium-mega-venusaur-ex.webp` (nuevo)
- `public/assets/productos/oscuridad-absoluta/pack-companero-mega-tw-hk.webp` (nuevo)
- `public/data/30-aniversario.json`
- `public/data/caos-creciente.json`
- `public/data/heroes-ascendentes.json`
- `public/data/megaevolucion.json`
- `public/data/oscuridad-absoluta.json`
- `02-DOCS/wiki/ftd/fotos-catalogo.md` (nuevo)
- `02-DOCS/wiki/sdd/progress/fotos-catalogo.md` (este archivo)
- `02-DOCS/wiki/index.md`

## Siguiente paso

Revisión del usuario de la PR.
