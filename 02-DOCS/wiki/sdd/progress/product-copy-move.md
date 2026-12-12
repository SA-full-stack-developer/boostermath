---
type: progress
title: Progreso — Copiar y mover un producto
description: Registro de la feature product-copy-move (ASDD).
tags: [sdd, progress]
topic: sdd
slug: product-copy-move
---

# Progreso — Copiar y mover un producto

Rama `feature/product-copy-move`. [Spec](../specs/product-copy-move.md) · [Plan](../plans/product-copy-move.md).

## Estado — 2026-12-12

- `specify` y `clarify` hechos: spec aprobada por el usuario; P1 a P4 respondidas. ADR-059.
- `plan` hecho, aprobado en piloto automático.
- `tasks` hecho: T001 a T004, en orden y sin paralelo. Riesgo previsto 2 en T001–T003 y 1 en T004, sin calcular (`implement` lo calcula sobre el diff).
- `analyze` hecho: [análisis](product-copy-move-analyze.md), 4 HIGH y 5 MEDIUM. Corregidos en spec y plan (P5 y P6 decididas por el usuario).
- T001 hecha: `core/data/product/product-transfer.ts` (`freeName`, `transferProduct`), `stage` en `open()`, `StorageService.saveTogether` y `commitAll`. `matchName` en `core/utils/name-key.ts`, usado también por `nameRules`.
  - Pruebas: rojo (falta `stage` y el módulo) y verde; done-check 84/84.
  - Construcción y estilo: `npm run check:fast` 0 (957 unitarios, cobertura 100 %).
  - Seguridad: `check:secrets` no ejecutado en este Windows (gitleaks sin fijar para win32_x64), queda para la CI. Sin dependencias ni entradas nuevas (`npm audit` no aplica).
  - Trazabilidad: AC1–AC4, AC6 y AC8. Sin E2E (llega en T003).
  - Riesgo sobre el diff: sin calcular (`rsc` no está en la caché). Revisión por tarea pendiente.
- Siguiente: T002.
