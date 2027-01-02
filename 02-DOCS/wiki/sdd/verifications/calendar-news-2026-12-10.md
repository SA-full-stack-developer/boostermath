---
type: verification
title: Verificación — calendar-news — 2026-12-10
description: Veredicto con evidencia de calendar-news (AC1 a AC20), revisión de cierre y plan de vuelta atrás.
tags: [sdd, verification]
timestamp: 2026-12-10T18:00:00Z
topic: sdd
slug: calendar-news
source_state: aa8fe10 (código; este registro y la documentación van en el commit siguiente)
---

# Verificación — calendar-news — 2026-12-10

[Spec](../specs/calendar-news.md) · [Plan](../plans/calendar-news.md) · [Registro](../progress/calendar-news.md)

Veredicto: **PASS**. Lista para integrar; el merge es del usuario (riesgo tier 2).

## Puerta del stack

`origin/develop` está en `5eb79d1` y no ha avanzado.

| Comprobación | Resultado en `aa8fe10` |
| --- | --- |
| `npm run check` | Termina con 0 |
| Estilo, capas, build | Pasan |
| Tests de herramientas | 80 |
| Unitarios | 720 |
| i18n | 286 claves en es y en |
| E2E | 234 |
| Accesibilidad | 57 |
| Metadatos | 12 páginas |
| Secretos | Sin fugas |
| `npm audit` | 0 vulnerabilidades |

## Done-checks de las tareas

| Tarea | Resultado | Evidencia |
| --- | --- | --- |
| T001 | PASS | Sus comprobaciones están dentro de `npm run check` |
| T002 | PASS | `news.spec` y `news.a11y` dentro de las suites completas |
| T003 | PASS | `calendar.spec`, `migration.spec` y `calendar.a11y` dentro de las suites completas |
| T004 | PASS | Tabla anterior y revisión de cierre |

## Criterios de aceptación

AC1 a AC20: cada uno tiene al menos una aserción que puede fallar, en `e2e/calendar*.ts`, `e2e/news*.ts` o `e2e/migration.spec.ts`. Lo comprobó el revisor de pruebas con mutantes sobre `4d3c421`; los huecos que halló (AC3, AC4, AC7, AC17, AC20) se cerraron en `aa8fe10`.

## Revisión de cierre

- Ronda 1, tres refutadores sobre `5eb79d1..4d3c421`: seguridad sin hallazgos; corrección y pruebas, ocho hallazgos (ningún bloqueante). Todos corregidos.
- Ronda 2, un verificador sobre `4d3c421..aa8fe10`: ocho cerrados, sin defectos nuevos.
- Panel repetido sobre `4d3c421..aa8fe10`, aprobado por el usuario para la puerta de `rsc`: tres refutadores, sin hallazgos. Las pruebas de la fecha y de medianoche pasan 200 de 200 repeticiones y fallan sin su arreglo.

## Vuelta atrás

`git revert -m 1 <sha del merge>`. Sin dependencias nuevas ni migración de datos con paso de vuelta; lo guardado en el navegador queda sin leer.

## Capas no ejecutadas

- **SUSTITUIDA** — mutantes de AC3, AC4, AC7, AC17 y AC20 en la ronda 2: se leyeron las aserciones; los mutantes solo los ejecutó quien corrigió.

## Observación no bloqueante

El texto escrito en el buscador prerenderizado antes de la hidratación se borra. Observado en el código nuevo; que ocurriera antes es una inferencia sin probar.
