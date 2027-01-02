---
type: analysis
title: Análisis — Exportar, importar y restablecer los datos
description: Contraste de constitución, spec, plan, tareas T001-T009 y ADR-060 antes de implementar.
tags: [sdd, analysis]
timestamp: 2026-12-13T19:00:00Z
topic: sdd
slug: import-export
---

# Análisis — import-export

> [Spec](../specs/import-export.md) · [Plan y tareas](../plans/import-export.md) · [Constitución](../constitution.md) · [ADR-060](../decisions.md)

**GATE: PASS** — 0 CRITICAL, 0 HIGH, 1 MEDIUM, 1 LOW. Segunda pasada, solo sobre el delta (T001-T009). La primera dio BLOCKED (1 CRITICAL, 2 HIGH, 3 MEDIUM, 4 LOW).

## Hallazgos de la primera pasada

| # | Gravedad | Asunto | Estado |
| --- | --- | --- | --- |
| 1 | CRITICAL | Accesibilidad en T008 | resuelto: `e2e/data.a11y.spec.ts` y su done-check en el proyecto `a11y` |
| 2 | HIGH | Aviso al restablecer con datos bloqueados | resuelto: `resetBlocks`, `seen`, biblioteca bloqueada intacta, aviso en T009 y T007 |
| 3 | HIGH | Producto propio coincidente | resuelto: del archivo queda solo `own`; marcas, prioridad, observaciones y foto se conservan; T003 lo prueba |
| 4 | MEDIUM | T006 fuera de presupuesto | resuelto: T006 y T009, 9 ficheros cada una; T003 y T005 con revisión troceada |
| 5 | MEDIUM | SVG en §5 | resuelto |
| 6 | MEDIUM | Ids | resuelto: `\p{L}\p{N}` sin tope; T001 lo prueba |
| 7 | LOW | Texto con etiquetas HTML | resuelto en T008 |
| 8 | LOW | Listas de ficheros abiertas | resuelto |
| 9 | LOW | Tests de componente | resuelto en tareas; §5 sin actualizar (hallazgo A) |
| 10 | LOW | Trazas y §10.11 | resuelto |

Los arreglos no contradicen la spec: la foto local se conserva también dentro de `edits`, como dice la fila «Observaciones, fotos subidas y enlaces de foto».

## Hallazgos abiertos

| # | Gravedad | Tipo | A | B | Conflicto | Resolver en |
| --- | --- | --- | --- | --- | --- | --- |
| A | MEDIUM | Hueco | AC13 y §5 (AC13 en un test de componente) | T006 (sin spec de página) y T008 (no lo lista) | Ninguna tarea comprueba `noindex` de `/data` | `tasks`: añadir a `e2e/data.spec.ts` la comprobación de `meta[name="robots"]`, como en `news.spec.ts`; §5 AC6, AC11 y AC13 aún dicen «componente» |
| B | LOW | Presupuesto | §6 | T009 | Estimación cercana a 400 líneas; la regla común haría parar | `tasks` o troceo de revisión, como T003 y T005 |

Cobertura: AC1 a AC12 tienen tarea y comprobación; AC13 tiene tarea (T006) sin comprobación. Sin deriva de alcance. Ninguna tarea exige commit.

```json result-envelope
{
  "status": "complete",
  "executive_summary": "Los diez hallazgos aplicados; queda la comprobación de noindex de AC13.",
  "artifact": "02-DOCS/wiki/sdd/analysis/import-export.md",
  "next_recommended": "implement",
  "risk": "low",
  "skill_resolution": { "used": ["analyze"], "missing": [], "fallback": [], "compact_rules": [] },
  "evidence": ["informe actualizado", "sin CRITICAL ni HIGH"]
}
```
