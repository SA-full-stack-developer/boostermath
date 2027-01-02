---
type: progress
title: Progreso — Reglas de código
description: Registro de la comprobación automática de tipos de retorno inferidos.
tags: [sdd, progress]
topic: sdd
slug: reglas-codigo
---

# Progreso — Reglas de código

Rama `feature/reglas-codigo`. [Spec](../specs/reglas-codigo.md) · [FTD](../../ftd/reglas-codigo.md) · [Verificación](../verifications/reglas-codigo-2026-12-08.md). Sin plan ni análisis propios: el cambio empezó por el FTD y la spec se escribió después.

## Estado — 2026-12-10

- **Integrada en `develop`** (PR #8, merge `2f8287e`).
- Verificación **PASS**: AC1 a AC6.

## Hecho

- Regla de ESLint propia (`tools/eslint-inferable-return.mjs`): falla si el tipo de retorno escrito es el que TypeScript infiere sin él; lo admite si sin el tipo hay un error o el tipo cambia.
- Pruebas de aceptación y rechazo, y tres revisores independientes.
- `REVIEW.md` y `AGENTS.md` recogen la regla para agentes y revisores.

## Documentado — 2026-12-10 (OpenCode)

- Progreso creado: no existía. Los hechos se toman de la spec, la verificación y el historial de PR.
- `index.md` y vault actualizados con el estado integrado.

## Pendiente de confirmar

- Nada abierto en la documentación.

## Decision queue

Sin entradas abiertas.
