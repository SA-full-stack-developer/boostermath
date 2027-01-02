---
type: ftd
title: Documentar antes de la PR
tags: [ftd, harness]
branch: feature/orden-documentar
---

# Documentar antes de la PR

**Intención:** que cada tarea acabe en una sola PR y que la protección mida solo lo que cambia frente a `develop`.

**Fuera:** código de la app, desactivar protecciones y abrir `main`.

- [x] Regla nueva en `AGENTS.md`.
- [x] `/documentar` no cierra decisiones, no borra registros y copia al vault todo lo cambiado.
- [x] La protección compara con `origin/develop`.
- [x] Documentar esta tarea con el orden nuevo: OpenCode terminó bien y Claude revisó los cambios y el vault.
- [x] Commit y PR autorizados.

Decisiones: [harness](../harness/decisions.md).
