---
type: progress
title: Progreso — Comandos propios
description: Registro de ejecución de comandos.
tags: [sdd, progress, harness]
topic: sdd
slug: comandos
---

# Progreso — Comandos propios

## Estado final — 2026-12-08

- **`comandos` cerrada e integrada en `develop`** (PR #4, commit de merge `525d939`) y **actualizada** el 2026-12-08 dentro de `sin-knowledge-sync` (PR #10, commit de merge `7382a4b`).
- Spec aprobada (2026-12-07); actualizada con aprobación del usuario el 2026-12-08 (AC1–AC5 retirados; quedan AC6–AC9).
- Revisión: dos rondas de tres revisores, sin bloqueos; aprobada con observaciones y aprobación humana de la PR. Ver [reviews/comandos.md](../reviews/comandos.md).

## Cambios

- `/estado`: resumen de solo lectura (rama, cambios, PR y siguiente paso); no toca archivos ni ramas.
- `/nueva-tarea <nombre>`: crea `feature/<nombre>` desde `origin/develop` con validaciones; no hace commit, subida ni borrado.
- 2026-12-08: se retira `tools/check-docs-sync.mjs` y sus pruebas; `/nueva-tarea` compara la rama con `origin/develop` (sincronización de RSC apagada).

## Evidencia

- `npm run check` → 0 (25 unitarias, 17 recorridos, 2 de accesibilidad y el comprobador correspondiente antes de retirarlo).
- `/estado` y `/nueva-tarea` revisados por lectura; AC6 y AC7 no se ejecutaron en una sesión real.

## Pendiente de confirmar

- Ninguno funcional. Las pruebas menores pendientes del comprobador retirado ya no aplican.

## Cómo deshacerlo

Revertir los merges de las PR #4 y #10. No afecta a la app.
