---
type: progress
title: Progreso — RSC 5.1.0 y retirada automática de angular
description: Registro de la actualización de RSC 4.2.8 a 5.1.0 y del comando prune.
tags: [sdd, progress]
topic: sdd
slug: rsc-5.1.0
---

# Progreso — RSC 5.1.0 y retirada automática de angular

Rama `feature/rsc-5.1.0`. [Spec](../specs/rsc-5.1.0.md). Riesgo tier 2 (harness).

## Estado — 2026-12-23

- Actualización hecha y comprobada. Sin commit ni PR todavía.
- No se lanza `/documentar` (decisión del usuario).

## Hecho

- `/actualizar-rsc 5.1.0`: copia en `../.rsc-backups/boostermath-4.2.8-2026-12-23T13-18-33-754Z`, actualización fijando la versión.
- `.rsc.json`: `catalogVersion` de `4.2.8` a `5.1.0` (único cambio).
- El `sync` reinstaló `angular` y el nuevo comando `prune` de `tools/rsc-upgrade.mjs` la desinstaló sola.
- `node tools/rsc-upgrade.mjs check`: sin diferencias.
- `npx @ericrisco/rsc doctor`: healthy.
- `rsc-harness.md` §5.1 y `index.md` actualizados; spec aprobada.

## Decidido

- Actualizar a la 5.1.0 fijada, no a `latest` (usuario, 2026-12-23).
- Retirar `angular` automáticamente en cada actualización (usuario, 2026-12-23).

## Pendiente de confirmar

- La 5.1.1 ya existe en npm; el aviso del hook decía 5.1.0. Queda para otra actualización.
- Avisos opcionales de `doctor` sin aplicar (emoji, bloqueo de `main`): el equipo los desarmó.

## Decision queue

Sin entradas abiertas.

## Siguiente paso

- Commit, push y PR a `develop` cuando la persona lo pida; tier 2 espera aprobación humana.
