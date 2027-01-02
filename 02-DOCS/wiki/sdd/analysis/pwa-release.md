---
type: analysis
title: Análisis — PWA y entrega
description: Contraste de constitución, spec, plan, tareas y ADR-088 y ADR-089 de pwa-release antes de implementar.
tags: [sdd, analysis, pwa, entrega]
timestamp: 2026-12-30T00:00:00Z
topic: sdd
slug: pwa-release
---

# Análisis — PWA y entrega

Fuentes: [constitución](../constitution.md), [spec](../specs/pwa-release.md), [plan y tareas](../plans/pwa-release.md), [ADR-088 y ADR-089](../decisions.md).

**GATE: PASS** — segunda pasada: 0 CRITICAL, 0 HIGH, 0 MEDIUM, 0 LOW abiertos. La primera dio BLOCKED (1 HIGH, 3 MEDIUM, 4 LOW).

## Cobertura

| AC | Requisito | Plan | Tarea | Estado |
| --- | --- | --- | --- | --- |
| AC1 | Instalable | §0, §2, §5 | T001 | cubierto |
| AC2 | Portada sin red | §3, §5 | T001 | cubierto |
| AC3 | Catálogo sin red | §3, §5 | T001 | cubierto |
| AC4 | Hallazgo sin red | §5 | T001 | cubierto |
| AC5 | Actualización silenciosa | §2, §4 | T002 | cubierto |
| AC6 | Relevo de la app antigua | §2, §5 | T002 | cubierto |
| AC7 | Sin contenido anterior | §3, R2 | T002 | cubierto, con el límite de R2 aceptado |
| AC8 a AC10 | Instalar | §3, §5 | T003, T004 | cubierto |
| AC11, AC12 | Rutas directas y dominio | §3, §5 | T005 | cubierto |
| AC13 | Solo la etiqueta publica | §3, §5 | T005 | cubierto |
| AC14 | En rojo no publica | §3, §5 | T005 | cubierto |
| AC15 | Prueba en local | §3, §5 | T001 | cubierto |

Sin huecos ni trabajo que la spec no pida. El interceptor, `prepare-release` y el servidor local sirven a AC7, AC11 a AC13 y AC15.

## Hallazgos de la primera pasada

Segunda pasada limitada a estos puntos y a las contradicciones que sus arreglos pudieran introducir. No se ha encontrado ninguna.

| # | Gravedad | Hallazgo | Estado y dónde consta |
| --- | --- | --- | --- |
| H1 | HIGH | `publish.yml` no pedía el historial completo que exige `check:secrets` | Cerrado: plan §3 y §5, T005 (`fetch-depth: 0` y su comprobación) |
| M1 | MEDIUM | Límite de 10 minutos de GitHub Pages aceptado sin consultar | Cerrado: aceptado por el usuario; spec Clarifications, plan R2, ADR-088 |
| M2 | MEDIUM | Orden del corte distinto entre spec y plan | Cerrado: mismos cinco pasos, después de §1.16; spec, plan §6, ADR-089, T005 |
| M3 | MEDIUM | Plan en `draft` y ADR «propuesta» | Cerrado: plan y ADR-088 y ADR-089 aprobados, también en el índice de decisiones |
| L1 | LOW | Faltaban `apple-touch-icon`, `short_name` y `description` | Cerrado: plan §0 |
| L2 | LOW | `site-header.ts` sin listar | Cerrado: T004, 12 ficheros de 12 |
| L3 | LOW | `ng build` no crea `404.html` para la prueba de rutas | Cerrado: T005, la prueba prepara una copia de `dist` |
| L4 | LOW | Tres entregas en la spec, cinco en el plan | Cerrado: spec «Troceado» |

## Siguiente paso

`implement`, desde T001.
