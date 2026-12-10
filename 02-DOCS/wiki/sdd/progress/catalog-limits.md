---
type: progress
title: Progreso — Límites del catálogo
description: Registro de la tarea de límites del catálogo (FTD) sobre catalog.
tags: [sdd, progress]
topic: sdd
slug: catalog-limits
---

# Progreso — Límites del catálogo

Rama `feature/catalog-limits`. [FTD](../../ftd/catalog-limits.md). Sin spec, plan ni análisis: es un cambio pequeño autorizado (FTD) que resuelve la cola de decisiones de [catalog](catalog.md).

## Estado — 2026-12-09

- **Lista para integrar.** Código completo y verificado; commit `1095a24` en la rama.
- `npm run check` termina con 0: 339 pruebas unitarias, 54 de navegador y 2 de accesibilidad.
- `rsc risk`: riesgo 1; un revisor (lente de corrección), sin bloqueos tras corregir.

## Hecho

- `LimitField`: el error de formato se ve al salir del campo (`blur`) y se oculta mientras se escribe; Ideal mayor que el Máximo es un límite no válido que no se guarda y muestra un error propio; Ideal igual a Máximo es válido. Pruebas unitarias y AC6 de e2e.
- `expansion-page`: el campo Ideal recibe el Máximo como `ceiling` y el campo Máximo recibe el Ideal como `floor`.
- i18n `es`/`en`: nueva clave `catalog.limits.order`.
- e2e `catalog.spec.ts`: AC6 cubre el error tras blur, Ideal > Máximo y que el veredicto no cambia.
- [Decisiones](../decisions.md): ADR-035 (orden de los límites y momento del error) y ADR-036 (expansión de un juego desconocido).
- [TO-DO](../todo.md) §1.4: marca solo lo entregado por `catalog`; alta/edición y restaurar quedan para `catalog-edit`.
- [Progreso de catalog](catalog.md): cola de decisiones revisada por el usuario.

## Decidido

- Ideal > Máximo no es válido; Ideal = Máximo sí. Cada valor válido se guarda al escribirlo (queda el último válido). El error de un límite aparece al salir del campo (ADR-035).
- Una expansión de un juego desconocido se mantiene en el primer juego visible, en paridad con la app antigua (ADR-036).

## Pendiente de confirmar

- Sin entradas abiertas propias del FTD.

## Decision queue

Sin entradas abiertas. La cola de decisiones de `catalog` (tres puntos) quedó revisada por el usuario el 2026-12-09 (ADR-035 y ADR-036).

## Archivos tocados

- `src/app/features/catalog/limit-field/limit-field.ts`
- `src/app/features/catalog/limit-field/limit-field.html`
- `src/app/features/catalog/limit-field/limit-field.spec.ts`
- `src/app/features/catalog/expansion-page/expansion-page.html`
- `src/app/core/i18n/es.json`
- `src/app/core/i18n/en.json`
- `e2e/catalog.spec.ts`
- `02-DOCS/wiki/ftd/catalog-limits.md` (nuevo)
- `02-DOCS/wiki/sdd/decisions.md`
- `02-DOCS/wiki/sdd/todo.md`
- `02-DOCS/wiki/sdd/progress/catalog.md`
- `02-DOCS/wiki/sdd/progress/catalog-limits.md` (este archivo)

## Siguiente paso

- Abrir la PR a `develop` cuando el usuario lo pida. Sin número de PR todavía.

## Cierre — 2026-12-10 (OpenCode)

- **Integrada en `develop`** (PR #16, merge `5a1b308`). La entrada anterior describe el estado previo a la PR y se conserva.
- Documentación de cierre: `index.md` y vault actualizados. Sin cambios en spec, plan, análisis ni verificación.
- Los `review-after` de la cola siguen abiertos: los cierra la persona.
