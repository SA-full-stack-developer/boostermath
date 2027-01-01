---
type: worklog
title: Fichas para los productos del calendario y copia v17 convertida
description: 25 productos nuevos, 4 expansiones, 1 colección y la copia antigua en formato de importación.
timestamp: 2027-01-01T19:00:00Z
topic: sdd
status: unprocessed
sources: []
---

## What we did

- 25 productos del calendario sin ficha añadidos a `public/data/`, con 9 fotos.
- Expansiones nuevas y colección «ex★» (ADR-093).
- Copia v17 copiada a `resources/nav_backups/` y convertida: se renombran por URL las ofertas, se mueven al dueño de cada producto, se crean 2 productos de referencia, los extras sin valor llevan 0 y se unen dos notas. Importarla tal cual perdía 128 ofertas y 62 marcas.
- Pruebas de navegador ajustadas; la de columnas de la portada mide la fila más ancha, porque una colección puede tener un solo sobre.

- La explicación de la portada (oculta en pantalla) sube tras el subtítulo para cumplir AC11 de `seo-geo-base`.

## Why

El usuario pidió completar la base de datos actual y llevar los cambios a una rama nueva, documentados.

## Open questions / next

- Confirmar fechas, precios y fotos de los productos de 2027.
- La portada abre con «ex★», la colección más nueva, de un solo sobre sin logo.
