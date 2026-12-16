---
type: verification
title: Verification — dark-theme — 2026-12-16
description: Cierre de dark-theme; puerta completa paso a paso, done-checks, criterios AC1 a AC11 y capturas.
tags: [sdd, verification]
timestamp: 2026-12-16T10:50:00Z
topic: sdd
slug: dark-theme
source_state: 763d7c8 (clean al ejecutar; después solo se añaden este registro, las capturas y el índice)
---

# Verification — dark-theme — 2026-12-16

Spec: [dark-theme](../specs/dark-theme.md). Plan: [dark-theme](../plans/dark-theme.md). Base: `origin/develop` `88dc06a` (la rama no está por detrás). Windows, Node 26.15.0.

## Puerta

`npm run check` completo: **salida 1**. Se paró en `check:e2e`; los pasos siguientes se ejecutaron sueltos.

| Paso | Resultado |
| --- | --- |
| `check:style` | pasa (BEM: 245 ficheros) |
| `check:layers` | pasa |
| `check:build` | pasa |
| `check:unit` | pasa: 1444 unitarios en 106 ficheros y 156 de `tools` |
| `check:i18n` | pasa |
| `check:e2e`, 14 workers | falla: 368 pasan, 9 fallan (8 de `findings.spec.ts` por tiempo agotado y `calendar.spec.ts:140`) |
| e2e repetidos con `--workers=4` | 376 pasan, 1 falla (`calendar.spec.ts:140`) |
| `check:a11y`, 14 workers | pasa: 358/358 |
| `check:meta` | pasa: 21 páginas |
| `check:secrets` | **no ejecutado**: `gitleaks is not pinned for win32_x64` (salida 1) |
| `check:ids` | pasa: 182 ids |
| `check:dup` | pasa: 0 clones |
| `npm audit` | 0 vulnerabilidades |

`calendar.spec.ts:140` es previo: se copió `origin/develop` `88dc06a` con `git archive`, se instaló con `npm ci`, se compiló y la prueba falla igual (esperado `2026-11-05`, recibido `2026-05-06`). La rama no toca esa prueba ni el calendario.

## Done-checks

- [x] T001 — `ng build` y `e2e/theme.spec.ts` 19/19; `check:fast` cubierto por sus pasos, todos en verde. El rojo previo consta en [progreso](../progress/dark-theme.md); no se ha repetido.
- [x] T002 — `theme.spec.ts` dentro de los 1444 unitarios; e2e 19/19; `check:i18n` pasa. Rojo: el del progreso.
- [x] T003 — `e2e/theme.a11y.spec.ts` 16/16, 10 capturas; `check:i18n` y `check:meta` pasan; ADR-063 «aprobada» en entrada e índice; línea del TO-DO marcada. Rojo: el del progreso.

## Criterios de aceptación

- [x] AC1 oscuro sin elección, con el sistema en claro — `theme.spec.ts`, «sin elección guardada…» (portada y cookies).
- [x] AC2 cambia sin recargar y conserva lo escrito — «cambia sin recargar, conserva lo escrito y se recuerda».
- [x] AC3 claro guardado sin destello oscuro — «el claro guardado se pinta antes…», con JS y CSS completo abortados.
- [x] AC4 sin destello claro — «sin elección, el oscuro se pinta antes…» y «sin JavaScript».
- [x] AC5 sin fallos de contraste — `audit()` en 5 pantallas × 2 temas.
- [x] AC6 veredicto por texto y color — «cada veredicto se distingue…», en los dos temas.
- [x] AC7 nombre en inglés — «el nombre del control está en inglés…».
- [x] AC8 teclado y foco — «se usa con teclado y el foco sigue visible».
- [x] AC9 sin guardado, cambia y avisa — «si no se puede guardar…».
- [x] AC10 cookies declara el tema — es y en.
- [x] AC11 claro igual que hoy — «los 14 colores son los de la spec», y el diff de `_tokens.scss` conserva los 14 valores de `origin/develop` como primer argumento de `light-dark()`.

## Capturas

En [dark-theme/](dark-theme/): `portada`, `expansion`, `formulario`, `herramientas` y `texto`, cada una en `-dark.png` y `-light.png`, a 360 px. Las mira el usuario. Se han abierto dos (expansión y formulario en oscuro). Observación, no criterio: a 360 px «Tema oscuro» queda en la fila de «Herramientas» y el idioma en la siguiente, no a su lado.

## Plan de vuelta atrás

- Integrada la PR: `git revert -m 1 <sha del merge>` en una rama desde `develop` y PR contra `develop`. Si se integra con squash: `git revert <sha>`.
- Sin migraciones, dependencias nuevas ni flag. La clave `boostermath.v2.theme` puede quedar en los navegadores; sin la feature nadie la lee.
- Sin integrar: cerrar la PR.

## Capas no ejecutadas

- **HERRAMIENTA-AUSENTE** — `check:secrets`: gitleaks no está fijado para win32_x64. No se ha buscado ningún secreto.
- **HERRAMIENTA-AUSENTE** — `rsc risk`: no está instalado en local.
- **No ejecutado** — `check:perf`: no forma parte de `npm run check`; el efecto del script en línea sobre el rendimiento no está medido.
- **No ejecutado** — Firefox, Safari y móvil real: Playwright solo usa Chromium.
- **NO-APLICA** — umbral de cobertura: la constitución no fija ninguno.

## Hallazgos descartados

- «Los 8 fallos de `findings.spec.ts` son de la rama»: con `--workers=4` pasan todos sobre el mismo `763d7c8`.

## Verdict: FAIL — solo por puertas sin verde en local

Los tres done-checks y los once criterios tienen evidencia. Quedan dos puntos: `check:secrets` no ejecutado (hay que verlo en verde en CI o en Linux) y `calendar.spec.ts:140`, fallo previo de `develop` en Windows. No se ha detectado ningún fallo causado por la feature.
