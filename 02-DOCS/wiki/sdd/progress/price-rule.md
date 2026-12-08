---
type: progress
title: Progreso — Regla de precios
description: Registro de ejecución de las tareas de price-rule.
tags: [sdd, progress]
topic: sdd
slug: price-rule
---

# Progreso — Regla de precios

## Estado final — 2026-12-08

- **`price-rule` cerrada e integrada en `develop`** (PR #9, commit de merge `807e255`).
- Spec aprobada (2026-12-08), plan aprobado en piloto automático y análisis **GATE: PASS** (0 CRITICAL/HIGH/MEDIUM; 1 LOW resuelto en T004).
- Verificación **PASS** de AC1 a AC11 en [verifications/price-rule-2026-12-08.md](../verifications/price-rule-2026-12-08.md).
- T001–T004 completadas.

## Tareas

| ID | Tarea | Estado | Evidencia |
| --- | --- | --- | --- |
| T001 | `price-format` con TDD | complete | `price-format.spec.ts` rojo→verde; formato de miles/coma igual en es/en |
| T002 | `price-rule` con TDD | complete | `price-rule.spec.ts`; 0 sobres vs PVP, Máximo manda, extras por idioma |
| T003 | Exigir cobertura ≥90 % | complete | 100 % en los dos ficheros; sin las pruebas de un fichero, `ng test` termina con 1 |
| T004 | Verificar límites y proyecto | complete | 14 mutaciones detectadas; `npm run check` → 0; `npm audit` → 0 |

## Archivos

- `src/app/core/domain/pricing/price-format.ts` y `.spec.ts`
- `src/app/core/domain/pricing/price-rule.ts` y `.spec.ts`
- configuración de cobertura en `angular.json`
- `@vitest/coverage-v8` 5.1.2 (única dependencia nueva; ADR-031)

## Revisión

- Primer revisor: sin bloqueos.
- Segundo revisor, con las reglas de código: `includeExtras` incumplía §9 (ahora `hasExtras`) y el orden de los extras sin idioma no seguía la spec; ambos corregidos.
- El usuario detectó tipos de retorno anotados (§10.3); corregido y protegido después en `reglas-codigo`.

## Decidido

- El punto separa miles y la coma es decimal; `17.99` deja de ser un precio válido (ADR-031).
- Si Ideal supera al Máximo, manda el Máximo; el precio por sobre no baja de 0.
- Cobertura mínima del 90 % (AC11); se alcanzó el 100 %.
- El veredicto usa el importe sin redondear, con tolerancia en los límites.

## Pendiente de confirmar

- Ninguno funcional. Nota para `catalog`: los idiomas de producto deben llegar en mayúsculas (recogido en la verificación).

## Cómo deshacerlo

Retirar la carpeta de precios, la cobertura de `angular.json` y el paquete `@vitest/coverage-v8`. Nada más lo usa todavía en `develop`.
