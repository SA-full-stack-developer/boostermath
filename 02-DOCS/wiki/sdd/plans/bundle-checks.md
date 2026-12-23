---
type: plan
title: Plan — Comprobaciones versionadas del paquete inicial
description: Pasar a O3, a un test unitario y a un job nuevo de CI las comprobaciones de peso, de módulos y de hidratación que hoy son scripts sueltos.
tags: [sdd, plan, rendimiento]
timestamp: 2026-12-23T00:00:00Z
topic: sdd
slug: bundle-checks
status: draft
---

# Plan — Comprobaciones versionadas del paquete inicial

> Origen: [spec initial-bundle](../specs/initial-bundle.md) (IB-1, IB-2, IB-7, IB-8, IB-11) e [informe final](../verifications/initial-bundle-2026-12-23.md). Rama `chore/bundle-checks`. Cambio pequeño: sin spec propia; este plan fija los criterios.

## 0. Restricciones globales

- Sin dependencias nuevas. Node 26; funciona en Linux (CI) y Windows: rutas con `node:path` y `URL`, sin shell específico.
- §9: ficheros `kebab-case`. §10: sin comentarios, tipos inferidos, sin funciones que solo llamen a otra, sin código muerto, reutilizar antes de crear (`check:dup` cubre `src/app`; las herramientas siguen el estilo de `tools/check-release.mjs`: función pura exportada + `run()` + `import.meta.url` guard + test `node --test`).
- §12: sin `injectAsync` ni `@defer` nuevos; no se toca `src/app`. No se edita `old/`.
- Las pruebas E2E no localizan por clase (§10.11).
- CI: acciones ya fijadas por SHA, solo lectura, sin tolerar fallos; un job nuevo se añade a la matriz existente.
- Cada comprobación demuestra que puede fallar y que puede pasar (mutante en la tabla de tareas).

## 1. Contexto

Hoy las comprobaciones del paquete inicial viven en el scratchpad: la suma `main + styles` solo avisa (`maximumWarning 500kB`, `maximumError 1MB` en `angular.json`); `e2e/initial-bundle.spec.ts` ya comprueba IB-2 por frases en `main-*.js` (frágil: depende del texto) y IB-8 por peticiones; la hidratación y la estabilidad del HTML se midieron a mano con un build de desarrollo. La CI es una matriz `O1..O11`; cada entrada hace su propio `npm ci` y su propio `ng build`.

## 2. Criterios

- **BC-1.** Given un build de producción, When `main + styles` (todo el paquete `initial`) supera 500 kB (1 kB = 1000 B), Then `ng build` termina con error. Fija IB-1.
- **BC-2.** Given `angular.json`, When se lee el presupuesto `initial`, Then `maximumError` y `maximumWarning` son `500kB`; subir cualquiera falla un test de `tools`. Fija IB-11.
- **BC-3.** Given el build de producción, When se lee el mapa de entradas (`stats`) de `main-*.js`, Then contiene `src/app/core/i18n/es.json` y no contiene `en.json`, `convert-legacy`, `merge-data` ni `legacy-data` (salvo `LEGACY_PREFIX`, ver BC-4). Fija IB-2 e IB-8.
- **BC-4.** Given el mismo mapa, When `legacy-data` entra en `main` solo por `LEGACY_PREFIX`, Then la comprobación lo permite si el fichero de ese módulo no aporta más que esa constante; si el módulo no se puede separar, la lista de prohibidos se limita a `convert-legacy` y `merge-data` y se anota (decisión del developer en T001, con la medida delante).
- **BC-5.** Given el build de desarrollo prerenderizado, When se abre cada ruta prerenderizada con español guardado y con inglés guardado, Then no hay mensaje de consola ni `pageerror` con código `NG05xx` (en particular `NG0500`). Fija IB-7 (parte de hidratación).
- **BC-6.** Given un `<h1>` del HTML prerenderizado cambiado a propósito, When se abre con la misma comprobación, Then se detecta `NG0500` (el control falla donde debe).
- **BC-7.** Given una PR contra `develop`, When corre la CI, Then BC-1 y BC-3 corren dentro de O3 (sin build extra) y BC-5 y BC-6 en un job nuevo O12; `npm run check` los incluye.
- **Descartado: HTML prerenderizado estable.** Comparar «igual que antes» exige una línea base de otra rama (o de `develop` compilada aparte), o construir dos veces en el mismo job y compararlos (solo prueba determinismo, no ausencia de cambio, y duplica el coste). Ya lo cubren `check:meta` y `check:site` sobre el contenido que importa (títulos, metadatos, rutas). No se hace.

## 3. Diseño elegido

1. **BC-1 y BC-2 en `angular.json`, no en un script.** Se pone `maximumError: "500kB"` en el presupuesto `initial` de producción. El propio `ng build` falla; lo hereda cada job que compila (O3, O6, O7, O8) sin tiempo extra. Un test `node --test` (`tools/check-bundle.test.mjs`) lee `angular.json` y exige ambos valores en 500 kB.
2. **BC-3 y BC-4 con `tools/check-bundle.mjs`.** Se añade `"statsJson": true` a la configuración de producción: el mismo `ng build` escribe el mapa del bundler (esbuild metafile) y el script lo lee. Función pura `findBundleProblems({ stats })` que devuelve las entradas prohibidas presentes en la salida `main-*` y la falta de `es.json`; `run()` lo lee de `dist`. Sin segunda compilación. Se engancha al final de `check:build` (O3): `... && npm run build:site && node tools/check-bundle.mjs`. `check:fast` ya incluye `check:build`, así que cada tarea futura lo paga sin pensar.
3. **BC-5 y BC-6 con un proyecto Playwright aparte.** En producción Angular no avisa de desajustes de hidratación; hace falta el build de desarrollo. Script `check:hydration`: `ng build --configuration development --output-path dist/hydration && playwright test --config playwright.hydration.config.ts`. El fichero de configuración nuevo reutiliza `tools/preview-server.mjs`, al que se le añade un segundo argumento opcional con la carpeta (por defecto, la de hoy) y otro puerto. `e2e/hydration.hydration.spec.ts` (nombre que el `testIgnore`/`testMatch` de los otros proyectos no recoge; el developer comprueba que `e2e` y `a11y` no lo cogen) recorre las rutas de `SITE_PAGES` con `es` y con `en` guardados (clave `LANGUAGE_KEY`, como `e2e/support/visual.ts`) y falla con cualquier consola o `pageerror` `NG05\d\d`. BC-6: un test intercepta la ruta con `page.route`, cambia el texto del `<h1>` y exige que el recolector devuelva `NG0500`.
4. **CI.** Se añade `O12 Hidratación` (`check: hydration`, `prepare: npx playwright install --with-deps chromium`) a la matriz de `checks.yml` y a `CONTRIBUTING.md`. `check:release` y `check` encadenan `check:hydration` al final.

### Alternativas descartadas

- **Todo en un script que mida `dist` (suma de `main-*.js` + `styles-*.css`).** Duplica lo que Angular ya sabe medir y puede discrepar de `initial` (otros trozos iniciales, hash). El presupuesto nativo es la fuente única y se prueba solo con un build.
- **Hidratación en el job O6 (build de producción) o con frases en `main`.** En producción no sale `NG0500`; habría que detectar nodos recreados, frágil. Frases de texto (como hace hoy IB-2 en el e2e) se rompen al traducir. Se descarta; el IB-2 por frase de `e2e/initial-bundle.spec.ts` se queda, es más barato de mantener que quitarlo y mira otra cosa (lo que llega al navegador).
- **Un solo job O3 con la hidratación dentro.** Obliga a instalar Chromium en O3 y hace que `check:fast` (cada tarea) compile dos veces.

## 4. Impacto en tiempo de CI

- BC-1 a BC-4: 0 compilaciones nuevas; el script lee un JSON (unos ms). `statsJson` añade escribir un fichero.
- O12: un `npm ci`, instalar Chromium (~30 s con caché fría), un build de desarrollo (más rápido que el de producción) y 2 x N rutas ligeras en un navegador. Estimado 2-3 min de ejecución. Corre en paralelo con el resto: no alarga la PR (el límite del job sigue en 15 min); sí suma minutos de ejecución facturables (+1 job de 12). En local, `check:fast` no cambia de coste; `check` suma ese build.

## 5. Tareas

Máximo dos sesiones de `developer`.

| Id | Tarea | Cubre | Riesgo | Done-check | Mutante que debe matar |
| --- | --- | --- | --- | --- | --- |
| T001 | Medir en un build real: ruta del mapa de `statsJson`, entradas de `main` y qué trae `legacy-data` en `main`; fijar BC-4 | BC-3, BC-4 | 0 | Nota de 5 líneas en `progress/bundle-checks.md` con la ruta y la lista final de prohibidos | n/a |
| T002 | `maximumError: "500kB"` en `angular.json` + `tools/check-bundle.test.mjs` (parte de `angular.json`) | BC-1, BC-2 | 1 | `ng build` pasa a 467,72 kB; el test falla si `maximumError` vuelve a `1MB` y pasa con 500kB; prueba a mano una vez con `maximumError: "400kB"`: `ng build` sale con código distinto de 0 | `maximumError` a `1MB`; `maximumWarning` a `505kB` |
| T003 | `statsJson` en producción + `tools/check-bundle.mjs` (`findBundleProblems`, `run`) + sus tests | BC-3, BC-4 | 1 | `node --test tools/check-bundle.test.mjs` verde; `node tools/check-bundle.mjs` tras `ng build` sale 0 | (a) stats de `main` con `en.json`: falla; (b) con `convert-legacy.ts`: falla; (c) sin `es.json`: falla; (d) stats limpio: pasa; (e) fichero de stats ausente: falla con mensaje, no pasa en silencio; (f) importar `en.json` de forma estática en una línea real y ver caer `npm run check:build` (se revierte) |
| T004 | Enganchar a `check:build` y probar en Windows | BC-7 | 0 | `npm run check:build` verde en local; sale 1 con el mutante (f) | quitar el `&&` del script: el mutante (f) deja de caer |
| T005 | `preview-server.mjs` con carpeta opcional; `playwright.hydration.config.ts`; `e2e/hydration.hydration.spec.ts` con recolector y test BC-6 | BC-5, BC-6 | 1 | `npm run check:hydration` verde con es y en en todas las rutas; BC-6 detecta `NG0500` con el `<h1>` cambiado; `e2e` y `a11y` no recogen el spec nuevo (`npx playwright test --list`) | (a) recolector que ignora `pageerror`: el test BC-6 cae; (b) `<h1>` cambiado a mano en `dist/hydration`: falla el recorrido real; (c) idioma guardado no aplicado: el caso `en` no pasaría por el diccionario (se comprueba `lang="en"` en la página) |
| T006 | `check:hydration` en `check` y `check:release`; O12 en `checks.yml`; `CONTRIBUTING.md` | BC-7 | 0 | `npm run check:style` (prettier) verde; el YAML de la matriz tiene O12; PR de prueba o `act`-sin-correr: se anota «CI no ejecutada en local» y se mira el primer run | n/a |
| T007 | Retirar los scripts del scratchpad mencionados en el informe y dejar el informe apuntando a `check:bundle`/`check:hydration` | todos | 0 | `grep` del informe: referencias al scratchpad sustituidas por comandos del repo | n/a |

Sesiones: **S1** = T001 a T004 (peso y módulos, todo en O3); **S2** = T005 a T007 (hidratación y CI).

## 6. Riesgos

- `statsJson` puede cambiar el nombre o la carpeta del fichero según la versión de Angular: T001 lo mide y T003 lo falla con mensaje si no existe.
- `legacy-data` puede entrar en `main` por `LEGACY_PREFIX` (BC-4): se decide con la medida, no antes.
- Un `main` que supere 500 kB hará fallar también O6, O7 y O8, no solo O3: es el efecto buscado, pero el mensaje de Angular sale en cualquiera de ellos.
- La hidratación en desarrollo depende de que el prerender también se haga con la configuración `development` (ya lo hizo la medida manual); T005 lo comprueba antes de escribir el spec.
