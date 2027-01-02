---
type: progress
title: Progreso — seo-geo-base
description: Estado de las tareas de SEO y GEO base.
tags: [sdd, progress]
timestamp: 2026-12-14T12:00:00Z
topic: sdd
slug: seo-geo-base
---

# Progreso — seo-geo-base

- Spec aprobada por el usuario (2026-12-14): las 10 PR por tandas, parando tras cada una; `/calculadora` con calculadora y conversor.
- Plan (ADR-062), tareas y `analyze`: hechos. Hallazgos de `analyze` (A1, A2, M1-M3) corregidos: son 13 PR.
- A petición del usuario, en esta tarea no se lanza `/documentar` de OpenCode.
- T001: hecha (PR 1, rama `feature/seo-geo-base`). Controles: pruebas `check:fast` verde (1395 unitarios, 107 de `tools`), `check:ids` verde; build de `check:fast` verde; seguridad sin dependencias, secretos ni entradas nuevas (`npm audit` no ejecutado); trazabilidad AC1, AC3. Sin revisor (tier 0 previsto; `rsc risk` no ejecutado).
- T001: PR #48.
- T002: hecha (PR 2, `feature/seo-geo-base-2`). Controles: `check:fast` verde (1395 unitarios, 129 de `tools`), `check:meta` verde (12 páginas); la puerta falla con entrada de más y con bot desbloqueado; sin dependencias ni secretos; trazabilidad AC1-AC4, AC14, AC16. Revisor tier 1: aprobada, 3 nits sin corregir (`check-site.mjs` 70 y 126; aviso `MODULE_TYPELESS_PACKAGE_JSON`, sin efecto). Supera 400 líneas (~510, 231 de pruebas); revisión en dos bloques.
- T002: PR #49.
- T003: hecha (PR 3, `feature/seo-geo-base-3`, borrador). Controles: `check:fast` verde (1398 unitarios, 130 de `tools`), `check:meta` verde, `check:i18n` verde (377 claves); sin dependencias ni secretos; trazabilidad AC8, AC10. Sin revisor (tier 0 previsto). Toca además `tools/seo/read-page.mjs`.
- T003: PR #50.
- CI: `tools/preview-server.mjs` no daba tipo a `.txt`, `.xml`, `.json` ni `.png` y rompía `product-copy-move.spec.ts`; corregido en la PR 2. #48, #49 y #50 con 12/12 en verde.
- Imagen `public/share.png` aprobada por el usuario (2026-12-14); #50 lista para revisar.
- Tanda 1 integrada (#48, #49, #50). El usuario pidió seguir con la tanda 2.
- T004: hecha (PR 4, `feature/seo-geo-base-4`). Controles: `check:fast` verde (1403 unitarios, 130 de `tools`), `check:meta` verde (14 páginas), `check:i18n` verde (414 claves), `check:e2e` 331 (falla `calendar.spec.ts:140`, previo en Windows), `check:a11y` 300; sin dependencias ni secretos; trazabilidad AC17, AC18. Revisor tier 1: un should-fix (la regla de texto en `main` no podía fallar), corregido y probado con la página vaciada; sin segunda ronda. ~412 líneas, sin partir.
- T004: PR #51. CI: `O6` se agotó a los 15 min porque instalar Chromium tardó 761 s; relanzado.
- T005: hecha (PR 5, `feature/seo-geo-base-5`). Controles: `check:fast` verde (1403 unitarios, 130 de `tools`), `check:meta` verde (16 páginas), `check:i18n` verde, `check:e2e` 338/339 (falla `calendar.spec.ts:140`, previo en Windows), `check:a11y` 312/312; sin dependencias ni secretos; trazabilidad AC17-AC19 (AC19 completo en PR 8). Sin revisor. Fuera de «Ficheros»: `core/seo/page-links.ts`, `info-page.ts`, `product-edit.spec.ts` (`listitem` acotado a `main`). ~405 líneas, sin partir. Una vez, `route.fetch: Test ended` en `product-copy-move` a 360 px (intermitente, no repetido).
- T005: PR #52. #51 con 12/12 en verde.
- T006: hecha (PR 6, `feature/seo-geo-base-6`). Controles: `check:fast` verde (1403 unitarios, 133 de `tools`), `check:meta` verde (20 páginas), `check:i18n` verde (529 claves), `check:e2e` 347 (falla `calendar.spec.ts:140`, previo en Windows), `check:a11y` 336/336, `check-release` sale 1 solo por el titular; sin dependencias ni secretos; trazabilidad AC17-AC19, AC21, AC22. Sin revisor. ~440 líneas (textos y pruebas), sin partir.
- Tanda 2 integrada (#51, #52, #53). Imagen y textos de la tanda 2 aprobados por el usuario (2026-12-14). El usuario pidió la tanda 3 en piloto automático, parando al terminarla.
- T007: hecha (PR 7, `feature/seo-geo-base-7`). Controles: `check:fast` verde (1403 unitarios, 133 de `tools`), `check:e2e` 347 (falla `calendar.spec.ts:140`, previo en Windows; una vez `marks.spec.ts:642` con `ERR_CONNECTION_REFUSED`, no repetido), `check:a11y` 336/336; `npm audit` no ejecutado; sin dependencias ni secretos; trazabilidad AC20. Sin revisor. Fuera de «Ficheros»: `shared/styles/_mixins.scss` (`section-heading`).
- T007: PR #54.
- T008: hecha (PR 8, `feature/seo-geo-base-8`). Controles: `check:fast` verde (1403 unitarios, 133 de `tools`), `check:meta` verde (21 páginas), `check:i18n` verde (542 claves), `check:e2e` 352 (falla `calendar.spec.ts:140`, previo en Windows), `check:a11y` 342/342; sin dependencias ni secretos; `npm audit` no ejecutado; trazabilidad AC17-AC20, AC22. Revisor tier 1: un should-fix (el formulario publicado borraba lo escrito antes de hidratar), corregido en `shared/ui/form/field-control` con prueba roja y luego verde, y 2 nits; segunda ronda con `finding-verifier`: corregido. Borde aceptado: volver a la primera opción de un orden guardado antes de hidratar no se adopta. 13 ficheros (límite 12), ~315 líneas, sin partir. Fuera de «Ficheros»: `field-control.ts`, `shared/ui/text-sections`, `info-page`.
- T008: PR #55.
- PR #54 y #55 integradas en `develop` (el usuario integró la 8, que llevaba la 7).
- T009: hecha (PR 9, `feature/seo-geo-base-9`). Controles: `check:fast` verde (1408 unitarios, 133 de `tools`), `check:meta` verde (21 páginas), `check:i18n` verde (548 claves), `check:e2e` 353 (falla `calendar.spec.ts:140`, previo en Windows), `check:a11y` 342/342; sin dependencias ni secretos; `npm audit` no ejecutado; trazabilidad AC11, AC12. Sin revisor. ~135 líneas; `updated` es opcional en `CatalogExpansion` (decisión del usuario, 2026-12-14) para no tocar el conversor antiguo. `e2e/home.spec.ts` cambia un selector (`.first()`), mismo texto esperado. La igualdad fecha visible = `lastmod` la exige la puerta de T014. La spec apunta ahora su `branch` a la rama en curso.
- T009: PR #56.
- T014: hecha (PR 9b, `feature/seo-geo-base-9b`). Controles: `check:fast` verde (1410 unitarios, 134 de `tools`), `check:meta` verde (21 páginas), `check:i18n` verde (552 claves), `check:e2e` 355 (falla `calendar.spec.ts:140`, previo en Windows), `check:a11y` 342/342; puertas nuevas vistas fallar con la web anterior; sin dependencias ni secretos; `npm audit` no ejecutado; trazabilidad AC11, AC12. Sin revisor. 13 ficheros (límite 12), ~263 líneas; `e2e/catalog.spec.ts` añade un desplazamiento hasta la foto (carga diferida), misma expectativa.
- Tanda 3 integrada (#54 a #57). El usuario pidió seguir con la tanda 4 (2026-12-14).
- T010: hecha (PR 10, `feature/seo-geo-base-10`). Controles: `check:fast` verde (1424 unitarios, 134 de `tools`), `check:meta` verde (21 páginas), `check:i18n` verde (554 claves), `check:e2e` 355 (falla `calendar.spec.ts:140`, previo en Windows), `check:a11y` 342/342; `check:secrets` no se ejecuta en local (gitleaks sin versión para win32), lo cubre CI; sin dependencias ni secretos; trazabilidad AC5-AC9. Revisor tier 1 (seguridad): aprobada; 1 nit sin corregir (con catálogo parcial, una expansión sin cargar conserva el `<head>` de la página anterior, ya pasaba con el título). 461 líneas y 14 ficheros (límite 400/12), sin partir porque la mitad quedaría sin uso; revisión en dos bloques.
- T010: PR #58.
- T011: hecha (PR 11, `feature/seo-geo-base-11`). Controles: `check:fast` verde (1424 unitarios, 143 de `tools`), `check:meta` verde (21 páginas, con datos estructurados), `check:e2e` 357 (falla `calendar.spec.ts:140`, previo en Windows); puerta vista fallar con `Offer` y una URL inexistente, y el e2e sin el borrado; sin dependencias ni secretos; trazabilidad AC5-AC9, AC13, AC16. Sin revisor (panel de cierre). ~401 líneas, 4 ficheros. Fuera de «Ficheros»: `tools/seo/read-page.mjs`. `check:i18n` y `check:a11y` no se ejecutaron: no toca textos ni la app.
- T011: PR #59.
- T012: hecha (PR 12, `feature/seo-geo-base-12`). Perfil móvil, LCP 276-332 ms y CLS 0 en las cinco páginas (`check:perf` 6/6); `initial` 470,64 kB (aviso en 500). La medida sustituye las imágenes de terceros por 1 px: su peso no se mide. Controles: estilo, capas, compilación, 143 de `tools`, 1424 unitarios, `check:i18n`, `check:e2e` 357 (falla `calendar.spec.ts:140`, previo en Windows), `check:a11y` 342/342, `check:meta` (21 páginas), `check:ids`, `check:dup` verdes; `check:secrets` no ejecutado en local; `check-release` sale 1 solo por el titular; sin dependencias ni secretos; trazabilidad AC15. ~88 líneas. Sin revisor.
- T012: PR #60. #58, #59 y #60 integradas.
- T013: panel de tres revisores hecho (sin bloqueos), correcciones en `feature/seo-geo-base-fix` (PR #61, CI 12/12), registros en `reviews/` y `verifications/`. Decisiones del usuario (2026-12-14): nota de tipos de cambio en inglés y `dateModified` con la fecha de los datos.
- PR #61 integrada. Validador público (2026-12-14, por el usuario): 0 en las cuatro páginas. **Feature cerrada.**

## Pendiente del usuario

- Revisar los textos: tandas 3 y 4, notas de tipos en inglés (`fxNoteEn`) y privacidad (es y en).
- Nombre y correo del titular (bloquea publicar).
