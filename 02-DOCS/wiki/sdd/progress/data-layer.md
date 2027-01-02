---
type: progress
title: Progreso — Catálogo y datos del usuario
description: Registro de ejecución de las tareas de data-layer.
tags: [sdd, progress]
topic: sdd
slug: data-layer
---

# Progreso — Catálogo y datos del usuario

Rama `feature/data-layer`. [Spec](../specs/data-layer.md) · [Plan](../plans/data-layer.md) · [Análisis](../analysis/data-layer.md) (GATE: PASS) · [Verificación](../verifications/data-layer-2026-12-08.md) (PASS). Piloto automático tras la aprobación del 2026-12-08.

## T001 a T006 — 2026-12-08

- Estado: completas, lista para integrar.
- Rojo y verde: primero fallaron 8 pruebas (T001), 10 (T002) y 38 (T003 a T005); ahora pasan 277.
- Riesgo 2 por la migración: tres revisores, sin bloqueos.

## Documentación — 2026-12-08

- `/documentar data-layer` revisado: `index.md`, `arquitectura.md` (§5.2) y `decisions.md` (ADR-033) actualizados en la rama.
- Vault de Obsidian sincronizado: índice, arquitectura y decisiones.
- Integrada en `develop` vía PR #14 (commit de merge `707118c`), comprobado en la rama `feature/catalog`. `index.md` y el vault lo reflejan.

## Decidido

- El número guardado en cada favorito de la app antigua es su prioridad; se migra como `priority`. Lo descubrió la copia v17.
- Una clave por expansión: `boostermath.v2.expansion.<id>`.
- Quien guarde hallazgos debe partir de `addSeeds`; si no, uno inicial borrado podría volver. Aplica desde `findings`.

## Pendiente

- La imagen del juego apunta a `assets/juegos/pokemon.webp`, que aún no se publica; va con las imágenes.

## Decision queue

Pendiente de que el usuario la revise; no bloquea el trabajo.

- `review-after` — Riesgo 2: la integración necesita aprobación humana.
