---
type: verification
title: Verificación — search-filter-sort — 2026-12-10
description: Veredicto con evidencia de search-filter-sort (AC1 a AC23), capas no ejecutadas y plan de vuelta atrás.
tags: [sdd, verification]
timestamp: 2026-12-10T10:57:13Z
topic: sdd
slug: search-filter-sort
source_state: a3da061 (clean al ejecutar la puerta; este registro y el índice quedan sin commit)
---

# Verificación — search-filter-sort — 2026-12-10

[Spec](../specs/search-filter-sort.md) · [Plan](../plans/search-filter-sort.md) · [Registro](../progress/search-filter-sort.md)

Veredicto: **FAIL**. La puerta automática pasa, pero una decisión del usuario ligada a AC16b no tiene prueba. La rama todavía no está lista para integrar.

## Puerta del stack

Comandos de `testing.commands.verify` en `config.yaml`. `origin/develop` está en `431380d` y no ha avanzado.

| Comprobación | Resultado |
| --- | --- |
| `npm run check` | Termina con 0 |
| Estilo, capas, build, i18n | Pasan |
| Tests de herramientas (node) | 80 de 80 |
| Unitarios | 645 de 645 (49 ficheros) |
| E2E | 188 de 188 |
| Accesibilidad | 49 de 49 |
| Metadatos | 12 páginas correctas |
| Secretos | Sin fugas (historial y árbol) |
| `npm audit` | 0 vulnerabilidades |
| `git diff origin/develop -- package.json package-lock.json` | Vacío |

## Done-checks de las tareas

| Tarea | Resultado | Evidencia |
| --- | --- | --- |
| T001 | SUSTITUIDA | `npx vitest run src/app/core/utils src/app/core/domain/pricing` falla tal como está escrito (8 de 8 ficheros, sin tests ejecutados). Sus pruebas pasan en `npm test`. El «rojo primero» solo consta en el registro de progreso |
| T002 | SUSTITUIDA | `npx vitest run src/app/core/data` falla igual (10 de 10 ficheros). Sus pruebas pasan en `npm test` |
| T003 | PASS | Lint y build dentro de `npm run check`; E2E completos sin regresiones |
| T004 | PASS | `search-filter-sort.spec.ts`, `catalog.spec.ts`, `findings.spec.ts` e i18n pasan en la puerta |
| T005 | PASS | `search-filter-sort.spec.ts` y `marks.spec.ts`; `marks` AC9 espera el foco en el contador |
| T006 | PASS | Los dos ficheros `search-filter-sort`, `check:meta`, clave en `arquitectura.md` línea 145 y ADR-050 «aprobada» |
| T007 | PASS | `npm run check` con 0 y diff de dependencias vacío (también contra `develop`). La fila de cobertura es la tabla siguiente |

## Criterios de aceptación

Ficheros: **E2E** es `e2e/search-filter-sort.spec.ts`; **A11Y** es `e2e/search-filter-sort.a11y.spec.ts`; **FILTRO** es `src/app/core/data/product-filter.spec.ts`. Los nombres entre comillas son los de las pruebas.

| AC | Resultado | Evidencia |
| --- | --- | --- |
| AC1 | PASS | E2E «AC1 AC2 searches by name without accents and empties the search»; `src/app/core/utils/fold-text.spec.ts` |
| AC2 | PASS | E2E «AC1 AC2 …»; FILTRO, casos de `matchesSearch` |
| AC3 | PASS | E2E «AC3 offers only the languages of the list and takes any of them»; FILTRO `filterOptions` y `refineRows` |
| AC4 | PASS | E2E «AC4 narrows by number of boosters»; FILTRO; `src/app/features/catalog/packs-key.spec.ts` |
| AC5 | PASS | E2E «AC5 narrows by marks and asks for all the chosen ones»; FILTRO `productFacts` |
| AC6 | PASS | E2E «AC6 tells apart having findings and having one available»; `product-price.spec.ts` `priceFacts` |
| AC7 | PASS | E2E «AC7 keeps what is within the ideal and follows the limits» |
| AC8 | PASS | E2E «AC8 applies the search, a filter and a sort at once»; FILTRO `refineRows` |
| AC9 | PASS | E2E «AC9 offers the twelve sorts and leaves what has no value at the end»; FILTRO, doce órdenes, vacíos al final y empates estables |
| AC10 | PASS | E2E «AC10 AC11 …» y «AC10 keeps the priority order on favorites until another sort is chosen»; «AC12 …» para los grupos |
| AC11 | PASS | E2E «AC10 AC11 sorts inside each block and leaves the obtained at the end» |
| AC12 | PASS | E2E «AC12 sorts inside each group and hides the empty ones on /wishlist» y «… on /obtained» |
| AC13 | PASS | E2E «AC13 counts the filters and removes them keeping the sort»; FILTRO «AC13 counts every active filter and not the order» |
| AC14 | PASS | E2E «AC14 says that nothing matches and offers to remove the filters» y «AC14 shows no controls on an empty …» (3 vistas) |
| AC15 | PASS | E2E «AC15 moves the focus to the count when … is removed on …» y los demás casos AC15 |
| AC16 | PASS | E2E «AC16 remembers sort and filters, not the search», «AC16 empties the search …», «AC16 applies what is saved …», «AC16 remembers sort and filters of each view apart»; `user-data.repository.spec.ts` «AC16 keeps the filters of the lists under their own key» |
| AC16b | PASS (texto principal) | E2E «AC16b ignores a saved option that the list does not offer»; FILTRO «AC16b leaves out what the list does not offer» |
| AC16b, decisión del usuario | **UNVERIFIED** | Ninguna prueba guarda un filtro que la lista no ofrece, pulsa «Quitar filtros» y comprueba que se borra. Por lectura, `clear()` en `src/app/features/catalog/product-query.ts` vuelve a `DEFAULT_FILTER`; la lectura no es prueba |
| AC16c | PASS | E2E «AC16c asks for all the chosen kinds of extra»; FILTRO `extraKindsOf` |
| AC17 | PASS | E2E «AC17 warns when it cannot save and keeps what was chosen» |
| AC18 | PASS | E2E «AC18 changes language without reloading and keeps search and filters» y «AC18 sorts by name again with the alphabet of the new language» |
| AC19 | PASS | E2E «AC19 keeps the URL and the canonical …»; `tools/check-meta.mjs`: orden del catálogo, «N productos», sin filtros pulsados y canónica |
| AC20 | PASS | A11Y «AC20 searches, sorts, filters and clears with the keyboard on …» (4 listas) y «AC20 every filter has a name and says whether it is pressed». El anuncio del contador se prueba por `role="status"`, sin lector de pantalla |
| AC21 | PASS | A11Y «AC21 … with the filters open passes the audit at 360 px» y «… at 1280 px» (ficha y 3 vistas) |
| AC22 | PASS | E2E 188 de 188 y accesibilidad 49 de 49, con las suites de `catalog`, `findings` y `marks` |
| AC23 | PASS | E2E «AC23 removes search and filters, not the sort, to show an added product» y «AC23 keeps search and filters when the added product meets them» |

## Otras promesas de la spec sin prueba completa

No son criterios numerados. Quedan como UNVERIFIED.

- Capturas finales: la spec dice que quedan en este archivo. No hay ninguna.
- Camino principal en móvil: los E2E usan solo el navegador de escritorio. A 360 px se prueban teclado y auditoría (AC20 y AC21), no la recarga.
- Estado del filtro distinguible sin color: `src/styles.scss` (líneas 86 a 93) añade un icono, borde y negrita al botón pulsado. Ninguna prueba lo comprueba.
- CLS al aplicar los filtros guardados sobre la ficha publicada: no medido.

## Cola de decisiones

Cinco entradas en el registro de progreso, todas para revisar después: sin maqueta visual aprobada; filtro guardado sin opción en la lista; producto sin sobres ni hallazgos cuenta como «Dentro del ideal»; `marks` AC9 espera el foco en el contador; `PRODUCT_LANGUAGES` movido a `core/data/product.ts`. No hay tareas aparcadas.

## Plan de vuelta atrás

- Antes de integrar: no integrar la PR.
- Después: revertir en `develop` el commit de integración. Sin él, `git revert c759a3a^..a3da061` (13 commits, sin merges).
- Sin migración de datos ni cambios de dependencias. La única clave nueva es `boostermath.v2.list-filters`; el código anterior no la lee.
- Sin interruptor de función.

## Capas no ejecutadas

| Capa | Etiqueta | Motivo |
| --- | --- | --- |
| Done-checks T001 y T002 literales | SUSTITUIDA | `npm test` ejecuta sus ficheros |
| Cobertura con umbral | NO-APLICA | `config.yaml` no define comando ni umbral |
| INP real en móvil | SUSTITUIDA | Medida de tiempo hasta pintar, sin CPU ralentizada y solo en las 3 vistas de marcas |
| Lector de pantalla | SUSTITUIDA | Roles y nombres accesibles, más axe |
| Auditoría `security-audit` | NO-APLICA | Skill apagada hasta las tareas 1.11 y 1.16; se ejecutaron `npm audit` y `check:secrets` |
| Revisión de cierre del diff | NO-APLICA | Es la fase `review`, fuera de esta puerta |

## Hallazgos descartados

- Una primera ejecución de `npm run check` terminó con 1 en E2E. Se descarta: otra ejecución usaba a la vez el puerto 4300 y `test-results/` (errores `ERR_CONNECTION_REFUSED` y `ENOENT`). La repetición en solitario, de la que salen todas las cifras, termina con 0.

## Veredicto

**FAIL**. Para pasar falta una prueba de la decisión del usuario sobre «Quitar filtros» (AC16b) y repetir la puerta. Las capturas finales y el camino principal en móvil también conviene cerrarlos, porque la spec los pide.
