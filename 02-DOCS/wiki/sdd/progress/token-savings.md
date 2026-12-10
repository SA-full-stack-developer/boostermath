---
type: progress
title: Progreso — Ahorro de tokens en el flujo
description: Registro de la tarea que reduce el consumo de tokens del flujo RSC.
tags: [sdd, progress]
topic: sdd
slug: token-savings
---

# Progreso — Ahorro de tokens en el flujo

Rama `feature/token-savings`. [FTD](../../ftd/token-savings.md). Sin spec, plan ni análisis: es un cambio de harness autorizado (FTD).

## Estado — 2026-12-09

- **Lista para integrar** cuando se documente y se haga el commit.
- Cambios del harness y de la documentación. No toca el código de la app.

## Hecho

- `AGENTS.md`:
  - `/esquema` sale del cierre de rama.
  - Si OpenCode falla, se pospone la documentación.
  - Secciones nuevas «Sesiones y modelos» (con los avisos de `/clear`) y «Skills pendientes».
  - «Actualizar RSC» pasa a `/actualizar-rsc`.
- `.claude/settings.json`: 26 skills apagadas con `skillOverrides`, hook `UserPromptSubmit` de `tools/context-guard.mjs` y hook `PreToolUse` de `tools/rsc-upgrade.mjs guard`.
- `.mcp.json`: solo `angular-cli` y `context7`. `playwright` y `chrome-devtools` siguen instalados en `01-TOOLS/MCP`.
- `tools/context-guard.mjs` y `tools/rsc-upgrade.mjs`, con sus tests en `tools/*.test.mjs`.
- `.claude/commands/actualizar-rsc.md` (nuevo). Hook `SessionStart` con `tools/rsc-upgrade.mjs notice`: si hay versión nueva de RSC, enseña los pasos en orden en cada sesión.
- Pirámide de tests ligera: `sdd/constitution.md` 1.4 (art. 7), `sdd/decisions.md` (ADR-042), `REVIEW.md` y `AGENTS.md`.
- Documentos: `harness/comandos.md`, `harness/flujo-opencode-claude.md`, `harness/decisions.md` (tres entradas del 2026-12-09), `product/rsc-harness.md` (§5.1 y §8), `index.md` y `01-TOOLS/MCP/README.md`.
- Fuera del repo: desinstalados los plugins ponytail y karpathy-skills y la skill caveman. Creado `.rsc/.no-auto-update` (local).

## Para `/documentar token-savings` (OpenCode)

- Sincroniza al vault, conservando su frontmatter y sus `[[wikilinks]]`:
  - `harness/comandos.md` → `Comandos.md`: skills apagadas, MCP retirados, `/esquema` fuera del cierre y `/actualizar-rsc`.
  - `harness/flujo-opencode-claude.md` → `Flujo OpenCode - Claude Code.md`: cierre sin `/esquema` y documentación pospuesta si OpenCode falla.
  - `product/rsc-harness.md` → `RSC Harness - Analisis y uso.md`: aviso de §5.1 y nota de §8.
  - `index.md` → `00 - Indice.md`: fila de `ftd/token-savings.md` y la nota de `Guia de codigo`.
- `harness/decisions.md` no tiene espejo en el vault (pendiente de confirmar desde `orden-documentar`). No lo crees.
- No regeneres `Guia de codigo/`: `/esquema` ya no forma parte del cierre.
- `sdd/constitution.md` → `Constitucion.md`: art. 7 nuevo y fila 1.4 del historial.
- `sdd/decisions.md` → `Decisiones (ADR).md`: ADR-042.
- No toques `sdd/todo.md`: esta tarea no cambia el alcance de la app.
- En la nota del vault sobre `Guia de codigo`, añade que puede estar desfasada respecto a `src/` y que se regenera con `/esquema all` cuando el usuario lo pida.

## Decidido

- Todo lo de esta tarea está en `harness/decisions.md`, 2026-12-09: «`/esquema` sale del cierre de rama», «Ahorro de tokens en el flujo» y «Avisos de `/clear` y actualizaciones de RSC protegidas».

## Documentado — 2026-12-09 (OpenCode)

- `progress/token-savings.md` revisado y este bloque añadido.
- Índice y documentación canónica: `index.md` con la fila de `ftd/token-savings.md`, la nota de `Guia de codigo` y un punto de estado «lista para integrar»; `sdd/constitution.md` 1.4, `sdd/decisions.md` (ADR-042) y `product/rsc-harness.md` §5.1 y §8 ya estaban actualizados en la rama.
- Vault de Obsidian sincronizado conservando frontmatter y `[[wikilinks]]`:
  - `00 - Indice.md`: fila `token-savings` en «Otras features» y nota de `/esquema` solo a petición.
  - `Comandos.md`: `/esquema` fuera del cierre, skills marcadas «Apagada», fila `/actualizar-rsc`, MCP activos `angular-cli` y `context7`, `playwright` y `chrome-devtools` retirados.
  - `Flujo OpenCode - Claude Code.md`: cierre sin `/esquema` y documentación pospuesta si OpenCode falla.
  - `RSC Harness - Analisis y uso.md`: aviso de §5.1 y nota de §8.
  - `Constitucion.md`: art. 7 nuevo y fila 1.4 del historial.
  - `Decisiones (ADR).md`: ADR-042.
- `harness/decisions.md` no tiene espejo en el vault (sigue pendiente de confirmar desde `orden-documentar`); no se creó.
- No se tocó `sdd/todo.md`, `specs/`, `plans/`, `analysis/`, `old/`, código ni configuración.

## Después de documentar — 2026-12-09

- Comprobado en una sesión nueva: ninguna skill apagada aparece y arrancan `angular-cli` y `context7`. Marcado en el FTD.
- Quitado el enlace `~/.claude/skills/caveman`, que seguía cargando la skill. Fuera del repo.
- OpenCode no está disponible hasta el 2026-12-10. Este cambio no pasó por `/documentar`. Si el FTD tiene espejo en el vault, se sincroniza en una PR aparte.

## Pendiente de confirmar

- Medir con ccusage la próxima spec y compararla con product-edit.
- Spec aparte para las skills propias `bm-*`.

## Decision queue

Sin entradas abiertas.

## Cierre — 2026-12-10 (OpenCode)

- **Integrada en `develop`** (PR #22, merge `134acd0`). La entrada anterior describe el estado previo a la PR y se conserva.
- Documentación de cierre: `index.md` y vault actualizados. Sin cambios en spec, plan, análisis ni verificación.
- Los `review-after` de la cola siguen abiertos: los cierra la persona.
