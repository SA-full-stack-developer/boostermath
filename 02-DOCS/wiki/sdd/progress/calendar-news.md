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

## T002 — Noticias — 2026-12-10

- Hecho en TDD con los e2e: rojo (10 recorridos sin página) y después verde.
- Tests: pasan `check:fast`, `news.spec` (10), `news.a11y` (4), `check:e2e` (218) y `check:a11y` (53).
- Build: pasan `check:build` (en `check:fast`), `check:i18n` y `check:meta`.
- Seguridad: `check:secrets` sin fugas y `npm audit` sin vulnerabilidades; los enlaces solo salen de `visibleSites` (`http`/`https`), con `noopener noreferrer`.
- Trazabilidad: AC1, AC11–AC15 y AC17–AC20 (noticias) cubiertos por los dos e2e nuevos.
- Tamaño por encima de `review_budget`: la revisión va en dos partes (pantalla y editor; e2e).

Decisiones no obvias:

- El `nav` nuevo se llama «Secciones» (`common.sections`); T003 pone «Calendario» delante de «Noticias».
- El foco pasa al título tras restaurar y tras un reintento que funciona, porque el botón pulsado desaparece.
- El formulario tiene su propio aviso de guardado, junto al botón; la página usa otro para quitar, ocultar y restaurar.
- Si `addSite` rechaza lo que el formulario dio por bueno (cambio en otra pestaña), el editor responde `blocked`.
- Un e2e que parte de una página prerenderizada recibe `noticias.json` de la caché de transferencia y `page.route` no lo cambia; se parte de una ruta en cliente.

### Correcciones de la revisión de T002 — 2026-12-10

- F1–F7 comprobados contra el código y corregidos; ninguno era falso.
- El `href` de una web es el enlace normalizado; ocultar y quitar siguen usando la url guardada (`key`). Rojo primero.
- `takenUrls` vive en `core/data/news.ts` y `nameLengthError` en `core/validators` (T003 la reutiliza).
- `mixins.muted-small` sustituye las copias exactas del par color secundario y letra pequeña, también fuera de noticias.
- Controles: pasan `check:fast` (713 unitarios), `check:i18n`, `check:meta`, `news.spec` (11), `news.a11y` (4), `check:e2e` (219), `check:a11y` (53), `check:secrets` y `npm audit`. Trazabilidad: AC12, AC14, AC15 y AC20.
