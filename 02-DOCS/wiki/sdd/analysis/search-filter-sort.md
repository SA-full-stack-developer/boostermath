---
type: analysis
title: Análisis — Búsqueda, filtros y orden
description: Contraste de constitución, spec, plan y tareas de search-filter-sort antes de implementar.
tags: [sdd, analysis]
timestamp: 2026-12-10T12:30:00Z
topic: sdd
slug: search-filter-sort
---

# Análisis — Búsqueda, filtros y orden

> [Spec](../specs/search-filter-sort.md) · [Plan y tareas](../plans/search-filter-sort.md) · [Constitución](../constitution.md)

**GATE: PASS.** 0 CRITICAL, 0 HIGH, 1 MEDIUM (corregido en el plan durante el análisis), 4 LOW.

## Mapa de cobertura

| REQ | Requisito de la spec | Plan | Tareas | Estado |
| --- | --- | --- | --- | --- |
| AC1, AC2 | Buscar sin mayúsculas ni acentos; vaciar; contador «X de N» | §3 `foldText`, `matchesSearch`, `product-count` | T001, T002, T004 | covered |
| AC3, AC4 | Idioma y sobres ofrecidos según la lista, en OR | §3 `filterOptions`, `refineRows` | T002, T004 | covered |
| AC5, AC6 | Estado por marcas y hallazgos, en AND | §3 `productFacts`, `refineRows` | T002, T004 | covered |
| AC7 | «Dentro del ideal» por el mejor precio; rehacer al cambiar umbrales | §3 `priceFacts`, §4 | T001, T004 | covered |
| AC8 | Búsqueda, filtros y orden a la vez | §3 `refineRows` | T002, T004 | covered |
| AC9 | Doce órdenes, vacíos al final, empates estables | §0, §3 | T002, T004 | covered |
| AC10, AC11 | Orden por defecto; obtenidos al final con orden elegido | §2 páginas, §4 | T004, T005 | covered |
| AC12 | Grupos vacíos ocultos; orden dentro de cada expansión | §2 marks-page | T005 | covered |
| AC13 | «Filtros (n)», «Quitar filtros», foco al buscador | §3 `app-product-filter`, `filter-panel` | T003, T004 | covered |
| AC14 | Mensaje sin resultados; estado vacío de marcas | §3 `app-product-filter` | T004, T005 | covered |
| AC15 | Tarjeta que sale: contador baja, foco al contador | §3 `appListFocus` | T005 | covered |
| AC16 | Guardado por lista; búsqueda no se guarda | §3 `LIST_FILTERS`, `ListFilters`; ADR-050 | T002, T004, T005 | covered |
| AC16b | Filtro guardado no ofrecido: no acota ni cuenta | §3 `effectiveFilter`, §4 | T002, T004 | covered |
| AC16c | Trece tipos de extra con `KS_TAGS`, en AND | §0, §3 `extraKindsOf` | T002, T004 | covered |
| AC17 | Fallo al guardar: aviso y la lista sigue | §3 `ListFilters.save`, §4 | T004 | covered |
| AC18 | Cambio de idioma sin perder búsqueda ni filtros | §4 | T006 | covered |
| AC19 | HTML publicado en orden del catálogo; canónica fija | §0, §4 | T006 | covered |
| AC20, AC21 | Teclado, `aria-pressed`, `role="status"`; axe AA móvil y escritorio | §3 `filter-panel`, §5 | T003, T006 | covered |
| AC22 | `catalog`, `findings` y `marks` siguen pasando | §5, §7.2 | T004, T005, T007 | covered |
| Art. 12.11 | INP por debajo de 200 ms en la vista más grande | §0, §5, §7.3 | T006 | covered |
| Art. 5.7 | Aviso si no se guarda | §4 | T004 | covered |
| — | Mover `PRODUCT_LANGUAGES` a `core/data/product.ts` | T002 Interfaces | T002 | covered (regla §10.8 y capas, no alcance nuevo) |
| — | `data-product-id` en `product-panel`; quitar su salto al `h1` | §2 | T005 | covered (lo exige AC15) |

Sin GAP ni DRIFT.

## Hallazgos

| # | Severidad | Tipo | Artefacto A | Artefacto B | Conflicto | Resolver en |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | MEDIUM | Contradicción | Spec §Behaviour «Mejor precio»: el PVP se evalúa «igual que si se escribiera en la tarjeta» | Plan §3 `priceFacts` (versión inicial): sin hallazgos usaba `evaluateProduct(…, '')`, que con 0 sobres da `only-pvp` sin veredicto | Con 0 sobres y sin hallazgos, la spec cuenta el producto como «Dentro del ideal» y el plan no. **Corregido en el plan** para seguir la spec (`evaluateWrittenPrice` con el PVP); el caso queda en la cola `review-after` | plan (hecho) |
| 2 | LOW | Redacción | Spec §What it must respect: `FILTER_SCHEMA` | Plan §3: `PRODUCT_FILTER_SCHEMA` | Mismo schema; el plan usa el nombre con dominio, como `PRODUCT_SCHEMA`, según arquitectura §9 | aceptar |
| 3 | LOW | Ubicación | Arquitectura §2 y §3.3 (schema junto a su feature) | Plan §2, ADR-050 (schema en `core/data`) | Se dobla por la regla de capas: `UserDataRepository` (core) lo necesita. Registrado en ADR-050 | aceptar |
| 4 | LOW | Ambigüedad | Spec §How it proves it: recorrido e2e en móvil y escritorio | Plan §5 y T006: móvil y escritorio en el análisis de accesibilidad; el recorrido E2E usa el proyecto `e2e` | El recorrido funcional corre en el viewport por defecto; los dos tamaños se cubren con a11y y capturas. Si se quiere el recorrido completo también a 360 px, es una línea más en T006 | implement (T006) |
| 5 | LOW | Cambio de prueba existente | Plan `marks`, E2E AC9: foco al título al desmarcar | Spec `search-filter-sort` AC15: foco al contador | La aserción de `marks` era una elección de su plan, no de su spec. T005 la cambia: contador mientras quedan tarjetas, título si la vista queda vacía | aceptar |

## Constitución

- Capas, dependencias (ninguna nueva), i18n en dos idiomas, precio en funciones puras (art. 4.4), aviso al no guardar (art. 5.7), nada privado en el HTML publicado (arts. 5.8 y 8.7), accesibilidad (arts. 6.2 a 6.5), una URL por ficha (art. 12.3, ADR-029) e INP (art. 12.11): sin incumplimientos.
- Pirámide de tests (ADR-042): unitarios solo en lógica pura (T001, T002); pantallas con E2E y a11y (T004 a T006); sin test de componente nuevo.

## Portadores para implementadores aislados

- §0 copia las reglas de arquitectura §9, §10 (1 a 11) y §12, y los valores de la spec (estados, trece extras, doce órdenes, reglas de combinar, contador, foco, guardado).
- T001 a T005 llevan bloque Interfaces con firmas exactas. T006 y T007 no dependen de contratos ajenos.

## Rutas

- Nada que devolver a `clarify`, `plan` ni `tasks`. El hallazgo 1 ya está corregido en el plan; el 4 se decide en `implement` (T006).
- Siguiente fase: `implement`, empezando por T001 y T003 en paralelo.
