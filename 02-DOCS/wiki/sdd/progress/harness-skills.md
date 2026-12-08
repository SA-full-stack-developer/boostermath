---
type: progress
title: Progreso — Skills del harness
description: Registro de ejecución de harness-skills.
tags: [sdd, progress, harness]
topic: sdd
slug: harness-skills
---

# Progreso — Skills del harness

## Estado final — 2026-12-07

- **`harness-skills` cerrada e integrada en `develop`** (PR #3, commit de merge `53a087c`).
- Spec aprobada (2026-12-07). No hay plan ni análisis formales: es un cambio de harness.
- Revisión: 10 hallazgos (0 bloqueos, 2 por corregir, 6 menores y 2 preguntas); aprobada con observaciones y aprobación humana de la PR. Ver [reviews/harness-skills.md](../reviews/harness-skills.md).
- AC1–AC7 cumplidos.

## Cambios

- Se retiró `.claude/skills/angular` y `angular` de la lista `skills` de `.rsc.json`.
- Se añadieron `angular-developer`, `vitest` y `ngrx-signals`, versionadas en Git.
- Sin dependencias nuevas: `package.json` y `package-lock.json` no cambian respecto a `develop`.

## Evidencia

- Seguridad: leídos los 72 archivos; sin código malicioso, texto oculto, hooks ni permisos de ejecución.
- Origen: archivos idénticos a los commits registrados (comprobado por dos revisores).
- `npm run check` → 0; `rsc doctor` informa `healthy: true`.

## Pendiente de confirmar

- Comprobar si `rsc upgrade` conserva las skills externas, antes de actualizar RSC (nit abierto en la revisión).
- La guía de Signal Forms propone `toFixed(2)`, que no respeta el idioma; el formateo real vive en `price-rule`.

## Cómo deshacerlo

Revertir el merge de la PR #3 y ejecutar `npx @ericrisco/rsc@4.2.3 sync`. No afecta a la app.
