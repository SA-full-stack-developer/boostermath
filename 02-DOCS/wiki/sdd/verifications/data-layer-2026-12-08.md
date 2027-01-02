---
type: verification
title: Verificación — Catálogo y datos del usuario
description: Cierre de AC1 a AC15 de data-layer.
tags: [sdd, verification]
timestamp: 2026-12-08T21:30:00Z
topic: sdd
slug: data-layer
source_state: 6be69ff (dirty; solo faltaban las pruebas y los documentos del commit siguiente)
---

# Verificación — Catálogo y datos del usuario

**Veredicto: PASS** (2026-12-08). [Spec](../specs/data-layer.md) · [Plan](../plans/data-layer.md)

`npm run check` termina con 0: 277 pruebas unitarias, 24 de navegador y 2 de accesibilidad. `npm audit`: 0 vulnerabilidades. Sin dependencias nuevas y `old/` sin cambios.

| Criterio | Evidencia | Resultado |
| --- | --- | --- |
| AC1 | `e2e/migration.spec.ts` con los ficheros publicados; `catalog.repository.spec.ts` | PASS |
| AC2 | `catalog.repository.spec.ts` | PASS |
| AC3, AC4, AC13 | `expansion-view.spec.ts` | PASS |
| AC5 | `expansion-view.spec.ts`, `merge-data.spec.ts` | PASS |
| AC6, AC8, AC9 | `convert-legacy.spec.ts` | PASS |
| AC7, AC12 | `migration.service.spec.ts`, `e2e/migration.spec.ts` | PASS |
| AC10 | `e2e/migration.spec.ts`: 19 expansiones; hallazgos 93 unidos y 128 limpiados; marcas 32 y 62 | PASS |
| AC11 | `storage.service.spec.ts`, `migration.service.spec.ts`, `e2e/migration.spec.ts` | PASS |
| AC14 | Las tres protecciones, alteradas una a una, hacen fallar alguna prueba | PASS |
| AC15 | `npm run check` | PASS |

**Revisión:** riesgo 2, tres revisores por ronda, sin bloqueos. La primera pidió una prueba y una regla de estilo; la de cierre, más pruebas para datos guardados antes de migrar. Todo corregido y comprobado con mutaciones.

**Tareas:** T001 a T006 cumplen su «hecho cuando».

**Capas no ejecutadas**

- **SUSTITUIDA** — cobertura: el umbral del 90 % solo mide `core/domain/pricing`. En esta tarea se usaron mutaciones, que no detectan todas las líneas sin probar.

**Hallazgos descartados**

- «Una foto antigua no segura borra la del catálogo»: `joinMark` ignora los valores vacíos.

**Para deshacer:** quitar `MigrationService` de `app.config.ts`. Los datos antiguos siguen intactos.
