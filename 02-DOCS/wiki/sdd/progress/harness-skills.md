---
type: progress
title: Progreso — Skills del harness
description: Registro del cambio de skills de Angular, Vitest y NgRx Signals.
tags: [sdd, progress]
topic: sdd
slug: harness-skills
---

# Progreso — Skills del harness

Rama `feature/harness-skills`. [Spec](../specs/harness-skills.md) · [Revisión](../reviews/harness-skills.md). Sin plan ni análisis propios.

## Estado — 2026-12-10

- **Integrada en `develop`** (PR #3, merge `53a087c`).
- Revisión de cierre con tres revisores: 10 hallazgos, 0 bloqueos (2 por corregir, 6 menores y 2 preguntas); aprobada con observaciones.
- `npm run check` terminó con código 0; los siete criterios se comprobaron aparte, porque `npm run check` y `rsc doctor` no validan las skills.

## Hecho

- `.claude/skills/`: `angular-developer`, `vitest` y `ngrx-signals`; fuera la skill `angular` de RSC, que desaconsejaba Signal Forms.
- Cada skill externa queda fijada al commit de su repositorio registrado en las decisiones del harness.
- Sin dependencias nuevas ni cambios en el código de la app.

## Documentado — 2026-12-10 (OpenCode)

- Progreso creado: no existía. Los hechos se toman de la spec, la revisión y el historial de PR.
- `index.md` y vault actualizados con el estado integrado.

## Pendiente de confirmar

- Nada abierto en la documentación. Las observaciones de la revisión y la aprobación humana constan en la PR.

## Decision queue

Sin entradas abiertas.
