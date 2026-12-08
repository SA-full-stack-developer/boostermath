---
type: progress
title: Progreso — Reglas de código
description: Registro de ejecución de reglas-codigo.
tags: [sdd, progress, harness]
topic: sdd
slug: reglas-codigo
---

# Progreso — Reglas de código

## Estado final — 2026-12-08

- **`reglas-codigo` cerrada e integrada en `develop`** (PR #8, commit de merge `2f8287e`).
- Empezó por el flujo corto ([ftd/reglas-codigo.md](../../ftd/reglas-codigo.md)); se escribió spec después porque RSC lo exige para subirlo.
- Spec aprobada (2026-12-08). Plan y análisis **NO-APLICA** (flujo corto).
- Verificación **PASS** de AC1 a AC6 en [verifications/reglas-codigo-2026-12-08.md](../verifications/reglas-codigo-2026-12-08.md).
- Revisión: tres rondas de corrección, seguridad y pruebas; las tres lentes aprueban. El FTD contabiliza cinco rondas, con hallazgos corregidos.

## Cambios

- Regla de ESLint para tipos de retorno inferibles: `tools/eslint-inferable-return.mjs` y sus pruebas.
- `AGENTS.md`: leer entera Arquitectura §9, §10 y §12, llevarlas al plan y al revisor, y parar si una no se puede cumplir.
- `REVIEW.md`: lista de reglas para el revisor.
- Código corregido: cinco errores iniciales (cuatro en la app, uno en las pruebas).

## Evidencia

- `npm run check` → 0 (72 pruebas de herramientas, 25 unitarias, 17 de navegador y 2 de accesibilidad); `npm audit` → 0.
- `(): number => 1` hace fallar ESLint; sin el tipo pasa. Recursión, predicados, métodos abstractos y tipos distintos del inferido se admiten.

## Pendiente de confirmar

- El FTD `02-DOCS/wiki/ftd/reglas-codigo.md` aún figura `in-progress` y da «Integrar la PR» como siguiente paso; el merge (PR #8) ya está hecho. Conviene cerrarlo.

## Cómo deshacerlo

Revertir el merge de la PR #8. Sin datos ni dependencias que deshacer.
