---
type: progress
title: Progreso — Herramientas
description: Registro de la feature tools (ASDD).
tags: [sdd, progress]
topic: sdd
slug: tools
---

# Progreso — Herramientas

Rama `feature/tools`. [Spec](../specs/tools.md) · [Plan](../plans/tools.md).

## Estado — 2026-12-12

- `specify` y `clarify` hechos: spec aprobada por el usuario; P1 a P6 respondidas. ADR-057 y ADR-058.
- `plan` hecho: [plan](../plans/tools.md).
- `tasks` hecho: T001 a T007; T001 y T003 en paralelo. Riesgo previsto tier 1 en T001–T006, sin calcular (`rsc risk` no se ejecutó; `implement` lo calcula sobre el diff). Entrega: una PR por paso (decisión de la persona tras `analyze`).
- `analyze` hecho: [análisis](../analysis/tools.md), GATE PASS (5 medios, 5 bajos).
- Decisiones de la persona tras `analyze` (2026-12-12):
  - M2, filtrar copias: un tipo heredado igual a una referencia publicada no cuenta como editado. Referencias del repositorio en `PUBLISHED_RATES` (FX0, BCE 14/10 y BCE 16/10) más los `fx` del catálogo cargado. Cambian AC12, ADR-057, plan §0/§3/§4/§5 y T001/T002.
  - Entrega: una PR por paso (ver «Entrega» del plan).
  - M1: plan aprobado en piloto automático. M3: la expansión elegida se conserva fuera de una ficha (T004, T006). M4: aceptado, no se cubre. M5, L3 y L4: notas para el developer en T004/T005.
- Siguiente: `implement` T001 en `feature/tools` (PR 1).

## PR por paso

| PR | Rama | Tareas | Estado |
| --- | --- | --- | --- |
| 1 | `feature/tools` | T001 | pendiente |
| 2 | `feature/tools-2` | T002 | pendiente |
| 3 | `feature/tools-3` | T003 | pendiente |
| 4 | `feature/tools-4` | T004 | pendiente |
| 5 | `feature/tools-5` | T005 | pendiente |
| 6 | `feature/tools-6` | T006 + T007 | pendiente |

## Decision queue

Vacía.
