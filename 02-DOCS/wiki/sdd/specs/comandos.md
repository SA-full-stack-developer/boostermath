---
type: spec
title: Spec — Comandos propios
description: Dos comandos de Claude Code, /estado y /nueva-tarea, que detectan retrocesos de la documentación.
tags: [sdd, spec, harness]
timestamp: 2026-12-07T22:00:00Z
topic: sdd
slug: comandos
branch: feature/comandos
status: approved
approved: 2026-12-07
---

# Spec — Comandos propios

> Slug: `comandos` · Status: approved · Created: 2026-12-07 · Approved: 2026-12-07
> Inherits: [constitution](../constitution.md)

## Problem & why

Abrir una tarea y saber cómo va el proyecto exige repetir los mismos pasos. Además, la sincronización de RSC devolvió 10 documentos a versiones antiguas al cambiar de rama, sin avisar del retroceso.

## Cost of not building it

Cada tarea repite los pasos a mano, y un retroceso de documentos puede llegar a `develop` sin verse.

## The cheapest alternative

Pedirlo por escrito cada vez. No basta: la comprobación de documentos se olvidaría.

## Goals

- Saber el estado del proyecto con `/estado`, sin cambiar archivos.
- Empezar una tarea con `/nueva-tarea <nombre>` de forma segura.
- Detectar los retrocesos de documentos.

## Non-goals / out of scope

- `/nueva-expansion` y `/nueva-feature`.
- Corregir RSC o apagar su sincronización.
- Reparar documentos de forma automática.
- Detectar retrocesos al volver a una rama antigua antes de que ocurran.

## Users & context

La persona propietaria del proyecto, en Claude Code.

## What the user can do

Escribir `/estado` o `/nueva-tarea price-rule`.

## What result they get

Con `/estado`, un resumen breve: rama, cambios, PR, documentos y siguiente paso. Con `/nueva-tarea`, una rama desde `develop` y el inicio de la spec, o el motivo por el que no se ha abierto.

## What it must respect

- `main` no se toca.
- `/nueva-tarea` solo la lanza la persona; escribirla autoriza a crear esa rama, nada más.
- Sin commit, subida ni borrado.
- Sin dependencias nuevas.

## How it proves it

Ejecutando el comprobador sobre el retroceso real `6ac3285` y sobre ramas sanas, con pruebas automáticas dentro de `npm run check`, y revisando los comandos.

## Behaviour

El comprobador termina con 0 si no ve problemas, con 1 si los ve y con 2 si no puede comprobarlo. Un resultado distinto de 0 nunca se presenta como correcto.

## Acceptance criteria

- AC1: en el estado de `6ac3285`, con `origin/develop` en `cef104c` como entonces, el comprobador termina con 1 y nombra los 10 documentos retrocedidos.
- AC2: en `0628682` (retroceso deshecho) y en una rama recién creada desde `develop`, termina con 0.
- AC3: una edición normal de un documento, una rama que solo va por detrás de `develop`, o un documento borrado o renombrado en un commit normal, termina con 0. Si el borrado lo hace la sincronización o está sin guardar, termina con 1 (precisado por el usuario el 2026-12-08).
- AC4: con `--new-branch`, termina con 1 si RSC volvería a subir commits antiguos, y con 0 cuando están marcados como subidos. El arreglo es local: en un clon o worktree sin él, termina con 1.
- AC5: si falta `origin/develop`, `origin/main` u `origin/rsc/knowledge`, o un argumento no es válido, termina con 2.
- AC6: `/estado` no contiene pasos que cambien archivos del proyecto ni ramas.
- AC7: `/nueva-tarea` rechaza nombres que no sean minúsculas, números y guiones, y se detiene si hay cambios sin guardar, si la rama existe o si el comprobador no termina con 0.
- AC8: `npm run check` termina con 0.

## Points to clarify

- **suposición tomada** Nombres de comandos en español, como se propusieron.
