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

S-A (T001 a T011) hecha el 2026-12-23. T009 aceptada con 4,88 kB por decisión del usuario.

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
