---
type: progress
title: Progreso — Consultar el catálogo y calcular precios
description: Registro de ejecución de las tareas de catalog.
tags: [sdd, progress]
topic: sdd
slug: catalog
---

# Progreso — Consultar el catálogo y calcular precios

Rama `feature/catalog`. [Spec](../specs/catalog.md) (aprobada el 2026-12-08) · [Plan](../plans/catalog.md) · [Análisis](../analysis/catalog.md) (GATE: PASS). Piloto automático hasta verificar; parar antes de commit, subida o PR.

## T001 — 2026-12-08

- Estado: completa. Rojo: 15 pruebas; luego en verde.

## T002 — 2026-12-08

- Estado: completa. Rojo: 19 pruebas; luego 323 en verde.

## T003 a T005 — 2026-12-08

- Estado: completas, lista para integrar. El usuario confirmó las capturas (AC14).
- `npm run check` termina con 0: 331 pruebas unitarias, 54 de navegador y 2 de accesibilidad.
- Riesgo 1: un revisor, sin bloqueos. Tres arreglos pedidos y tres menores, corregidos.

## Decidido

- En inglés se dice «booster», no «pack», en toda la interfaz (petición del usuario).
- Con los datos de una expansión dañados, sus límites no se pueden editar, para no simular un guardado.
- Sin NgRx ni Signal Forms todavía: no hay estado ni formularios que lo pidan (ADR-027).

## Documentación — 2026-12-08

- `/documentar catalog` revisado. Spec, plan y análisis sin cambios.
- Estado real: código completo. Según [la verificación](../verifications/catalog-2026-12-08.md), `npm run check` termina con 0 y AC1–AC15 están en PASS.
- Documentos canónicos revisados: `index.md`, `constitution.md`, `decisions.md`, `todo.md`, `arquitectura.md` y `documentacion.md` recogen ADR-034 (componentes propios en lugar de PrimeNG).
- Vault de Obsidian sincronizado: índice, arquitectura, documentación, constitución, decisiones y TO-DO.
- Lista para integrar.

## Decision queue

Revisada por el usuario el 2026-12-09, en `feature/catalog-limits`:

- Límite a medias, como `6,`: el error se ve al salir del campo (ADR-035).
- Ideal mayor que el Máximo: límite no válido (ADR-035).
- Expansión de un juego desconocido: se mantiene la paridad con la app antigua (ADR-036).

## Integración — 2026-12-09

- Integrada en `develop` mediante la PR #15 (`feat: add catalog pages with price verdicts`, fusionada el 2026-12-08). Confirmado en `origin/develop` (`b619743`) y en GitHub.
- Sin cambios en spec, plan, análisis ni verificación.
