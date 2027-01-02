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
- [x] Verificación (2026-12-08, antes del commit): instalación limpia, cuatro MCP en OK, `npm run check` en 0, y el comprobador de MCP falla cuando debe.
- [x] Commit y PR, pedidos por el usuario.

**Sin ejecutar:** revisión independiente.

**Cómo deshacer:** revertir el merge de la PR. No afecta a la app.

## Cierre — 2026-12-11 (OpenCode)

- **Integrada en `develop`** (PR #7). La entrada anterior describe el estado previo a la PR y se conserva.
- Documentación de cierre: `index.md` y vault ya lo reflejan en la pasada de `/documentar all`; sin cambios en spec, plan ni verificación.
