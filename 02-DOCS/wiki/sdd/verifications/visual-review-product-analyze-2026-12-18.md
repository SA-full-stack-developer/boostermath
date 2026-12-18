---
type: analysis
title: Analyze — Revisión visual, trozo 3 (producto y veredicto)
description: Cruce de constitución, spec, plan y tareas T001-T040 de visual-review-product antes de implementar; veredicto apto tras las correcciones del mismo día (4 altos y 8 medios corregidos en la spec, el plan y las tareas; 7 bajos anotados; sin tocar la constitución).
tags: [sdd, analyze]
timestamp: 2026-12-18T00:00:00Z
topic: sdd
slug: visual-review-product
---

# Analyze — Revisión visual, trozo 3 (producto y veredicto)

> Artefactos: [constitución](../constitution.md) (arts. 2, 3, 5-9, 12) · [spec](../specs/visual-review-product.md) (24 criterios, P1-P4, Clarifications) · [plan](../plans/visual-review-product.md) (§0-§7 y `## Tasks`, T001-T040) · `arquitectura.md` §9, §10, §12. Verificado con Grep/Read sobre el código real (`src/app`, `e2e`, `package.json`, `playwright.config.ts`, `tools/check-i18n.mjs`). No se ha editado nada.

**GATE: APTO (tras correcciones, 2026-12-18)** — hallazgos originales: 0 críticos, 4 altos, 8 medios (M1-M8), 7 bajos; ver «Correcciones aplicadas». Estado original: BLOCKED. Los números T0xx de las tablas de abajo son los de la lista original; la correspondencia con la numeración nueva (T001-T034) está al final del plan. Ninguno toca la constitución. Los cuatro altos se arreglan en `tasks` (A1, A2, A4) y con una línea en las aclaraciones de la spec (A3). Tras corregirlos, el conjunto queda **apto para `implement`**.

## Mapa de cobertura (criterio → plan → tareas)

| AC | Plan | Tareas | Estado |
| --- | --- | --- | --- |
| 1 dos cartas a 360, sin texto cortado | §2.1, §2.2 | T003, T017, T018, T032 | covered, pero choca con Q2 (A3, M1) y el punto de corte (M2) |
| 2 cuatro cartas, marco centrado | §2.1 | T003, T018, T032 | covered |
| 3 veredicto, €/sobre, límites sin abrir | §2.2 | T016, T019, T032 | covered |
| 4 borde, palabra, sello; grises | §2.2, §2.6, §3.1 | T006, T007, T032 (grises: captura) | covered; ambiguo si el veredicto contra PVP tiñe (M5) |
| 5 fantasma < 20 KB en `public/` | §2.6 | T002, T017, T032 | covered; el cuerpo de T032 no lo enumera (M1) |
| 6 línea «tipo · idioma · PVP» | §2.2, Q1 | T016, T032 | **AMBIGUOUS/contradicción** (A3) |
| 7 pie | §2.2 | T016, T032 | covered |
| 8 marcas 44 px, `aria-pressed` | §2.2 | T008, T014, T017, T032, T033 | covered |
| 9-10 giro, `inert`, foco | §2.3 | T013, T016, T032 (+T033 a11y) | covered; unitario duplica e2e (M4) |
| 11 reverso | §2.2, §3.3 | T014, T016, T032 | covered |
| 12 hallazgos en una línea | §2.4 | T013, T015, T024, T025, T032 | covered |
| 13-16 modal, edición, enlace, borrar | §2.4 | T022-T025, T029, T032 | covered; T024 no puede cerrar en verde (A2) |
| 17 X en todos los modales | §2.5 | T008-T011, T029, T032 | covered |
| 18 i18n y 360 px | §4.2 | T005, T012, T020, T025, T032 | covered |
| 19 axe en ambos temas | §5 | T033 | covered |
| 20 cálculo sin cambios | §0 | T007 y el `check:fast` | covered |
| 21 HTML sin JavaScript | §2.7 | T021, T034 | covered |
| 22 CLS, LCP, INP | §5, §6 | T001, T017, T036 | **INP tras girar no se puede medir** (A4) |
| 23 e2e y a11y completos | §5.1 | T027-T031 | covered; hueco de ejecución (M3) |
| 24 sin dependencias | §0 | T012, T021, T026, T037 | covered |

Tareas sin criterio: ninguna de código. T038 (progress) y T039 (índice) son documentación (riesgo 0; T039 sin `Trace`, aceptable). Sin DRIFT hacia los trozos 4-5: no hay portada, vacíos ni herramientas salvo la X de cierre (que pide el criterio 17). Añadidos defendibles: `CloseButton` compartido, `verdictOf`, `ProductBack` y `FindingSummary` como componentes (reparto del plan, no de la spec).

Comprobado en el código real y correcto: existen todos los ficheros que las tareas modifican (`product-item`, `finding-list`, `finding-form`, `product-panel`, `form-modal` con spec, `tools-panel` con spec, `load-error-dialog`, `nav-panel` con spec, `icon`, `news-page`, `product-price` con spec, 27 de los e2e citados); `finding-list` y `product-item` no tienen spec hoy (las tareas los crean, como dice la spec); `package.json` tiene `check:fast`, `check:perf`, `check:e2e`, `check:a11y`, `build:site`, `check:i18n`; `playwright.config.ts` tiene los proyectos `e2e`, `a11y`, `capture` y `perf`; `--control-height` es 2,75rem (44 px); `--color-on-verdict` existe y `--color-surface-alt` **no**; `design/` está ignorada (`/design/`) y el boceto contiene exactamente un `flame:"data:image/png;base64,…"`, así que el comando de §2.6 sirve; `check:i18n` solo detecta claves que faltan, no las que sobran (el borrado de claves muertas no lo vigila nadie). Orden de las claves i18n: bien (T005 conserva las viejas, T020 borra `details`/`detailsExtras` después de T016, T025 borra `title`/`showAll`/`showLess` después de T024). Las e2e **solo quedan en rojo hasta S-D1**: S-B y S-C no las corren y S-D2 las exige en verde.

## Hallazgos

| # | Gravedad | Tipo | Dónde | Hallazgo | Resolver en |
| --- | --- | --- | --- | --- | --- |
| A1 | ALTA | Done-check imposible | T013, T014, T015 | T013 deja un `product-item.spec.ts` en rojo (importa `FindingSummary` y casos de `ProductItem` que aún no existen) y T014 y T015, que van detrás, tienen como done-check `npm run check:fast`, que incluye `tsc -p tsconfig.spec.json` y `ng test` completos: no pueden pasar mientras T013 siga roja. La nota de §«Restricciones» dice «una sesión no empieza con la anterior en rojo», pero dentro de la sesión nada ordena el rojo. Lo mismo, en pequeño, con T008 `[P]` (marcada paralela) frente a T006 en rojo | `tasks`: poner T014 y T015 antes de T013, o dar a T014 y T015 un done-check de compilación sin `ng test` (`npx ng build`) y aclarar que `check:fast` vuelve a ser exigible desde T016; quitar `[P]` a T008 o hacerla depender de T007 |
| A2 | ALTA | GAP + done-check imposible | T016, T019, T024, T025; `product-panel.spec.ts`, `marks-page.spec.ts` | Dos specs unitarias existentes dependen del contrato viejo y ninguna tarea las adapta: `product-panel.spec.ts` (líneas 116-183) y `marks-page.spec.ts` (línea 69) disparan `findingAction` sobre `ProductItem` y buscan `FindingForm`. Desde T016 (`ProductItem` pierde esa salida) `check:fast` falla. Además T024 quita `add`/`edit` de `FindingAction`, pero `ProductPanel.changeFinding` (línea 124) sigue comparando `action.kind === 'edit'` hasta T025: error de compilación en T024 (el tipo queda `never`), así que T024 no puede cerrar en verde. La spec lista estas specs como «a adaptar» (§Pruebas existentes) y el plan §5 las da por buenas | `tasks`: añadir a T016/T019 la adaptación de `product-panel.spec.ts` y `marks-page.spec.ts` (el borrado y «disponible» salen ahora de `FindingList`; los casos de edit y add desaparecen de `ProductPanel`, art. 7.4: se recortan, no se borran en bloque); fundir T024 y T025 en una tarea o mover a T024 el cambio de `changeFinding` y `findingForm` |
| A3 | ALTA | Contradicción spec ↔ plan | spec AC1, AC6, «What result», Clarifications; plan §2.2, §7 Q1, Q2, Q4, D2 | El usuario resolvió Q1-Q4 y D2 en el plan, pero la spec (fuente de verdad) no lo recoge: **AC6** y «What result» exigen «tipo · idioma · PVP» y el plan entrega «idioma · PVP», así que T032 (traza AC6) prueba otra cosa que el criterio; **AC1** exige «sin texto cortado» y Q2 acorta la tienda con «…» en el reverso; Q4 (320 px, una columna) y D2 (sin `aria-live` por carta, frente a la suposición de la spec) tampoco están. Quien audite contra la spec concluirá que el trozo incumple sus propios criterios | `clarify` (o una línea en `## Clarifications` de la spec): AC6 pasa a «idioma · PVP; el tipo se guardará cuando haya base de datos y saldrá en blanco si falta»; AC1 admite «…» solo en la tienda del resumen, con el nombre completo en el modal y en la descripción accesible; añadir Q4 y D2 |
| A4 | ALTA | Done-check imposible | plan §5 fila 22, T001, T036, spec «How it proves it» | La prueba de rendimiento (`performance.perf.spec.ts`) sí mide LCP, CLS e INP, pero su INP sale de abrir y cerrar «Más», no de girar una carta, y visita `CATALOG_PAGE` sin interactuar con ella. T036 pide «INP tras girar una carta» y el plan «INP ≤ 200 ms tras girar», y ninguna tarea toca ese spec. Además T001 mide la línea base **sin** el giro, así que no es comparable con T036. La spec dice «con la prueba existente» | `tasks`: o una tarea (antes de T001) que añada a `performance.perf.spec.ts` el giro de una carta en `CATALOG_PAGE`, midiendo la base con él; o reescribir T036 y el plan §5 para medir solo lo que la prueba mide hoy y dejar el giro como captura de INP manual |
| M1 | MEDIA | Aserción que falla por diseño | T032, T015, plan §5 fila 1-2 | T032 exige «ningún texto con `scrollWidth > clientWidth`», pero T015 acorta la tienda con puntos suspensivos por CSS (`text-overflow`), que cumple `scrollWidth > clientWidth` por construcción. Además T032 traza AC5 y el plan §5 fila 5 (`GET /brand-ghost.png` < 20 KB, sello sin `app-icon` check/≈/x) pero el cuerpo de T032 no lo enumera | `tasks` T032: excluir del chequeo la tienda del resumen (se comprueba aparte que su nombre completo está en la descripción accesible) y listar el caso AC5 |
| M2 | MEDIA | Número que no cuadra | T003, T018, plan §2.1 y Q4 | La rejilla `auto-fill` con mínimo 160 px ya da una columna por debajo de 360 px (dos columnas piden 2 × 160 + 8 + 32 = 360); el «punto de corte de 352 px» de T003/T018 no añade nada y entre 352 y 359 la rejilla ya da una. A la vez AC1 se cumple justo a 360 px **sin holgura**: cualquier barra de desplazamiento visible, un píxel de relleno o la zona de seguridad pasan a una columna. El proyecto de Playwright oculta las barras, un móvil real no | `plan` §2.1/Q4 y `tasks` T003/T018: quitar la media query de 352 px (o decir por qué), y comprobar con un margen (p. ej. 360 y 375 px) en T032 |
| M3 | MEDIA | Hueco de ejecución | T028, T029, T030 | T028 adapta `marks.a11y`, `product-copy-move.a11y` y `product-edit.a11y`, y T029 adapta `visual-review.capture`, pero sus done-checks solo corren los `.spec.ts` del proyecto `e2e` y cuatro `.a11y`; esos tres, más `theme.a11y.spec.ts` (usa `heading` + `listitem` + `textbox` de la ficha, no citado en §5.1), `catalog-edit.a11y`, `tools.a11y`, `site-pages`, `calendar.*` y `news.*` solo se ven en T030, una tarea abierta («corregir lo que salga») sin cota ni fichero previsto. Todo cabe en S-D1, pero el reparto de líneas y de trozos R7-R8 puede quedar corto | `tasks`: incluir `theme.a11y`, `catalog-edit.a11y` y `tools.a11y` en las listas de T028/T029 y correr en T028 los tres `.a11y` que adapta |
| M4 | MEDIA | Pruebas en dos niveles | art. 7.2, T013, plan §5 filas 9-10 y 12 | T013 prueba en unitario `inert` (enlace de plantilla), el nombre del botón y las 0/3/6 líneas del resumen, y los mismos casos están en e2e (AC9, AC10, AC12). El art. 7.2 prohíbe testear lo que garantiza Angular y repetir la aserción en varios niveles (ADR-042). Defendible solo para el objetivo del clic (lógica pura) | `tasks` T013: dejar en unitario el objetivo del clic y la elección de tono (`verdictOf`); lo demás, al e2e |
| M5 | MEDIA | Ambigüedad | spec «Behaviour» (sin precio escrito), AC4; plan §2.2, §2.6 | «Sin precio escrito … el borde de color solo aparece con veredicto» no dice si el veredicto **contra PVP** (que hoy sí existe) tiñe borde y sello. El plan lo hace (`tone = verdictOf(result())`), con lo que una carta sin tocar sale ya verde/roja. La spec lo llama «sin sello de color inventado» | `clarify`: fijar una de las dos y reflejarlo en AC4 |
| M6 | MEDIA | Tipo inexistente y cuenta mal | T006, T007, plan §3.1 | `ProductEvaluation` no existe en el código: `evaluateProduct` devuelve una unión inferida de **seis** `kind` (`ask`, `invalid`, `only-pvp`, `no-comparison`, `per-pack`, `reference`), no «cinco». Un tipo con nombre sería nuevo (art. 10.3: inferir) | `tasks` T006/T007: firma `verdictOf(evaluation: ReturnType<typeof evaluateProduct>)` y probar los seis |
| M7 | MEDIA | Paralelismo contradictorio | T001-T004, T035, T036 | T001 y T036 exigen «sin otros comandos a la vez», pero T002-T004 (`[P]`) y T035 (`[P]`) pueden ejecutarse a la vez. Además, si se hace antes T002-T004, la «línea base» ya no es la de partida | `tasks`: quitar `[P]` de T002-T004 mientras T001 no termine, y de T035 respecto a T036 |
| M8 | MEDIA | Contradicción interna | plan §0 «Revisión», `## Tasks` encabezado, Review Workload | §0 y la cuenta de subagentes dicen «sin revisor por tarea»; el encabezado de tareas habla de «tier 1 (un revisor)» y Review Workload de «un revisor, sin aprobación humana». `AGENTS.md` pide revisor tier 1 por tarea (Sonnet). Es decisión del usuario para este trozo, pero queda escrita en tres sitios con tres sentidos | `plan`/`tasks` (texto): una sola frase |
| L1 | BAJA | Hueco de implementación | T016-T018, `product-panel.scss` | La carta debe ocupar todo el alto de la celda, pero `app-product-panel` y `app-product-item` son elementos en línea y ninguna tarea da `display` ni alto a `product-panel.scss` | `tasks` T017/T018 |
| L2 | BAJA | Valor sin fijar | T003 | `--color-surface-alt` no existe y no se dan sus valores `light-dark()` ni qué contraste debe cumplir con `--color-text`; el comprobador de contraste lo detectará tarde (T033) | `tasks` T003 |
| L3 | BAJA | Texto del plan impreciso | plan §2.1, T018 | «`main` toma `max-width: $card-frame`»: `main` es del shell (`src/styles.scss`, `--content-width`); lo realizable es un contenedor de página con `max-width` y `margin-inline: auto` | `plan` (texto) |
| L4 | BAJA | Coherencia de tamaños | plan §0 y §2.2 | 44 px en todo salvo el enlace de colección del pie (24 px). La spec P4 no lo cita y WCAG 2.5.8 lo admite; conviene decirlo como excepción | `plan` (texto) |
| L5 | BAJA | Done-check frágil | T028 | El `grep -rlE "Detalles\|Hallazgos \(\|Ver todos\|Cerrar" e2e` usa `\|` en ERE (en GNU grep es alternación o literal según versión) y solo busca castellano; las e2e en inglés («Details», «Findings», «Show all») no salen. «`git diff … | grep -c`» «revisado» no es comprobable | `tasks` T028 |
| L6 | BAJA | Revisión | plan §6, R3, R5 | R3 (`product-item.ts`, `.html` y spec) y R5 (8 ficheros) superarán casi seguro las 400 líneas; el plan ya dice que el revisor los trocea, pero la cuenta «10 trozos» queda corta | `plan` (texto) |
| L7 | BAJA | Shell mezclado | T002 | Todos los done-checks son POSIX salvo T002 (PowerShell); el prefijo `VITEST_MAX_WORKERS=2` solo vale en bash | `tasks` (aviso) |

## Enrutado recomendado

- `tasks`: A1, A2, A4 (si se elige la opción de la tarea), M1, M3, M4, M6, M7, L1, L2, L5, L7.
- `clarify` (o una línea en la spec): A3, M5.
- `plan` (solo texto): M2, M8, L3, L4, L6.
- Constitución: nada.

Con A3 resuelta, la spec y el plan dicen lo mismo y T032 prueba lo aprobado. Con A1 y A2 resueltas, cada tarea puede cerrar con su done-check. Con A4 resuelta, el criterio 22 se mide de verdad.

## Correcciones aplicadas (2026-12-18)

Solo se editaron documentos: spec, plan y su lista de tareas. Ningún fichero de código ni de pruebas. Decisiones del usuario del 2026-12-18 escritas en la spec (Clarifications): línea «idioma · PVP», tienda acortada con «…», una columna cuando no caben dos cartas de 160 px, 44 × 44 px en todo, veredicto contra PVP tiñe igual.

| # | Corrección |
| --- | --- |
| A1 | Sin rojo entre tareas: se funden test y código en una sola fila (verdictOf T006, FormModal T008, FindingForm T018, ProductItem T013, FindingList T019); `ProductBack` y `FindingSummary` van antes de `ProductItem` (T011, T012); se quita `[P]` salvo en las dos tareas de documentación. Todo done-check de `check:fast` puede cerrar en verde. |
| A2 | T013 funde `ProductItem`, el puente de `ProductPanel` y la adaptación de `product-panel.spec.ts` y `marks-page.spec.ts`; T019 funde `FindingList` modal con `ProductPanel` definitivo (antes T024+T025) y recorta, sin borrar en bloque, los dos casos de editar y añadir del panel, ya cubiertos por `finding-list.spec.ts`. |
| A3 | Spec: AC1, AC4, AC6, AC22, «What result», comportamiento sin precio escrito, suposición del giro (D2) y Clarifications con las siete decisiones. |
| A4 | T001 amplía `performance.perf.spec.ts` con un test de la ficha (gesto «Detalles» de hoy) y mide la base; T030 cambia solo el gesto a girar la carta y compara. Plan §5 fila 22 y spec AC22 lo dicen. |
| M1 | T026 excluye del chequeo `scrollWidth` la tienda del resumen y comprueba su nombre completo en la descripción accesible; lista el caso AC5 (peso del PNG, sello sin iconos de veredicto). |
| M2 | Se quita la media query de 352 px (T003, T015, plan §2.1 y Q4); se acepta que a 360 px cabe justo y T026 mide 320, 360, 375, 768 y 1280. |
| M3 | `theme.a11y`, `catalog-edit.a11y` y `tools.a11y` entran en T022 y T023, que ya corren los `.a11y` y la captura que adaptan; T024 barre el resto. Plan §5.1 lo apunta. |
| M4 | T013 deja en unitario solo el objetivo del clic, `flip()` y el tono; `inert`, nombres y 0/3/6 hallazgos van solo al e2e (plan §5 filas 9-10 y 12). |
| M5 | Decidido: el veredicto contra PVP tiñe borde y sello; escrito en la spec (comportamiento y AC4), T014 y T026. |
| M6 | T006 y plan §3.1: `verdictOf(evaluation: ReturnType<typeof evaluateProduct>)` y seis `kind`; sin tipo nuevo. |
| M7 | Sin `[P]` en T002-T005 (dependen de T001) ni en las pruebas de S-D2; T030 depende de todas. |
| M8 | Una sola frase de revisión en plan §0, encabezado de tareas y Review Workload: sin revisor por tarea, solo el de cierre. |

Bajos (sin cambios en esta pasada):

- L1: aceptado y resuelto en T014 (el bloque de `product-panel` y `product-item` ocupa el alto de la celda).
- L2: resuelto en T003 (`--color-surface-alt: light-dark(#e4ede5, #17301f)`, contraste comprobado en T027).
- L3: pendiente (texto del plan §2.1 dice «`main`»; la tarea T015 ya habla del contenedor de página).
- L4: pendiente (decir en el plan que el enlace de colección del pie es la excepción de 24 px).
- L5: resuelto en T022 y T023 (grep en dos idiomas y aserciones netas comprobables).
- L6: aceptado (R3 y R5 se trocean al revisar, como dice el plan).
- L7: aceptado (T002 queda en PowerShell; el prefijo de memoria tiene su variante en las restricciones).

**Veredicto: apto para `implement`.**

```json result-envelope
{
  "status": "apto",
  "executive_summary": "4 altos y 8 medios corregidos en spec, plan y tareas (renumeradas T001-T034); bajos anotados; sin conflictos con la constitución.",
  "artifact": "02-DOCS/wiki/sdd/verifications/visual-review-product-analyze-2026-12-18.md",
  "next_recommended": "implement",
  "risk": "low"
}
```
