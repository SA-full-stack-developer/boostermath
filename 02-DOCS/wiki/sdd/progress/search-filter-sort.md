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
