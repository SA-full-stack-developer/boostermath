---
type: verification
title: Verification — pwa-release — 2026-12-30
description: Cierre de pwa-release — puerta completa en verde; check:perf sigue en rojo y el CLS de /tools empeora a veces.
tags: [sdd, verification, pwa]
timestamp: 2026-12-30T00:00:00Z
topic: sdd
slug: pwa-release
source_state: 0f2660d (dirty)
---

# Verificación — pwa-release — 2026-12-30

`source_state`: sobre `0f2660d` hay sin commit el arreglo de `publish.yml`, su test y un cambio previo de `.claude/settings.json` (skills encendidas, ajeno a la feature). Rama 0 por detrás y 11 por delante de `origin/develop` (`0004758`) tras `git fetch`: no hubo nada que integrar.

## Arreglo del cierre

- El paso `Publish to gh-pages` copia con `tar | tar` sin `pipefail`: un fichero ilegible dejaba una publicación incompleta con código 0. Añadido `set -o pipefail`.
- Test `[pwa-release] AC14 publishes nothing when a file of the build cannot be read`: visto fallar antes del arreglo. El ayudante del test ejecuta el paso con `bash -e`, como GitHub sin `shell:`; antes añadía `pipefail` y ocultaba el fallo.

## Puerta

- `npm run check` (Node 26.15.0): PASS, once pasos. Unitarios node 258/0, Vitest 135 ficheros y 1749/0, e2e 1027, a11y 716, hidratación 45, metadatos y sitio de 19 páginas, secretos sin fugas, 182 ids, `jscpd` sin clones. Paquete inicial 493,36 kB (límite 500).
- `npm run check:traceability`: PASS (2 specs, 24 criterios; 33 heredadas sin verificar).
- `npm run check:audit`: PASS (umbral high); 1 aviso moderate en `minimatch`.
- `npm run build:site` + `node tools/check-release.mjs`: PASS; la build deja `404.html`, `.nojekyll`, `CNAME` (`boostermath.com.es`), `ngsw.json` y `ngsw-worker.js`, sin `sw.js` ni `old`.
- `npm run check:perf` (móvil): **FAIL**, 7 pasan y 5 fallan.

### `check:perf` frente a la partida (antes de la feature)

| Caso | Límite | Antes | Ahora | ¿Empeora? |
| --- | --- | --- | --- | --- |
| LCP `/juegos/pokemon/30-aniversario/` | 648 ms | 1224 | 1216 | No |
| LCP `/tools` | 544 ms | 3068 | 3112–3132 (9 cargas) | Algo: unos 50 ms (2 %) |
| CLS `/tools` al cargar | 0,1 | 0,524 | 0,524; 0,908 en 2 de 9 | **Sí, a veces** |
| CLS al escribir en la calculadora | 0,1 | 0,524 | 0,524 | No |
| Tocar un producto | 30 s | tiempo agotado | tiempo agotado | No |
| Logos en móvil pequeño | más de 0 | 0 | 0 | No |

El 0,908 aparece con el service worker (medido en T001: 1 de 6; 0 de 4 con él bloqueado). La causa no está diagnosticada.

## Done-checks

- [x] T001 — `pwa-files.test.mjs`, `pwa.spec.ts`, `home.spec.ts` y lo que cubre `check:fast`, dentro de `check`; inicial bajo el límite (489,99 kB en la tarea, puerta 496).
- [x] T002 — `fresh-data.interceptor.spec.ts` y `pwa-update.spec.ts`, en `check`.
- [x] T003 — `install.service.spec.ts`, en `check`.
- [x] T004 — `install.spec.ts`, `install.a11y.spec.ts` y `check:i18n`, en `check`.
- [x] T005 — `prepare-release` y `publish-workflow` (node), `pwa-routes.spec.ts` (e2e), `build:site`; `CONTRIBUTING.md` recoge los pasos del usuario y que esperan a la paridad.
- [ ] T006 — `check` y `check:traceability` en verde; `check:perf` no.

## Criterios de aceptación

Todos con test citado y en verde en esta ejecución.

| AC | Evidencia |
| --- | --- |
| AC1 | `tools/pwa-files.test.mjs`, `e2e/pwa.spec.ts`, `e2e/home.spec.ts` |
| AC2 | `e2e/pwa.spec.ts` |
| AC3 | `e2e/pwa.spec.ts`, `tools/pwa-files.test.mjs` |
| AC4 | `e2e/pwa.spec.ts` |
| AC5 | `e2e/pwa-update.spec.ts` |
| AC6 | `e2e/pwa-update.spec.ts` (`old/` servida en local) |
| AC7 | `e2e/pwa-update.spec.ts`, `fresh-data.interceptor.spec.ts` |
| AC8 | `e2e/install.spec.ts`, `install.a11y.spec.ts`, `install.service.spec.ts`, `app.spec.ts` |
| AC9 | `e2e/install.spec.ts`, `install.service.spec.ts` |
| AC10 | `e2e/install.spec.ts`, `install.a11y.spec.ts`, `hydration.hydration.spec.ts`, `install.service.spec.ts` |
| AC11 | `e2e/pwa-routes.spec.ts`, `tools/prepare-release.test.mjs` |
| AC12 | `tools/prepare-release.test.mjs`, `publish-workflow.test.mjs` |
| AC13 | `tools/publish-workflow.test.mjs` |
| AC14 | `tools/publish-workflow.test.mjs` |
| AC15 | `e2e/pwa.spec.ts`, `tools/pwa-files.test.mjs` |

## Plan de vuelta atrás

- Antes de integrar: descartar la rama. Ya integrada en `develop`: `git revert` del merge; no publica nada.
- Publicada y antes de integrar en `main`: devolver el origen de Pages a `main`.
- Publicada una versión posterior defectuosa: etiqueta nueva sobre el commit de `develop` de la versión buena (debe contener `publish.yml`). En la primera publicación no existe: se vuelve a `main`.
- Service worker ya instalado en navegadores: publicar sin `ngsw.json` lo desactiva (plan, R4; no probado).
- Sin migraciones de datos.

## Capas no ejecutadas

No ejecutadas hasta el corte (plan §5); no cuentan como pasadas:

- `publish.yml` en GitHub y la publicación real.
- Petición de construcción a la API de Pages con `GITHUB_TOKEN` (R1).
- Instalación en móvil real.
- Relevo de la app antigua en producción.

Además:

- Comprobación manual del usuario en local (instalar, abrir sin red, ver entrar una versión nueva): no ejecutada.

## Hallazgos descartados

- Ninguno en esta pasada.

## Veredicto: FAIL — un punto abierto

AC1 a AC15 y las comprobaciones bloqueantes pasan. Queda `check:perf`: el usuario aceptó cerrar en rojo si no empeoraba, y el CLS de `/tools` sí empeora a veces (0,524 a 0,908). Para cerrar, el usuario tiene que aceptarlo dentro de la tarea aparte de `check:perf` o pedir que se arregle antes.
