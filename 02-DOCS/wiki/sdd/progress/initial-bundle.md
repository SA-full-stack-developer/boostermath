---
type: progress
title: Progreso — Adelgazar el paquete inicial
description: Estado de la feature initial-bundle — sesión S-A (migración bajo demanda).
tags: [sdd, progress]
topic: sdd
slug: initial-bundle
---

# Progreso — Adelgazar el paquete inicial

Rama `perf/initial-bundle`. [Spec](../specs/initial-bundle.md) · [Plan](../plans/initial-bundle.md) (`## Tasks`).

## Estado

S-A (T001 a T011) hecha y commiteada el 2026-12-23. T009 aceptada con 4,88 kB por decisión del usuario.

S-B (T012 a T029, T036 y T037) hecha y commiteada el 2026-12-23.

S-C (T030 a T035) hecha el 2026-12-23. Cierre de S-C: ver abajo.

## Reparto de sesiones

| Sesión | Tareas | Qué |
| --- | --- | --- |
| S-A | T001 a T011 | Migración de datos antiguos bajo demanda |
| S-B | T012 a T029, T036 y T037 | Inglés bajo demanda |
| S-C | T030 a T035 | Presupuesto, informe y baterías |

## Medidas (kB de 1000 bytes, sin comprimir)

| Momento | main | styles | Total |
| --- | --- | --- | --- |
| Partida (T001) | 498,09 | 6,47 | 504,56 |
| Cierre de S-A (T009) | 493,21 | 6,47 | 499,68 |

## Parada de T009

El ahorro de S-A es de 4,88 kB (504,56 a 499,68), por debajo de los 5 kB previstos (ADR-051). El usuario lo aceptó el 2026-12-23 como excepción: done-check de T009 = ahorro >= 4,88 kB aceptado por el usuario. La meta de 500 kB se cumple en S-B y S-C. Hecho y sin commit: T001 a T008 y T010 (HTML prerenderizado idéntico, 21 rutas). T011: cierre con check:fast.

## Cierre de S-B

Hecho: T012 a T029, T036 y T037 (2026-12-23). Medida de T027 (`ng build --stats-json`, sin comprimir): main 461,25 + styles 6,47 = **467,72 kB** (partida 504,56; cierre de S-A 499,68). Se aleja 14,7 kB de los ~453 estimados: el diccionario inglés sale (34,09 kB en su trozo) pero el servicio de carga, el tope de 5 s y el aviso suman. `es.json` está en `main`, `en.json` no; el trozo inglés es uno solo (34 086 B) y el de migración otro (2 144 B).

| Momento | main | styles | Total |
| --- | --- | --- | --- |
| Cierre de S-B (T027) | 461,25 | 6,47 | 467,72 |

Comprobado: HTML prerenderizado idéntico en las 21 rutas (T015 y T028; el script normaliza además `ng-c<número>`, el identificador de estilos de componente que cambia porque `app.html` cambió); hidratación en desarrollo con español e inglés guardados, sin NG05xx, y con un `<h1>` cambiado sale NG0500; `check:fast`, `ng build` de producción sin aviso `anyComponentStyle`, `check:meta`, e2e completos (1005 + 6 corregidos de `form-windows`, todos verdes) y a11y completos (736), con `--workers=3`. `check:secrets` no corre en Windows: lo cubre la CI.

Desviaciones del plan (ver «Ajustes de implementación» en ADR-074): el español lo registra `provideSpanishTranslate()` y no el constructor de `LanguageService`; la lista de `lang` de IB-4 es `en` y no `es, en`; `own-page.spec` pierde la comprobación de `language` en `hide`; el control de temporizadores compara con el número previo, no con 0; `form-windows.spec` gana una espera de `lang` tras elegir inglés (T025).

Para el usuario con la PR abierta (T021): Safari y Firefox. El reintento tras un fallo de `import()` solo está comprobado en Chromium, y también la espera del inglés al abrir.

## Cierre de S-C

Medida final (T034, `ng build` de producción): main 461,25 + styles 6,47 = **467,72 kB** (partida 504,56). `maximumWarning` del presupuesto `initial` baja de 505 a 500 kB; el build sale sin avisos. Informe: [initial-bundle-2026-12-23](../verifications/initial-bundle-2026-12-23.md).

Baterías: `check:style`, `check:layers`, `check:dup`, `check:build`, `check:unit`, `check:i18n`, `check:meta` y `check:ids` verdes; a11y 736 verdes; e2e 1011 verdes con `--workers=3`. HTML prerenderizado idéntico a la partida en 21 rutas. `check:secrets` no corre en Windows: lo cubre la CI. `check:perf` no está en las filas de S-C y no se ha ejecutado.

Corrección de T034 (como T025): la primera pasada de e2e dio 2 rojos por la misma carrera que en `form-windows.spec`: tras elegir inglés, la recarga llegaba antes de que `use()` guardara el idioma. Se añade una espera de `lang` antes de `page.reload()` en `calculator.spec.ts` (5a-11, en) y `site-panels.spec.ts` (AC13). No se cambia ninguna aserción existente.

Restos sin uso: ninguno (exportaciones, claves i18n, estilos y helpers de la rama revisados).
