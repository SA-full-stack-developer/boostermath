---
type: progress
title: Progreso — seo-geo-base
description: Estado de las tareas de SEO y GEO base.
tags: [sdd, progress]
timestamp: 2026-12-14T12:00:00Z
topic: sdd
slug: seo-geo-base
---

# Progreso — seo-geo-base

- Spec aprobada por el usuario (2026-12-14): las 10 PR por tandas, parando tras cada una; `/calculadora` con calculadora y conversor.
- Plan (ADR-062), tareas y `analyze`: hechos. Hallazgos de `analyze` (A1, A2, M1-M3) corregidos: son 13 PR.
- A petición del usuario, en esta tarea no se lanza `/documentar` de OpenCode.
- T001: hecha (PR 1, rama `feature/seo-geo-base`). Controles: pruebas `check:fast` verde (1395 unitarios, 107 de `tools`), `check:ids` verde; build de `check:fast` verde; seguridad sin dependencias, secretos ni entradas nuevas (`npm audit` no ejecutado); trazabilidad AC1, AC3. Sin revisor (tier 0 previsto; `rsc risk` no ejecutado).
- Siguiente: T002 en `feature/seo-geo-base-2`.

## Pendiente del usuario

- Aprobar la imagen de compartir (tanda 1).
- Revisar los textos (tandas 2 y 3).
- Nombre y correo del titular (bloquea publicar).
- Validadores públicos (cierre).
