---
type: analysis
title: Analyze — visual-review-text (5c)
description: Lectura cruzada de constitución, spec 5c-1..11, plan y tareas T001–T019 con ADR-073 y el código real; comprobaciones en Chromium sobre el prototipo del plan.
tags: [sdd, analyze]
timestamp: 2026-12-23T00:00:00Z
topic: sdd
slug: visual-review-text
---

# Analyze — visual-review-text (5c)

**GATE: BLOCKED** (1 HIGH, 5 MEDIUM, 5 LOW, 0 CRITICAL). No se editó spec, plan ni código.

## Cobertura

| Criterio | Tareas | Estado |
| --- | --- | --- |
| 5c-1, 5c-2, 5c-4 | T014, T015 | covered |
| 5c-3 | T014, T015, T018 | covered (existentes sin tocar) |
| 5c-5 | T003, T008, T009, T011 | covered; AMBIGUOUS en el texto de la spec (M3) |
| 5c-6 | T008, T009, T011 | covered |
| 5c-7, 5c-8 | T005–T008, T010, T012 | covered |
| 5c-9 | T006–T008, T012 | covered, pero choca con `check:meta` (H1) |
| 5c-10 | T016, T017 | covered (T001 y T002 en la traza son de apoyo) |
| 5c-11 | T007, T012, T014, T015 | covered |

Sin DRIFT: todo lo planificado traza a un criterio o a una condición de la spec (paquete inicial, 5a). Constitución: sin incumplimientos (arts. 6, 7, 12 respetados; sin dependencias nuevas).

## Hallazgos

| # | Sev. | Tipo | Dónde | Conflicto | Resolver en |
| --- | --- | --- | --- | --- | --- |
| H1 | HIGH | Contradicción plan–código | Plan §2.1 y T008 (bloque `info-page__text` con todo menos el `h1`) frente a `tools/check-meta.mjs:132` (`document.querySelector('main > p')`) | Con el bloque, la introducción ya no es hija directa de `main`. Reproducido sobre el HTML del prototipo (`scratchpad/plan5c`): `check-meta` da «has no text in main» en las 8 páginas de texto; en `develop` pasa («21 pages match»). El plan dice haber probado el prototipo, pero no corrió `check:meta`. `check:fast` no lo incluye, así que saldría recién en T019. | plan y tasks |
| M1 | MEDIUM | Done-check roto | T005: `git diff --stat develop -- src/app/core/utils` «solo lista anchor-id.ts y su spec» | Los dos ficheros son nuevos y sin seguimiento: `git diff` no los muestra y sale vacío. Con la regla de §0 («positivo: no vacío») no puede pasar. | tasks (usar `git status --short`) |
| M2 | MEDIUM | Done-check que pasa siempre | T010: `git diff --stat develop -- src/app/core/a11y` | La ruta no existe: `PageFocus` está en `src/app/shared/services/page-focus/`. `git diff --stat` sale 0 y vacío con cualquier cambio. | tasks |
| M3 | MEDIUM | Ambigüedad spec–plan | Spec líneas 53 («unos 70 caracteres»), 60 («unos 65–75ch») y 5c-5 («no pasa de unos 75 y no baja de 65»); plan T011 (media 65–75, ninguna sobre 80) | El límite aprobado es 60ch y la nota de la línea 100 lo explica, pero 5c-5 sigue en 70/75 y mezcla `ch` con caracteres. Medido (ver más abajo): media 67,6–70,5, mínimo 61, máximo 75; el plan midió máximo 79. Una lectura estricta de 5c-5 (cada línea 65–75) no se cumple ni la comprueba la prueba. | clarify (texto de 5c-5: media y tope) |
| M4 | MEDIUM | Tamaño de revisión | Plan §6 y Forecast: «2 trozos» de ~24 ficheros y ~700 líneas | El trozo «código y estilos» tiene unos 17–19 ficheros (styles, form-actions.scss, variables, mixins, anchor-id, text-sections ts+scss, page-index ts/html/scss, info-page ts/html/scss/spec, calculadora, app.config, data-page, es, en), por encima de 12. S-A, con ~400 líneas, está en el tope. | tasks (3 trozos: estilos y mixins; info; datos y pruebas) |
| M5 | MEDIUM | Subespecificado / §10.11 / §12 | Plan §2.3 y T008 («InfoPage fija un margen de 16 px»; `scroll-margin-top` en InfoPage); prototipo: `inject(ViewportScroller).setOffset([0, 16])` en el constructor de `InfoPage` | Es estado global mutable que se queda tras salir de la página. El `scroll-margin-top` sobre el `h2` de `TextSections` no puede ponerlo `InfoPage` sin selector de etiqueta ni `::ng-deep`; debe ir en `text-sections.scss` con clase propia. T006 no dice que hay que crear ese `.scss` ni la clase. Mejor sitio del margen: `scrollOffset` en `withInMemoryScrolling` (T010). | plan |
| L1 | LOW | Done-check | T015 lista `e2e/backup.spec.ts` | No existe (solo `e2e/support/backup.ts`). Playwright lo ignora en silencio. | tasks |
| L2 | LOW | Done-check débil | T001: `git grep -e "kB"` sobre `PR` | Pasa con cualquier «kB». No comprueba que se anotó 504,89. | tasks |
| L3 | LOW | Controles positivos manuales | T011, T012, T015, T016 («cambio temporal revertido») | No son automáticos; aceptables si el `developer` los deja anotados en `PR`. | tasks |
| L4 | LOW | Estado sin cubrir | T014 `data-page__reset` con `background: none` | Hover, activo y deshabilitado del botón de contorno no están en las pruebas (axe solo mira reposo). Mirarlo en capturas. | implement |
| L5 | LOW | Entorno | 5c-5 en la CI (Linux, `system-ui`) | Medido solo en Windows. Con Verdana el plan midió 69,8–72,2, así que la ventana 65–75 tiene margen, pero no está probado en la CI. | verify |

## Comprobado en Chromium (prototipo `plan5c` servido en local)

- **Ancho a 1280 px, español, 9 páginas** (con `Range`, líneas de párrafos de 2 o más, sin la última): media 67,6–70,5; mínimo 61; máximo 75. Cuadra con 60ch y con la ventana de T011. No se repitió en inglés (lo hizo el plan).
- **Índice con teclado (Enter), 320 y 1280 px**: el foco queda en el `h2` de destino, entero en pantalla, con anillo de 3 px; Tab sigue tras el encabezado; segunda pulsación del mismo enlace vuelve a saltar; `/glosario/#hallazgo` entra con foco. «Atrás» repone el desplazamiento, pero el foco queda en el último enlace (riesgo 3 del plan, aceptado).
- **Traslado de estilos (T002)** aislado en una copia de `develop`: «Initial total» **504,32 kB** (≤ 504,5 de T002). El prototipo completo da 504,53, margen de 0,47 kB hasta el aviso.
- **Anclas**: 10 (`faq`) y 11 (`glosario`) ids únicos a partir del español; el inglés tiene las mismas secciones.
- **`check:site`** pasa sobre el prototipo; `check:meta` falla (H1).
- No probado: Firefox y Safari (solo hay Chromium).

## Cumplimiento de reglas y shell

- §9, §10, §12 y BEM: sin incumplimientos en el diseño salvo M5. `check:dup`: sin bloques repetidos previstos (el plan lo probó; no lo reejecuté).
- Shell: ninguna tabla con `|` sin escapar, ningún `^` en `node -e`, `develop...HEAD` no se usa. `--untracked` correcto; los «sale con 1» llevan control positivo. El único `git diff` sobre ficheros nuevos es M1.
- Pruebas existentes que cambian: solo U1 (T008), listada. No aparece ninguna otra de camino ni de aserción: el prototipo pasó 1517 e2e y a11y.
- Carriers: §0 completo; las filas con contrato ajeno citan §3. Sin hallazgo.

## Enrutado

- **plan**: H1, M5.
- **tasks**: M1, M2, M4, L1, L2, L3 (y añadir `npm run check:meta` a los done-checks de T008 y T013).
- **clarify / spec**: M3.
- **implement / verify**: L4, L5.

## Preguntas que solo el usuario puede responder

1. H1: para que `check:meta` pase, ¿se cambia el selector de `tools/check-meta.mjs` a `main p` (con su prueba), o se prefiere conservar la introducción como hija directa de `main` aunque el límite de ancho se ponga de otra forma? Recomendado: cambiar el selector; es una herramienta del repositorio, no la app.
2. M3: ¿se reescribe 5c-5 como «media de 65 a 75 caracteres por línea y ninguna sobre 80, con 60ch»? Recomendado: sí, para que spec, plan y prueba digan lo mismo.

## Ronda 2 (delta tras las correcciones)

**GATE: BLOCKED** por un hallazgo nuevo (N1). El resto de la ronda 1 queda resuelto.

### Resuelto

| Hallazgo | Estado |
| --- | --- |
| H1 | Resuelto en el plan (§2.1, T008, T013 con `check:meta`). Comprobado: con el selector `main p` sobre el HTML del prototipo, `check:meta` pasa («21 pages match»). Ver N2 para su prueba. |
| M1, M2, L1, L2, L3, L4 | Resueltos: T005 usa `git status` y `git ls-files --others`; T010 apunta a `shared/services/page-focus`; sin `backup.spec.ts`; T001 busca «504,89»; controles positivos automáticos en T011, T012, T015, T016; T014 y T015 cubren hover y deshabilitado. |
| M3 | Resuelto: 5c-5 dice 60ch, media 65–75, ninguna sobre 80. Las líneas 53 y 60 de la spec se revisaron en la corrección. |
| M4 | Resuelto: 3 trozos; contados 11, 11–12 y ≤12 ficheros. |
| L5 | Resuelto como aviso: T019 lo deja para la CI. |

Tablas de tareas bien formadas: T001–T019 (19 filas) con 7 celdas cada una, sin `|` sin escapar; la tabla de cobertura sigue completa (5c-1 a 5c-11).

### Nuevos

| # | Sev. | Dónde | Conflicto | Resolver en |
| --- | --- | --- | --- | --- |
| N1 | HIGH | Plan §2.3 y T010 (`scrollOffset: [0, 16]` «en la configuración del router») | `withInMemoryScrolling` no admite `scrollOffset`: `ng build` falla con TS2353 («'scrollOffset' does not exist in type 'InMemoryScrollingOptions'»). Reproducido sobre el prototipo. La opción solo existe en el `RouterModule.forRoot` antiguo. Alternativa probada: `provideAppInitializer` que hace `inject(ViewportScroller).setOffset([0, 16])` una vez al arrancar, en `app.config.ts` (sin estado por página). Con ella, un enlace del medio del glosario deja el `h2` a 16 px del borde (`top` 16) a 320 y 1280 px, con foco y anillo; el paquete queda en 504,56 kB. El done-check de T010 (`git grep -e "scrollOffset"`) pasaría solo con la palabra escrita, pero el build falla. | plan y tasks |
| N2 | LOW | T008 (prueba de `check-meta`) | `check-meta.test.mjs` solo importa `findRepeated` e `introProblems`; la comprobación «has no text in main» está dentro de `checkSitePage`, que no se exporta. La prueba positiva y la negativa que pide T008 exigen exportarla (o extraer la comprobación). La tarea no lo dice. Además `main p` pasa también con un `p` de un `nav`: la negativa debe usar una página sin ningún `p`. | tasks |
| N3 | LOW | T010 | El texto sigue diciendo «(el margen de T008 evita el anillo cortado)»; ya no es de T008. | tasks |

### Comprobado en esta ronda
- `check:meta` con `main p`: verde sobre el HTML del prototipo (21 páginas).
- Done-checks con `git ls-files --others --exclude-standard` y `git status --short` son válidos en Git Bash. Los demás `git grep --untracked` con «sale con 1» y positivo no cambiaron.
- Salto del índice con Enter, 320 y 1280 px, con `setOffset` en un inicializador: encabezado a 16 px, anillo entero, Tab sigue tras él, entrada directa con foco.
