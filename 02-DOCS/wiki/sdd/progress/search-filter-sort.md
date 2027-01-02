---
type: progress
title: Progreso — Búsqueda, filtros y orden
description: Registro de la tarea search-filter-sort (ASDD en piloto automático).
tags: [sdd, progress]
topic: sdd
slug: search-filter-sort
---

# Progreso — Búsqueda, filtros y orden

Rama `feature/search-filter-sort`, creada desde `develop`. [Spec](../specs/search-filter-sort.md).

## Estado — 2026-12-10

- `specify` hecho: spec en borrador. Comprobación `rsc spec gate`: PASS (18 puntos con tipo).
- `clarify` hecho: 4 preguntas abiertas (P1 a P4) devueltas al coordinador para el usuario; 12 suposiciones con base y riesgo; 2 decisiones diferidas.
- Respuestas del usuario a P1 a P4 (2026-12-10): opción (a) en las cuatro. Incorporadas a la spec; AC9 y AC16 cerrados; añadidos AC16b y AC16c. `rsc spec gate`: PASS (20 puntos con tipo).
- Spec aprobada por el usuario («Aprobar», 2026-12-10), en piloto automático. ADR-049 (alcance) registrada.
- `plan` hecho: [plan](../plans/search-filter-sort.md), aprobado en piloto automático. ADR-050 propuesta (clave `boostermath.v2.list-filters`, lógica pura en `core`, `filter-panel` en `shared/ui`); se aprueba al cerrar T006.
- `tasks` hecho: T001 a T007, todas tier 1 (`rsc risk`); T001 y T003 en paralelo. Entrega: una PR, `ask-on-risk`.
- `analyze` hecho: [análisis](../analysis/search-filter-sort.md), GATE: PASS (1 MEDIUM corregido en el plan, 4 LOW aceptados).
- Siguiente: `implement`, T001 y T003 en paralelo.

## T001 — 2026-12-10

- `foldText` (`core/utils/fold-text.ts`) y `priceFacts` (`core/domain/pricing/product-price.ts`) añadidos; `nameKey` usa `foldText` con la misma salida.
- Rojo por aserción: 6 casos de `foldText` y 4 de `priceFacts` contra stubs; verde después. `npm run check` pasa.
- El done-check `npx vitest run ...` necesita `--globals` y deja 2 fallos de `price-format.spec.ts` sin DOM (`document is not defined`); esas pruebas pasan con `npm test`.

## T003 — 2026-12-10

- `app-filter-panel` (`shared/ui/filter-panel`) nuevo; `app-text-field` acepta `type="search"` (con la base global de `input`) y `app-select-field` acepta `labels`.
- El estilo de botón pulsado pasa de `product-item__toggle` a `.button[aria-pressed='true']` en `src/styles.scss` (arquitectura §10.8).
- La región del panel usa el id fijo `filter-panel-region`: un panel por página.
- Rojo y verde con un spec temporal, borrado después (ADR-042: lo cubre el E2E de T004). `npm run check` pasa (572 unitarios, 146 E2E, 36 a11y).
- Revisión: mixins `plain-fieldset` y `group-legend`; `app-filter-panel` exige `name` y su región pasa a `<name>-region` (sustituye al id fijo; T004 debe pasarlo).

## T002 — 2026-12-10

- `core/data/product-filter.ts` nuevo (schema, `LIST_FILTERS`, tipos de extra, hechos, opciones, filtro efectivo, `refineRows`) y `UserDataRepository.listFilters`.
- `PRODUCT_LANGUAGES` movido a `core/data/product.ts`; `isOneOf` añadido a `core/utils/type-guards`.
- Rojo por aserción: 65 casos contra stubs; verde después. `npm run check` pasa (637 unitarios, 146 E2E, 36 a11y).
- Revisión: fecha de salida solo con `isDay`; «using only» en los siete órdenes numéricos; `EXTRA_PATTERNS` con `satisfies`; `filterOptions` ofrece solo sobres enteros >= 0, los que se pueden guardar.

## T004 — 2026-12-10

- RED: `e2e/search-filter-sort.spec.ts` con 17 recorridos fallando (AC1 a AC11, AC13, AC14, AC16, AC16b, AC16c, AC17). GREEN con `ListFilters`, `injectProductQuery`, `app-product-filter` y `app-product-count` con `shown`.
- Desviación de §3: `app-product-count` solo pone `role="status"`, `tabindex` e `id` cuando recibe `shown`, porque la página de juego lo repite en cada expansión.
- `injectProductQuery` admite un tercer parámetro opcional `list`: al cambiar de lista se vacía la búsqueda (la página de expansión se reutiliza).
- El aspa nativa de `input type="search"` queda oculta en `text-field`; solo existe «Vaciar búsqueda».
- `e2e/catalog.spec.ts` (AC13 teclado) recorre ahora buscador, orden y filtros antes del primer precio.
- `npm run check` en verde: 644 unitarios, 163 E2E, 36 de accesibilidad.
- 2026-12-10: correcciones: contador «X de N» con búsqueda o filtros, `packsKey` compartido, AC23 (quitar filtros al añadir un producto que no los cumple) y nota de AC16b.

## T005 — 2026-12-10

- Directiva `appListFocus` (`features/catalog/list-focus.ts`) en la ficha y en las vistas de marcas; `app-product-panel` expone `data-product-id` y ya no salta al `h1`; las tres vistas con `app-product-filter`.
- Además de §3, la directiva trata el foco en el `h1` como perdido: `app-form-modal` lo pone ahí cuando se destruye con la tarjeta (editar nombre, borrar hallazgo).
- RED: 17 recorridos fallando (AC10, AC12, AC14, AC15, AC16 y `marks` AC9); GREEN: 85 en `search-filter-sort` y `marks`. La misma aserción cambia en `marks.a11y` AC20a. `npm run check` en verde: 645 unitarios, 181 E2E, 36 de accesibilidad.

### Ronda 2 — revisión de T005

- `shownRows` de la ficha pasa a privado `_shownRows` (arquitectura §10.1); el resto de miembros tocados los usa su plantilla.
- Nit reproducido con un E2E en rojo (dos pestañas): `appListFocus` olvida el id cuando el foco sale del contenedor y la tarjeta sigue en la página; si la tarjeta se destruye (`app-form-modal`) lo conserva.
- `npm run check` en verde.

## T006 — 2026-12-10

- Cobertura sin cambios en `src`: AC18 y AC19 en `e2e/search-filter-sort.spec.ts`, AC20 y AC21 (360 y 1280 px) en `e2e/search-filter-sort.a11y.spec.ts`; `check:meta` exige en cada ficha el orden del JSON y «N productos».
- Pasaron a la primera; se comprobó que fallan con mutaciones temporales (250 ms en el refinado, textos fijos en español, HTML publicado con otro orden y otro contador).
- `npm run check` en verde: 645 unitarios, 188 E2E, 49 de accesibilidad.
- Rendimiento (art. 12.11): 171 productos marcados en las tres vistas, sin limitar la CPU, de la pulsación al pintado: entre 16 y 80 ms en 30 ejecuciones en paralelo (límite 200 ms).
- ADR-050 aprobada, como pide el done-check de T006; arquitectura §5.2 lista la clave.

## T006, ronda 2 — 2026-12-10

- AC20 llega al buscador y a «Quitar filtros» con Tab, no con `focus()`; con `tabindex="-1"` temporal en el botón fallan los cuatro recorridos.
- AC18 comparte el localizador del contador en inglés (§10.8).
- Los `focus()` que quedan en `e2e/search-filter-sort.spec.ts` prueban el destino del foco (AC15) y el tiempo de respuesta, no recorridos de teclado.

## T007 — 2026-12-10

- `npm run check` termina en 0: 645 unitarios, 188 E2E, 49 de accesibilidad, metadatos de 12 páginas y sin secretos. `git diff develop -- package.json package-lock.json` vacío.
- Done-checks de T003 a T006 cumplidos.
- Desviación: los de T001 y T002 no se cumplen tal como están escritos, porque `npx vitest run <carpetas>` no funciona en este repo. Sin `--globals` fallan todos los archivos; con `--globals`, T001 deja 175 en verde y 2 fallos sin DOM, y en T002 fallan 9 de 10 archivos por los alias de ruta. Sus pruebas pasan con `npm test`, dentro de `npm run check`.
- «Mejor precio disponible o no disponible» (T001) no es un caso de `priceFacts`, que recibe precios ya ordenados: lo cubren `sortFindings`, `productFacts` y el E2E de AC6.

## Cierre del FAIL de verify — 2026-12-10

- Sin cambios en `src`: las pruebas nuevas pasan sobre el código actual y no descubren defectos.
- `e2e/search-filter-sort.spec.ts`: «Quitar filtros» borra el filtro guardado que la lista no ofrece (AC16b), recorrido principal con recarga a 360 y 1280 px, e icono del filtro pulsado.
- AC16b y el icono fallan con mutaciones temporales en `product-query.ts` y `styles.scss`, ya revertidas.
- Capturas a 360 y 1280 px de la ficha y de Favoritos en `.scratch/` (sin commit), revisadas sin nada roto. La spec pide que queden en el archivo de verificación: pendiente de la próxima pasada de `verify`.
- `npm run check` en verde.

## Decision queue

- `review-after` — Referencia visual de «What result they get»: no hay boceto aprobado; la referencia es la lista comprobable de la spec.
- `review-after` — Un filtro guardado cuya opción no existe en la lista abierta no se aplica ni se cuenta ahí, pero sigue guardado (AC16b).
- `review-after` — «Dentro del ideal» de un producto sin sobres ni hallazgos: la spec evalúa el PVP como si se escribiera, así que cuenta como dentro del ideal (0 % sobre el PVP). Se sigue la spec; el usuario puede pedir excluirlos.
- `review-after` — El E2E de `marks` AC9 pasa a esperar el foco en el contador mientras quedan tarjetas (AC15 de esta spec); era una elección del plan de `marks`, no de su spec.
- `review-after` — `PRODUCT_LANGUAGES` se mueve de `features/catalog/product-edit.types.ts` a `core/data/product.ts` para ordenar los idiomas en `core` sin duplicar la lista.
- `review-after` — Decisión del usuario (2026-12-10): al añadir un producto que no cumple la búsqueda o los filtros, se borran también los filtros guardados que la ficha no ofrece (L123).
- `review-after` — Decisión del usuario (2026-12-10): si una tarjeta cambia de puesto, el foco se queda en el mismo botón; si ya no existe, va al contador (AC15b).
- `review-after` — Decisión del usuario (2026-12-10): con ratón o táctil la página no salta detrás de la tarjeta; con teclado la sigue (AC15b).
- `parked` — L132 y L133: si la tarjeta baja un solo puesto y el botón no pierde el foco, con teclado la página no lo sigue y con ratón salta. AC15b en FAIL en ese caso. El usuario acepta llevarlo a la PR (2026-12-10, «PR con el fallo anotado»).

## Pausa por limite de uso, 2026-12-10 (resuelta)

Resuelta: `verify` y la revisión de cierre se completaron. Ver «Cierre».

## Cierre — 2026-12-10

- Revisión de cierre en tres rondas: L122 y L124 a L129 arreglados en `cbc8ceb`, L123 intencionado, L130 y L131 arreglados en `69f9b2a`, L132 y L133 aparcados.
- `verify` r3 sobre `69f9b2a`: puerta automática en verde (646 unitarios, 208 E2E, 49 de accesibilidad, 0 vulnerabilidades); veredicto FAIL por AC15b, aceptado por el usuario.
- Queda: `opencode run --command documentar search-filter-sort --auto`, commit, push y PR contra `develop` con el fallo anotado.

## Documentación — 2026-12-10

- Estado: implementación T001–T007 hecha; revisión de cierre en tres rondas con L132 y L133 aparcados; `verify` r3 con la puerta automática en verde y AC15b en FAIL, aceptado por el usuario. Rama `feature/search-filter-sort` con 16 commits sobre `431380d`; sin PR abierta, **lista para integrar**.
- Decidido: ADR-049 (alcance) y ADR-050 (clave `boostermath.v2.list-filters`, lógica pura en `core`, panel genérico en `shared/ui`), aprobadas. Decisiones del usuario del 2026-12-10 sobre AC15b (foco y desplazamiento), AC16b y AC23 (el quitado borra también los filtros guardados no ofrecidos).
- Archivos tocados en la rama: `02-DOCS/wiki/` (índice, arquitectura §5.2, ADR-049 y ADR-050, spec, plan, análisis, progreso, revisión y tres verificaciones con capturas); `src/` (filtros y orden puros, precio, repositorio, panel, consulta de lista, foco, páginas de ficha y marcas, textos es/en, estilos); `e2e/` (recorridos funcionales y de accesibilidad); `tools/check-meta.mjs`.
- Pendiente: abrir la PR contra `develop` (no se ha hecho commit ni push en esta pasada de documentación, como manda su comando); cerrar en la cola los `review-after` y los `parked` L132 y L133.
- Vault sincronizado: índice, arquitectura y decisiones, los documentos canónicos de la lista tocados en la rama.
- Siguiente paso: revisar estos documentos, hacer commit y push, y abrir la PR contra `develop` con AC15b anotado.
- Nota: OpenCode 2.5.1 ya no admite `opencode run --command`. Se ejecutó `opencode run --agent build --auto` con el texto de `.opencode/command/documentar.md`. Falta actualizar `AGENTS.md` en un cambio aparte.

## Cierre — 2026-12-10 (OpenCode)

- **Integrada en `develop`** (PR #26, merge `aa548ef`). La entrada anterior describe el estado previo a la PR y se conserva.
- Documentación de cierre: `index.md` y vault actualizados. Sin cambios en spec, plan, análisis ni verificación.
- Los `review-after` de la cola siguen abiertos: los cierra la persona.
