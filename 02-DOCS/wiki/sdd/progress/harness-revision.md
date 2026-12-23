---
type: progress
title: Progreso — Revisión de las mejoras de arnés P1-P6
description: Estado real de la corrección de trazabilidad y coste y de la reversión de #84-#86.
tags: [sdd, progress]
topic: sdd
slug: harness-revision
---

# Progreso — Revisión de las mejoras de arnés P1-P6

Rama `fix/harness-revision` (no integrada, sin PR). [Spec](../../sdd/specs/harness-revision.md) aprobada el 2026-12-23 según su frontmatter y el índice; [FTD](../../ftd/harness-revision.md) en curso. Sin plan ni análisis (cambio nacido como FTD).

## Estado — 2026-12-23 (documentado antes de la PR)

**Lista para integrar** (sin número de PR; la rama sigue sin push ni integración). Los cambios están preparados en el árbol de trabajo, sin commit todavía según la sección «Next» del FTD.

## Hecho

- Se revierten las PR #84, #85 y #86, sin sustituto: `tools/check-revert.mjs` y su test, `tools/evidence.mjs` y su test, `tools/run-evals.mjs` y su test, las cinco fixtures de `tools/evals/fixtures/`, los workflows `trial-revert.yml`, `trial-evidence.yml` y `trial-evals.yml`, las fichas `02-DOCS/wiki/ftd/harness-p3-revert-check.md`, `harness-p4-evidencia.md` y `harness-p5-evals.md`, la entrada `.evidence/` de `.gitignore` y los scripts `check:revert`, `check:evidence`, `evidence:record` y `eval:harness` de `package.json`.
- `.claude/agents/architect.md`: recupera `model: sonnet` como valor por defecto.
- `tools/check-traceability.mjs` y su test: la cobertura de un criterio se atribuye a la spec que nombra el test con `[slug] ACn` en el título; lee `src/`, `e2e/` y `tools/*.test.mjs` con el analizador de `typescript` (ya instalado), de modo que cadenas, comentarios y expresiones regulares no cuentan; una spec no heredada sin criterios legibles falla; las 33 specs heredadas de `tools/traceability-legacy.json` no fallan y se informan como sin verificar. `trial-traceability.yml` añade `npm ci` para disponer del analizador.
- `tools/cost-report.mjs` y su test: deduplica respuestas por `message.id` con el último consumo, usa la tarifa del modelo de cada respuesta, distingue escritura de caché de 5 minutos y de 1 hora, elige el tramo de Haiku por petición, señala modelos sin tarifa sin sumar coste y encuentra las transcripciones aunque la raíz acabe en separador.
- `AGENTS.md`: actualiza la descripción de `check:traceability` (con la lista de heredadas y la regla de no añadir specs nuevas a `tools/traceability-legacy.json`) y retira las menciones a `evidence:record`, `check:revert` y `eval:harness`.
- Documentación: `02-DOCS/wiki/sdd/specs/harness-revision.md` y `02-DOCS/wiki/ftd/harness-revision.md` (nuevos), nota de corrección en `02-DOCS/wiki/ftd/harness-p6-coste.md` y fila de la spec en `02-DOCS/wiki/index.md`.

## Evidencia (según `02-DOCS/wiki/ftd/harness-revision.md`)

- `npm run check:fast`: salida 0 (herramientas 210/210; 124 ficheros y 1679 tests de Angular en verde).
- `npm run check:traceability`: salida 0; 1 spec exigida, 9 criterios verificados, 205 ficheros de test; 33 specs heredadas y 292 criterios sin verificar.
- Trazabilidad en rojo antes del arreglo (3 pasan, 4 fallan) y 7/7 después; para `tools/*.test.mjs` (AC2), 22 pasan y 1 falla antes, 23/23 después.
- Coste en rojo antes del arreglo (4 pasan, 7 fallan) y 12/12 después; `npm run cost:report -- --limit 3` ejecutado sobre transcripciones reales; mutaciones en `cost-report.mjs` hacen fallar AC6, AC7, AC8 y AC9.
- `npx @ericrisco/rsc risk`: tier 2 (harness y CI), tres revisores y aprobación humana; pide una spec enlazada a la rama antes de push y PR.

## Decidido

- Se conservan y corrigen trazabilidad (`#83`) y coste (`#87`); se revierten sin sustituto `#84`, `#85` y `#86`. Registrado en la spec aprobada y en el FTD.
- `architect` recupera `model: sonnet` por defecto (fuera de la spec).
- Las dos comprobaciones corregidas siguen fuera de `npm run check` y sin dependencias nuevas.

## Revisión de tier 2 (2026-12-23)

- Tres revisores (seguridad, tests, corrección): sin bloqueantes. Hallazgos should-fix cerrados en una ronda y verificados por un `finding-verifier`: 32/32 tests de las dos herramientas; `check:fast` en salida 0 con 219/219 tests de herramientas.
- Sin cerrar, ninguno usado hoy en el repo: el comprobador no detecta `({ skip }) => skip()`, `t.skip()` dentro de un hook ni opciones `skip` guardadas en una variable.
- Sin cambiar: `cost:report -- --out` puede escribir datos locales en un fichero no ignorado por git.

## Pendiente de confirmar

- Aprobación humana de la PR.
- Etiquetar las 33 specs heredadas: decisión diferida en la spec; no se añaden specs nuevas a la lista.

## Archivos tocados

- `.claude/agents/architect.md` (M)
- `.github/workflows/trial-evals.yml`, `trial-evidence.yml`, `trial-revert.yml` (D)
- `.github/workflows/trial-traceability.yml` (M)
- `.gitignore` (M)
- `AGENTS.md` (M)
- `package.json` (M)
- `02-DOCS/wiki/index.md` (M)
- `02-DOCS/wiki/ftd/harness-p3-revert-check.md`, `harness-p4-evidencia.md`, `harness-p5-evals.md` (D)
- `02-DOCS/wiki/ftd/harness-p6-coste.md` (M)
- `02-DOCS/wiki/ftd/harness-revision.md` (A)
- `02-DOCS/wiki/sdd/specs/harness-revision.md` (A)
- `tools/check-revert.mjs`, `check-revert.test.mjs`, `evidence.mjs`, `evidence.test.mjs`, `run-evals.mjs`, `run-evals.test.mjs` (D)
- `tools/evals/fixtures/harness-guardrails.json`, `model-policy.json`, `review-contract.json`, `skill-triggers.json`, `verify-gate.json` (D)
- `tools/check-traceability.mjs`, `check-traceability.test.mjs` (M)
- `tools/cost-report.mjs`, `cost-report.test.mjs` (M)
- `tools/traceability-legacy.json` (A)

## Siguiente paso

Commit, push y PR contra `develop`.

## Decision queue

Sin entradas abiertas: no existía progreso previo de este slug y la spec no registra ninguna cola de decisiones.
