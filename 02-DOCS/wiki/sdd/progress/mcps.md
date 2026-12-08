---
type: progress
title: Progreso — MCPs de fase 1 y skills
tags: [sdd, progress, harness]
topic: sdd
slug: mcps
branch: feature/mcps
timestamp: 2026-12-08T00:00:00Z
---

# Progreso — MCPs de fase 1 y skills

**Objetivo:** revisar los MCPs, auditar los que faltan, instalarlos y documentarlos. Decisión: [ADR-030](../decisions.md).

**Fuera de alcance:** MCPs de fase 2 y PrimeNG.

- [x] Inventario: el proyecto no tenía ninguno.
- [x] Auditoría: firmas válidas, 0 vulnerabilidades, sin indicios maliciosos.
- [x] Instalación: `npm test --prefix 01-TOOLS/MCP` da OK en los cuatro, y cada uno respondió a una llamada real.
- [x] Documentación en el repositorio y en Obsidian.
- [x] Recordatorio de los MCP futuros en `AGENTS.md` y en el TO-DO.
- [x] Siete skills valoradas; instaladas `codebase-design` y `web-design-guidelines` ([decisión](../../harness/decisions.md)).
- [ ] Aprobar los servidores en Claude Code: lo hace el usuario al reiniciar.
- [ ] Commit y PR, cuando el usuario lo pida.
