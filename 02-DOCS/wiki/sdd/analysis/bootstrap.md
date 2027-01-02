---
type: analysis
title: Análisis — Bootstrap
description: Contraste entre constitución, spec, plan y tareas de bootstrap.
tags: [sdd, analysis]
timestamp: 2026-12-07T15:41:30Z
topic: sdd
slug: bootstrap
---

# Análisis — Bootstrap

**GATE: PASS** — 0 CRITICAL · 0 HIGH · 0 MEDIUM · 0 LOW (tercera pasada, 2026-12-07)

[Constitución](../constitution.md) · [Spec](../specs/bootstrap.md) · [Plan y tareas](../plans/bootstrap.md)

## Mapa de cobertura

| Requisito | Qué pide | Plan | Tareas | Estado |
| --- | --- | --- | --- | --- |
| CA-01, CA-02 | Arranque y exclusiones de git | §5 | T002, T015 | covered |
| CA-03, CA-04 | Portadas es/en | §2, §3 | T006, T009, T011 | covered |
| CA-05, CA-06 | Cambio con y sin JavaScript | §3, §4 | T003, T008, T011 | covered |
| CA-07 a CA-10 | Teclado, axe, anchuras, 404 | §3, §5 | T009, T011, T012 | covered |
| CA-11, CA-12 | Nueve comprobaciones | §2, §3 | T004, T005, T007, T010, T012–T014, T016, T017 | covered |
| CA-13, CA-14 | Web antigua idéntica e inerte | §4, §5 | T001, T013, T016 | covered |
| CA-15 | `main` intacta | §5 | T014, T017, T018 | covered |
| CA-16 | Sin PWA | §0 | T002, T011 | covered |
| CA-17 | Metadatos iniciales | §3 | T008, T010 | covered |
| CA-18 | Revisión manual | §5 | T019 | covered |
| CA-19, CA-20 | Bloqueo en `develop` | §3, §6 | T015, T018, T020 | covered |
| Art. 7.4 | `lint`, `build` y `test` | §0, §3 | T002, T004, T005 | covered |
| Art. 8.4 | gitleaks y detección de GitHub | §0, §6 | T013, T018 | covered |
| Art. 12.8 | Contenido público amplio | — | — | aplazado a `seo-geo-base` (ADR-025) |

Sin trabajo fuera de la spec (DRIFT): ninguno.

## Hallazgos abiertos

| # | Severidad | Tipo | Artefacto A | Artefacto B | Conflicto | Resolver en |
| --- | --- | --- | --- | --- | --- | --- |
| — | — | — | — | — | Sin hallazgos abiertos | — |

## Resueltos desde la primera pasada

- **A1, A6:** plan §0 y §3, T002, T004 y T005.
- **A2, A7, A8:** spec, T003, T006, T017 y T018.
- **A3:** ADR-025 y spec.
- **A4, A5:** sin efecto; el usuario retiró la regla de revisar antes del commit.
- **A9:** Arquitectura §8.
- **A10:** resuelto el 2026-12-07. TO-DO 1.1 alineado con ADR-024/027 y `AGENTS.md` aclara que OpenCode solo documenta y lleva git; no implementa ni ejecuta RSC.
