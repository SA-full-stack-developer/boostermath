---
type: verification
title: Verification — bootstrap — 2026-12-07
description: Veredicto con evidencias del cierre de bootstrap, CA-01 a CA-20.
tags: [sdd, verification]
timestamp: 2026-12-07T20:53:04Z
topic: sdd
slug: bootstrap
source_state: ba8ada1 (clean)
---

# Verification — bootstrap — 2026-12-07

Medido en un clon limpio de `ba8ada1`, sin remoto. `origin/develop` ya está contenida en la rama. Se compara con `develop` y no con `main`, que conserva la web antigua.

## Stack gate

- `npm run check`: PASS. 25 tests unitarios, 17 recorridos, 2 de axe, 13 claves es/en, metadatos correctos y sin secretos.
- `npm audit`: PASS, 0 vulnerabilidades.
- `verify.sh` de Angular sobre `src`: PASS. Se lanzó en el repositorio, porque las skills no se versionan.

## Task done-checks

- [x] T001 a T012, T015 y T016: los criterios de abajo y el [progreso](../progress/bootstrap.md). ADR-029 sustituye lo relativo a `/en/`.
- [x] T013 y T014: comprobaciones en verde. **Falta la aprobación humana** (tier 2) antes de integrar.
- [x] T017 a T020 y T022: evidencias en el progreso.

## Acceptance criteria

- [x] CA-01: `npm ci` y `npm start` en el clon; la portada responde 200 con su texto. El README clona `develop`, que tendrá la app al integrar.
- [x] CA-02: git ignora dependencias, compilación, informes y `.env`.
- [x] CA-03 a CA-07, CA-09, CA-10 y CA-16: recorridos en verde con esos nombres.
- [x] CA-08: axe sin incidencias en es y en.
- [x] CA-11: nueve estados en verde en la PR #1 sobre `67ed316`, integrable. Después solo hay documentación.
- [x] CA-12: nueve defectos, uno por comprobación; cada una falla con el suyo.
- [x] CA-13: el árbol de `old/` y el de `main` son el mismo (`d30a527`).
- [x] CA-14: código defectuoso en `old/` deja O1–O8 en verde; nada de `old/` en la salida, salvo el favicon copiado.
- [x] CA-15: ningún commit de la rama está en `main`; ningún flujo publica; Pages sale de `main`.
- [x] CA-17: O8 en verde sobre el HTML compilado.
- [x] CA-18: confirmado por el usuario (T019).
- [x] CA-19: PR #2 en `BLOCKED`, con estados pendientes y con O4 en fallo. Límite: no se pulsó integrar; nadie puede saltarse la regla.
- [x] CA-20: subida directa a `develop` rechazada (rule suite 5638512781).

## Rollback plan

Revertir en `develop` el commit de integración de la PR #1. No hay migraciones ni datos. La regla se desactiva en GitHub.

## Capas no ejecutadas

- **NO-APLICA** — cobertura mínima: la spec la aplaza a `price-rule`.
- **NO-APLICA** — Firefox y Safari: se comprueban al cierre de la fase 1 (RNF-003).

## Hallazgos descartados

Ninguno. Quedan abiertos detalles menores (nit), anotados en el progreso.

## Verdict: PASS

Queda la aprobación humana de T013 y T014 antes de integrar.
