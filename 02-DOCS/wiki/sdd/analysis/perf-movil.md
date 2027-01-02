---
type: analysis
title: Análisis — rendimiento en móvil
description: Cruce de constitución, spec, plan, tareas, ADR-095 y ADR-076 de perf-movil antes de implementar.
tags: [sdd, analyze, perf-movil]
timestamp: 2027-01-02T00:00:00Z
---

# Análisis — `perf-movil`

**GATE: BLOCKED** (FAIL) — 0 CRITICAL, 1 HIGH, 2 MEDIUM, 3 LOW.

Cruzado: [constitución](../constitution.md), [spec](../specs/perf-movil.md), [plan con tareas](../plans/perf-movil.md), ADR-095 y ADR-076 de [decisiones](../decisions.md), y los ficheros de prueba y de `tools/` que el plan cita. No se ha ejecutado nada.

## Cobertura

| Criterio | Plan | Tarea | Estado |
| --- | --- | --- | --- |
| AC1 `/tools` CLS e INP | §2, §5, §6.3 | T002 | cubierto (H1) |
| AC2 LCP de `/tools` | §1, §6.3 | T002 | cubierto |
| AC3 LCP de la expansión | §2, §6.4 | T003 | cubierto |
| AC4 toque en producto | §5, §6.1 | T001 | cubierto (L1) |
| AC5 «Más» | §2, §3, §5 | T001 | cubierto (L2) |
| AC6 logos | §1, §5 | T001 | ambiguo (M1) |
| AC7 tres pasadas | §5, §6.5 | T001, T004 | cubierto |

Sin trabajo ajeno a la spec: D1 y D2 están decididas en ADR-095. Sin conflicto con la constitución. ADR-095 modifica ADR-076 solo en el modo de pintado, como dice la spec.

## Hallazgos

| # | Gravedad | Tipo | A | B | Conflicto | Resolver en |
| --- | --- | --- | --- | --- | --- | --- |
| H1 | HIGH | Contradicción / hueco | Plan §2, T002: `/tools` pasa a servirse ya pintada | `e2e/hydration.hydration.spec.ts:19`: exige que no haya ninguna ruta pintada `/tools/` | Esa prueba fallará. El plan no la nombra y el done-check de T002 no ejecuta `check:hydration`; solo saltaría en T004, que no tiene `developer`. Forma parte de `check` y de `check:release`, que usa la publicación | `tasks` |
| M1 | MEDIUM | Contradicción interna | Spec AC6 («los demás al acercarse») y plan §5, tabla («los piden todos») | Plan §5, viñeta, y T001 Interfaces («los del primero al acercarse») | Con la segunda lectura se debilita AC6. Además, el logo del título y el del sobre `megaevolucion` son el mismo fichero: la red no los distingue, así que la prueba debe mirar el sobre en la página | `tasks` |
| M2 | MEDIUM | Done-check insuficiente | Plan §5, AC1 e2e: «sin errores de hidratación» | T002 lo comprueba con `check:e2e`, compilación de producción | Los errores NG05xx los vigila `check:hydration`, con compilación de desarrollo; con `check:e2e` la comprobación puede pasar sin detectar nada | `tasks` |
| L1 | LOW | Ambigüedad | Spec AC4: «dentro de límites» | Plan §0: 648 ms para la expansión; la prueba de toque usa 2500 ms | El límite de LCP del toque no está escrito. El plan («resto <= 2500») permite 2500 | `tasks` |
| L2 | LOW | Fragilidad | Plan §5, AC5: «página de cliente» sin nombrar | T002 hace que `/tools` deje de serlo | Si T001 usa `/tools`, T002 rompe esa prueba. Usar otra ruta de cliente | `tasks` |
| L3 | LOW | Hueco documental | Plan §6: «al cerrar» `arquitectura.md` e índices | Ninguna fila de tareas | Lo cubre documentar antes de la PR; ADR-076 no anota en su entrada que ADR-095 la modifica | `/documentar` |

## Por qué importa H1

La decisión principal del plan rompe una prueba existente que nadie tiene asignada. Aparecería al cierre, sin nadie encargado de arreglarla.

## Ruta recomendada

`tasks`: en T002, añadir `e2e/hydration.hydration.spec.ts` (quitar `tools` de la exclusión de la línea 19) y `npm run check:hydration` en el done-check; con eso queda resuelto también M2. En T001, fijar para AC6 «al acercarse se piden todos» y comprobar el sobre en la página. Después, repetir `analyze` solo sobre H1 y M1.

## Resolución (coordinador, 2027-01-02)

H1, M1, M2, L1 y L2 corregidos en las tareas T001 y T002 del plan. L3 lo cubre documentar antes de la PR. El análisis no se repitió: las correcciones son las que este informe pide.
