---
type: progress
title: Progreso — Revisión visual, trozo 1 (identidad)
description: Estado de la feature visual-review en su trozo 1 — spec y plan aprobados, tareas escritas, sin código.
tags: [sdd, progress]
topic: sdd
slug: visual-review
---

# Progreso — Revisión visual, trozo 1 (identidad)

Rama `feature/visual-review`. Modo manual. [Spec](../specs/visual-review.md) · [Plan](../plans/visual-review.md).

## Estado — 2026-12-17

- Fase actual: `tasks` corregida tras `analyze` (informe `verifications/visual-review-analyze-2026-12-17.md`, sección «Corregido») y reajustada el 2026-12-17 por dos decisiones del usuario (aprobado por el usuario); siguiente: `analyze` del delta.
- Subagentes del trozo 1 (decisión del usuario, 2026-12-17: menos subagentes y revisión agrupada, aprobado por el usuario): 3 `developer` (sesiones S-A, S-B, S-C) sin revisor por tarea; cierre con `verify` y los 3 refutadores una ronda sobre 5 trozos (6 si pasa de 400 líneas); rondas 2 y 3 con `finding-verifier` (0 a 4). Desde ahora 7 firmes, hasta 11. Total del trozo 14, hasta 18 (antes 22 a 24).
- Spec aprobada (2026-12-16). Plan aprobado (2026-12-17) con P1 a P4 resueltas: sin logo ni llama, ADR-064 aprobado, un grosor 800 (el 600 se quitó el 2026-12-17), icono ≈.
- Sin código escrito. Ninguna tarea hecha.

## Tareas

| ID | Tarea | Estado |
| --- | --- | --- |
| T001 | Paleta, letra de títulos y base global | hecho salvo la letra: los `.woff2` pesan más de 50 KB (ver «Bloqueo S-A») |
| T002 | `app-icon` y `status-tag` como sello | hecho |
| T003 | Marcas y catálogo con iconos | pendiente |
| T004 | Iconos en `filter-panel`, `own-actions`, `own-page`; borrar el `::before '✓ '` y reescribir su e2e | pendiente |
| T011 | Icono de estado puesto en tema (`app`) y calendario (`calendar-page`) | pendiente |
| T010 | Iconos en `form-actions`, `form-modal`, `confirm-dialog` | pendiente |
| T005 | Pruebas e2e (identidad y contraste 3:1) | pendiente |
| T009 | Proyecto `capture` y script de capturas | pendiente |
| T006 | Capturas en gris, revisión del usuario | pendiente |
| T007 | Cierre: `npm run check` | pendiente |

Orden: T001, T002, T003, T004, T011, T010, T005, T009, T006, T007 (T008 no existe).

Sesiones de `developer`: S-A = T001 + T002; S-B = T003 + T004 + T011 + T010; S-C = T005 + T009. Cada una con su `npm run check:fast` y sus done-checks al terminar.

## Decidido

- T3 se parte en T003, T004, T011 y T010; sin tareas en paralelo. Las tareas se agrupan en 3 sesiones de `developer` (2026-12-17, aprobado por el usuario).
- Sin revisor por tarea: toda la revisión va una vez al final, troceada según `review_budget` en 5 trozos de ≤ 12 ficheros (2026-12-17, aprobado por el usuario). Riesgo asumido: un fallo temprano se ve tarde; lo cubren los done-checks ejecutables de cada sesión.
- Sin specs unitarios de pintado (art. 7.2); lo visible va en e2e (T005).
- Icono en todos los botones activos (2026-12-17, aprobado por el usuario): el supuesto S1 se invierte. Filtros, calendario y tema también cambian el `✓` de texto por icono; la regla `::before '✓ '` se borra en T004 (T001 la mantiene hasta entonces) y se reescribe `e2e/search-filter-sort.spec.ts`. El estado se distingue sin color y el nombre accesible no se duplica.
- Las capturas van en un proyecto `capture` de Playwright, fuera de `check`.
- Tiers de la tabla son previsión: `rsc risk` no estaba instalado al escribirlas.

## Pendiente de confirmar

- Logo con más calidad: lo mirará el usuario (decisión diferida; no bloquea el trozo 1).
- Los grises entre veredictos y «Compra» frente al botón de marca los juzga el usuario con capturas (T006).

## Decision queue

Sin entradas abiertas.

## Archivos tocados

S-A: `_tokens.scss`, `styles.scss`, 5 `.scss` (renombrado de `--color-link`), `shared/ui/icon/` (ts, html, scss, `LICENSE-lucide.txt`), `shared/ui/status-tag/` (ts, html, scss), `e2e/theme.spec.ts`, `e2e/theme.a11y.spec.ts`.

## Bloqueo S-A (2026-12-17)

- Letra: los `.woff2` oficiales de `github.com/jpt/barlow` (`fonts/woff2/`) son completos, no latinos: SemiBold 60.508 bytes y ExtraBold 61.692 bytes, sobre el tope de 50 KB. Según el riesgo 7 del plan se para y se pide el subconjunto latino al usuario. No hay `@font-face`, `preload` ni `public/fonts/` todavía; `--font-display` ya existe y cae a `Arial Narrow`.
- Grosor a precargar cuando haya letra: 800 (lo pintan `h1`, `h2` y el sello, en la primera pantalla).
- `trash-2` de Lucide se llama ahora `trash` en el repositorio; se copió ese dibujo (idéntico) bajo el nombre `trash-2` del contrato. Lucide leído de `main` el 2026-12-17, ISC.
- `npm run check:fast` falla en este equipo con ~16 workers de Vitest por memoria (`Zone Allocation failed`); con `VITEST_MAX_WORKERS=2` pasa. Los e2e con 14 workers también hunden pestañas; con `--workers=3` pasan.

## S-B (2026-12-17): T003, T004, T011, T010 hechas, sin commit

- Iconos con `app-icon` (clase global `.button__icon` en `styles.scss`) en: marcas (corazón, marcador, paquete; `isFilled` al estar puesta), `product-filter`, `expansion-page`, `game-page` (volver, añadir, editar, borrar), `filter-panel` (abrir y `check` si `aria-pressed`), `own-actions`, `form-actions`, `confirm-dialog`, tema (`app`) y día del calendario. Se borran `.button[aria-pressed]::before '✓ '` y `.back-link::before`.
- `form-modal` no se toca: no tiene botón de cerrar, así que no hay `aria-label` nuevo ni claves i18n nuevas.
- Tema: el icono lleva `app__theme-icon` oculto por CSS con `aria-pressed='false'` para que no salte el ancho entre el prerender (que pinta oscuro) y la app en claro (`theme.spec.ts`).
- Efecto de S-A: los `h2` en mayúsculas rompían `allInnerTexts()` en `marks.spec.ts` y `search-filter-sort.spec.ts`; ahora `allTextContents()`.
- `search-filter-sort.spec.ts`: la prueba del filtro puesto afirma `svg`, `aria-pressed` y nombre accesible.
- Comprobado: `VITEST_MAX_WORKERS=2 npm run check:fast` exit 0; `ng build` ok; `grep -rn "✓" src e2e` vacío; e2e (marks, search-filter-sort, catalog, catalog-edit, calendar, theme, product-edit, home) 217 verdes; a11y (marks, search-filter-sort, calendar, catalog-edit, product-edit, theme) 60 verdes; `package.json` sin cambios.

## S-C (2026-12-17): T005 y T009 hechas, sin commit

- `e2e/visual-identity.spec.ts` (24 pruebas: AC1, AC3, AC6, AC7 en es y en, AC8, AC9 y AC10 en 7 pantallas, letra bloqueada) y `e2e/control-contrast.a11y.spec.ts` (8 pruebas: borde y foco 3:1 en dos temas, portada y formulario). Datos y pantallas compartidos en `e2e/support/visual.ts`.
- AC7 (M6): nombre accesible del control en es y en, y `svg:not([aria-hidden="true"])` con 0 coincidencias. AC10: los enlaces con borde cuentan como botón (sin localizar por clase).
- Proyecto `capture` en `playwright.config.ts` y `capture\.spec\.ts` en el `testIgnore` de `e2e`; `playwright test --list --project=e2e` no lo lista. `package.json` sin cambios.
- Capturas (24) en `02-DOCS/wiki/sdd/verifications/visual-review/`: 5 pantallas x 360 y 1280 x oscuro y claro (20) y 4 en gris (veredictos y «Compra» junto a un botón de marca inyectado, en los dos temas). Pendiente T006: las juzga el usuario.
- Mutaciones comprobadas (rojo y revertido): `--color-control` bajo, `--control-height` 2rem, enlace azul, petición a example.com, `aria-hidden` quitado del icono, relleno de icono anulado, `min-width` en body y `--color-focus` bajo.
- Sin hallazgos en CSS: AC9 y AC10 pasan sin tocar estilos.
- Comprobado: specs nuevos 24 + 8 verdes, `performance.perf.spec.ts` 6 verdes, `VITEST_MAX_WORKERS=2 npm run check:fast` exit 0.

## Arreglo de dos e2e tras el cierre T007 (2026-12-17)

- `e2e/calculator.spec.ts` (AC20): `calculate` devuelve `textContent` con espacios normalizados, no `innerText` (el sello va en mayúsculas por CSS). `e2e/findings.spec.ts` (AC1): el veredicto se lee con `textContent` de `app-status-tag` (etiqueta, no clase) y se compara con el de la fila de hallazgos con `toHaveText`.
- Mutación: con `common.verdict.ok` y `wa` cambiados en `es.json`, las dos pruebas se ponen rojas; revertido (`es.json` sin diferencias).
- grep de `innerText` y `__verdict` en `e2e/`: solo quedan usos sin relación con el veredicto (`catalog.spec.ts:73` nombre, `search-filter-sort.a11y.spec.ts:75` recuento).
- Verde: calculator + findings + visual-identity 44 passed; `VITEST_MAX_WORKERS=2 npm run check:fast` exit 0 (106 ficheros, 1444 tests).

## Deuda anotada tras el panel de cierre (trozo 1)

- Sin mutante: contraste de bordes en expansión, herramientas, calendario y filtros abiertos (`control-contrast.a11y.spec.ts` solo mide portada y formulario); el alfa del color se ignora.
- AC9 mira el desplazamiento horizontal, no el texto cortado.
- Cerrada: el 600 se borró el 2026-12-17 (ningún estilo lo usaba).

## Cierre documental (2026-12-17, antes de PR)

- Estado real: trozo 1 de `visual-review` implementado en `feature/visual-review` (paleta A · Sobre, tokens, Barlow Condensed 800 autoalojada, `app-icon` con dibujos Lucide, `status-tag` como sello, iconos en controles activos/marcas/navegación/formularios, pruebas e2e de identidad/contraste y capturas). Código y pruebas están modificados en la rama; no hay commit nuevo de este cierre en esta sesión y no hay PR.
- Hecho: S-A, S-B y S-C completadas según progreso; T001-T005, T009, T010 y T011 hechas (T001 con la salvedad de la letra resuelta después con la fuente aprobada). Verificación T007 ejecutada (`visual-review-2026-12-17.md`): NO APTO por 2 e2e en rojo (`calculator.spec.ts` AC20 y `findings.spec.ts` AC1 por el texto del sello) y `check:secrets` no ejecutado en Windows (gitleaks sin binario fijado para win32_x64). Después se ajustaron esas 2 pruebas (`textContent`/`toHaveText` normalizado); la comprobación puntual quedó verde (calculator + findings + visual-identity, 44 passed) y `npm run check:fast` en verde con `VITEST_MAX_WORKERS=2` (106 ficheros, 1444 tests). No consta una repetición completa de `npm run check` en un solo comando tras ese arreglo.
- Decidido: ADR-064 aprobada (identidad A · Sobre). Dirección A, fondo teñido de verde, un grosor 800, icono `equal-approximately` para «Revisa», icono en todos los botones activos, revisión agrupada al final. Decisiones P1-P6 registradas en plan/progreso.
- Pendiente de confirmar: T006 (revisión humana de capturas en gris junto al boceto; AC4/AC5). `check:secrets` pendiente de ejecutar en un entorno con gitleaks para win32. Confirmar `npm run check` completo tras el arreglo de los 2 e2e. Revisión de cierre/panel: hay informes de ronda 1 y ronda 2; queda confirmar si no hay hallazgos abiertos aparte de la deuda anotada. Logo en vectorial/más grande lo mirará el usuario (no bloquea trozo 1).
- Archivos tocados (rama, según `git status`/`git diff --stat`): `src/app/shared/styles/_tokens.scss`, `src/styles.scss`, `src/index.html`, `src/app/app.*`, componentes de calendario/catálogo/filtros/formularios/diálogos/propio/status-tag, `src/app/shared/ui/icon/`, `public/fonts/*`, `e2e/*.spec.ts` ajustados, `e2e/control-contrast.a11y.spec.ts`, `e2e/visual-identity.spec.ts`, `e2e/visual-review.capture.spec.ts`, `e2e/support/visual.ts`, `playwright.config.ts`, y docs SDD (`spec/plan/progress/decisions/todo/index` + verificaciones de visual-review).
- Siguiente paso recomendado: ejecutar `npm run check` completo en un entorno con gitleaks (o registrar la evidencia de `check:secrets`) y pedir al usuario la revisión de capturas en gris (T006). Si todo queda en verde y el usuario da el visto bueno a las capturas, dejar la rama **lista para integrar** en una PR contra `develop` (sin commit/push hecho por este comando).
