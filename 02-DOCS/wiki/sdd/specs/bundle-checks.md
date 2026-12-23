---
type: spec
title: Spec — Comprobaciones versionadas del paquete inicial
description: Pasar a angular.json, a un script con tests y a un job nuevo de CI las comprobaciones de peso, de módulos y de hidratación del paquete inicial que hoy son medidas a mano.
tags: [sdd, spec, rendimiento]
timestamp: 2026-12-23T00:00:00Z
topic: sdd
slug: bundle-checks
branch: chore/bundle-checks
status: approved
---

# Spec — Comprobaciones versionadas del paquete inicial

> Slug: `bundle-checks` · Status: aprobada por el usuario (2026-12-23) · Created: 2026-12-23 (retroactiva: el código ya está hecho y revisado)
> Inherits: [constitution](../constitution.md), [spec initial-bundle](initial-bundle.md) (IB-1, IB-2, IB-7, IB-8, IB-11). Diseño y tareas: [plan](../plans/bundle-checks.md).
> Decisiones del usuario (2026-12-23): job nuevo O12 en paralelo; aviso y error del presupuesto inicial en 500 kB.

## Problem & why

Las garantías del paquete inicial (peso, qué módulos entran, hidratación sin desajuste) se midieron a mano con scripts sueltos. Hoy el presupuesto de `main + styles` solo avisa en 500 kB y falla en 1 MB, así que una entrega futura puede volver a meter el diccionario inglés o la migración sin que nada falle.

## Cost of not building it

Nada deja de funcionar hoy. Coste: el límite de 500 kB solo avisa y el error salta a 1 MB; el diccionario inglés o la migración pueden volver al paquete inicial sin que nada falle, y la hidratación solo se mira a mano.

## The cheapest alternative

Dejar los scripts del scratchpad y repetir la medición a mano en cada entrega. No es verificable por otros ni corre en la CI.

## Goals

- Que el build falle si el paquete inicial supera 500 kB.
- Que falle si entran en el paquete inicial módulos que deben cargarse bajo demanda.
- Que falle si el sitio prerenderizado produce desajuste de hidratación en español o inglés.
- Sin segunda compilación para peso y módulos; hidratación en un job paralelo.

## Non-goals / out of scope

- HTML prerenderizado estable respecto a una línea base: exige una línea base de otra rama; ya lo cubren `check:meta` y `check:site`.
- Cambios en `src/app`.
- Optimizar el peso del paquete.
- Dependencias nuevas.

## Users & context

El equipo que abre PR contra `develop` y la CI que las revisa.

## What the user can do

El equipo (quien abre una PR) puede:

- Ver fallar `ng build` si el paquete inicial pasa de 500 kB.
- Ver fallar `npm run check:build` si `main` incluye `en.json`, `convert-legacy`, `merge-data` o `legacy-data`, o no incluye `es.json`.
- Ejecutar `npm run check:hydration` y ver fallar la CI (job O12) ante cualquier desajuste de hidratación.

## What result they get

Un fallo claro y temprano, con mensaje, en el job que corresponde, y una CI verde cuando todo se respeta. `check` y `check:release` incluyen la hidratación.

## Behaviour

- Main: `ng build` de producción falla por encima de 500 kB; `check:build` falla ante módulos prohibidos; O12 falla ante desajuste de hidratación.
- Edge: si no se encuentra ninguna ruta prerenderizada o falta el fichero de estadísticas, falla con mensaje, nunca pasa en silencio.
- Error: un mensaje `NG05xx` por `console.error` o error no capturado hace fallar la prueba.

## Points to clarify

Ninguna. Decididas el 2026-12-23: job nuevo O12 en paralelo; aviso y error en 500 kB.

## What it must respect

- Sin dependencias nuevas; Node 26; funciona en Linux (CI) y Windows.
- Reglas §9, §10 y §12 de `arquitectura.md`: sin comentarios, sin código muerto, sin tocar `src/app`, ficheros `kebab-case`; no se edita `old/`.
- Pruebas E2E sin localizar por clase.
- CI con acciones fijadas por SHA, solo lectura, sin tolerar fallos.

## How it proves it

- Test `node --test` de `tools/check-bundle.test.mjs` sobre `angular.json` y sobre `findBundleProblems`, con mutantes que fallan y casos que pasan.
- `ng build` real de producción dentro de `check:build` (O3), con `statsJson`.
- Proyecto Playwright de hidratación (`check:hydration`) con control que provoca `NG0500` a propósito.
- Primer run de la CI con el job O12 (la CI no se ejecutó en local).

## Acceptance criteria

- **BC-1.** Given un build de producción, When `main + styles` (todo el paquete `initial`) supera 500 kB (1 kB = 1000 B), Then `ng build` termina con error.
- **BC-2.** Given `angular.json`, When se lee el presupuesto `initial`, Then `maximumError` y `maximumWarning` son `500kB`; subir cualquiera falla un test de `tools`.
- **BC-3.** Given el build de producción con `statsJson`, When `check-bundle` lee el mapa de entradas y calcula el paquete inicial real de `main-*` siguiendo sus imports estáticos (no solo el fichero `main`), Then contiene `src/app/core/i18n/es.json` y no contiene `en.json`, `convert-legacy`, `merge-data` ni `legacy-data`; si falta el fichero de estadísticas, falla con mensaje y no pasa en silencio.
- **BC-4.** Given que `legacy-data` no entra en `main` (`LEGACY_PREFIX` vive en su propio fichero), When se comprueba, Then los cuatro módulos quedan prohibidos sin excepción.
- **BC-5.** Given el build de desarrollo prerenderizado, When se abre cada ruta prerenderizada (leída de la salida, no de una lista fija) con español guardado y con inglés guardado, Then no hay `console.error` ni error no capturado (`pageerror`) con código `NG05xx` (en particular `NG0500`), y en el caso inglés el documento tiene `lang="en"`. Si no se encuentra ninguna ruta, la prueba falla.
- **BC-6.** Given un `<h1>` del HTML prerenderizado cambiado a propósito, When se abre con el mismo recolector, Then se detecta `NG0500` (el control falla donde debe), tanto por `console.error` como por error no capturado.
- **BC-7.** Given una PR contra `develop`, When corre la CI, Then BC-1 a BC-4 corren dentro de O3 (sin build extra) y BC-5 y BC-6 en un job nuevo O12 en paralelo; `npm run check` y `check:release` los incluyen.
