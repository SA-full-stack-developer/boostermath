---
type: progress
title: Progreso — Revisión visual, trozo 5b (calendario y noticias)
description: Estado de la feature visual-review-lists, entrega 5b — sesiones S-A (piezas y noticias), S-B (calendario) y S-C (cierre).
tags: [sdd, progress]
topic: sdd
slug: visual-review-lists
---

# Progreso — Revisión visual, trozo 5b (calendario y noticias)

Rama `feature/visual-review-lists`. [Spec](../specs/visual-review-lists.md) · [Plan](../plans/visual-review-lists.md) (`## Tasks`).

## Estado

Sesiones S-A, S-B y S-C (T001 a T025) hechas el 2026-12-22. Falta: la revisión final y, del usuario, probar `<details>` y ↗ en Safari y en un móvil real.

## Reparto de sesiones

| Sesión | Tareas | Qué |
| --- | --- | --- |
| S-A | T001 a T011 | Piezas compartidas y noticias |
| S-B | T012 a T020 | Calendario; se borran `OwnForm`, `OwnActions` y `.own-list*` |
| S-C | T021 a T025 | Cierre: letra ancha, a11y, capturas, baterías enteras, medida final |

## Tareas

| ID | Tarea | Estado |
| --- | --- | --- |
| T001 | Medida de partida y reparto | hecho: ver «Medidas base» |
| T002 | Mixin `round-button` | hecho: `CloseButton` lo usa sin cambiar su aspecto; `close-button.spec.ts` 49/49; `color-dot` no se crea (lo decide S-B) |
| T003 | Unitario de la inicial en rojo | hecho: fallaba por `initial` inexistente (import y propiedad) |
| T004 | `initial` en `visibleSites` | hecho: `news.spec.ts` 24/24 (8 casos de la inicial más una por web); dos `toEqual` completos ganan `initial: 'O'` |
| T005 | `OwnHeading` | hecho: `h2` enfocable, botón primario con icono `plus` y nombre «Añadir», salida `added` y `focus()` (la usa el calendario en S-B) |
| T006 | `OwnRow` | hecho: hueco `[appOwnLead]`, etiqueta de origen, botón redondo de 44 px; `common.own.own` es «Propia» |
| T007 | `NewsForm` en ventana | hecho: `FormModal`, sección «Web», `SaveOutcome.save`, salida `closed`; `NewsForm.focus` borrado; `news-form.spec.ts` con `stubShowModal`, misma aserción |
| T008 | `NewsPage` | hecho: `h2` «Webs», `@defer` con `@error`, filas con `OwnRow`, inicial, enlace con nombre «<nombre> (se abre en una pestaña nueva)» y flecha oculta; `news-page.scss` nuevo |
| T009 | Pruebas existentes | hecho: C1 (7 «Tuya» a «Propia»), C3 (AC13 de noticias), B2 (5), B3 (3), B5 (2) de camino; ventana de noticias en `WINDOWS`; 129/129 |
| T010 | Pruebas nuevas de noticias | hecho: 15 nuevas en `news.spec.ts` (27 en total); controles positivos hechos |
| T011 | Cierre de S-A | hecho: ver «Cierre de S-A» |

| T012 | `groupByDay` en rojo | hecho: fallaba por función inexistente |
| T013 | `groupByDay` | hecho: propias primero (la última arriba), luego catálogo; `core/utils` sin cambios |
| T014 | `CalendarDay` | hecho: 3 filas y `<details>` nativo; los dos títulos del `summary` se alternan por CSS con `[open]`; sin `aria-expanded` |
| T015 | `CalendarForm` en ventana | hecho: secciones «Entrada» y «Aspecto», `added` y `closed`; spec con `stubShowModal` |
| T016 | `CalendarPage` | hecho: `OwnHeading`, `@defer`, `h3` por día, insignia `data-count` pintada con `content`, tabla que usa solo el margen, botones de mes de 44 px; mixin `color-dot` creado (lo usan cuadrícula y fila) |
| T017 | Borrado | hecho: `own-form/`, `own-actions/`, `[appOwnForm]`, `.own-list*`, `InputModality` y `ElementRef` del calendario |
| T018 | Pruebas existentes | hecho: C2 (AC3, AC4, AC17), C3 (AC7), B1 (4), B4 (2); ventana de calendario en `WINDOWS` |
| T019 | Pruebas nuevas | hecho: 6 nuevas en `calendar.spec.ts`; control positivo de la insignia hecho |
| T020 | Cierre de S-B | hecho: ver «Cierre de S-B» |
| T021 | Letra ancha | hecho: calendario (día con 5 colores, nombres largos, `summary`, botones de mes y días a 320) y noticias, en es y en, a 320 y 360 con `expectFits` y `expectNoTruncation`; las dos ventanas ya las cubría `form-windows.spec` |
| T022 | Accesibilidad | hecho: `own-lists.a11y.spec.ts`, 84 pruebas (5 pantallas y 2 ventanas con errores, 3 anchos, 2 temas, es y en) |
| T023 | Capturas | hecho: `visual-review-lists.capture.spec.ts`, 84 capturas en `verifications/visual-review-lists/` |
| T024 | Baterías enteras | hecho: ver «Cierre de S-C» |
| T025 | Cierre | hecho: ver «Cierre de S-C» |

## Medidas base

Antes de tocar código (T001, `npx ng build`):

| Trozo | Bruto | Transferido |
| --- | --- | --- |
| Inicial (`main` + `styles`) | 504,88 kB | 135,71 kB |

- El plan dice 504,88 kB y el prototipo 504,90 kB; el aviso salta en 505 kB (margen de partida: 0,12 kB).
- Reparto previsto de las sesiones: S-A ~450 líneas, S-B ~500, S-C ~250.

## Cierre de S-A

- Paquete inicial tras S-A: 504,95 kB (135,80 kB transferidos), por debajo de 505 kB y sin aviso de `anyComponentStyle`. Las reglas `.own-list*` de `src/styles.scss` siguen hasta S-B.
- `VITEST_MAX_WORKERS=2 npm run check:fast`: verde (estilo, capas, repetición, tipos y `ng build`; 157 de herramientas y 1633 unitarios en 121 ficheros).
- `npm run check:i18n`: 615 claves iguales en es y en.
- `npm run check:e2e -- --workers=3`: 830/830. `npm run check:a11y -- --workers=3`: 578/578. Las pruebas de calendario siguen verdes (solo cambió «Tuya» a «Propia»).

## Cierre de S-B

- Paquete inicial: 504,89 kB (135,76 kB transferidos), por debajo de 505 kB; sin aviso de `anyComponentStyle`.
- `VITEST_MAX_WORKERS=2 npm run check:fast`: verde (1634 unitarios en 121 ficheros). `check:i18n`: 620 claves iguales.
- `npm run check:e2e -- --workers=3`: 841/841. `npm run check:a11y -- --workers=3`: 586/586 (incluye `form-windows.a11y.spec`).
- Restos: `git grep --untracked` de `OwnForm`, `OwnActions`, `appOwnForm`, `.own-list` y `own-list__` sale con 1.

## Cierre de S-C

- Paquete inicial: 504,89 kB (135,76 kB transferidos), sin cambio desde S-B: por debajo de 505 kB y sin aviso.
- Uno a uno, todos con salida 0: `check:style`, `check:layers`, `check:build`, `check:unit` (1634 unitarios en 121 ficheros más los de `tools`), `check:i18n` (620 claves), `check:e2e -- --workers=3` 847/847, `check:a11y -- --workers=3` 670/670, `check:meta`, `check:ids`, `check:dup` (0 clones) y `check:perf` 13/13.
- `check:secrets` NO corre en Windows (`gitleaks is not pinned for win32_x64`): lo cubre la CI.
- Cuatro `ng build` hechos (`check:build`, `check:e2e`, `check:a11y`, `check:meta`).
- Restos: `git grep --untracked` de `OwnForm`, `OwnActions`, `.own-list`, `own-list__` y `Tuya` sale con 1; `OwnHeading` sale con 0. `package.json`, `package-lock.json` y `core/utils` sin diff frente a `develop`; `features/calendar` con diff. Ninguna clave de i18n de calendario, noticias y `common.own` queda sin uso.
- Para el usuario: probar `<details>` y la flecha ↗ en Safari y en un móvil real; mirar las capturas.

## Controles positivos

- `news.spec.ts` 5b-6 y 5b-7: con `target="_blank"` y la inicial quitados (cambio temporal, revertido) las dos pruebas fallan; con ellos, pasan.
- T021: quitar `min-width: 0` de `.own-row__body` no hace fallar nada, porque `overflow-wrap: anywhere` del nombre ya reduce el ancho mínimo. El control válido es cambiar `overflow-wrap: anywhere` por `normal` (temporal, revertido) con un nombre de 40 caracteres sin espacios: las 8 pruebas 5b-14 fallan.
- T022: con el color de la etiqueta de origen a `#c8c8c8` (temporal, revertido) fallan 24 de las 84 pruebas.
- 5b-1: la prueba afirma que no hay `textbox` en la página y, después, que aparece al pulsar «Añadir».

## Desvíos

- `news.spec.ts` AC13: aserción de vaciado cambiada a «la ventana se cierra y, al reabrirla, el enlace está vacío y sin `aria-invalid`» (C3, aprobado).
- `news.spec.ts` «could not save»: se oculta primero y se guarda después (plan §5.3, B2).
- `OwnHeading.focus()` queda sin uso hasta S-B (el calendario le devuelve el foco desde «Ver todo el mes»).
- `OwnForm` y `OwnActions` siguen: el calendario aún los usa; se borran en S-B.
- S-B, locator de AC4/AC5 `dots`: ahora excluye la insignia (`:not([data-count])`); cambia el camino, no la aserción.
- S-B, «could not save»: se pulsa Cancelar antes de comprobar el mes (la ventana modal lo deja inerte); misma aserción.
- S-B, la tabla del calendario mide 7 × (44 + 1,5) px como mínimo: con 7 × 44 los botones salían a 42,8 px por los bordes colapsados.
- `OwnHeading.focus()` ya lo usa el calendario; `OwnForm` y `OwnActions` borrados.

## Panel de cierre

- Menores corregidos: foco al primer error en las ventanas de calendario y noticias (probado quitando `onInvalid` de `SaveOutcome`: fallan AC8 y AC14), X de «Cerrar» en calendario 5b-5, formato del contador en 5b-9 con `expect(match)` previo, día 16 de 5b-14 por su nombre accesible, `closed` en `news-form.spec` y `calendar-form.spec` (quitar `closed.emit()` los hace fallar), `put`, `COLORS` y `NEWS` en `e2e/support/lists.ts`.
- Plan T021: el control positivo pasa de `min-width: 0` (mutante equivalente) a `overflow-wrap: anywhere`.
- Etiqueta inglesa: se queda «Yours».
