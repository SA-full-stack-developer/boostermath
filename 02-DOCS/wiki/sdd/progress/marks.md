---
type: progress
title: Progreso — Favoritos, wishlist y obtenidos
description: Registro de la tarea marks (ASDD en piloto automático).
tags: [sdd, progress]
topic: sdd
slug: marks
---

# Progreso — Favoritos, wishlist y obtenidos

Rama `feature/marks`. [Spec](../specs/marks.md).

## Estado — 2026-12-09

- Rama creada desde `develop` (4382c67).
- Spec escrita y aprobada en piloto automático. Comprobación `rsc spec gate`: PASS (12 puntos con tipo).
- Revisión independiente: aprobada, con 3 notas menores. Se añadió AC14b; las otras dos no piden cambios (WCAG 2.1 AA es lo que comprueba axe; el art. 8.7 existe).
- `clarify` hecho en piloto automático: 4 suposiciones nuevas (AC5b), ninguna bloqueante.
- Decisión del usuario al planificar: vistas dentro de `catalog`, con `product-panel` (ADR-046).
- `plan` escrito.
- `tasks` hecho: T001–T007, todas de tier 1 según `rsc risk`.
- `analyze`: GATE PASS en la primera pasada con 4 MEDIUM (fallo al guardar la prioridad, done-check de AC17, origen de la tarjeta, firma de `groupMarked`). Corregidos en el plan; segunda pasada GATE PASS con 1 LOW aceptado.
- Siguiente: `implement` en una sesión nueva con Sonnet (`/clear`, `/model sonnet`, `/resume-session`).

## Implement — 2026-12-10

Sin commits. Cada tarea la escribe un subagente `developer`; el diff de cada una se mide contra una foto del árbol.

- T001 — completa. Rojo y verde en `marks.spec.ts`. Tier 1. Revisión: 1 should-fix (entero escrito duplicado, §10.8), corregido con `core/utils/whole-number.ts`; ronda 2 sin hallazgos. `npm run check` en 0.
- T002 — completa. Rojo y verde en `product-editor.spec.ts`. Tier 1. Revisión sin hallazgos. `npm run check` en 0. Aviso para T004: sin cambio, `setMark` y `setPriority` devuelven `blocked`; no se muestra como error.
- T003 — construida: 56 E2E antes y después sin tocar `e2e/`; `npm run check` en 0. Tier 1, revisión sin hallazgos. Completa.
- T004 — construida: `e2e/marks.spec.ts` 9/9 (antes 0/9); `npm run check` en 0. ADR-047. Tier 1: ronda 1, 3 should-fix (2 pruebas vacuas y estilos duplicados) y 1 nit; ronda 2, 1 should-fix (hoja vacía). Todo corregido; lint y build en verde. Completa. Pendiente en T005: foco tras cambiar la prioridad (AC5b).
- T005 — construida: `e2e/marks.spec.ts` 35/35 (22 en rojo antes). Cambio fuera del plan: `e2e/catalog.spec.ts` AC9 acota su comprobación a la barra «Juegos». `npm run check` en 0. Tier 1: ronda 1, 4 should-fix (uno es un fallo real de foco) y 2 nit; ronda 2, foco en la misma tarjeta y clic perdido; ronda 3 corregida (ADR-048), `marks.spec.ts` 47/47 y `npm run check` en 0 (560 unitarios, 143 e2e, 19 a11y).

- T005 — completa. Revisión del arreglo de la ronda 3: sin blocker ni should-fix, 1 nit.
- T006 — construida: `e2e/marks.a11y.spec.ts` 17/17 (proyecto `a11y`: el done-check dice `e2e`, que ignora esos ficheros); AC17 en `marks.spec.ts`; `check:meta` falla ahora con marcas publicadas o vistas prerenderizadas; §13 de arquitectura sin `marks`; capturas en el scratchpad. El comportamiento ya existía: rojo visto rompiéndolo a propósito (AC17, AC19, `check:meta`).

- T007 — completa. `npm run check` en 0; sin cambios en `package.json` ni en el lock.

## Cierre — 2026-12-10

- T006 revisada: sin blocker ni should-fix; 3 nit de documentación corregidos.
- Revisión de cierre: tres refutadores y revisor final; aprobada con dos arreglos, aplicados.
- Documentado con OpenCode (índice, arquitectura §13, índice de ADR y vault). Estados atrasados corregidos a mano.
- `npm run check` en 0 (560 unitarios, 146 e2e, 36 a11y). [Verificación](../verifications/marks-2026-12-10.md): PASS. Lista para integrar.
- Capturas aceptadas por el usuario de momento. La cabecera en tres filas y el salto del campo «Prioridad» en móvil quedan para la tarea de diseño.
- ADR-047 y ADR-048 aprobadas por el usuario; commit y PR contra `develop` pedidos.

## Decidido

- Tarjeta completa en las vistas; Favoritos por prioridad; Wishlist y Obtenidos agrupados; obtenidos al final de la ficha (ADR-045).
- Piloto automático para toda la cadena.

## Decision queue

- **review-after** — Referencia visual de las marcas y de las vistas. No hay boceto aprobado: la spec fija una referencia comprobable en «What result they get». El usuario confirma las capturas finales al cerrar.
- **review-after** — La prioridad se guarda al salir del campo o con Intro; en Favoritos la lista se reordena y el foco se queda en el campo.
- **review-after** — En las vistas, los obtenidos no bajan al final; el orden por nombre sigue el alfabeto del idioma activo.
- **review-after** — Las marcas de productos que ya no existen no se ven ni se borran.
- **review-after** — Las marcas van después de «Detalles» (ADR-047). Al pasar un producto a «Obtenidos» su tarjeta se crea de nuevo: se pierde el precio escrito y se cierran sus desplegables.
- **review-after** — `e2e/catalog.spec.ts` AC9 exigía cero barras de navegación; ahora exige cero barras «Juegos», porque la cabecera tiene siempre la de las marcas (AC18).
- **review-after** — Borrar un producto propio desde una vista no lleva el foco al título.
- **review-after** — AC5b dice que el foco se queda en el campo de prioridad. Se aplica al salir con teclado; si se sale pulsando otro control, el foco queda en lo pulsado.
- **review-after** — Prioridad: el guardado espera a `pointerup`. Si un menú contextual se lo traga (clic derecho), queda sin guardar hasta el siguiente clic (`priority-field.ts:35`; deducido, no reproducido en navegador real).
- **review-after** — La validación de la prioridad guardada acepta 0, negativos y decimales (`core/data/user-data.ts:24`). Solo se llega editando el almacenamiento o con la futura importación; se decide en la tarea 1.11.
- **review-after** — Tras editar una prioridad, pulsar la etiqueta «Prioridad» de otra tarjeta puede dejar el foco en `body` después de reordenar (`priority-field.ts:34`).

## Cierre — 2026-12-10 (OpenCode)

- **Integrada en `develop`** (PR #24, merge `2fef656`). La entrada anterior describe el estado previo a la PR y se conserva.
- Documentación de cierre: `index.md` y vault actualizados. Sin cambios en spec, plan, análisis ni verificación.
- Los `review-after` de la cola siguen abiertos: los cierra la persona.
