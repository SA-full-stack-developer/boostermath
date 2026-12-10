---
type: verification
title: Verificación — search-filter-sort — 2026-12-10 (tercera pasada)
description: Tercera pasada de la puerta de cierre; la puerta automática pasa y AC15b falla en un caso, aceptado por el usuario para la PR.
tags: [sdd, verification]
timestamp: 2026-12-10T14:14:15Z
topic: sdd
slug: search-filter-sort
source_state: 69f9b2a (dirty, solo documentación sin commit; src, e2e y tools sin cambios)
---

# Verificación — search-filter-sort — 2026-12-10 (tercera pasada)

[Spec](../specs/search-filter-sort.md) · [Plan](../plans/search-filter-sort.md) · [Registro](../progress/search-filter-sort.md) · [Revisión](../reviews/search-filter-sort.md) · [Segunda pasada](search-filter-sort-2026-12-10-r2.md)

Veredicto: **FAIL**. La puerta automática pasa. AC15b falla cuando la tarjeta baja un solo puesto y el botón no pierde el foco. El usuario acepta llevar el fallo a la PR (2026-12-10, «PR con el fallo anotado»).

## Puerta del stack

Comandos de `testing.commands.verify` en `config.yaml`, en una ejecución nueva sobre `69f9b2a`. La base es `origin/develop` en `431380d` (referencia local), que es también el merge-base.

| Comprobación | Resultado |
| --- | --- |
| `npm run check` | Termina con 0 |
| Estilo, capas, build | Pasan |
| Tests de herramientas (node) | 80 de 80 |
| Unitarios | 646 de 646 (49 ficheros) |
| Cobertura de `core/domain/pricing` (umbral 90 % por fichero) | 100 % en sentencias, ramas, funciones y líneas |
| i18n | 246 claves iguales en es y en |
| E2E | 208 de 208 |
| Accesibilidad | 49 de 49 |
| Metadatos | 12 páginas correctas |
| Secretos | Sin fugas |
| `npm audit` | 0 vulnerabilidades |
| `git diff 431380d -- package.json package-lock.json` | Vacío |

## Done-checks de las tareas

| Tarea | Resultado | Evidencia |
| --- | --- | --- |
| T001, T002 | PASS por sustitución | Sus pruebas pasan dentro de la suite completa (646 de 646). El comando escrito en el plan no funciona en este repo (ver segunda pasada) |
| T003 a T007 | PASS | `npm run check` con 0 y diff de dependencias vacío |

## Criterios de aceptación

Ficheros: **E2E** es `e2e/search-filter-sort.spec.ts`; **A11Y** es `e2e/search-filter-sort.a11y.spec.ts`; **FILTRO** es `src/app/core/data/product-filter.spec.ts`. Los nombres entre comillas son los de las pruebas. Todas las pruebas citadas pasan en la ejecución de esta pasada.

| AC | Resultado | Evidencia |
| --- | --- | --- |
| AC1 | PASS | E2E «AC1 AC2 searches by name without accents and empties the search»; `fold-text.spec.ts` |
| AC2 | PASS | E2E «AC1 AC2 ...»; FILTRO, casos de `matchesSearch` |
| AC3 | PASS | E2E «AC3 offers only the languages of the list and takes any of them»; FILTRO |
| AC4 | PASS | E2E «AC4 narrows by number of boosters»; FILTRO; `packs-key.spec.ts`; FILTRO «AC4 orders the pack counts as numbers» |
| AC5 | PASS | E2E «AC5 narrows by marks and asks for all the chosen ones»; FILTRO |
| AC6 | PASS | E2E «AC6 tells apart having findings and having one available»; `product-price.spec.ts` |
| AC7 | PASS | E2E «AC7 keeps what is within the ideal and follows the limits» |
| AC8 | PASS | E2E «AC8 applies the search, a filter and a sort at once»; FILTRO |
| AC9 | PASS | E2E «AC9 offers the twelve sorts and leaves what has no value at the end»; FILTRO |
| AC10 | PASS | E2E «AC10 AC11 ...», «AC10 keeps the priority order on favorites until another sort is chosen» y «AC12 ...» |
| AC11 | PASS | E2E «AC10 AC11 sorts inside each block and leaves the obtained at the end» |
| AC12 | PASS | E2E «AC12 sorts inside each group and hides the empty ones on /wishlist» y «... on /obtained»; E2E «AC12 filters and sorts a view with the findings of each expansion» |
| AC13 | PASS | E2E «AC13 counts the filters and removes them keeping the sort»; FILTRO |
| AC14 | PASS | E2E «AC14 says that nothing matches and offers to remove the filters» y «AC14 shows no controls on an empty ...» |
| AC15 | PASS | E2E «AC15 moves the focus to the count when ... is removed on ...» y los demás casos AC15 |
| AC15b | **FAIL** | Falla cuando la tarjeta baja un solo puesto y el botón no pierde el foco (L132, L133). Detalle en «AC15b» |
| AC16 | PASS | E2E «AC16 ...» (cuatro casos); `user-data.repository.spec.ts` |
| AC16b | PASS | E2E «AC16b ignores a saved option that the list does not offer» y «AC16b removes the saved options that the list does not offer too»; FILTRO |
| AC16c | PASS | E2E «AC16c asks for all the chosen kinds of extra»; FILTRO |
| AC17 | PASS | E2E «AC17 warns when it cannot save and keeps what was chosen»; E2E «AC17 warns when ... is the first thing that cannot be saved» |
| AC18 | PASS | E2E «AC18 changes language without reloading and keeps search and filters» y «AC18 sorts by name again with the alphabet of the new language» |
| AC19 | PASS | E2E «AC19 keeps the URL and the canonical ...»; `check:meta` |
| AC20 | PASS | A11Y «AC20 searches, sorts, filters and clears with the keyboard on ...» y «AC20 every filter has a name and says whether it is pressed» |
| AC21 | PASS | A11Y «AC21 ... with the filters open passes the audit at 360 px» y «... at 1280 px» |
| AC22 | PASS | E2E 208 de 208 y accesibilidad 49 de 49, con las suites de `catalog`, `findings` y `marks` |
| AC23 | PASS | E2E «AC23 removes search and filters, not the sort, to show an added product» y «AC23 keeps search and filters when the added product meets them»; E2E «AC23 removes the saved options that the list does not offer too» |

Art. 12.11 (INP): E2E «INP filters and searches in under 200 ms with everything marked on ...» pasa en `/favorites`, `/wishlist` y `/obtained`.

## AC15b

Pruebas que pasan, añadidas en `cbc8ceb` y `69f9b2a` (E2E):

| Commit | Prueba |
| --- | --- |
| `cbc8ceb` | «AC15b keeps the focus on the button that moves its card» |
| `cbc8ceb` | «AC15b keeps the focus on the extras box that moves its card» |
| `cbc8ceb` | «AC15b moves the focus to the count when the button of a moved card is gone» |
| `69f9b2a` | «AC15b returns the focus to the button that opened the form of a moved card» |
| `69f9b2a` | «AC15b moves the focus to the count when saving a form removes the button» |
| `69f9b2a` | «AC15b moves the focus to the count when confirming removes the button» |
| `69f9b2a` | «AC15b forgets a removed button before its card moves for another reason» |
| `69f9b2a` | «AC15b does not scroll after a card moved with the mouse» |
| `69f9b2a` | «AC15b scrolls to a card moved with the keyboard» |
| `69f9b2a` | «AC15b does not scroll after a form saved with the mouse moves a card» |
| `69f9b2a` | «AC15b does not scroll after a priority left with the mouse moves a card» |
| `69f9b2a` | «AC15b does not scroll after a card moved with a tap» |

Estas pruebas no cubren el caso que falla: los saltos de teclado y ratón que prueban van del primer puesto al último, donde Angular mueve el nodo enfocado.

**FAIL** en la ronda 3 de la revisión, reproducido con un E2E temporal sobre `69f9b2a` (no repetido en esta pasada). Cuando la tarjeta baja un puesto, Angular mueve la vecina, el botón no pierde el foco y `list-focus.ts` no actúa:

- L132, teclado: la página no sigue al foco y el botón queda fuera de pantalla (1280x720: y de 676 a 1082 con el scroll quieto en 145; 360x640: y de 596 a 1240 con el scroll en 805).
- L133, ratón: la página salta (1280x720: scroll de 483 a 743; 360x640: de 1103 a 1548). La causa probable es el anclaje de scroll del navegador; es una inferencia.
- Táctil: no ejecutado en este caso.

## Capturas finales

Playwright (Chromium) sobre la compilación de `c231468` (no se repiten: `cbc8ceb` y `69f9b2a` no cambian plantillas ni estilos), ficha «30.º Aniversario» y Favoritos con cuatro favoritos marcados, a 360 y 1280 px de ancho. Panel abierto y un filtro pulsado.

| Vista | 360 px | 1280 px |
| --- | --- | --- |
| Ficha, filtro «Favoritos» (4 de 29 productos) | [móvil](../specs/search-filter-sort-capturas/expansion-filtros-movil.png) | [escritorio](../specs/search-filter-sort-capturas/expansion-filtros-escritorio.png) |
| Favoritos (4 de 4 productos) | [móvil](../specs/search-filter-sort-capturas/favoritos-filtros-movil.png), filtro «Favoritos» | [escritorio](../specs/search-filter-sort-capturas/favoritos-filtros-escritorio.png), filtro «Español» |

Revisión visual contra la lista de «What result they get»: buscador, «Ordenar», «Filtros (1)», filtro pulsado con icono, borde y negrita, contador y «Quitar filtros». Sin cortes, solapes ni desbordamiento horizontal. El estado sin resultados no tiene captura; lo cubre AC14.

Observación para la revisión, sin criterio que la incumpla: a 360 px, con el panel abierto en esta ficha, la primera tarjeta queda a unos 2000 px del principio. El panel es plegable.

## CLS

Medido en la segunda pasada sobre `c231468`; no se repitió.

Ficha «30.º Aniversario» recién cargada, tres cargas por caso, API `layout-shift`. Límite del art. 12.11: 0,1.

| Lo guardado | 360 x 740 | 1280 x 720 |
| --- | --- | --- |
| Nada | 0 | 0 |
| Orden por nombre y 1 sobre | 0 | 0,0074 |
| Orden por nombre y español | 0 | 0,0089 |
| Orden por más sobres | 0 | 0 |

## Cola de decisiones

En el registro de progreso. L132 y L133 quedan aparcados por decisión del usuario.

## Plan de vuelta atrás

- Antes de integrar: no integrar la PR.
- Después: revertir en `develop` el commit de integración. Sin él, `git revert 431380d..69f9b2a` (16 commits, sin merges).
- Sin migración de datos ni cambios de dependencias. La única clave nueva es `boostermath.v2.list-filters`; el código anterior no la lee.
- Sin interruptor de función.

## Capas no ejecutadas

| Capa | Etiqueta | Motivo y lo que no detecta |
| --- | --- | --- |
| Done-checks T001 y T002 literales | SUSTITUIDA | Suite completa en vez de `npx vitest run`. El comando del plan sigue sin funcionar |
| Mutaciones de L122 y L125 a L129 | SUSTITUIDA | Se ejecutan las pruebas, no los mutantes; esta pasada no demuestra que cada uno falle |
| INP y CLS reales en móvil | SUSTITUIDA | Medidas de laboratorio; no dan el p75 de usuarios |
| Dispositivo móvil | SUSTITUIDA | Chromium de escritorio; no cubre un dispositivo táctil real ni el teclado virtual |
| Lector de pantalla | SUSTITUIDA | Roles, nombres accesibles y axe; no comprueba lo que se oye |
| Auditoría `security-audit` | NO-APLICA | Skill apagada hasta las tareas 1.11 y 1.16; se ejecutaron `npm audit` y `check:secrets` |

## Hallazgos descartados

Ninguno.

## Veredicto

**FAIL** sobre `69f9b2a`: la puerta automática pasa y AC15b falla cuando la tarjeta baja un solo puesto sin que el botón pierda el foco (L132, L133). El usuario acepta llevarlo a la PR.
