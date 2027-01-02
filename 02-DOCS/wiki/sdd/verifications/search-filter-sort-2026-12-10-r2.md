---
type: verification
title: Verificación — search-filter-sort — 2026-12-10 (segunda pasada)
description: Segunda pasada de la puerta de cierre de search-filter-sort (AC1 a AC23), con capturas finales, CLS y plan de vuelta atrás.
tags: [sdd, verification]
timestamp: 2026-12-10T13:39:54Z
topic: sdd
slug: search-filter-sort
source_state: c231468 (dirty, solo documentación sin commit; src, e2e y tools sin cambios)
---

# Verificación — search-filter-sort — 2026-12-10 (segunda pasada)

[Spec](../specs/search-filter-sort.md) · [Plan](../plans/search-filter-sort.md) · [Registro](../progress/search-filter-sort.md) · [Primera pasada](search-filter-sort-2026-12-10.md)

Veredicto: **PASS**. La puerta pasa, todos los criterios tienen evidencia y los huecos de la primera pasada están cerrados. Las sustituciones quedan declaradas abajo.

## Puerta del stack

Comandos de `testing.commands.verify` en `config.yaml`, en una ejecución nueva sobre `c231468`. `origin/develop` está en `431380d`, que es la base de la rama.

| Comprobación | Resultado |
| --- | --- |
| `npm run check` | Termina con 0 |
| Estilo, capas, build | Pasan |
| Tests de herramientas (node) | 80 de 80 |
| Unitarios | 645 de 645 (49 ficheros) |
| Cobertura de `core/domain/pricing` (umbral 90 % por fichero, `angular.json`) | 100 % en sentencias, ramas, funciones y líneas |
| i18n | 246 claves iguales en es y en |
| E2E | 192 de 192 |
| Accesibilidad | 49 de 49 |
| Metadatos | 12 páginas correctas |
| Secretos | Sin fugas (historial y árbol) |
| `npm audit` | 0 vulnerabilidades |
| `git diff origin/develop -- package.json package-lock.json` | Vacío (también contra `develop`) |

## Huecos de la primera pasada

| Hueco | Resultado | Evidencia |
| --- | --- | --- |
| AC16b, «Quitar filtros» borra lo guardado que la lista no ofrece | PASS | E2E «AC16b removes the saved options that the list does not offer too» |
| Camino principal en móvil y escritorio | PASS | E2E «searches, filters, sorts, clears and reloads at 360 px» y «... at 1280 px»; auditoría en «AC21 ...» a las dos anchuras |
| Filtro pulsado distinguible sin color | PASS | E2E «marks a pressed filter with an icon, not only with color» y capturas |
| Capturas finales | PASS | Sección «Capturas finales» |
| CLS con filtros guardados (no era criterio) | Medido | Sección «CLS» |

Las mutaciones que hacen fallar las pruebas de AC16b y del icono constan en el registro de progreso. No se repitieron en esta pasada, porque no se toca `src`.

## Done-checks de las tareas

| Tarea | Resultado | Evidencia |
| --- | --- | --- |
| T001 | PASS por sustitución | `ng test --include` sobre `core/utils` y `core/domain/pricing`: 177 de 177, termina con 0. El comando escrito (`npx vitest run ...`) falla en este repo (8 de 8 ficheros, sin tests ejecutados). El «rojo primero» solo consta en el registro |
| T002 | PASS por sustitución | `ng test --include` sobre `core/data`: 206 de 206. Termina con 1 solo porque el umbral de `pricing` se mide sin sus pruebas; la ejecución completa lo cumple. El comando escrito falla (10 de 10 ficheros) |
| T003 | PASS | Lint y build dentro de `npm run check`; E2E completos sin regresiones |
| T004 | PASS | `search-filter-sort.spec.ts`, `catalog.spec.ts`, `findings.spec.ts` e i18n pasan en la puerta |
| T005 | PASS | `search-filter-sort.spec.ts` y `marks.spec.ts` pasan en la puerta |
| T006 | PASS | Los dos ficheros `search-filter-sort`, `check:meta`, clave en `arquitectura.md` y ADR-050 «aprobada» (comprobado en la primera pasada; esos documentos no han cambiado) |
| T007 | PASS | `npm run check` con 0 y diff de dependencias vacío |

## Criterios de aceptación

Ficheros: **E2E** es `e2e/search-filter-sort.spec.ts`; **A11Y** es `e2e/search-filter-sort.a11y.spec.ts`; **FILTRO** es `src/app/core/data/product-filter.spec.ts`. Los nombres entre comillas son los de las pruebas. Todas pasan en la ejecución de esta pasada.

| AC | Resultado | Evidencia |
| --- | --- | --- |
| AC1 | PASS | E2E «AC1 AC2 searches by name without accents and empties the search»; `fold-text.spec.ts` |
| AC2 | PASS | E2E «AC1 AC2 ...»; FILTRO, casos de `matchesSearch` |
| AC3 | PASS | E2E «AC3 offers only the languages of the list and takes any of them»; FILTRO |
| AC4 | PASS | E2E «AC4 narrows by number of boosters»; FILTRO; `packs-key.spec.ts` |
| AC5 | PASS | E2E «AC5 narrows by marks and asks for all the chosen ones»; FILTRO |
| AC6 | PASS | E2E «AC6 tells apart having findings and having one available»; `product-price.spec.ts` |
| AC7 | PASS | E2E «AC7 keeps what is within the ideal and follows the limits» |
| AC8 | PASS | E2E «AC8 applies the search, a filter and a sort at once»; FILTRO |
| AC9 | PASS | E2E «AC9 offers the twelve sorts and leaves what has no value at the end»; FILTRO |
| AC10 | PASS | E2E «AC10 AC11 ...», «AC10 keeps the priority order on favorites until another sort is chosen» y «AC12 ...» |
| AC11 | PASS | E2E «AC10 AC11 sorts inside each block and leaves the obtained at the end» |
| AC12 | PASS | E2E «AC12 sorts inside each group and hides the empty ones on /wishlist» y «... on /obtained» |
| AC13 | PASS | E2E «AC13 counts the filters and removes them keeping the sort»; FILTRO |
| AC14 | PASS | E2E «AC14 says that nothing matches and offers to remove the filters» y «AC14 shows no controls on an empty ...» |
| AC15 | PASS | E2E «AC15 moves the focus to the count when ... is removed on ...» y los demás casos AC15 |
| AC16 | PASS | E2E «AC16 ...» (cuatro casos); `user-data.repository.spec.ts` |
| AC16b | PASS | E2E «AC16b ignores a saved option that the list does not offer» y «AC16b removes the saved options that the list does not offer too»; FILTRO |
| AC16c | PASS | E2E «AC16c asks for all the chosen kinds of extra»; FILTRO |
| AC17 | PASS | E2E «AC17 warns when it cannot save and keeps what was chosen» |
| AC18 | PASS | E2E «AC18 changes language without reloading and keeps search and filters» y «AC18 sorts by name again with the alphabet of the new language» |
| AC19 | PASS | E2E «AC19 keeps the URL and the canonical ...»; `check:meta` |
| AC20 | PASS | A11Y «AC20 searches, sorts, filters and clears with the keyboard on ...» y «AC20 every filter has a name and says whether it is pressed» |
| AC21 | PASS | A11Y «AC21 ... with the filters open passes the audit at 360 px» y «... at 1280 px» |
| AC22 | PASS | E2E 192 de 192 y accesibilidad 49 de 49, con las suites de `catalog`, `findings` y `marks` |
| AC23 | PASS | E2E «AC23 removes search and filters, not the sort, to show an added product» y «AC23 keeps search and filters when the added product meets them» |

Art. 12.11 (INP): E2E «INP filters and searches in under 200 ms with everything marked on ...» pasa en `/favorites`, `/wishlist` y `/obtained`.

## Capturas finales

Playwright (Chromium) sobre la compilación de `c231468`, ficha «30.º Aniversario» y Favoritos con cuatro favoritos marcados, a 360 y 1280 px de ancho. Panel abierto y un filtro pulsado.

| Vista | 360 px | 1280 px |
| --- | --- | --- |
| Ficha, filtro «Favoritos» (4 de 29 productos) | [móvil](../specs/search-filter-sort-capturas/expansion-filtros-movil.png) | [escritorio](../specs/search-filter-sort-capturas/expansion-filtros-escritorio.png) |
| Favoritos (4 de 4 productos) | [móvil](../specs/search-filter-sort-capturas/favoritos-filtros-movil.png), filtro «Favoritos» | [escritorio](../specs/search-filter-sort-capturas/favoritos-filtros-escritorio.png), filtro «Español» |

Revisión visual contra la lista de «What result they get»: buscador, «Ordenar», «Filtros (1)», filtro pulsado con icono, borde y negrita, contador y «Quitar filtros». Sin cortes, solapes ni desbordamiento horizontal. El estado sin resultados no tiene captura; lo cubre AC14.

Observación para la revisión, sin criterio que la incumpla: a 360 px, con el panel abierto en esta ficha, la primera tarjeta queda a unos 2000 px del principio. El panel es plegable.

## CLS

Ficha «30.º Aniversario» recién cargada, tres cargas por caso, API `layout-shift`. Límite del art. 12.11: 0,1.

| Lo guardado | 360 x 740 | 1280 x 720 |
| --- | --- | --- |
| Nada | 0 | 0 |
| Orden por nombre y 1 sobre | 0 | 0,0074 |
| Orden por nombre y español | 0 | 0,0089 |
| Orden por más sobres | 0 | 0 |

## Cola de decisiones

Cinco entradas `review-after` en el registro de progreso. No hay tareas aparcadas.

## Plan de vuelta atrás

- Antes de integrar: no integrar la PR.
- Después: revertir en `develop` el commit de integración. Sin él, `git revert 431380d..c231468` (14 commits, sin merges).
- Sin migración de datos ni cambios de dependencias. La única clave nueva es `boostermath.v2.list-filters`; el código anterior no la lee.
- Sin interruptor de función.

## Capas no ejecutadas

| Capa | Etiqueta | Motivo y lo que no detecta |
| --- | --- | --- |
| Done-checks T001 y T002 literales | SUSTITUIDA | `ng test --include` en vez de `npx vitest run`. El comando del plan sigue sin funcionar |
| INP y CLS reales en móvil | SUSTITUIDA | Medidas de laboratorio sin CPU ni red ralentizadas; no dan el p75 de usuarios |
| Dispositivo móvil | SUSTITUIDA | Chromium de escritorio a 360 px; no cubre pulsación táctil ni teclado virtual |
| Lector de pantalla | SUSTITUIDA | Roles y nombres accesibles, más axe; no comprueba lo que se oye |
| Auditoría `security-audit` | NO-APLICA | Skill apagada hasta las tareas 1.11 y 1.16; se ejecutaron `npm audit` y `check:secrets` |
| Revisión de cierre del diff | NO-APLICA | Es la fase `review`, fuera de esta puerta |

La primera pasada daba la cobertura con umbral como NO-APLICA. Era un error: `angular.json` define el umbral y `npm run check` lo exige.

## Hallazgos descartados

Ninguno.

## Veredicto

**PASS** sobre `c231468`. Siguiente paso: la revisión de cierre.
