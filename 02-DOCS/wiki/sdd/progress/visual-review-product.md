---
type: progress
title: Progreso — Revisión visual, trozo 3 (producto)
description: Estado de la feature visual-review-product — sesiones S-A a S-D2 hechas; cierre en curso.
tags: [sdd, progress]
topic: sdd
slug: visual-review-product
---

# Progreso — Revisión visual, trozo 3 (producto)

Rama `feature/visual-review-product`. Modo manual. [Spec](../specs/visual-review-product.md) · [Plan](../plans/visual-review-product.md) (`## Tasks`).

## Estado

Sesiones S-A (base y modales), S-B (carta), S-C (modal de hallazgos), S-D1 (camino de las e2e) y S-D2 (pruebas, a11y, SEO y capturas) hechas y commiteadas. Cierre (T032 a T034) en curso: `check` completo con una sola excepción por entorno (`secrets`, ver abajo); revisión final y `/documentar` pendientes.

**PR (2026-12-21):** sin `/documentar`, por decisión del usuario; la documentación de producto y el vault quedan para otra PR.

## Aplazados y borrados

- **Tipo de producto:** aplazado a la fase 2, cuando los datos pasen a base de datos; se guardará como dato opcional, en blanco si falta (plan Q1). La carta muestra «idioma · PVP» por ahora.
- **Claves i18n borradas:** `catalog.product.details`, `catalog.product.detailsExtras`, `catalog.finding.title`, `catalog.finding.showAll` y `catalog.finding.showLess`.
- **`secrets`:** `gitleaks` no está fijado para Windows; se comprueba en la CI de GitHub (Linux) al abrir la PR.
- **a11y:** en esta máquina, con 3 workers cae el navegador; se usa `--workers=2`.

## Tareas

| ID | Tarea | Estado |
| --- | --- | --- |
| T001 | Línea base de rendimiento | hecho (S-A, 2026-12-18): `check:perf` 8/8 verde, test «answers a tap on a product on a phone» añadido |
| T002 | `public/brand-ghost.png` | hecho (S-A, 2026-12-18): 44x64, 6.675 bytes; `/design/` ya estaba en `.gitignore` |
| T003 | Variables de carta y `--color-surface-alt` | hecho (S-A, 2026-12-18): `--color-on-verdict` ya existía |
| T004 | Icono `rotate-cw` | hecho (S-A, 2026-12-18) |
| T005 | Claves i18n y `common.newTab` | hecho (S-A, 2026-12-18): `check:i18n` 572 claves; claves viejas conservadas hasta T016 y T019 |
| T006 | `verdictOf` | hecho (S-A, 2026-12-18): spec rojo (sin export) y luego verde, 143 pruebas de pricing |
| T007 | `CloseButton` | hecho (S-A, 2026-12-18) |
| T008 | `FormModal` con X y foco | hecho (S-A, 2026-12-18): 13 pruebas verdes; 4 nuevas, falsada la del diálogo de debajo |
| T009 | X en `ToolsPanel`, `LoadErrorDialog` y `NavPanel` | hecho (S-A, 2026-12-18) |
| T010 | Cierre de S-A | hecho (S-A, 2026-12-18): `check:fast` verde (110 ficheros, 1.477 pruebas), `check:i18n` verde, `package*.json` sin cambios |
| T011 | `ProductBack` | hecho (S-B, 2026-12-18): compila y pasa `check:style`; etiquetas por `translateKey` (el pipe exige clave literal) |
| T012 | `FindingSummary` | hecho (S-B, 2026-12-18): igual que T011 |
| T013 | `ProductItem` y `ProductPanel` | hecho (S-B, 2026-12-18): `product-item.spec.ts` nuevo (9 pruebas) y specs de panel/marcas adaptados; 1.487 pruebas verdes. Corregido en el spec: el botón de control era el de girar y la prueba AC4 ignoraba el veredicto contra PVP |
| T014 | Estilos de la carta | hecho (S-B, 2026-12-18): `check:style`/BEM verde, `build:site` compila; aviso de presupuesto: `product-item.scss` 6,36 kB sobre 4 kB (solo aviso) |
| T015 | Rejilla y marco | hecho (S-B, 2026-12-18): `.product-list` en rejilla, `.page--cards` en `expansion-page` y `marks-page`; `grep card-frame` con resultados, `grep 352` sin ellos |
| T016 | Claves huérfanas | hecho (S-B, 2026-12-18): `grep product.details src e2e` sin resultados; `check:i18n` 570 claves |
| T017 | Cierre de S-B | hecho (S-B, 2026-12-18): `check:fast` verde (111 ficheros, 1.487 pruebas), `build:site` compila y prerenderiza (21 páginas), `package*.json` sin cambios; e2e no ejecutadas (rojas a propósito) |
| T018 | `FindingForm` en línea | hecho (S-C, 2026-12-18): `finding-form.spec.ts` rojo (`closed` sin `isSaved`) y luego verde (4 pruebas, incluida la de enlace `javascript:`); sin `FormModal`; Tienda y Precio en fila; `FormActions` con `isSplit` (`.form-actions--split`, dos columnas); el puente de `ProductPanel` compilaba sin cambios |
| T019 | `FindingList` modal y `ProductPanel` definitivo | hecho (S-C, 2026-12-18): `finding-list.spec.ts` nuevo, rojo (7 pruebas) y luego verde; puente y `findingForm` fuera de `ProductPanel`, que monta la lista con `@defer` y `@error`; recortados los dos casos de editar y añadir de `product-panel.spec.ts` y añadido uno de `closed`; claves `title`, `showAll` y `showLess` borradas (`grep` sin resultados); `check:i18n` 567 claves; 22 pruebas de los cuatro specs verdes |
| T020 | Cierre de S-C | hecho (S-C, 2026-12-18): `check:fast` verde (112 ficheros, 1.496 pruebas), `build:site` compila y prerenderiza (21 páginas), `git diff --stat package.json package-lock.json` vacío; e2e no ejecutadas (rojas a propósito hasta S-D1) |
| T021 | `e2e/support/card.ts` | hecho (S-D1, 2026-12-18): `productCard`, `flipCard`, `unflipCard`, `cardDialog`, `openFindings` por rol y nombre; `nav.ts` y `visual.ts` no necesitaron cambios (la X se llama «Cerrar» igual) |
| T022 | e2e parte (a) | hecho en e2e (S-D1, 2026-12-18): las 8 e2e y el proyecto `e2e` completo en verde (471 pasan, 9 `test.fixme`, 0 fallan); a11y parte (a): `marks`, `product-copy-move`, `product-edit` y `theme` verdes salvo 4 pruebas con el defecto de `finding-summary` (ver Dudas) |
| T023 | e2e parte (b) | hecho en e2e y capture (S-D1): las 7 e2e verdes; `visual-review.capture` 22 pruebas sin error (PNG regenerados descartados con `git checkout`); a11y `findings`, `data`, `search-filter-sort`, `tools`, `catalog-edit` verdes; `audit.a11y` verde salvo el defecto de `finding-summary` |
| T024 | Proyectos completos | hecho (S-D1, 2026-12-18): `check:e2e` 480 pasan, 0 fallos; `check:a11y` 440 pasan, 0 fallos; 0 `test.fixme` |
| T025 | Cierre de S-D1 | hecho (S-D1, 2026-12-18): `check:fast` verde (113 ficheros, 1.505 pruebas, cobertura 100 %); `check:i18n` 567 claves; `npm run build` ok; `package*.json` y `old` sin cambios |
| T026 | `e2e/product-card.spec.ts` | hecho (S-D2, 2026-12-18): 77 pruebas verdes (es y en; rejilla 320/360/375/768/1280, anverso, veredictos, giro, reverso, resumen 0/3/6, modal, enlace, borrar, X en 8 modales con cruz y Escape). Defectos que sacó y se corrigieron: botón «Editar observaciones» cortado en 160 px, marcas 2 px más anchas que la carta, tienda del resumen invisible a 160 px, sello «Acceptable» 4 px más ancho que su caja en inglés |
| T027 | `product-card.a11y.spec.ts` y `control-contrast.a11y.spec.ts` | hecho (S-D2): 24 pruebas axe nuevas (anverso, reverso, modal; claro y oscuro; es y en; 360 y 1280) y 5 pruebas de contraste por tema (bordes de carta, resumen, modal con X, foco, texto de la placa a 4,5:1). Defectos corregidos: `label-content-name-mismatch` del resumen con hallazgos (ahora la caja es un `div` con el botón estirado por `::after` y las líneas fuera del botón); borde del botón de volver sobre la placa a 1,5:1 (ahora `--plate-ink`) |
| T028 | `seo.spec.ts` | hecho (S-D2): prueba sin JavaScript en la expansión pública: 29 encabezados, 29 reversos `inert`, 0 botones, 0 marcas activas; 3 pruebas verdes |
| T029 | `visual-review-product.capture.spec.ts` | hecho (S-D2): 12 pruebas sin error; capturas en `02-DOCS/wiki/sdd/verifications/visual-review-product/` (en git, como las de otras features) |
| T030 | Medida final de rendimiento | hecho (S-D2): `check:perf` 8/8 verde, tres pasadas; ver «Medidas de rendimiento». `content-visibility` no hizo falta (CLS no sube, INP < 200) |
| T031 | Cierre de S-D2 | hecho (S-D2, 2026-12-18): `check:fast` verde (113 ficheros, 1.505 pruebas, cobertura 100 %), `check:i18n` 567 claves, `project e2e` 558 verdes, `a11y` 474 verdes, 0 `test.fixme`; `package*.json` y `old` sin cambios |

## Cambios fuera del plan

| Cambio | Motivo |
| --- | --- |
| `angular.json`: presupuesto `anyComponentStyle` a 8 kB de aviso y 12 kB de error (antes 4 y 8) | `product-item.scss` pasa de 6 kB (T014) |
| `.form-actions--split` en `src/styles.scss` y input `isSplit` en `FormActions` | Guardar y Cancelar en dos columnas del formulario de hallazgos (T018) |
| Prettier sobre `finding-summary.html` | Tras quitar la clase `finding-summary__price` el fichero ya no cumplía el formato (T017) |

## Falsaciones anotadas

| Tarea | Qué se rompió | Resultado |
| --- | --- | --- |
| T008 | Buscar el primer control en todo el diálogo de debajo (la X) en vez de en el contenido | la prueba «foco al diálogo de debajo» falla; devuelto |

## Medidas de rendimiento

| Momento | CLS | LCP | INP |
| --- | --- | --- | --- |
| Antes (T001, 2026-12-18) | `/` 0, `/juegos/pokemon/` 0, ficha 0,024, `/calculadora/` 0,057, `/metodologia/` 0,027, toque en producto (ficha) 0,024 | 472, 440, 476, 448, 444 ms (mismo orden), toque en producto 476 ms | 40, 32, 40, 24, 32 ms (mismo orden), toque en producto 40 ms (tope 200) |
| Después (T030, 2026-12-18, 3 pasadas) | `/` 0, `/juegos/pokemon/` 0, ficha 0,024, `/calculadora/` 0,057, `/metodologia/` 0,027, giro de la carta (ficha) 0,024 | 436-456, 448-456, 496-544, 440-460, 416-424 ms (mismo orden), giro 516-536 ms | 32, 32, 112-120, 24, 32-40 ms (mismo orden), giro y vuelta 32-40 ms (tope 200) |

- Revisión S-C: 3 correcciones (T018–T020). Nombre accesible de Disponible/Editar/Borrar sin «se abre en una pestaña nueva» (prueba roja antes, verde después); argumentos de editor.edit/add comprobados, pruebas de Añadir+Editar, tercer hallazgo y URL `javascript:`; `_saved` en línea y `?.` sobrante quitado. `check:fast` 112 ficheros, 1500 pruebas verdes, cobertura 100 
- Revisión S-C: 3 correcciones (T018–T020). Nombre accesible de Disponible/Editar/Borrar sin «se abre en una pestaña nueva» (prueba roja antes, verde después); argumentos de editor.edit/add comprobados, pruebas de Añadir+Editar, tercer hallazgo y URL `javascript:`; `_saved` en línea y `?.` sobrante quitado. `check:fast` 112 ficheros, 1500 pruebas verdes, cobertura 100 %; `check:i18n` 567 claves.

## Dudas S-D1

- `marks.spec` (4 pruebas ETB de 338/351 y 2 táctiles de 381): el puntero no puede ir de la prioridad (reverso) al precio o a las marcas (anverso) de la misma carta sin girarla; `test.fixme` con motivo. Hace falta una decisión.
- `search-filter-sort.spec` (2 pruebas AC15b «botón ya no está»): el modal lista todos los hallazgos, el botón nunca sale de pantalla; `test.fixme`.
- `findings.spec` AC11 «primer hallazgo»: regresión de S-C, `expansion-page` pinta `app-finding-form` sin modal tras crear un producto; `test.fixme`.
- `control-contrast.a11y` (borde de controles a 3:1): botones nuevos de la carta (girar, «Hallazgos · N») con borde a 1,4-1,7:1.

## Defectos de S-D1 corregidos

- Primer hallazgo (AC11): `ProductPanel` recibe `addFinding` y abre `FindingList` con `startAdding` (formulario en línea al abrir; al guardar o cancelar cierra el modal y avisa con `findingsClosed`). `expansion-page` ya no pinta `app-finding-form` suelto. `e2e/findings.spec.ts` sin `fixme`: 15 pruebas en verde. Pruebas unitarias nuevas en `finding-list.spec.ts` y `product-panel.spec.ts` (rojas antes).
- `label-content-name-mismatch`: el texto de ayuda «Añadir hallazgo…» del resumen vacío salía de `aria-label`; ahora se pinta con `::before` desde `data-hint`, así el nombre `Hallazgos · 0 de X` (que las e2e exigen exacto) contiene el texto visible. marks, product-copy-move y product-edit a11y en verde.
- Contraste 3:1 (AC8, AC19): borde de los botones de girar y de `finding-summary` pasa de `--color-border`/`--edge-color` a `--color-control`; `control-contrast.a11y` en verde en claro y oscuro (65 pruebas a11y verdes).
- Código muerto: quitados `FindingForm` y el `@defer` de `expansion-page`; revisadas las clases de los .scss tocados contra su .html, sin huérfanas. `check:fast` y `check:i18n` verdes.

## S-D1 cierre (decisiones del usuario, 2026-12-18)

- Paso 1 hecho: `finding-summary` vacío ya no usa `aria-label` ni `::before`/`data-hint`; el nombre es el texto visible «Hallazgos · 0 Añadir hallazgo…». Prueba nueva `finding-summary.spec.ts` (roja antes). Aserciones e2e cambiadas: nombre del botón con 0 hallazgos (`findingsButton` en `e2e/support/card.ts`, usado por `findings.spec`).
- Paso 2 hecho: `marks.spec` sin `fixme`; el camino gira la carta (`showFrontButton`) antes de ir al precio o la marca.
- Paso 3 hecho: AC15b de `search-filter-sort` reescrito (modal con 11 hallazgos, sin «Ver todos»); nota en la spec bajo el criterio 13.
- Paso 4 hecho (T024, T025): `check:fast` verde (113 ficheros, 1.505 pruebas, cobertura 100 %), `check:i18n` 567 claves, `build` ok, `check:e2e` 480 verdes, `check:a11y` 440 verdes, 0 `test.fixme`; `package*.json` y `old` sin cambios.

Nota T030: el INP de abrir y cerrar «Más» en la página de la expansión sube de 40 a 112-120 ms (más DOM por las dos caras de 29 cartas); sigue bajo el tope de 200 ms. El gesto de la ficha (de «Detalles» a girar y volver) pasa de 40 a 32-40 ms.

## T034 check completo

Fecha: 2026-12-18. Medición, sin cambios en `src/` ni `e2e/`. Se ejecutaron los once pasos de `npm run check` uno a uno con `VITEST_MAX_WORKERS=2` (el script encadenado con `&&` habría cortado en el primer fallo).

| Paso | Resultado |
| --- | --- |
| style (eslint, prettier, stylelint, BEM) | verde, BEM 269 ficheros |
| layers | verde |
| build (tsc spec y e2e, `ng build` + sitemap) | verde, 21 páginas en el sitemap |
| unit (node --test y `ng test`) | verde, 113 ficheros, 1.505 pruebas, cobertura 100 % |
| i18n | verde, 567 claves es/en |
| e2e | verde, 558 |
| a11y | 1.ª pasada ROJA: 461 verdes, 13 rojas por entorno (navegador caído: `worker process exited unexpectedly`, `Target crashed`, timeouts de 30 s en axe, en `product-card.a11y`, `product-edit.a11y` y `site-header.a11y`). Repetido con `npm run check:a11y -- --workers=2`: verde, 474 |
| meta | verde, 21 páginas |
| secrets | ROJO por entorno: `gitleaks is not pinned for win32_x64` (`tools/check-secrets.mjs`). No se ha podido ejecutar; no se marca verde |
| ids | verde, 182 ids de catálogo |
| dup | verde, 0 clones |

`git diff --stat package.json package-lock.json`: vacío.
`git diff --stat -- old`: vacío.

## Panel de cierre

Fecha: 2026-12-21. Prueba en rojo antes del cambio en todos los hallazgos de código.

| Hallazgo | Corregido | Evidencia observada |
| --- | --- | --- |
| La edición pasaba a otro hallazgo al borrar uno anterior | La fila se identifica por `findingKey` (más un ordinal para copias idénticas), no por índice; `FindingForm` solo se reinicia si cambia el contenido del hallazgo; `endEdit` recibe el índice de la plantilla | `finding-list.spec`: 2 pruebas rojas antes (`Delta` en lugar de `Beta nueva`; formulario abierto tras borrar el editado) |
| El `<dialog>` perdía el top layer al reordenarse la carta | `held-while-modal-open.ts` mantiene orden y pertenencia mientras un panel tiene un modal (`ProductPanel.hasModal`), en `expansion-page` y `marks-page` | Reproducido en Chromium: `matches(':modal')` daba `false` al guardar en la carta que Angular mueve |
| La carta y el modal desaparecían con un filtro de hallazgos | El mismo cambio; el filtro y el orden se aplican al cerrar (decisión del usuario) | Reproducido: el diálogo dejaba de existir al borrar el último y al marcar no disponible |
| (Sale de lo anterior) El botón de disponibilidad perdía el foco al moverse su fila dentro del modal | `ProductPanel.changeFinding` devuelve el foco | `product-panel.spec` y `search-filter-sort` rojas antes |
| Mutantes vivos | Pruebas de color de borde y sello por veredicto (estilo computado), palabra por línea, marca «no disp.», foco del alta que queda primera y reapertura tras el alta | Los 5 mutantes aplicados a mano caen |
| Código muerto | Quitado el `afterNextRender` del constructor de `FindingList` | El foco sigue en «Tienda» al añadir el primer hallazgo (`findings.spec` AC11) |

El foco del alta más barata no tenía fallo (el índice máximo identifica al nuevo); solo se añadió la prueba.

E2E adaptadas en `search-filter-sort.spec.ts` (AC15 y AC15b con acciones dentro del modal): ahora cierran el modal antes de comprobar el reordenado o la salida de la carta. Dos cambian lo que se espera: al confirmar un borrado que mueve la carta, el foco vuelve a «Hallazgos · 0» y no al contador; y la prueba del botón olvidado pasa a comprobar que un cambio de otra pestaña se aplica al cerrar.

Sin tocar: el foco inicial del modal en el enlace externo (`form-modal.ts:50`) y el nit de `marks.spec`.

Verificaciones: `check:fast` verde (113 ficheros, 1.512 pruebas, cobertura 100 %); `check:i18n` 567 claves; `build` ok (21 páginas); `check:e2e` 562 verdes y 1 roja (`tools.spec` AC2, panel «Más» sin abrir), que pasa 5 de 5 repetida aislada; `check:a11y` 474 verdes.

## CI de la PR #68 (Linux, O6)

Fecha: 2026-12-21. Fallaban AC13 (`/juegos/pokemon/30-aniversario/` a 360 px, 365 > 360) y `grid in en, 360 px`: `system-ui` es más ancha en Linux. Reproducido en Windows forzando Verdana y `letter-spacing: 0.12em` (6 de 6 en rojo antes del cambio).

- Causa: el importe de la carta no partía línea (`nowrap`) y las filas de límites y de precio no saltaban; la etiqueta «Acceptable» era más ancha que la carta; a 320 px el desplegable «Ordenar» ensanchaba la página.
- Cambio: `product-item.scss` (las filas saltan de línea, el importe parte, etiqueta de veredicto a `8.8cqw`) y `select-field.scss` (`width: 100%`, `min-width: 0`). No se recorta ni se oculta texto.
- Prueba: `product-card.spec.ts`, `AC18 fits a wide system font` (es y en; 320, 360 y 375 px; sin precio y los tres veredictos). Con letra ancha, para que se vea también en Windows. Con un precio de cinco cifras la marca de la escala sobresale 3 px y el campo desplaza su texto; no se ha cambiado.
