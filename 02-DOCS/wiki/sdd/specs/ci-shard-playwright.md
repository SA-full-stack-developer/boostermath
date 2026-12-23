---
type: spec
title: Spec — CI más rápida: Playwright en trozos y Chromium en caché
description: Partir los jobs O6 Recorridos y O7 Accesibilidad en cuatro trozos paralelos y cachear la descarga de Chromium, sin cambiar los nombres de los checks que exige la regla Proteger develop.
tags: [sdd, spec, ci]
timestamp: 2026-12-23T00:00:00Z
topic: sdd
slug: ci-shard-playwright
branch: ci/shard-playwright
status: approved
---

# Spec — CI más rápida: Playwright en trozos y Chromium en caché

> Slug: `ci-shard-playwright` · Status: aprobada por el usuario (2026-12-23) · Created: 2026-12-23
> Inherits: [constitution](../constitution.md), [spec bundle-checks](bundle-checks.md) (job O12). Diseño y tareas: [plan](../plans/ci-shard-playwright.md).
> Decisiones del usuario (2026-12-23): partir O6 y O7 en 4 trozos cada uno y cachear la descarga de Chromium; añadir O10, O11 y O12 a los checks obligatorios de `Proteger develop` (ya hecho en GitHub).

## Problem & why

Una PR contra `develop` tarda unos 14 minutos en tener todos los checks. Dos jobs lo causan: O6 Recorridos (12,9 min, 1011 pruebas, 2 workers) y O7 Accesibilidad (14 min, 736 pruebas, 2 workers). Los otros diez tardan entre 0,2 y 1,4 min. Cada integración espera esos 14 minutos y el tiempo crece con cada prueba nueva.

## Cost of not building it

Nada falla hoy. Coste: cada PR espera unos 14 minutos y el plazo sube con cada prueba nueva; el límite de 15 min de los jobs se acerca (O7 ya está en 14) y un día la CI fallará por tiempo, no por una prueba.

## The cheapest alternative

Subir el límite de los jobs y esperar, o quitar pruebas. Lo primero no acorta la espera; lo segundo pierde cobertura. Lo más barato que sí acorta es repartir las pruebas en jobs paralelos, que es esta spec (repo público: los minutos de Actions no cuestan).

## Goals

- Que la espera de una PR baje de unos 14 min a unos 6 min, con los mismos checks y las mismas pruebas.
- Que los checks que exige `Proteger develop` conserven sus nombres exactos.
- Que descargar Chromium no se repita en cada ejecución de una misma PR.

## Non-goals / out of scope

- Cambiar pruebas, su contenido o el número de workers.
- Cambiar la regla `Proteger develop` (los trozos no se añaden a ella).
- Partir O12 u otros jobs (ya son rápidos).
- Calentar la caché desde `develop` con un workflow en `push` (decisión diferida).
- Dependencias de npm nuevas; cambiar `npm run check` ni los scripts locales.
- Compartir el build entre trozos como artefacto (descartado en el plan).

## Users & context

El equipo que abre PR contra `develop` y espera sus checks; la regla de GitHub que los exige por nombre.

## What the user can do

Quien abre una PR puede ver, en unos 6 minutos, los doce checks obligatorios en verde (o en rojo si algo falla), con los mismos nombres de siempre. Puede ver además los trozos como checks informativos: «O6 Recorridos trozo 1/4» y siguientes. En local puede ejecutar un trozo con `npm run check:e2e -- --shard=1/4` (o `check:a11y`); `npm run check` sigue igual.

## What result they get

Los nombres de los doce checks obligatorios no cambian. «O6 Recorridos» y «O7 Accesibilidad» pasan a ser jobs finales que resumen sus cuatro trozos: rojos si alguno falla, se cancela o se salta; verdes solo si los cuatro pasan. Un trozo rojo enseña la prueba que falla en su registro y deja sus trazas como artefacto.

## What it must respect

- La regla `Proteger develop` exige los nombres exactos O1 a O12; no se tocan.
- Un check obligatorio que se salta cuenta como pasado en GitHub: el job final debe ejecutarse siempre y fallar si un trozo no terminó bien.
- Las mismas pruebas se ejecutan: ni una omitida ni una repetida.
- Acciones fijadas por SHA, permisos de solo lectura, sin tolerar fallos, Node 26, sin dependencias de npm nuevas.
- Reglas §9, §10 y §12 de `arquitectura.md`: sin comentarios en código, sin código muerto, sin tocar `src/app`; no se edita `old/`.

## How it proves it

- Test `node --test` del script que decide el resultado de un job final, con casos que fallan (failure, cancelled, skipped, vacío) y uno que pasa.
- Recuento local: la suma de `playwright test --list --shard=i/4` de los cuatro trozos es igual a la lista completa, para `e2e` y para `a11y`.
- En la propia PR: un commit temporal que fuerza el fallo de un trozo y otro que lo salta, para ver caer al job final y no al otro; se revierten antes de integrar. Los registros de esa ejecución quedan citados en `progress/ci-shard-playwright.md`.
- La lista de checks del primer run y la de la segunda ejecución (caché restaurada).

## Behaviour

- Main: los 4 + 4 trozos corren en paralelo, cada uno compila y ejecuta su cuarta parte; los jobs finales resumen; el resto de jobs no cambia.
- Edge: si Chromium está en caché, no se descarga; las dependencias del sistema se instalan siempre.
- Error: si un trozo falla, los otros trozos acaban igualmente (no se cancelan) y su job final falla; el otro grupo (O7 si falló O6) no se ve afectado.

## Points to clarify

- **decisión diferida** — calentar la caché de Chromium con un workflow en `push` a `develop`. Hoy una caché creada en una PR solo la ven las ejecuciones de esa PR; la primera ejecución de cada PR descargará Chromium. Se medirá y se decide después.
- **suposición tomada** — meta de unos 6 min; el criterio CI-6 fija 8 min como tope. *Base:* 12,9 min entre 4 trozos son unos 3,3 min más 1 min de compilación y 1 min de preparación. *Riesgo:* si los trozos salen desiguales, se ajusta el número de trozos.
- **suposición tomada** — cada trozo compila (`ng build`, ~1 min) en lugar de compartir un artefacto. *Base:* en paralelo no añade tiempo de pared; el artefacto sí (un job serie previo).

## Acceptance criteria

- **CI-1.** Given una PR contra `develop`, When corre la CI, Then existen los checks con los nombres exactos «O1 Estilo» … «O12 Hidratación» tal y como los exige `Proteger develop`, y «O6 Recorridos» y «O7 Accesibilidad» son jobs finales (no trozos).
- **CI-2.** Given O6 y O7, When corren, Then hay cuatro trozos por grupo, llamados «O6 Recorridos trozo N/4» y «O7 Accesibilidad trozo N/4», que ejecutan `--shard=N/4`, y la suma de pruebas de los cuatro es igual a la de la lista completa, sin repetidas (comprobado con `--list`).
- **CI-3.** Given un job final, When cualquiera de sus cuatro trozos termina en failure, cancelled o skipped, Then el job final falla; solo con los cuatro en success pasa.
- **CI-4.** Given que falla un trozo de O6, When termina la CI, Then los otros tres trozos acaban sin cancelarse y O7 y su job final no se ven afectados.
- **CI-5.** Given una segunda ejecución de una misma PR sin cambiar la versión de Playwright, When se prepara Chromium, Then la caché se restaura (el registro lo dice) y no se descarga el navegador; las dependencias del sistema se instalan igualmente.
- **CI-6.** Given una PR sin cambios de código en O6/O7, When corre la CI con caché caliente, Then el último check obligatorio termina en 8 minutos o menos desde el primero (hoy, unos 14).
- **CI-7.** Given un trozo con una prueba que falla, When termina, Then su registro muestra el nombre de la prueba y se sube su carpeta de trazas como artefacto del trozo.
- **CI-8.** Given el repositorio, When se ejecuta `npm run check`, Then los scripts `check`, `check:e2e` y `check:a11y` son los mismos de antes, y `npm run check:e2e -- --shard=1/4` ejecuta solo ese trozo.
- **CI-9.** Given `checks.yml`, When se revisa, Then todas las acciones nuevas están fijadas por SHA, los permisos siguen en `contents: read`, no hay `continue-on-error` y `package.json` no gana dependencias.
- **CI-10.** Given `CONTRIBUTING.md`, When se lee, Then explica que O6 y O7 son el resumen de cuatro trozos y cómo lanzar un trozo en local.
