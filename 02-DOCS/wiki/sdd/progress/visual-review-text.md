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

S-A (T001 a T013) hecha el 2026-12-22. S-B (T014 a T019) hecha el 2026-12-22; ver «Cierre de S-B».

## Reparto de sesiones

| Sesión | Tareas | Qué |
| --- | --- | --- |
| S-A | T001 a T013 | Páginas de texto: ancho de lectura, índice y anclas |
| S-B | T014 a T019 | Datos y cierre |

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

## Tareas de S-B

| ID | Tarea | Estado |
| --- | --- | --- |
| T014 | `DataPage` | hecho: dos `section` con `h2` (`data.page.backup`, `data.page.danger` leídos con `texts()`), `data-page.scss` nuevo, botón `data-page__reset` de contorno en `--color-ko`; se borran los párrafos de cada botón; `button--danger` sigue en uso (diálogo y expansión) |
| T015 | Pruebas de datos | hecho: 10 casos nuevos en `e2e/data.spec.ts` (solo líneas añadidas); rojas antes del código (10 fallos) |
| T016 | `e2e/text-pages.a11y.spec.ts` | hecho: 60 casos + control positivo de `color-contrast` |
| T017 | `e2e/visual-review-text.capture.spec.ts` | hecho: 108 capturas en `verifications/visual-review-text/` (incluye `datos-confirmacion`) |

## Desvíos de S-B

- Los done-checks con `git grep "data.page.danger"` salen con 1: el código lee las claves con `texts().danger`, no con la cadena. Las claves están en `es.json` y `en.json`.
- `npx vitest run <fichero>` directo no resuelve los alias; el unitario de `DataPage` corre dentro de `check:unit`.
- `expectNoTruncation` se aplica a `h1, h2, p, a, button`, no a `main`: el `input` de archivo oculto lleva `text-overflow: ellipsis` global y no se ve.

## Cierre de S-B

- T018: `npm run check:e2e -- --workers=3` 958/958; `npm run check:a11y -- --workers=3` 731/731. Ninguna prueba existente cambió (`git diff -U0 develop -- e2e/data.spec.ts` solo añade).
- Paquete inicial: 504,56 kB (135,68 kB transferidos), por debajo de 505 kB.
- T019: `check:style`, `check:layers`, `check:build` (con `build:site`), `check:unit` (159 de herramientas y 1649 unitarios), `check:i18n` (623 claves), `check:meta`, `check:ids` y `check:dup`, uno a uno, con 0. `check:secrets` no corre en Windows (gitleaks no está fijado para win32_x64): lo cubre la CI. `package.json` y `package-lock.json` sin cambios. `git grep "form-actions__bar" "form-actions__notice" -- src/styles.scss` sale con 1.
- Para el usuario: Safari y Firefox (salto y foco); la medida de ancho con la letra de la CI (Linux) se confirma al abrir la PR; revisar las capturas (índice largo en móvil, riesgo 4).

## Ajuste tras ver las capturas: columna centrada

- Pedido del usuario: en ordenador la columna de 60ch quedaba pegada a la izquierda. Ahora va centrada en las páginas de texto, en el bloque de texto de la calculadora y en la página de Datos, con el h1, el índice y el contenido dentro de la columna. Cabecera y pie, móvil, anclas, margen del encabezado y prerender, sin cambios. Spec actualizada (criterio 5c-5).
- Prueba nueva en `e2e/text-pages.spec.ts`: a 1280 px el centro del h1 y el del primer párrafo coinciden con el centro de la ventana y tienen el mismo ancho; a 320 y 360 px el h1 y el texto comparten borde izquierdo y ancho. En rojo antes del estilo.
- Capturas de páginas de texto, calculadora y datos regeneradas. Paquete inicial 504,56 kB.
