---
type: verification
title: Verificación — Regla de precios
description: Evidencias de AC1 a AC11.
tags: [sdd, verification]
timestamp: 2026-12-08T13:00:00Z
topic: sdd
slug: price-rule
---

# Verificación — Regla de precios

**PASS** — [Spec](../specs/price-rule.md) · [Plan](../plans/price-rule.md)

| Criterio | Evidencia | Resultado |
| --- | --- | --- |
| AC1, AC2, AC3, AC4, AC8 | Pruebas de `price-rule.spec.ts` | PASS |
| AC5, AC6, AC7 | Pruebas de `price-format.spec.ts` | PASS |
| AC9 | 14 alteraciones de la regla, todas detectadas | PASS |
| AC10 | `npm run check` termina con 0, 118 pruebas; única dependencia nueva, `@vitest/coverage-v8` 5.1.2 | PASS |
| AC11 | Cobertura del 100 %; sin las pruebas de cualquiera de los dos ficheros, `ng test` termina con 1 | PASS |

`npm audit`: sin vulnerabilidades conocidas.

## Revisión

- Primer revisor: sin bloqueos.
- Segundo revisor, con las reglas de código: `includeExtras` incumplía §9 (ahora `hasExtras`) y el orden de los extras sin idioma no seguía la spec. Ambos corregidos.
- El usuario detectó tipos de retorno anotados (§10.3). Corregido; la protección está en `feature/reglas-codigo`.
- Aceptado: un precio con ceros a la izquierda (`007`) se lee como 7; la spec no lo prohíbe.
- Para `catalog`: los idiomas deben llegar en mayúsculas.

## Cómo deshacerlo

Retirar la carpeta de precios, la cobertura de `angular.json` y el paquete. Nada los usa todavía.
