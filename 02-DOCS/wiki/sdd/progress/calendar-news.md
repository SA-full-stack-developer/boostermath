---
type: progress
title: Progreso — Calendario y noticias
description: Registro de la feature calendar-news (ASDD en piloto automático).
tags: [sdd, progress]
topic: sdd
slug: calendar-news
---

# Progreso — Calendario y noticias

Rama `feature/calendar-news`. [Spec](../specs/calendar-news.md) · [Plan](../plans/calendar-news.md).

## T001 — Datos puros, guardado y store — 2026-12-10

- Hecho en TDD: rojo (módulos y exportaciones inexistentes) y después verde.
- Controles por tarea: `check:fast` pasa (707 unitarios y 80 de `tools`); `check:e2e` pasa (208, cubre los tres editores que adoptan el guardado común, R5); `check:secrets` sin fugas; `npm audit` sin vulnerabilidades; `check:i18n`, `check:a11y` y `check:meta` no ejecutados (sin textos ni pantallas).
- Tamaño por encima de `review_budget`: la revisión va en dos partes (datos puros; guardado y store).

Decisiones no obvias:

- `core/data/own-list.ts` junta ocultar, restaurar y quitar lo propio; `calendar.ts` y `news.ts` los reexportan o especializan.
- `CALENDAR_FILE` y `NEWS_FILE` salen de `catalog.repository.ts` para que el store no repita los nombres.
- `addEntry` devuelve la misma referencia si la fecha o el título no valen (así `commit` responde `blocked`). `addSite` responde `invalid` también con un nombre de más de 120 caracteres.
- `visibleSites` descarta cualquier enlace guardado que no sea `http`/`https`.
- `Day` y `Hex` del plan son `string`; no se crean alias.
- Para T002: si se añade como propia una web del catálogo oculta y luego se restaura, dos filas comparten `key`; la lista debe distinguirlas por `isOwn` y `key`.

### Correcciones de la revisión de T001 — 2026-12-10

- F1: la regla de ocultas del catálogo (visibles y contador) vive en `splitHidden` de `core/data/own-list.ts`. Las ocultas de juegos de la biblioteca son otro código, anterior a la feature, y no se tocan.
- F3: `month.ts` construye las fechas con `setUTCFullYear`; los años 0-99 ya no saltan a 19xx.
- F2: las pruebas de `localDay` y `longDay` fijan su zona horaria; las dos mutaciones fallan también con `TZ=UTC`.
- Controles: `check:fast` pasa; `check:secrets` sin fugas; `check:e2e`, `check:i18n`, `check:a11y`, `check:meta` y `npm audit` no ejecutados en esta ronda (sin pantalla, textos, editores ni dependencias tocados).
- rsc risk: tier 2 (ruta migrations, 2 líneas); un revisor por tarea según AGENTS.md, panel de tres refutadores en el cierre; aprobación humana en la integración de la PR.
