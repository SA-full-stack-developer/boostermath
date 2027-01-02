---
type: worklog
title: Base Angular de BoosterMath, tareas T001 a T016
description: Portada en dos idiomas y nueve comprobaciones, en local, sin subir.
timestamp: 2026-12-07T16:05:00Z
topic: sdd
status: unprocessed
sources: []
---

## What we did

- Portada y página 404 en español e inglés, con metadatos.
- Nueve comprobaciones, locales y en GitHub Actions.
- README, CONTRIBUTING y comandos en AGENTS.

## Why

Las decisiones están en `02-DOCS/wiki/sdd/decisions.md` (ADR-024 a ADR-027). En esta sesión se añade una: O9 ignora `.gitleaks.toml` y rechaza `.gitleaksignore`, para que una propuesta no pueda apagarla.

## Files touched

- `src/app/`, `e2e/`, `tools/`, `.github/workflows/checks.yml`, `README.md`, `CONTRIBUTING.md`, `AGENTS.md`

## Outcome

Parcial. `npm run check` pasa en local. En GitHub no se ha ejecutado nada todavía. Evidencia en `02-DOCS/wiki/sdd/progress/bootstrap.md`.

## Open questions / next

- T017: abrir la propuesta hacia `develop`, con permiso.
- T018 y T019, a cargo del usuario.
