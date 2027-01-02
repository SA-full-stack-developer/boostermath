---
type: verification
title: Verificación — Reglas de código — 2026-12-08
description: Evidencias de AC1 a AC6 de reglas-codigo.
tags: [sdd, verification, harness]
timestamp: 2026-12-08T16:00:00Z
topic: sdd
slug: reglas-codigo
source_state: 485c0e3 (dirty; los cambios van en el commit siguiente)
---

# Verificación — Reglas de código — 2026-12-08

[Spec](../specs/reglas-codigo.md) · [Seguimiento](../../ftd/reglas-codigo.md)

## Comprobaciones

- `npm run check`: PASS. 72 pruebas de herramientas, 25 unitarias, 17 de navegador, 2 de accesibilidad y ningún secreto.
- `npm audit`: 0 vulnerabilidades.
- La rama incluye todo `origin/develop` (f06cb30) y `origin/main`.

## Criterios

- [x] AC1: `(): number => 1` hace fallar ESLint (código 1); sin el tipo pasa (código 0). 16 pruebas de rechazo y las de rutas, funciones anidadas y varias funciones.
- [x] AC2: pruebas de aceptación de recursión, predicado, abstracto y tipos distintos del inferido.
- [x] AC3: `eslint .` pasa y no hay `eslint-disable` en `src` ni `e2e`.
- [x] AC4: los tres requisitos están en `AGENTS.md`, «Reglas de código».
- [x] AC5: la lista está en `REVIEW.md`.
- [x] AC6: `npm run check` termina con 0; `package-lock.json` no cambia.

## Revisión

Tres rondas de corrección, seguridad y pruebas. Las tres lentes aprueban la última versión. Quedan mutantes para los que el revisor no encontró una entrada que los distinga.

## Reversión

Revertir el merge de la PR. No hay datos ni dependencias que deshacer.

## Capas no ejecutadas

- **NO-APLICA** — plan y tareas: el cambio siguió el flujo corto.

## Hallazgos descartados

- Comprobar por prueba el texto de `check:unit`: el patrón `tools/*.test.mjs` ya evita listar los archivos a mano.
- Automatizar la prohibición de comentarios: aplazado en la spec.

## Veredicto: PASS
