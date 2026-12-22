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

Sesión S-A (T001 a T011, sin commit) hecha el 2026-12-22. Siguiente: S-B (calendario, T012 a T020).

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

## Controles positivos

- `news.spec.ts` 5b-6 y 5b-7: con `target="_blank"` y la inicial quitados (cambio temporal, revertido) las dos pruebas fallan; con ellos, pasan.
- 5b-1: la prueba afirma que no hay `textbox` en la página y, después, que aparece al pulsar «Añadir».

## Desvíos

- `news.spec.ts` AC13: aserción de vaciado cambiada a «la ventana se cierra y, al reabrirla, el enlace está vacío y sin `aria-invalid`» (C3, aprobado).
- `news.spec.ts` «could not save»: se oculta primero y se guarda después (plan §5.3, B2).
- `OwnHeading.focus()` queda sin uso hasta S-B (el calendario le devuelve el foco desde «Ver todo el mes»).
- `OwnForm` y `OwnActions` siguen: el calendario aún los usa; se borran en S-B.
