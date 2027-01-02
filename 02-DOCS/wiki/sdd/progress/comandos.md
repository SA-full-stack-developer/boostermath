---
type: progress
title: Progreso — Comandos propios
description: Registro de /estado y /nueva-tarea.
tags: [sdd, progress]
topic: sdd
slug: comandos
---

# Progreso — Comandos propios

Rama `feature/comandos`. [Spec](../specs/comandos.md) · [Revisión](../reviews/comandos.md). Sin plan ni análisis propios.

## Estado — 2026-12-10

- **Integrada en `develop`** (PR #4, merge `525d939`; actualizada en la PR #10, merge `7382a4b`).
- Revisión de cierre: dos rondas de tres revisores, sin bloqueos; aprobada con observaciones.
- `npm run check` terminó con 0 en la revisión: 21 pruebas del comprobador, 25 unitarias, 17 recorridos y 2 de accesibilidad.

## Hecho

- `/estado`: resumen de rama, cambios, PR y siguiente paso, sin modificar archivos ni ramas.
- `/nueva-tarea <nombre>`: crea la rama desde `develop` y arranca la spec; se detiene si hay cambios sin guardar, si la rama existe o si la rama creada no queda idéntica a `origin/develop`.
- Se retiró el comprobador de documentos al apagarse la sincronización de RSC (PR #10).

## Documentado — 2026-12-10 (OpenCode)

- Progreso creado: no existía. Los hechos se toman de la spec, la revisión y el historial de PR.
- `index.md` y vault actualizados con el estado integrado.

## Pendiente de confirmar

- Nada abierto en la documentación. Las observaciones de la revisión y la aprobación humana constan en la PR.

## Decision queue

Sin entradas abiertas.
