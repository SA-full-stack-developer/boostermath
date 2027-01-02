---
type: analysis
title: Análisis — Crear y editar juegos y expansiones
description: Contraste entre constitución, spec, plan y tareas de catalog-edit.
tags: [sdd, analysis]
timestamp: 2026-12-09T09:30:00Z
topic: sdd
slug: catalog-edit
---

# Análisis — Crear y editar juegos y expansiones

**GATE: PASS** — 0 CRITICAL · 0 HIGH · 0 MEDIUM · 1 LOW

[Constitución](../constitution.md) · [Spec](../specs/catalog-edit.md) · [Plan y tareas](../plans/catalog-edit.md)

| Requisito | Plan | Tareas | Estado |
| --- | --- | --- | --- |
| AC1, AC2: crear juego y expansión | §3, §4 | T002, T005, T006 | covered |
| AC3, AC8b: editar y restaurar; dirección estable | §3, §4 | T002, T006 | covered |
| AC4: errores junto al campo | §3, §5 | T004, T005 | covered |
| AC5: imagen por enlace o subida | §3, §5 | T003, T004 | covered |
| AC6, AC7, AC7b: borrar u ocultar juegos | §3, §4 | T002, T005 | covered |
| AC8, AC9: borrar y mover expansiones | §3, §4 | T002, T006 | covered |
| AC10: fallo al guardar | §3, §7 | T002, T005, T007 | covered |
| AC11–AC15: publicado, idioma, accesibilidad, catálogo y comprobaciones | §5 | T004, T007 | covered |

Trabajo fuera de la spec: ninguno. Ninguna contradicción con la constitución ni con ADR-034 a ADR-039.

- **LOW** — T005 y T006 pueden superar 12 archivos. Se revisan por separado.

El resultado se anotó en el [progreso](../progress/catalog-edit.md) al hacer el análisis. Este archivo se escribió al cierre, con el mismo contenido, porque faltaba.
