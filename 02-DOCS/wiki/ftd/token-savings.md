---
type: ftd
title: Ahorro de tokens en el flujo
tags: [ftd, harness]
branch: feature/token-savings
---

# Ahorro de tokens en el flujo

**Intención:** que una spec completa no agote la cuota de Claude.

**Fuera:** código de la app, las skills propias `bm-*` (spec aparte) y cambios en RSC.

- [x] `/esquema` fuera del cierre de rama; solo si el usuario lo pide.
- [x] `AGENTS.md`: sesiones y modelos, skills pendientes, y qué hacer si OpenCode falla.
- [x] 26 skills apagadas con `skillOverrides` en `.claude/settings.json`.
- [x] MCP `playwright` y `chrome-devtools` retirados de `.mcp.json`.
- [x] Desinstalados ponytail, karpathy-skills y caveman.
- [x] Memoria de modelos actualizada.
- [x] Aviso de `/clear` y `/resume-session`: hook `tools/context-guard.mjs` (150 k tokens) y momentos fijos en `AGENTS.md`. Probado con un transcript real.
- [x] RSC protegido: `.rsc/.no-auto-update`, `/actualizar-rsc`, `tools/rsc-upgrade.mjs` y guarda. Probados el bloqueo sin copia, la copia y `check` sin diferencias.
- [x] Aviso de versión nueva de RSC con los pasos en orden (`tools/rsc-upgrade.mjs notice`, hook `SessionStart`).
- [x] Pirámide de tests ligera: constitución 1.4, art. 7, ADR-042 y `REVIEW.md`.
- [x] `progress/token-savings.md` con lo que `/documentar` tiene que llevar al vault.
- [x] Comprobado en una sesión nueva (2026-12-09): ninguna skill apagada aparece y arrancan `angular-cli` y `context7`. Quitado el enlace sobrante `~/.claude/skills/caveman`, de usuario.
- [ ] Medir con ccusage la próxima spec y compararla con product-edit.

Evidencia: análisis de ccusage y de las sesiones del 2026-12-07 al 2026-12-09, en `harness/decisions.md` (2026-12-09, «Ahorro de tokens en el flujo»).
