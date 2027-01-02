---
type: spec
title: Spec — Comandos propios
description: Dos comandos de Claude Code, /estado y /nueva-tarea.
tags: [sdd, spec, harness]
timestamp: 2026-12-07T22:00:00Z
topic: sdd
slug: comandos
branch: feature/sin-knowledge-sync
status: approved
approved: 2026-12-07
---

# Spec — Comandos propios

> Slug: `comandos` · Status: approved · Created: 2026-12-07 · Approved: 2026-12-07
> Inherits: [constitution](../constitution.md)
>
> Actualizada el 2026-12-08 con aprobación del usuario: al apagarse la sincronización de RSC se retira el comprobador de documentos (AC1 a AC5). Ahora `/nueva-tarea` exige que la rama nueva sea idéntica a `origin/develop`. Motivo en [Decisiones](../../harness/decisions.md).

## Problem & why

Abrir una tarea y saber cómo va el proyecto exige repetir los mismos pasos.

## Cost of not building it

Cada tarea repite los pasos a mano y puede empezar desde una versión anticuada.

## The cheapest alternative

Pedirlo por escrito cada vez. No basta: es fácil olvidar un paso.

## Goals

- Saber el estado del proyecto con `/estado`, sin cambiar archivos.
- Empezar una tarea con `/nueva-tarea <nombre>` de forma segura.
- Que la rama nueva tenga el código y los documentos de `develop`.

## Non-goals / out of scope

- `/nueva-expansion` y `/nueva-feature`.
- Vigilar la sincronización de RSC, que está apagada, o borrar `rsc/knowledge`.

## Users & context

La persona propietaria del proyecto, en Claude Code.

## What the user can do

Escribir `/estado` o `/nueva-tarea price-rule`.

## What result they get

Con `/estado`, un resumen breve: rama, cambios, PR y siguiente paso. Con `/nueva-tarea`, una rama desde `develop` y el inicio de la spec, o el motivo por el que no se ha abierto.

## What it must respect

- `main` no se toca.
- `/nueva-tarea` solo la lanza la persona; escribirla autoriza a crear esa rama, nada más.
- Sin commit, subida ni borrado.
- Sin dependencias nuevas.

## How it proves it

Ejecutando en una copia aparte los pasos de Git de `/nueva-tarea` con una rama idéntica, una con cambios y una atrasada, con `npm run check` y revisando los comandos.

## Behaviour

Si un paso de `/nueva-tarea` falla, se detiene y explica el motivo. Lo que `/estado` no puede comprobar nunca se presenta como correcto.

## Acceptance criteria

- AC1 a AC5: retirados con el comprobador de documentos.
- AC6: `/estado` no contiene pasos que cambien archivos del proyecto ni ramas.
- AC7: `/nueva-tarea` rechaza nombres que no sean minúsculas, números y guiones, y se detiene si hay cambios sin guardar, si la rama existe o si la rama creada no es idéntica a `origin/develop`.
- AC8: `npm run check` termina con 0.
- AC9: ningún comando, script ni comprobación de GitHub usa el comprobador retirado.

## Points to clarify

- **suposición tomada** Nombres de comandos en español, como se propusieron.
