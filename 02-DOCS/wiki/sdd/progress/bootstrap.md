---
type: progress
title: Progreso — Bootstrap
description: Registro de ejecución de las tareas de bootstrap.
tags: [sdd, progress]
topic: sdd
slug: bootstrap
---

# Progreso — Bootstrap

## Estado final — 2026-12-08

- **`bootstrap` cerrado e integrado en `develop`** (PR #1, `cef104c`).
- T001–T022 completadas; T019, T020 y T021 cerradas con evidencia.
- `verify` PASS de CA-01 a CA-20 sobre `ba8ada1`; `npm run check` y `npm audit` en 0.
- T013 y T014 aprobadas por el usuario antes de integrar.
- El idioma usa una sola URL por página (ADR-029): no hay `/en/` ni `hreflang`.
- Las entradas siguientes son el registro histórico. Donde una entrada antigua diga `pending` o `falta push`, vale este estado final y las entradas de resultado/integración del final.

## T001 — 2026-12-07
- status: complete
- commit: dbf403c
- red/green: no aplica (traslado de ficheros); árbol de `old/` igual al de `origin/main` (`d30a527`)
- risk: tier 1 — 1 revisor
- review: 0 hallazgos, ronda 1
- controls: tests not run (aún sin proyecto) · build not run (aún sin proyecto) · security: sin código nuevo · traceability ✅ (CA-13)
- decision: ninguna

## T002 — 2026-12-07
- status: complete
- commit: 81456f1
- red/green: no aplica (esqueleto); `npm ci`, `check:build` y `build` → 0
- risk: tier 1 — 1 revisor
- review: 1 nit (las capas `core` y `features` se crean con su primer fichero), ronda 1
- controls: tests not run (T005 configura el runner) · build ✅ · security ✅ (`npm audit`: 0) · traceability ✅ (CA-01, CA-02, CA-16)
- decision: ninguna

## T003 — 2026-12-07
- status: complete
- red: `trailing-slash.spec.ts` falló: recibía `/en` en vez de `/en/`
- green: verde con `TrailingSlashPathLocationStrategy`
- commit: 4c770df
- risk: tier 1 — 1 revisor
- review: 2 nit (404 se prueba en T011; robustez del servidor local), ronda 1
- controls: tests ✅ · build ✅ · security ✅ (sin salida de la carpeta servida) · traceability ✅ (CA-05)
- decision: Playwright funciona en CachyOS; los dos spikes quedan resueltos

## T005 — 2026-12-07
- status: complete
- red/green: no aplica (configuración); `npm test` → 1 test verde, sin quedar a la espera; `strict_tdd: true`
- risk: tier 1 — 1 revisor (revisión conjunta con T004)
- controls: tests ✅ · build ✅ · security ✅ (sin código) · traceability ✅ (CA-12)
- decision: ninguna

## T004 — 2026-12-07
- status: complete
- commit: 7373e20
- red: en TMP, 9 importaciones prohibidas (alias, relativas, dinámicas, con `eslint-disable`) → `check:layers` falla
- green: 5 importaciones permitidas → 0; `check:style` no reacciona a un defecto solo de capas
- risk: tier 1 — 1 revisor
- review: 1 should-fix (faltaba esta entrada, corregido) y 1 nit, ronda 1
- controls: tests ✅ · build ✅ · security ✅ · traceability ✅ (CA-12)
- decision: el Markdown queda fuera de Prettier para no bloquear cambios de documentación

## T006 — 2026-12-07
- status: complete
- commit: f8412b3
- risk: tier 1, un revisor
- review: 1 nit (el cargador no protege contra un idioma desconocido) y 1 pregunta (faltaba la ruta `**`, resuelta en T009), ronda 1
- controls: tests, build, seguridad y trazabilidad correctos
- decision: ninguna

## T007 — 2026-12-07
- status: complete
- commit: f330369
- risk: tier 1, un revisor (revisión conjunta con T008)
- review: 2 nit, ronda 1. `check-i18n` no valida claves de un espacio de nombres inexistente fuera de la tubería e `.instant(`, y puede rechazar una cadena que solo parece una clave
- controls: tests, build, seguridad y trazabilidad correctos (CA-12)
- decision: los dos nit quedan anotados, sin cambio

## T008 — 2026-12-07
- status: complete
- commit: e92ffd4
- review: 1 pregunta (si el DOM del servidor admite `head.append`): no lo admite. El HTML salía sin canonical ni hreflang y la compilación no fallaba. Corregido en T009 con `appendChild`
- controls: tests, build, seguridad y trazabilidad correctos (CA-17)
- decision: ninguna

## T009 — 2026-12-07
- status: complete
- commits: 6c13114, 4ecf0e8
- red: el test entre `/nope` y `/en/nope` recibía `es` y el título español
- green: 30 tests; `/en` tiene su propia ruta `**`
- risk: tier 1, un revisor por ronda
- review: ronda 1 con 2 should-fix (metadatos obsoletos en el 404 y un test que prometía más de lo que comprobaba), ambos corregidos, y 2 nit; ronda 2 sin hallazgos
- controls: tests, build, seguridad y trazabilidad correctos (CA-03, CA-04, CA-05, CA-10)
- decision: ninguna

## T010 — 2026-12-07
- status: complete
- commit: 580834c
- red: con el título cambiado, o con el error de prerender de T008, `check:meta` falla
- green: `check:meta` termina en 0
- risk: tier 1, un revisor (revisión conjunta de T009 a T012); sin hallazgos
- controls: tests, build, seguridad y trazabilidad correctos (CA-17)

## T011 — 2026-12-07
- status: complete
- commit: 4ae48e5
- red: sin prerender, sin foco visible, con enlace que recarga, sin 404, con desbordamiento o con manifest, `check:e2e` falla
- green: 18 recorridos; 100 de 100 en cinco repeticiones (incluye accesibilidad)
- review: 2 nit (no se comprueba el destino de los `hreflang` tras cambiar de idioma, ni su ausencia en el 404), ronda 1
- controls: tests, build, seguridad y trazabilidad correctos (CA-03 a CA-07, CA-09, CA-10, CA-16)

## T012 — 2026-12-07
- status: complete
- commit: b702ad2
- red: con texto gris claro, `check:a11y` falla
- green: 2 de 2
- review: sin hallazgos, ronda 1
- controls: tests, build, seguridad y trazabilidad correctos (CA-08)

## T015 — 2026-12-07
- status: complete
- commit: 72c9545
- evidencia: en un clon limpio, los pasos del README abren la portada en los dos idiomas
- risk: tier 0, sin revisor
- controls: solo documentación; trazabilidad correcta (CA-01, CA-19, CA-20)

## T016 — 2026-12-07
- status: complete
- método: clon sin remoto en 72c9545; con cada defecto se lanzan las nueve comprobaciones. Sin defecto, las nueve pasan

| Defecto | Comprobación en rojo | Salida |
| --- | --- | --- |
| `var` sin usar en `main.ts` | O1 | `Unexpected var, use let or const instead` |
| `core` importa de `features` | O2 | `There is no policy allowing dependencies from elements of type "core" to elements of type "feature"` |
| Texto asignado a un número | O3 (y O6, O7 y O8, que necesitan compilar) | `TS2322: Type 'string' is not assignable to type 'number'` |
| Test que espera 1 igual a 2 | O4 | `1 test, 1 failed` |
| Clave solo en inglés | O5 | `es.json: missing "home.page.extra"` |
| Foco invisible | O6 | fallan los recorridos CA-07 |
| Texto gris claro | O7 | contraste inferior a `4.5:1` |
| Sin `description` | O8 (y O4, que prueba el mismo servicio) | `index.html: description is []` |
| Token ficticio en un fichero nuevo | O9 | `gitleaks found secrets or could not finish` |

- `old/` con TypeScript roto, un test que falla y una plantilla con clave desconocida: las nueve pasan y nada llega a la salida. Un secreto en `old/` sí hace fallar O9
- salida compilada: 9 ficheros; el único igual a uno de `old/` es `favicon.ico`
- capturas de ambas portadas a 360 y 1440 px, revisadas las cuatro: sin cortes ni desbordamiento
- risk: tier 0, sin revisor
- controls: trazabilidad correcta (CA-12, CA-14)

## T013 — 2026-12-07
- status: parked
- commits: 9978f19, c5b4ca8
- red/green: en clones sin remoto, con secretos ficticios, O9 falla con secretos en `src/`, `old/` o el historial y pasa sin ellos; nunca muestra el secreto
- risk: tier 2 (secretos), tres revisores por ronda
- review: ronda 1, `.gitleaks.toml` apagaba O9 (corregido); ronda 2, los tres señalan que `.gitleaksignore` aún oculta hallazgos (un bloqueante, un should-fix y uno sin calificar)
- controls: tests, build y seguridad correctos (`npm run check` y `npm audit`, en 0); trazabilidad correcta (CA-12, CA-14)

## T014 — 2026-12-07
- status: parked
- commit: 5f5ecc6
- risk: tier 2 (CI), tres revisores
- review: ronda 1, sin defectos; una pregunta (ningún test fija la matriz del flujo)
- controls: tests, build y seguridad correctos en local; ejecución en GitHub not run (T017)

## T013 (ronda 3) — 2026-12-07
- status: complete; falta la aprobación humana para integrar
- commit: 4affca5
- review: ronda 3, tres revisores, sin hallazgos
- controls: `npm run check` y `npm audit` en 0

## T017 — 2026-12-07
- status: complete
- evidence: PR #1 hacia `develop` abierta sobre `a394ef8`; O1 a O9 en verde en GitHub
- decision: sin integrar

## T018 — 2026-12-07
- status: complete
- evidence: leído por la API tras el cambio. Regla `Proteger develop` (id 28965468) activa: sin excepciones, sin borrado ni force push, PR obligatoria con 0 aprobaciones y los nueve estados con GitHub Actions como origen
- evidence: Pages publica desde `main`; secret scanning y push protection ya estaban activos
- decision: la aplicó el agente con permiso del usuario
- nota: GitHub añadió por defecto `require_extra_approval_for_unattributed_changes: true`; la PR #1 sigue integrable
- pendiente: el bloqueo real se prueba en T020

## T019 — plan inicial, 2026-12-07
- status: pending (sustituido por el resultado final)
- owner: usuario
- evidence: falta la revisión manual de teclado, foco, contraste, zoom al 200 % y lector de pantalla, con fecha y persona
- controls: no ejecutado

## T020 — plan inicial, 2026-12-07
- status: pending (sustituido por el resultado final)
- owner: usuario
- evidence: falta probar que una propuesta con un test roto no se integra y que una subida directa a `develop` se rechaza
- controls: no ejecutado; depende de T018

## T021 — plan inicial, 2026-12-07
- status: pending (sustituido por el cierre final)
- evidence: falta el cierre formal: todas las filas con evidencia, `npm run check` en 0, `verify.sh` en 0 e informe de `verify` con CA-01 a CA-20
- controls: no ejecutado; depende de T019 y T020

## Estado de rama — histórico, 2026-12-07

- HEAD local: `f12b8b7 docs: record the develop protection`.
- `origin/feature/bootstrap`: `a394ef8 docs: record the bootstrap progress`.
- La rama local va 1 commit por delante. La PR #1 apunta a `a394ef8`; `f12b8b7` está pendiente de push.

## T022 — 2026-12-07
- status: complete
- motivo: petición del usuario; ADR-029 y arts. 12.2 y 12.3 de la constitución
- red: 21 tests fallaron con el código anterior; después, el del aviso de guardado
- green: 25 tests unitarios, 17 recorridos y 2 de axe
- risk: tier 1, un revisor
- review: ronda 1, 1 should-fix (el fallo al guardar no avisaba, art. 5.7; corregido); ronda 2, pass con 1 nit abierto (`language.service.ts`: sin aviso si `localStorage` es `null`)
- controls: `npm run check` y `npm audit` en 0; trazabilidad CA-03 a CA-06 y CA-17
- decision: el parpadeo en español al recargar en inglés queda recogido en ADR-029

## T019 (resultado) — 2026-12-07
- status: complete
- owner: usuario
- evidence: el usuario confirma como correctos los cinco puntos (teclado, foco visible, contraste, zoom al 200 % y lector de pantalla) en español e inglés, sobre `67ed316` (CA-18)

## T020 (resultado) — 2026-12-07
- status: complete
- evidence: PR #2, con un test roto: `BLOCKED` con las nueve pendientes y después con O4 en fallo; cerrada sin integrar (CA-19). No se pulsó integrar: se toma el estado que declara GitHub, y la regla no admite excepciones
- evidence: subida directa de `76c8f58` a `develop` rechazada por GitHub (rule suite 5638512781: exige PR y los nueve estados); `develop` sigue en `0ee90e0` (CA-20)
- nota: las subidas las lanzó el usuario, porque el control local exige spec por rama; ramas de prueba borradas

## T021 — cierre, 2026-12-07
- status: complete
- evidence: [informe de verificación](../verifications/bootstrap-2026-12-07.md), PASS sobre `ba8ada1`
- review: tres revisores (correctness, security, tests) sobre `67ed316`, pass; después solo hay documentación
- nit: rama 301 de `preview-server.mjs` sin uso tras retirar `/en/`
- pendiente: aprobación humana de T013 y T014 antes de integrar

## Integración — 2026-12-07
- status: complete
- evidence: PR #1 integrada en `develop` (`cef104c`), con T013 y T014 aprobadas por el usuario
- nota: sustituye a los pendientes de las entradas anteriores

## Decision queue

- **cerrada por el usuario el 2026-12-07** — T013: `.gitleaksignore` no se admite. Aplicado en 4affca5.
- **cerrada por el usuario el 2026-12-07** — T013 y T014, tier 2: aprobadas al integrar la PR #1.
