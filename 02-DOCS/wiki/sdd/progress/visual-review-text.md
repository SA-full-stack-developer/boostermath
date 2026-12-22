---
type: progress
title: Progreso — Revisión visual, trozo 5c (datos y páginas de texto)
description: Estado de la feature visual-review-text, entrega 5c — sesión S-A (páginas de texto).
tags: [sdd, progress]
topic: sdd
slug: visual-review-text
---

# Progreso — Revisión visual, trozo 5c (datos y páginas de texto)

Rama `feature/visual-review-text`. [Spec](../specs/visual-review-text.md) · [Plan](../plans/visual-review-text.md) (`## Tasks`).

## Estado

S-A (T001 a T013) hecha el 2026-12-22. Falta S-B (datos y cierre).

## Reparto de sesiones

| Sesión | Tareas | Qué |
| --- | --- | --- |
| S-A | T001 a T013 | Páginas de texto: ancho de lectura, índice y anclas |
| S-B | T014 a T018 | Datos y cierre |

## Medidas base

Antes de tocar código (T001, `npx ng build`): paquete inicial «Initial total» 504,89 kB (135,76 kB transferidos); aviso en 505 kB.

## Controles positivos

- T008: con el selector `main > p` la prueba «finds the introduction inside a block of main» falla; con `main p`, pasa. La negativa (sin ningún `p`) falla con ambos.
- T011: la misma medida con `max-width: none` da más de 100 caracteres por línea (prueba automática en `text-pages.spec.ts`).
- T012: con `setOffset([0, 0])` y `scroll-margin-top: 0` (cambio temporal, revertido) fallan 9 pruebas de 5c-8 (el encabezado queda pegado al borde). Con el último encabezado de la lista no fallaba porque el final de la página limita el desplazamiento; por eso las pruebas usan el cuarto.

## Tareas

| ID | Tarea | Estado |
| --- | --- | --- |
| T001 | Medida de partida y reparto | hecho: 504,89 kB |
| T002 | Traslado de `.form-actions__*` | hecho: a `form-actions.scss`, mismo aspecto; `styles.scss` conserva `.form-actions`; paquete 504,32 kB; `form-windows`, `form-windows.a11y` y `findings` 114/114 sin tocarlos |
| T003 | `$reading-width` y `focus-ring` | hecho: `focus-ring` lo usa el anillo global; `focus.spec` 12/12 |
| T004 | `anchor-id.spec.ts` en rojo | hecho: fallaba por `TS2307` (módulo inexistente) |
| T005 | `anchorId` | hecho: 6/6; usa `foldText` |
| T006 | `TextSections` con `anchors` | hecho: `text-sections.scss` con clase `text-sections__heading` (`scroll-margin-top` y anillo con `:focus`); `home` y `site-pages` 33/33 |
| T007 | `PageIndex` | hecho: `nav` con párrafo como nombre, lista en rejilla, enlaces con `routerLink` y fragmento; `common.onThisPage` es/en |
| T008 | `InfoPage` y `check:meta` | hecho: `info-page.spec` 14/14 (3 casos nuevos; U1 solo cambia el camino de «lista que sigue a Ver también»); `check-meta.mjs` con `main p` y `export const checkSitePage`; `check-meta.test.mjs` 8/8; `check:meta` 21 páginas |
| T009 | `CalculatorPage` | hecho: clase `calculator-page__text` en la introducción y las secciones |
| T010 | Router | hecho: `anchorScrolling`, `setOffset([0, 16])` en el inicializador existente, sin transición si hay fragmento |
| T011 | Pruebas 5c-5 y 5c-6 | hecho: `e2e/text-pages.spec.ts`, con control positivo automático |
| T012 | Pruebas 5c-7, 5c-8 y 5c-9 | hecho: mismo fichero; HTML servido con JavaScript apagado |
| T013 | Cierre de S-A | hecho: ver «Cierre de S-A» |

## Cierre de S-A

- Paquete inicial: 504,47 kB (135,85 kB transferidos), por debajo de 505 kB y sin aviso de `anyComponentStyle`.
- `VITEST_MAX_WORKERS=2 npm run check:fast`: verde (159 de herramientas y 1649 unitarios en 122 ficheros; `check:dup` 0 clones). `check:i18n`: 621 claves iguales. `check:meta`: 21 páginas. `npm run build` sin error.
- `npm run check:e2e -- --workers=3`: 947/947. `npm run check:a11y -- --workers=3`: 670/670.
- Restos: `git grep --untracked "form-actions__" -- src/styles.scss` sale con 1.

## Desvíos

- El margen `setOffset([0, 16])` va dentro del `provideAppInitializer` que ya existía, no en uno nuevo.
- `checkSitePage` se prueba escribiendo una página temporal en `dist/boostermath/browser/check-meta-test/`, que se borra al terminar.
- Las pruebas 5c-8 saltan al cuarto encabezado, no al último (el final de la página limita el desplazamiento y no detecta el margen).
