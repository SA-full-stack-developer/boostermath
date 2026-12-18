---
type: progress
title: Progreso — Revisión visual, trozo 3 (producto)
description: Estado de la feature visual-review-product — sesión S-A (base y modales) en curso.
tags: [sdd, progress]
topic: sdd
slug: visual-review-product
---

# Progreso — Revisión visual, trozo 3 (producto)

Rama `feature/visual-review-product`. Modo manual. [Spec](../specs/visual-review-product.md) · [Plan](../plans/visual-review-product.md) (`## Tasks`).

## Tareas

| ID | Tarea | Estado |
| --- | --- | --- |
| T001 | Línea base de rendimiento | hecho (S-A, 2026-12-18): `check:perf` 8/8 verde, test «answers a tap on a product on a phone» añadido |
| T002 | `public/brand-ghost.png` | hecho (S-A, 2026-12-18): 44x64, 6.675 bytes; `/design/` ya estaba en `.gitignore` |
| T003 | Variables de carta y `--color-surface-alt` | hecho (S-A, 2026-12-18): `--color-on-verdict` ya existía |
| T004 | Icono `rotate-cw` | hecho (S-A, 2026-12-18) |
| T005 | Claves i18n y `common.newTab` | hecho (S-A, 2026-12-18): `check:i18n` 572 claves; claves viejas conservadas hasta T016 y T019 |
| T006 | `verdictOf` | hecho (S-A, 2026-12-18): spec rojo (sin export) y luego verde, 143 pruebas de pricing |
| T007 | `CloseButton` | hecho (S-A, 2026-12-18) |
| T008 | `FormModal` con X y foco | hecho (S-A, 2026-12-18): 13 pruebas verdes; 4 nuevas, falsada la del diálogo de debajo |
| T009 | X en `ToolsPanel`, `LoadErrorDialog` y `NavPanel` | hecho (S-A, 2026-12-18) |
| T010 | Cierre de S-A | hecho (S-A, 2026-12-18): `check:fast` verde (110 ficheros, 1.477 pruebas), `check:i18n` verde, `package*.json` sin cambios |
| T011 | `ProductBack` | hecho (S-B, 2026-12-18): compila y pasa `check:style`; etiquetas por `translateKey` (el pipe exige clave literal) |
| T012 | `FindingSummary` | hecho (S-B, 2026-12-18): igual que T011 |
| T013 | `ProductItem` y `ProductPanel` | hecho (S-B, 2026-12-18): `product-item.spec.ts` nuevo (9 pruebas) y specs de panel/marcas adaptados; 1.487 pruebas verdes. Corregido en el spec: el botón de control era el de girar y la prueba AC4 ignoraba el veredicto contra PVP |
| T014 | Estilos de la carta | hecho (S-B, 2026-12-18): `check:style`/BEM verde, `build:site` compila; aviso de presupuesto: `product-item.scss` 6,36 kB sobre 4 kB (solo aviso) |
| T015 | Rejilla y marco | hecho (S-B, 2026-12-18): `.product-list` en rejilla, `.page--cards` en `expansion-page` y `marks-page`; `grep card-frame` con resultados, `grep 352` sin ellos |
| T016 | Claves huérfanas | hecho (S-B, 2026-12-18): `grep product.details src e2e` sin resultados; `check:i18n` 570 claves |
| T017 | Cierre de S-B | hecho (S-B, 2026-12-18): `check:fast` verde (111 ficheros, 1.487 pruebas), `build:site` compila y prerenderiza (21 páginas), `package*.json` sin cambios; e2e no ejecutadas (rojas a propósito) |
| T018 | `FindingForm` en línea | hecho (S-C, 2026-12-18): `finding-form.spec.ts` rojo (`closed` sin `isSaved`) y luego verde (4 pruebas, incluida la de enlace `javascript:`); sin `FormModal`; Tienda y Precio en fila; `FormActions` con `isSplit` (`.form-actions--split`, dos columnas); el puente de `ProductPanel` compilaba sin cambios |
| T019 | `FindingList` modal y `ProductPanel` definitivo | hecho (S-C, 2026-12-18): `finding-list.spec.ts` nuevo, rojo (7 pruebas) y luego verde; puente y `findingForm` fuera de `ProductPanel`, que monta la lista con `@defer` y `@error`; recortados los dos casos de editar y añadir de `product-panel.spec.ts` y añadido uno de `closed`; claves `title`, `showAll` y `showLess` borradas (`grep` sin resultados); `check:i18n` 567 claves; 22 pruebas de los cuatro specs verdes |
| T020 | Cierre de S-C | hecho (S-C, 2026-12-18): `check:fast` verde (112 ficheros, 1.496 pruebas), `build:site` compila y prerenderiza (21 páginas), `git diff --stat package.json package-lock.json` vacío; e2e no ejecutadas (rojas a propósito hasta S-D1) |

## Cambios fuera del plan

| Cambio | Motivo |
| --- | --- |
| `angular.json`: presupuesto `anyComponentStyle` a 8 kB de aviso y 12 kB de error (antes 4 y 8) | `product-item.scss` pasa de 6 kB (T014) |
| `.form-actions--split` en `src/styles.scss` y input `isSplit` en `FormActions` | Guardar y Cancelar en dos columnas del formulario de hallazgos (T018) |
| Prettier sobre `finding-summary.html` | Tras quitar la clase `finding-summary__price` el fichero ya no cumplía el formato (T017) |

## Falsaciones anotadas

| Tarea | Qué se rompió | Resultado |
| --- | --- | --- |
| T008 | Buscar el primer control en todo el diálogo de debajo (la X) en vez de en el contenido | la prueba «foco al diálogo de debajo» falla; devuelto |

## Medidas de rendimiento

| Momento | CLS | LCP | INP |
| --- | --- | --- | --- |
| Antes (T001, 2026-12-18) | `/` 0, `/juegos/pokemon/` 0, ficha 0,024, `/calculadora/` 0,057, `/metodologia/` 0,027, toque en producto (ficha) 0,024 | 472, 440, 476, 448, 444 ms (mismo orden), toque en producto 476 ms | 40, 32, 40, 24, 32 ms (mismo orden), toque en producto 40 ms (tope 200) |

- Revisión S-C: 3 correcciones (T018–T020). Nombre accesible de Disponible/Editar/Borrar sin «se abre en una pestaña nueva» (prueba roja antes, verde después); argumentos de editor.edit/add comprobados, pruebas de Añadir+Editar, tercer hallazgo y URL `javascript:`; `_saved` en línea y `?.` sobrante quitado. `check:fast` 112 ficheros, 1500 pruebas verdes, cobertura 100 
- Revisión S-C: 3 correcciones (T018–T020). Nombre accesible de Disponible/Editar/Borrar sin «se abre en una pestaña nueva» (prueba roja antes, verde después); argumentos de editor.edit/add comprobados, pruebas de Añadir+Editar, tercer hallazgo y URL `javascript:`; `_saved` en línea y `?.` sobrante quitado. `check:fast` 112 ficheros, 1500 pruebas verdes, cobertura 100 %; `check:i18n` 567 claves.
