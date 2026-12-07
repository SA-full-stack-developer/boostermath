---
type: spec
title: Spec — Skills del harness
description: Sustituir la skill de Angular y añadir las de Vitest y NgRx Signals, revisadas y fijadas a una versión.
tags: [sdd, spec, harness]
timestamp: 2026-12-07T21:30:00Z
topic: sdd
slug: harness-skills
branch: feature/harness-skills
status: approved
approved: 2026-12-07
---

# Spec — Skills del harness

> Slug: `harness-skills` · Status: approved · Created: 2026-12-07 · Approved: 2026-12-07
> Inherits: [constitution](../constitution.md)

## Problem & why

La skill `angular` de RSC desaconseja Signal Forms. La constitución los exige. El agente recibe dos instrucciones opuestas antes de escribir el primer formulario. Además, faltan guías de Vitest 5 y NgRx Signals.

## Cost of not building it

El agente puede proponer formularios que incumplen la constitución, y habría que corregirlos en cada revisión.

## The cheapest alternative

Anotar en `AGENTS.md` que se ignore esa parte de la skill. No basta: la contradicción seguiría cargándose y no aportaría la guía actual.

## Goals

- Una sola guía de Angular, compatible con la constitución.
- Guías de Vitest y NgRx Signals disponibles.
- Origen y versión exactos de cada skill externa registrados.

## Non-goals / out of scope

- Añadir la librería NgRx u otra dependencia.
- Cambiar código de la app.
- Actualizar las skills de forma automática.
- Corregir el fallo de sincronización de RSC.

## Users & context

La persona propietaria del proyecto y los agentes que trabajan en Claude Code.

## What the user can do

Pedir trabajo de Angular, tests o estado y que el agente use estas guías.

## What result they get

Propuestas coherentes con la constitución, sin la contradicción sobre Signal Forms.

## What it must respect

- Constitución y `AGENTS.md` mandan sobre cualquier skill externa.
- Sin dependencias nuevas ni secretos.
- Sin scripts ni ejecutables en las skills externas.
- Solo se versiona contenido idéntico al de la versión registrada.

## How it proves it

Comparando los archivos con su origen, listando las skills y ejecutando `rsc doctor` y las nueve comprobaciones del proyecto.

## Behaviour

Al abrir una sesión, Claude Code carga `angular-developer`, `vitest` y `ngrx-signals`. La skill `angular` no aparece.

## Acceptance criteria

- AC1: `.claude/skills/` contiene las tres skills nuevas y no contiene `angular`; `.rsc.json` no declara `angular` en su lista `skills`.
- AC2: cada archivo de las tres skills es idéntico al de su repositorio en el commit registrado en [decisiones del harness](../../harness/decisions.md).
- AC3: las tres carpetas solo contienen archivos Markdown sin permiso de ejecución.
- AC4: `package.json` y `package-lock.json` no cambian respecto a `develop`.
- AC5: `rsc doctor` informa `healthy: true`.
- AC6: `npm run check` termina con código 0.
- AC7: la guía activa de Angular recomienda Signal Forms para formularios nuevos en Angular 22.

## Points to clarify

- **suposición tomada** Las skills se versionan en Git para que su contenido sea siempre el revisado.
- **decisión diferida** Cuándo añadir la librería NgRx; sigue aplazada por sus ADR.
