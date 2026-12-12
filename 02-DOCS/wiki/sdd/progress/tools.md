---
type: progress
title: Progreso — Herramientas
description: Registro de la feature tools (ASDD).
tags: [sdd, progress]
topic: sdd
slug: tools
---

# Progreso — Herramientas

Ramas `feature/tools`, `feature/tools-2`, `feature/tools-3` y `feature/tools-4` (integradas) y `feature/tools-5` (en curso). [Spec](../specs/tools.md) · [Plan](../plans/tools.md).

## Estado — 2026-12-12

- `specify` y `clarify` hechos: spec aprobada por el usuario; P1 a P6 respondidas. ADR-057 y ADR-058.
- `plan` hecho: [plan](../plans/tools.md).
- `tasks` hecho: T001 a T007; T001 y T003 en paralelo. Riesgo previsto tier 1 en T001–T006, sin calcular (`rsc risk` no se ejecutó; `implement` lo calcula sobre el diff). Entrega: una PR por paso (decisión de la persona tras `analyze`).
- `analyze` hecho: [análisis](../analysis/tools.md), GATE PASS (5 medios, 5 bajos).
- Decisiones de la persona tras `analyze` (2026-12-12):
  - M2, filtrar copias: un tipo heredado igual a una referencia publicada no cuenta como editado. Referencias del repositorio en `PUBLISHED_RATES` (FX0, BCE 14/10 y BCE 16/10) más los `fx` del catálogo cargado. Cambian AC12, ADR-057, plan §0/§3/§4/§5 y T001/T002.
  - Entrega: una PR por paso (ver «Entrega» del plan).
  - M1: plan aprobado en piloto automático. M3: la expansión elegida se conserva fuera de una ficha (T004, T006). M4: aceptado, no se cubre. M5, L3 y L4: notas para el developer en T004/T005.
- T001 hecho: `core/data/rates` (+spec), `parsePrice(text, decimals)`, `formatRate`, `UserDataRepository.rates`, `PVP_CURRENCIES` desde `RATE_CURRENCIES`. Rojo antes (módulo y funciones inexistentes); después 72 tests de los dos specs y `npm run check:fast` en 0 (867 tests).
  - `rates.ts` importa solo la constante `DEFAULT_RATES` de `core/data/catalog/catalog.ts` («Consumes» de T001): el «no importa `catalog`» del plan se lee como sin store, repositorio ni `library`; no hay ciclo.
  - `effectiveRates` recibe cuatro argumentos, con `published` (plan §3).
- T001, controles (2026-12-12). Tests: `check:fast` en 0, ejecutado por `developer` y por el revisor (867). Build: incluido. Seguridad: revisor sin hallazgos en lectura de datos guardados; auditoría de dependencias no aplica (ninguna nueva); `security-audit` no ejecutada. Trazabilidad: AC12; el núcleo aún sin pantalla (previsto). Revisión: un revisor, 0 hallazgos, aprueba.
- El done-check con `--include` necesita `--no-coverage`: sin él sale 1 por los umbrales globales de cobertura.
- Siguiente: PR 1; T002 en `feature/tools-2` cuando esté integrada.

## Actualización — 2026-12-12 (antes de PR 1)

- Estado real: T001 implementada y revisada en `feature/tools`; PR 1 lista para integrar (no integrada). T002–T007 pendientes.
- Hecho: núcleo puro de tipos (`core/data/rates`), `parsePrice(text, decimals)`, `formatRate`, `UserDataRepository.rates` y `PVP_CURRENCIES` desde `RATE_CURRENCIES`.
- Decidido (registrado): plan aprobado en piloto automático (M1); filtrar copias en la unión (M2, AC12/ADR-057/plan); entrega una PR por paso; M3 aclarado; M4 aceptado sin cubrir; M5/L3/L4 como notas para developer.
- Archivos tocados (rama, incluye cambios sin commit): `src/app/core/data/rates/rates.ts`, `src/app/core/data/rates/rates.spec.ts`, `src/app/core/data/user/user-data.repository.ts`, `src/app/core/domain/pricing/price-format.ts`, `src/app/core/domain/pricing/price-format.spec.ts`, `src/app/features/catalog/product-edit.types.ts`, `02-DOCS/wiki/sdd/specs/tools.md`, `02-DOCS/wiki/sdd/plans/tools.md`, `02-DOCS/wiki/sdd/analysis/tools.md`, `02-DOCS/wiki/sdd/progress/tools.md`, `02-DOCS/wiki/sdd/decisions.md`, `02-DOCS/wiki/sdd/todo.md`, `02-DOCS/wiki/index.md`, `02-DOCS/wiki/product/arquitectura.md`, `02-DOCS/wiki/product/seo-geo.md`.
- Pendiente de confirmar: fecha/hora exacta de la revisión de T001 y evidencia completa en un informe de verificación formal (no existe `verifications/tools-*.md`); validación visual/manual no registrada.
- Documentación (L2 del análisis): `arquitectura.md` §6 y `seo-geo.md` §3.1 ya no listan `/calculadora`; se anota como ruta diferida a `seo-geo-base` (ADR-058). `sdd/todo.md` §1.10 refleja T001 hecho y el resto pendiente.
- Siguiente paso recomendado: abrir PR 1 (`feature/tools` -> `develop`) con T001 y la documentación de `tools`; tras integrar, seguir con T002 en `feature/tools-2`.

## T002 — 2026-12-12 (rama `feature/tools-2`)

- Hecho: `viewExpansions`, `viewExpansion(…, rates)`, `CatalogStore.rates`/`ratesNote`/`view`; specs de `library-view`, `expansion-view`, `catalog.store` y `release-upgrade`.
- Rojo antes (compilación: `viewExpansions` inexistente y aridad de `viewExpansion`); después 47 tests de los cuatro specs. `npm run check:fast` en 0 (879 tests, cobertura 100 %).
- Cambia una expectativa e2e prevista por ADR-057: `catalog.spec.ts` AC8, «Caja 20 sobres CN» pasa de 48,05 € a 47,85 € (tipo de la expansión más reciente, 7,524).
- `npm run check:e2e` en este Windows: 250 pasan y falla `e2e/calendar.spec.ts:140` (campo de fecha), también sin los cambios de T002 (comprobado con `git stash`). Es un fallo previo, fuera de la tarea; el done-check no se cumple en esta máquina y CI decide.
- Sin catálogo cargado, los tipos heredados de las expansiones propias siguen contando.

## Actualización — 2026-12-12 (PR 1 integrada; cierre de T002)

- PR 1 integrada en `develop` (PR #36, merge `853a3cf`). `feature/tools-2` sale de esa integración.
- T002 implementada y documentada en `feature/tools-2`, revisada (un revisor, 0 hallazgos, aprobada). Controles: `check:fast` en 0; e2e del caso AC8 1/1; sin dependencias nuevas; sin escrituras nuevas de datos; `security-audit` no ejecutada.
- Archivos tocados por T002 (incluye cambios sin commit): `e2e/catalog.spec.ts`, `src/app/core/data/catalog/catalog.store.ts` y su spec, `src/app/core/data/library/expansion-view.ts` y su spec, `src/app/core/data/library/library-view.ts` y su spec, `src/app/core/data/user/release-upgrade.spec.ts`, y este progreso.
- Pendiente: no hay informe formal `verifications/tools-*.md`; validación visual/manual no registrada.
- Siguiente: PR 2 (`feature/tools-2` → `develop`); integrada, T003 en `feature/tools-3`.

## T003 — 2026-12-12 (rama `feature/tools-3`)

- Hecho: `shared/ui/status-tag` (`app-status-tag`, input `verdict`), claves `common.verdict.ok/wa/ko` en es/en, fuera `catalog.product.ok/wa/ko`; lo usan `product-item` y `finding-list` (conservan su clase en la etiqueta, que es la que localizan los e2e).
- `price-rule.ts`: `classify` devuelve literales `as const`; la plantilla infería `verdict` como `string`. Con `verdict` nulo (límites no positivos) sigue sin pintarse nada.
- TDD: spec de `status-tag` en rojo (módulo inexistente) y verde después; retirado antes de cerrar (plan §0: sin tests de componente si el e2e llega; con él eran 13 ficheros de código). Mutación `ok` → `ko` en la etiqueta: 3 e2e de `catalog`/`findings` en rojo; restaurada, 45/45.
- Controles: `check:fast` en 0 (879 tests), `check:i18n` en 0 (289 claves), `check:a11y` 57/57, `grep catalog.product.wa src/app` sin resultados. `check:e2e` 250 pasan y falla `e2e/calendar.spec.ts:140` (fallo previo de este Windows; CI decide). Sin cambios en `e2e/` ni dependencias. Diff: 12 ficheros de código, unas 130 líneas.
- Revisión tier 1 posterior: ver la actualización de abajo. `rsc risk` no ejecutado.

## Actualización — 2026-12-12 (PR 2 integrada; revisión de T003)

- PR 2 integrada en `develop` (PR #37, merge `29fa0ca`). T002 cerrada; `feature/tools-3` sale de esa integración.
- T003 revisada: un revisor (tier 1), 0 hallazgos, aprobada. `check:e2e` en este Windows: 250 pasan y 1 fallo previo (`e2e/calendar.spec.ts:140`), fuera de la tarea; en CI pasó en la PR 2.
- Estado: T003 implementada, revisada y documentada en `feature/tools-3`; lista para integrar. Sin commit ni push en esta rama.
- Archivos de T003 (incluye cambios sin commit): `src/app/shared/ui/status-tag/` (`ts`, `html`, `scss`), `src/app/core/domain/pricing/price-rule.ts`, `src/app/core/i18n/es.json`, `src/app/core/i18n/en.json`, `finding-list` (`html`, `scss`, `ts`), `product-item` (`html`, `scss`, `ts`), `02-DOCS/wiki/product/arquitectura.md` y este progreso. 12 ficheros de código, unas 130 líneas.
- Pendiente de confirmar: no hay informe formal `verifications/tools-*.md`; `rsc risk` no ejecutado; validación visual/manual no registrada.
- Siguiente paso recomendado: abrir la PR 3 (`feature/tools-3` → `develop`); integrada, T004 en `feature/tools-4`.

## T004 — 2026-12-12 (rama `feature/tools-4`)

- Hecho: `features/tools/tools.types.ts` y `tools-editor.ts` con sus specs (36 tests). Rojo antes (módulos inexistentes); después verde. `npm run check:fast` en 0 (915 tests, cobertura 100 %) y `npm run check:i18n` en 0 (293 claves).
- Mensajes de error `tools.calculator|converter|rates.*` ya en `es.json`/`en.json`; T005 añade el resto de `tools.*`.
- L3: `pvpInEuros` pide ahora `Pick<PricedProduct, 'pvp'>` y `Pick<PriceSettings, 'rates'>`.
- `DEFAULT_LIMITS` (6 y 7,50) en `catalog.ts`, usado también por `library-edit.ts`.
- La expansión de la URL manda al cambiar de ficha o al volver a ella, aunque el panel esté cerrado; filtrando en la misma ficha o fuera de una ficha se conserva la elegida. Corregido tras la revisión (un should-fix), con dos casos en rojo antes; `check:fast` en 0 (917 tests).
- Diff: 9 ficheros de código, unas 375 líneas. Sin commit ni push. Revisión tier 1 posterior: ver la actualización de abajo. `rsc risk` no ejecutado.

## Actualización — 2026-12-12 (revisión de T004)

- PR 3 integrada en `develop` (PR #38, merge `559890a`). T003 cerrada; `feature/tools-4` sale de esa integración.
- T004 revisada: un revisor (tier 1) encontró 1 fallo, la expansión preelegida al volver a una ficha con el panel cerrado; corregido y un verificador confirmó el arreglo. Sin hallazgos abiertos. `rsc risk` no ejecutado.
- Archivos de T004 (incluye cambios sin commit): `src/app/features/tools/tools.types.ts`, `tools-editor.ts` y sus dos specs (9 ficheros de código), `core/data/catalog/catalog.ts` (`DEFAULT_LIMITS`), `core/data/library/library-edit.ts`, `core/domain/pricing/product-price.ts` (L3) y `core/i18n/es.json`/`en.json`. Unas 375 líneas.
- Controles: `check:fast` en 0 (917 tests). `check:e2e` y `check:a11y` no ejecutados: la feature aún no tiene pantalla (llega en T005); el fallo previo `e2e/calendar.spec.ts:140` de este Windows sigue fuera de la tarea.
- Estado: T004 implementada, revisada y documentada en `feature/tools-4`; lista para integrar. Sin commit ni push en esta rama.
- Pendiente de confirmar: no hay informe formal `verifications/tools-*.md`; validación visual/manual no registrada.
- Siguiente paso recomendado: abrir la PR 4 (`feature/tools-4` → `develop`); integrada, T005 en `feature/tools-5`.

## T005 — 2026-12-12 (rama `feature/tools-5`)

- Hecho: `features/tools/tools-panel/`, botón «Herramientas» en la cabecera (antes del idioma, como el boceto; oculto sin JavaScript), `@defer` en `app`, textos `common.tools` y `tools.*` en es/en, y `core/utils/kept-text` (usado por el panel y por `LimitField`, nota M5).
- El panel no llama a `saveRate` si el valor escrito es el tipo efectivo: `commit()` devuelve `blocked` sin cambios y «7,50» tras «7,5» mostraba un aviso falso.
- El botón «Cerrar» va arriba (como el boceto); abajo repetía el bloque de `load-error-dialog` y fallaba `check:dup`.
- TDD: `kept-text.spec` en rojo y verde. Recorrido temporal del panel en rojo y verde (teclado, foco, cálculo, 68 CNY, tipo no válido, recarga, catálogo fallido, axe a 360 y 1280 px) y retirado: los e2e definitivos son T006.
- Controles: `check:fast` en 0 (922 tests), `check:i18n` en 0 (307 claves), `check:a11y` 57/57, `check:meta` en 0. `check:e2e`: 248 pasan y 3 fallan: `calendar.spec.ts:140` (previo) y los dos `CA-07` de `home.spec.ts:101`, que no cuentan el nuevo botón al tabular.
- Decidido por el usuario: excepción al límite, 13 ficheros de código en la PR 5 (el 13.º, `e2e/home.spec.ts`: `CA-07` tabula una vez más por el botón nuevo); y no guardar un tipo igual al efectivo (anotado en la spec).
- Controles tras esa línea: `check:fast` en 0; `check:e2e` con un solo fallo, `calendar.spec.ts:140` (previo).
- Diff: unas 310 líneas. Sin commit ni push.

## Actualización — 2026-12-12 (PR 4 integrada; revisión de T005)

- PR 4 integrada en `develop` (PR #39, merge `04b1d5e`). T004 cerrada; `feature/tools-5` sale de esa integración.
- T005 revisada: un revisor (tier 1), apto, sin blocker ni should-fix. Estado: implementada, revisada y documentada en `feature/tools-5`; lista para integrar. Sin commit ni push en esta rama. Alcance: 13 ficheros de código, con la excepción ya aprobada por la persona.
- Controles: `check:fast` en 0 (922 tests). `check:e2e`: 250 pasan y 1 fallo previo de este Windows (`e2e/calendar.spec.ts:140`), fuera de la tarea; CI decide. `check:i18n` en 0 (307 claves), `check:a11y` 57/57 y `check:meta` en 0 según la entrada anterior.
- Pendientes menores anotados para la PR 6:
  1. Mientras carga el catálogo, `tools-panel.ts` compara el tipo escrito con el tipo por defecto en vez de con la referencia, y no lo guarda.
  2. El aviso de fallo al guardar no se limpia al reescribir el tipo que ya se aplica.
- Pendiente de confirmar: no hay informe formal `verifications/tools-*.md`; `rsc risk` no ejecutado; validación visual/manual no registrada.
- Siguiente paso recomendado: abrir la PR 5 (`feature/tools-5` → `develop`); integrada, T006 + T007 en `feature/tools-6`, con los dos pendientes menores de arriba.

## T006 — 2026-12-12 (rama `feature/tools-6`)

- Hecho: `e2e/tools.spec.ts` (10 casos) y `e2e/tools.a11y.spec.ts` (teclado y axe a 360 y 1280 px), y los dos pendientes de T005: al reescribir el tipo que ya se aplica, el panel limpia el aviso de guardado; los campos de tipos son de solo lectura mientras carga el catálogo.
- Decidido por el usuario: campos de solo lectura mientras carga (sin el aviso de catálogo fallido), y cambiar de idioma solo con el panel cerrado. El recorrido de AC14 cambia el idioma desde otra pestaña.
- Revisión de T006: apta. Aplicado: los resultados se comprueban por `role="status"`, se usa `breakStorage` y AC5 sale del título (lo cubre el unitario).
- Rojo antes: «7,5» saltaba a «7,524» al cargar, el aviso de fallo seguía visible y los campos no eran de solo lectura al cargar.
- Controles: `check:fast` en 0 (924 tests, cobertura 100 %), `check:i18n` en 0 (307 claves). En este Windows, con los procesos por defecto, `check:e2e` y `check:a11y` sufren caídas por falta de recursos (`ERR_INSUFFICIENT_RESOURCES`); con `--workers=2`: e2e 261 pasan y 1 fallo previo (`calendar.spec.ts:140`), a11y 59/59.
- Diff: 5 ficheros de código, unas 310 líneas. Sin commit ni push. Revisión y `npm run check` completo (T007) pendientes.

## PR por paso

| PR | Rama | Tareas | Estado |
| --- | --- | --- | --- |
| 1 | `feature/tools` | T001 | integrada en `develop` (PR #36) |
| 2 | `feature/tools-2` | T002 | integrada en `develop` (PR #37) |
| 3 | `feature/tools-3` | T003 | integrada en `develop` (PR #38) |
| 4 | `feature/tools-4` | T004 | integrada en `develop` (PR #39) |
| 5 | `feature/tools-5` | T005 | revisada, lista para integrar |
| 6 | `feature/tools-6` | T006 + T007 | pendiente |

## Decision queue

Vacía.

## Traspaso al cierre (T007), en ventana nueva

- Estado: T001 a T005 integradas en `develop` (PR #36 a #40). T006 revisada (apta; sus should-fix aplicados) y en commit en `feature/tools-6`, sin PR.
- Falta: antes, `npx ccusage blocks` (por debajo del 30 %, no se empieza); `npm run check` completo; los tres refutadores una sola vez sobre `git diff 3764505...HEAD` (toda la feature, troceado a 400 líneas); rondas 2 y 3 con `finding-verifier`; `documentar tools`; PR 6 contra `develop`.
- En este Windows, E2E y accesibilidad fallan por recursos con los procesos por defecto: usar `npx playwright test --workers=2`. `e2e/calendar.spec.ts:140` falla siempre aquí y pasa en CI.
- Lo que aparezca en código ya integrado se corrige en la PR 6, o en `feature/tools-7` si no cabe.

## T007, cierre — 2026-12-12 (rama `feature/tools-6`)

- `npm run check` por pasos, antes de corregir: verde salvo `e2e/calendar.spec.ts:140` (previo de este Windows) y `check:secrets`, no ejecutado (gitleaks sin versión fijada para win32).
- Panel de cierre, una vez, sobre `3764505...HEAD`: 0 bloqueantes, 7 `should-fix` y 6 menores.
- Corregido (rojo antes):
  - Los tipos editados de expansiones propias migradas no se leían (AC12).
  - El panel guardaba tecla a tecla. Decidido por el usuario: guarda al salir del campo o con Enter.
  - Comentario en `tools/code-map.mjs` (§10.7).
  - Huecos de tests: umbrales propios, moneda distinta de CNY, expansión propia más reciente, nota y valor de cada campo de tipo.
- Ronda 2, un `finding-verifier` sobre el delta: sin defectos.
- Sin probar: escribir un tipo y pulsar Escape sin salir del campo (probablemente se descarta).
- Menores anotados, sin corregir: `fxNote` del catálogo en español en la interfaz inglesa (previsto en el plan); `/juegos/pokemon/constructor` pinta el segmento de la URL en el selector con el catálogo parcial o caído; «la más reciente» usa fechas de lanzamiento editables por el usuario; `code-map --validate` sin vault sale 0 sin validar; los tests no cubren el solo lectura en las otras cuatro monedas ni el borrado de la expansión elegida.

- Documentación: `opencode run … documentar` quedó colgado 21 minutos sin escribir nada y se paró. Pendiente en otra PR (`/documentar tools`). `BOOSTERMATH_VAULT` vacía: sin espejo en este equipo.
- PR 6 abierta (#41) contra `develop`, CI en verde: lista para integrar. La PR 5 (#40) está integrada.
