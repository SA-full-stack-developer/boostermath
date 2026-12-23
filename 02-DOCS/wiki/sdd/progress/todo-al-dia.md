---
type: progress
title: Poner al día la lista de tareas
topic: sdd
slug: todo-al-dia
timestamp: 2026-12-11
---

# Poner al día la lista de tareas

Intención: que `sdd/todo.md` diga lo que está hecho de verdad. Solo documentos; no se empieza `tools`.

## Hecho (2026-12-11)

- [x] Marcadas las tareas integradas, comprobadas contra specs, PR mezcladas y código.
- [x] Anotado el motivo en lo que sigue abierto de 1.0, 1.2, 1.11, 1.13 y 1.14.
- [x] `product-copy-move` añadida al orden, tras `tools`.
- [x] `calendar-news` marcada como integrada (PR #31).

No se volvieron a ejecutar pruebas: no cambia código.

## Pendiente de decidir

- Si se descartan `injectFeatureList`, `injectFeatureForm`, `Clock`, la base común de esquemas y la redirección de arranque (§1.2).

## Cierre (2026-12-11)

- Integrada en `develop` (PR #32).
- Vault sincronizado en la pasada de `/documentar all` del 2026-12-11: `00 - Indice.md` y `TO-DO.md`.
- Sin cambios de código ni pruebas nuevas.

## Segunda pasada (2026-12-23)

Rama `docs/todo-al-dia`. Se revisaron los 85 `[ ]` de `sdd/todo.md` contra el código, las specs, los progresos y las PR mezcladas. Quedan 69 sin marcar y 20 `[x]` nuevos (16 marcados y 4 registros). Sin cambios de código ni pruebas.

| Ítem | Veredicto | Evidencia |
| --- | --- | --- |
| 0.5 Skills `add-product-feature`, `add-finding`, `price-rule-change`, `data-migration`, `add-json-catalog`, `i18n-audit`, `seo-audit`, `reuse-audit`, `pwa-release` | pendiente | no existen en `.claude/skills/`; opcionales (revisado el 2026-12-11) |
| 0.5 Agentes `angular-reviewer`, `angular-builder`, `seo-geo-reviewer`, `rules-reviewer`, `reuse-auditor`, `data-migration-reviewer`, `a11y-reviewer` | pendiente | `.claude/agents/` solo tiene los siete de RSC y `architect` |
| 0.5 Comandos `/new-feature`, `/new-shared`, `/review`, `/reuse-audit`, `/i18n-audit`, `/seo-audit`, `/data-migrate`, `/price-rule` y alias `/change` | pendiente | `.claude/commands/` no los tiene; `/review` existe como skill de RSC (`comandos.md`), sin adaptar; `/status` lo cubre `/estado` |
| 1.0 Foco tras crear o borrar desde un diálogo | hecha | `e2e/focus.spec.ts` AC1 y AC2; `i18n-a11y` (PR #44) |
| 1.1 NgRx Signals, ngx-translate, Vitest, Playwright | parcial | falta NgRx (ADR-027); PrimeNG descartado (ADR-034) |
| 1.1 Configurar PWA | pendiente | sin manifest ni service worker en `public/` ni `angular.json`; ADR-024 |
| 1.2 Schemas base, `injectFeatureList`, `injectFeatureForm`, `Clock`, guard/redirect de arranque | pendiente | `git grep` no los encuentra; nota vigente, a decidir |
| 1.4 Copiar y mover producto | hecha | `product-copy-move`, PR #42 |
| 1.10 Calculadora libre, conversor a EUR, persistencia de tipos | hecha | `features/tools/*`, `core/data/rates`; PR #36 a #41 |
| 1.13 Anuncios de carga, error y confirmación | hecha | `e2e/announce.spec.ts`; PR #46 |
| 1.13 `/i18n-audit` en CI | pendiente | el comando no existe; `check:i18n` es O5 en `checks.yml` |
| 1.14 `SeoService` con Twitter y noindex | hecha | `core/seo/seo.service.ts` (`twitter:card`, `robots noindex`) |
| 1.14 Rutas privadas con noindex y fuera del sitemap | hecha | `tools/check-site.mjs`; PR #49 |
| 1.14 `sitemap.xml` | hecha | `tools/write-sitemap.mjs`, `build:site`; PR #49 |
| 1.14 `robots.txt` | hecha | `public/robots.txt`; PR #49 |
| 1.14 JSON-LD | hecha | `core/seo/structured-data.ts`; PR #59 |
| 1.14 Sin `Product`, `Offer`, `FAQPage` | hecha | lista de tipos prohibidos en `tools/check-site.mjs`; PR #59 |
| 1.14 Presupuesto de Core Web Vitals y medición | hecha | `e2e/performance.perf.spec.ts`, límites LCP, CLS e INP; PR #60; solo local, no corre en CI |
| 1.14 `/seo-audit` en CI | pendiente | el comando no existe; `check:meta` es O8 |
| 1.14 bis Revisar los estilos finales | hecha | `visual-review`, PR #66 a #74 |
| 1.14 bis Logo y llama en vectorial | pendiente | del usuario |
| 1.15 Manifest, service worker, offline, instalar, deploy, preview | pendiente | no hay `public/manifest*`, ni `ngsw`, ni workflow de deploy; solo `checks.yml` |
| 1.15 Verificación de paridad contra `old/` | pendiente | sin informe |
| 1.16 SEO técnico en verde | hecha | `check:meta` en CI; PR #48 a #62 |
| 1.16 Aprobación de paridad | pendiente | sin aprobación explícita en docs |
| 1.16 Merge a `main` y corte | pendiente | `main` no contiene las versiones (último commit `bb3710a`) |
| Fase 2: base de datos, API, auth, sincronización, despliegue, MCP Supabase/Sentry/Semgrep, SEO editorial, matriz de intención | pendiente | backend no empezado (ADR-019 abierta) |
| Fase 2: política de bots de entrenamiento (ADR-022) | hecha | `public/robots.txt` bloquea `GPTBot`, `ClaudeBot`, `CCBot`, `Google-Extended` |
| Transversal: revisar `REVIEW.md`, constitución, lecciones | pendiente | tareas recurrentes, sin cierre de fase |
| No hacer todavía (11 líneas) | pendiente | son reglas, no tareas; no se tocan |

Registros nuevos `[x]`: paquete inicial y hidratación (PR #76), CI en cuatro trozos (PR #78), arreglo de O12 (PR #80), RSC 5.1.0 (PR #77). Notas al día en 1.0, 1.1 (CI), 1.10, 1.13, 1.14 y 1.14 quater (PR #75).

Dudas: la política de bots de la Fase 2 (hecha en `robots.txt`, pero está bajo contenido futuro); los PR exactos de 1.14 (el progreso de `seo-geo-base` da T002 y T011 y T012, no el reparto por línea).
