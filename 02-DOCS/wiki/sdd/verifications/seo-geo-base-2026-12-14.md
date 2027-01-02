---
type: verification
title: Verificación — SEO y GEO base — 2026-12-14
description: Puerta automática y AC1-AC22 en verde tras la revisión de cierre; queda la revisión manual en validadores públicos.
tags: [sdd, verification]
timestamp: 2026-12-14T23:00:00Z
topic: sdd
slug: seo-geo-base
source_state: 0a293b3 (clean)
---

# Verificación — SEO y GEO base — 2026-12-14

## Puerta

| Comprobación | Resultado |
| --- | --- |
| CI de la PR #61 (O1 a O11) | PASS, 12/12 con GitGuardian |
| Unitarios y `tools` (local) | 1430 y 156 |
| `check:meta` | 21 páginas |
| `check:i18n` / `check:ids` | 554 claves / 182 ids |
| `check:e2e` (local, Windows) | 357; falla `calendar.spec.ts:140`, previo en Windows y en verde en CI |
| `check:a11y` | 342/342 |
| `check:perf` | 6/6; LCP 288-364 ms, CLS 0; `initial` 471,57 kB |
| `node tools/check-release.mjs` | Sale con 1 solo por el titular (nombre y correo) |

## Criterios de aceptación

| AC | Evidencia |
| --- | --- |
| AC1-AC4, AC14, AC16 | `check-site` y sus pruebas dentro de `check:meta` |
| AC5-AC7 | `structured-data.spec.ts` y `checkStructuredData` en la puerta |
| AC8, AC9, AC13 | `seo.service.spec.ts`, `e2e/seo.spec.ts` |
| AC10, AC11, AC17 | `check-meta` y `check-meta.test.mjs` |
| AC12, AC18 | `e2e/explain.spec.ts`, `e2e/site-pages.spec.ts`, `check:i18n` |
| AC15 | `e2e/performance.perf.spec.ts` |
| AC19, AC22 | `e2e/site-pages.spec.ts` |
| AC20 | `e2e/calculator.spec.ts` |
| AC21 | `check-release.test.mjs` |

## Vuelta atrás

`git revert` de las fusiones de las PR #48 a #61, en orden inverso. No hay migración de datos ni claves nuevas de `localStorage`.

## Capas no ejecutadas

- **HERRAMIENTA-AUSENTE** — `check:secrets` en local (gitleaks sin versión para win32); lo cubre O9 en CI.
- **SUSTITUIDA** — peso de las imágenes de terceros en `check:perf`: se sustituyen por 1 px; no detecta que sean lentas.
- **NO EJECUTADA** — `npm audit`: no cambian las dependencias.
- **NO EJECUTADA** — revisión en los validadores públicos de datos estructurados (spec, «Cómo se demuestra»): la hace el usuario.

## Hallazgos descartados

Ver [revisión de cierre](../reviews/seo-geo-base.md).

## Veredicto

PASS de la puerta automática y de AC1-AC22. **La feature no queda cerrada** hasta la revisión manual del usuario en los validadores. Publicar sigue bloqueado por el nombre y el correo del titular.
