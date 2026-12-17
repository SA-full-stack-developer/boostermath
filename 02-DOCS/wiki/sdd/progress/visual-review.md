---
type: progress
title: Progreso — Revisión visual, trozo 1 (identidad)
description: Estado de la feature visual-review en su trozo 1 — spec y plan aprobados, tareas escritas, sin código.
tags: [sdd, progress]
topic: sdd
slug: visual-review
---

# Progreso — Revisión visual, trozo 1 (identidad)

Rama `feature/visual-review`. Modo manual. [Spec](../specs/visual-review.md) · [Plan](../plans/visual-review.md).

## Estado — 2026-12-17

- Fase actual: `tasks` corregida tras `analyze` (informe `verifications/visual-review-analyze-2026-12-17.md`, sección «Corregido»); siguiente: `analyze` del delta.
- Subagentes previstos del trozo 1: 22 esperados, 24 como máximo (7 `developer`, hasta 7 revisores, 3 del panel, 7 fases de diseño). El coordinador lo confirma con el usuario antes de `implement`.
- Spec aprobada (2026-12-16). Plan aprobado (2026-12-17) con P1 a P4 resueltas: sin logo ni llama, ADR-064 aprobado, dos grosores 600 y 800, icono ≈.
- Sin código escrito. Ninguna tarea hecha.

## Tareas

| ID | Tarea | Estado |
| --- | --- | --- |
| T001 | Paleta, letra de títulos y base global | pendiente |
| T002 | `app-icon` y `status-tag` como sello | pendiente |
| T003 | Marcas y catálogo con iconos | pendiente |
| T004 | Iconos en `filter-panel`, `own-actions`, `own-page` | pendiente |
| T010 | Iconos en `form-actions`, `form-modal`, `confirm-dialog` | pendiente |
| T005 | Pruebas e2e (identidad y contraste 3:1) | pendiente |
| T009 | Proyecto `capture` y script de capturas | pendiente |
| T006 | Capturas en gris, revisión del usuario | pendiente |
| T007 | Cierre: `npm run check` | pendiente |

Orden: T001, T002, T003, T004, T010, T005, T009, T006, T007 (T008 no existe).

## Decidido

- T3 se parte en T003, T004 y T010 por superar 12 ficheros; sin tareas en paralelo.
- Sin specs unitarios de pintado (art. 7.2); lo visible va en e2e (T005).
- La regla `::before '✓ '` se conserva para filtros, calendario y tema; solo las marcas la sustituyen por icono (supuesto S1).
- Las capturas van en un proyecto `capture` de Playwright, fuera de `check`.
- Tiers de la tabla son previsión: `rsc risk` no estaba instalado al escribirlas.

## Pendiente de confirmar

- Logo con más calidad: lo mirará el usuario (decisión diferida; no bloquea el trozo 1).
- Los grises entre veredictos y «Compra» frente al botón de marca los juzga el usuario con capturas (T006).

## Decision queue

Sin entradas abiertas.

## Archivos tocados

Ninguno todavía.
