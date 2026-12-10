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

## T003 — Calendario — 2026-12-10

- Hecho en TDD: rojo (`monthName` y `own-commits` inexistentes; 10 recorridos de calendario y AC16 sin página) y después verde.
- Tests: pasan `check:fast` (718 unitarios y 80 de `tools`), `calendar.spec` con `migration.spec` (16), `calendar.a11y` (4), toda la suite e2e (230) y toda la de accesibilidad (57).
- Build: pasan `check:build` (en `check:fast`), `check:i18n` (285 claves) y `check:meta` (12 páginas).
- Seguridad: `check:secrets` sin fugas y `npm audit` sin vulnerabilidades; sin enlaces ni `innerHTML` nuevos.
- Trazabilidad: AC1–AC10 y AC16–AC20 (calendario) en `calendar.spec`, `calendar.a11y` y `migration.spec`.
- Tamaño por encima de `review_budget`: la revisión va en dos partes (página y piezas comunes con noticias; formulario y e2e).

Decisiones no obvias:

- Lo común con noticias sale de la feature: `app-own-page`, `app-own-actions` y `app-own-form` en `shared/ui`, la clase global `.own-list`, `core/data/own-commits.ts` y `e2e/support/own-list.ts`. Los e2e de noticias protegen el cambio.
- Los editores exponen `commits` (quitar, ocultar, restaurar) en lugar de los tres métodos de las interfaces del plan.
- Las confirmaciones usan textos neutros comunes (`common.own`); cambia la redacción que tenían las de noticias.
- `monthName` da el título de la lista como en el boceto («Noviembre», en mayúscula por CSS).
- Pulsar el día ya elegido lo deja elegido; «Ver todo el mes» vuelve al mes y lleva el foco al título de la lista.

### Correcciones de la revisión de T003 — 2026-12-10

- F1–F8 comprobados contra el código y corregidos; ninguno era falso.
- F1 y F8 en rojo primero. F2 se prueba con un mutante: sin el color del punto, los dos recorridos de AC4 fallan.
- F1: el punto lleva borde; el día solo tiene borde cuando está elegido, así no se confunde en `forced-colors`.
- F4: `core/validators/required.ts` da `requiredError()` y `requiredNameError()`. Son funciones porque Signal Forms escribe el campo dentro del objeto de error; la constante compartida de T003 era un fallo latente.
- F7: `app-own-page` recibe `texts`; sigue recargando el catálogo con `CatalogStore`, que es de `core` y sirve a cualquier lista.
- El recorrido de teclado de `calendar.a11y` fallaba a veces ya en a375999 (8 de 40): pulsaba Escape antes de abrirse el diálogo. Ahora espera.
- Controles: pasan `check:fast` (720 unitarios), `check:i18n` (286), `check:meta`, `calendar.spec` con `migration.spec` (17), `calendar.a11y` (4), repeticiones sin fallos (a11y 240, e2e 220), `check:e2e` (231), `check:a11y` (57), `check:secrets` y `npm audit`. Trazabilidad: AC4, AC5, AC8 y AC20.
- ADR-054 recoge la desviación frente al plan.

## Cierre (2026-12-10)

- Hecho: `npm run check` completo, panel de tres refutadores sobre `4d3c421`, correcciones (`aa8fe10`), segunda ronda con un verificador y [verificación](../verifications/calendar-news-2026-12-10.md).
- El usuario autorizó empezar el cierre con el 28 % del bloque de uso.
- La puerta de `rsc` exige el panel sobre el último código. El usuario aprobó repetirlo sobre `4d3c421..aa8fe10`: tres refutadores, sin hallazgos. Lista para integrar.
- Documentación pendiente, va en otra PR: `opencode run --command documentar` falla con `Unrecognized flag: --command`. Hay que actualizar el comando en `AGENTS.md`.
- PR #28 (documentación): cerrada el 2026-12-10; su contenido ya está en `develop` (`b9c6cf6`), y el choque en `02-DOCS` se resolvió en esta rama al traer `develop`.

## Cierre: correcciones del panel (2026-12-10)
- C1, C2, C3 y T1–T5 comprobados contra el código y corregidos; ninguno era falso.
- C1 en rojo primero (e2e con teclado, `es-ES` y pausa entre teclas; sin pausa no se reproduce). `app-text-field` ya no enlaza `[value]`: un `afterRenderEffect` escribe el campo solo si difiere, así el valor vacío de una fecha a medias no borra los segmentos. Afecta a todos sus usos.
- C3: `merge-data.ts` toma `Calendar` y `News` de `core/data`.
- T1–T5: cada prueba falla con su mutante (T3, con cada uno de los cuatro botones); mutantes retirados.
- Controles: `npm run check` completo en verde (80 de `tools`, 720 unitarios, 286 claves, 234 e2e, 57 de accesibilidad, 12 páginas, sin secretos) y `npm audit` sin vulnerabilidades. Trazabilidad: AC3, AC4, AC7, AC17 y AC20. No se ha probado el tecleo por segmentos en las otras dos fechas (expansión y producto); usan el mismo `app-text-field`.

## Traer `develop` con `angular-22` (2026-12-11)

- ADR-051 es la de Angular; las de esta feature pasan a ADR-052, ADR-053 y ADR-054.
- `CalendarEditor`, `NewsEditor` y `CatalogRepository` usan `@Service()` (§10.12).
- Sin `@defer` nuevo: los formularios de calendario y noticias van en la página, no se abren al pulsar, y la confirmación no es un formulario.
- Controles: `npm run check` en verde (80 de `tools`, 720 unitarios, 289 claves, 251 e2e, 57 de accesibilidad, 12 páginas, sin secretos) y `prettier --check .`.

## Merge de `develop` (2026-12-11)

- Traído `develop` en `e5d6905` (con `angular-22`). Choques resueltos en el índice, las decisiones y `catalog.repository.ts`.
- Las decisiones de esta feature pasan a ADR-052, ADR-053 y ADR-054; ADR-051 es la de Angular.
- Un revisor sobre la resolución: sin hallazgos. [Verificación](../verifications/calendar-news-2026-12-11.md).
- Siguiente paso: PR contra `develop`; el merge es del usuario.
