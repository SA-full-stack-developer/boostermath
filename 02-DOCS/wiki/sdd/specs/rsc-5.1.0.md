---
type: spec
title: Spec — Actualizar RSC a 5.1.0
description: WHAT y WHY de la actualización de RSC de 4.2.8 a 5.1.0 y de la retirada automática de la skill angular.
tags: [sdd, spec, harness]
timestamp: 2026-12-23T14:00:00Z
topic: sdd
slug: rsc-5.1.0
branch: feature/rsc-5.1.0
status: approved
approved: 2026-12-23
---

# Spec — Actualizar RSC a 5.1.0

> Slug: `rsc-5.1.0` · Status: approved · Created: 2026-12-23 · Approved: 2026-12-23
> Inherits: [constitution](../constitution.md)

## Problem & why

El harness RSC instalado es la 4.2.8. Hay una versión nueva y el aviso al arrancar insiste hasta que se actualiza. Además, cada actualización reinstala la skill `angular` de RSC, que el equipo retiró porque ya usa `angular-developer`; hasta ahora había que acordarse de desinstalarla a mano.

## Cost of not building it

El aviso del hook sigue apareciendo y el harness queda por detrás del catálogo. Si alguien olvida el paso manual, `angular` vuelve a cargarse en cada sesión y compite con `angular-developer`.

## The cheapest alternative

Actualizar sin más y desinstalar `angular` a mano, como en 4.2.4 y 4.2.8. No basta: el usuario pidió el 2026-12-23 que la retirada sea automática para no depender de la memoria. Otra opción era actualizar a `latest`; se descarta, la versión se fija (rsc-harness.md §5.1).

## Goals

- El harness queda en la 5.1.0, la versión fijada, no en `latest`.
- La skill `angular` no queda instalada tras actualizar.
- Cada actualización futura retira sola las skills vetadas, sin intervención.
- Nada de lo nuestro cambia salvo `catalogVersion`.

## Non-goals / out of scope

- Actualizar a la 5.1.1, que ya existe en npm; va en una actualización aparte.
- Aplicar los avisos opcionales de `rsc doctor` (emoji, bloqueo de `main`): el equipo los desarmó.
- Lanzar `/documentar`: decisión del usuario para este cambio.
- Cambios en la app, en sus dependencias o en `old/`.

## Users & context

- **Quien mantiene el harness** (el usuario del proyecto y sus agentes): actualiza RSC con `/actualizar-rsc <versión>` y quiere que lo nuestro se conserve sin pasos manuales.

## What the user can do

- Actualizar RSC con `/actualizar-rsc <versión>` y obtener, sin más pasos, el harness nuevo sin las skills vetadas.
- Comprobar con `check` que lo nuestro no ha cambiado.

## What result they get

- `.rsc.json` registra `catalogVersion` 5.1.0 y `rsc doctor` informa `healthy: true`.
- `angular` no está instalada.
- El comando `prune` de `tools/rsc-upgrade.mjs` desinstala las skills vetadas que la actualización reinstale, y `/actualizar-rsc` lo ejecuta tras el `sync`.

## What it must respect

- La versión se fija con `npx @ericrisco/rsc@<versión>`, tras una copia reciente en `../.rsc-backups/` (hook).
- Hooks, `skillOverrides`, permisos, `optOuts`, comandos, agentes, skills externas, `AGENTS.md`, `CLAUDE.md`, `REVIEW.md` y `.mcp.json` siguen igual (`check` sin diferencias).
- No se añaden dependencias al proyecto.
- El cambio va en rama corta con PR a `develop`; riesgo tier 2 (harness).

## How it proves it

Con `node tools/rsc-upgrade.mjs check`, `npx @ericrisco/rsc doctor`, los tests de `tools/rsc-upgrade.test.mjs` y `npm test`, más la lista de skills instaladas.

## Behaviour

Al actualizar, `/actualizar-rsc` ejecuta `sync` y después `prune`: si el catálogo reinstala una skill vetada, se desinstala sin preguntar y se informa de ello. Si no hay ninguna, `prune` no hace nada.

## Acceptance criteria

- RSC-1: `.rsc.json` tiene `catalogVersion` `5.1.0` y es el único cambio de ese archivo.
- RSC-2: la skill `angular` no está en `.rsc.json` ni en `.claude/skills/`.
- RSC-3: `node tools/rsc-upgrade.mjs prune` desinstala cada skill de `BANNED_SKILLS` presente y no hace nada si no hay ninguna; sus tests lo cubren.
- RSC-4: `.claude/commands/actualizar-rsc.md` ejecuta `prune` tras el `sync`, sin preguntar.
- RSC-5: `node tools/rsc-upgrade.mjs check` contra la copia `boostermath-4.2.8-2026-12-23T13-18-33-754Z` sale sin diferencias.
- RSC-6: `npx @ericrisco/rsc doctor` informa `healthy: true`.
- RSC-7: `npm test` termina con código 0.

## Points to clarify

Sin puntos abiertos.

- **suposición tomada** Las skills vetadas son solo las de `BANNED_SKILLS` (hoy `angular`).
- **decisión diferida** Pasar a la 5.1.1.
