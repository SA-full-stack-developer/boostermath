---
type: plan
title: Plan — CI más rápida: Playwright en trozos y Chromium en caché
description: Diseño de los cuatro trozos de O6 y O7, los jobs finales con los nombres obligatorios, la caché de Chromium y las pruebas de que la puerta puede fallar y pasar.
tags: [sdd, plan, ci]
timestamp: 2026-12-23T00:00:00Z
topic: sdd
slug: ci-shard-playwright
status: draft
---

# Plan — CI más rápida: Playwright en trozos y Chromium en caché

> Origen: [spec](../specs/ci-shard-playwright.md) (CI-1 a CI-10). Rama `ci/shard-playwright`. Máximo dos sesiones de `developer`.

## 0. Restricciones globales

- Sin dependencias de npm nuevas. Node 26; los scripts de `tools` funcionan en Linux y Windows.
- §9: ficheros `kebab-case`. §10: sin comentarios, sin código muerto, reutilizar antes de crear; las herramientas siguen el estilo de `tools/check-release.mjs` (función pura exportada, `run()`, guarda `import.meta.url`, test `node --test`).
- §12: no se toca `src/app`. No se edita `old/`.
- CI: acciones fijadas por SHA (las nuevas, `actions/cache` y `actions/upload-artifact`, con el SHA de su última versión mayor, buscado con `gh api`), `contents: read`, sin `continue-on-error`.
- Cada puerta demuestra que puede fallar y que puede pasar.
- No se cambia la regla `Proteger develop`.

## 1. Contexto

`checks.yml` es una matriz de doce entradas (`name: ${{ matrix.name }}`); cada entrada hace `npm ci`, la preparación y `npm run check:<x>`. O6 y O7 tardan 12,9 y 14 min con 2 workers; el resto, 0,2 a 1,4 min. `playwright.config.ts` ya usa `fullyParallel: true`, así que `--shard` reparte por prueba y no por fichero.

## 2. Diseño elegido

**Estructura de `checks.yml`**

- El job `check` (matriz) conserva O1 a O5, O8 a O12; se quitan sus entradas O6 y O7.
- Job `e2e` (matriz `shard: [1, 2, 3, 4]`, `fail-fast: false`, `name: O6 Recorridos trozo ${{ matrix.shard }}/4`): checkout, setup-node, `npm ci`, preparación de Chromium, `npm run check:e2e -- --shard=${{ matrix.shard }}/4`, subida de trazas si falla.
- Job `a11y`: igual con `name: O7 Accesibilidad trozo N/4` y `check:a11y`.
- Jobs finales `o6` (`name: O6 Recorridos`, `needs: [e2e]`) y `o7` (`name: O7 Accesibilidad`, `needs: [a11y]`), ambos con `if: always()`, `timeout-minutes: 2`: checkout de un solo commit y `node tools/require-success.mjs "${{ needs.e2e.result }}"` (el resultado entra por argumento, no interpolado en el shell). Si el job de la matriz falla, se cancela o se salta, `needs.<job>.result` no es `success` y el script sale 1. `if: always()` es imprescindible: un check obligatorio saltado cuenta como pasado en GitHub.
- Los trozos no se añaden a la regla; solo son informativos. Los jobs separados `e2e` y `a11y` (y no una matriz única) permiten que el resumen de uno no dependa del otro (CI-4).

**Pasar `--shard` a los scripts.** `npm run check:e2e -- --shard=1/4`: npm añade los argumentos al final del script, que acaba en `playwright test --project=e2e`, así que llegan a Playwright y no a `ng build`. No cambia `package.json`, funciona igual en local y en Windows (CI-8). Descartado: variable de entorno leída en `playwright.config.ts` (código nuevo para lo que ya hace el CLI).

**Compilar en cada trozo o compartir artefacto.** Cada trozo compila (~1 min). Descartado el artefacto: exige un job de build en serie antes de los trozos (≥1,5 min de pared, más subir y bajar `dist`) y añade `upload/download-artifact` y una dependencia más entre jobs; compilar en paralelo no suma tiempo de pared y los minutos son gratis. Se reconsidera si la compilación pasa de 3 min.

**Caché de Chromium.** `actions/cache` sobre `~/.cache/ms-playwright`, clave `playwright-${{ runner.os }}-${{ <versión de Playwright> }}` con la versión leída de `node_modules` tras `npm ci` (`npx playwright --version`, paso con `id` y salida a `$GITHUB_OUTPUT`; es la versión que decide qué navegador se descarga, más fina que el hash del `package-lock.json`, que cambia por cualquier dependencia). Después, siempre: `npx playwright install-deps chromium` (paquetes del sistema con apt, no se cachean: viven fuera de la carpeta) y `npx playwright install chromium` (no hace nada si la caché lo restauró). Sí se pueden separar: `install --with-deps` es `install-deps` más `install`. Límite honesto: una caché creada en una PR solo la leen las ejecuciones de esa PR (y la rama base si ahí se creó; este workflow solo corre en `pull_request`), así que la primera ejecución de cada PR descarga y los cuatro + cuatro trozos escriben a la vez (gana uno; sin daño). Calentarla desde `develop` queda como decisión diferida. O12 usa la misma preparación y comparte clave.

**Balance.** `fullyParallel` reparte las ~1011 y ~736 pruebas en cuartos de tamaño casi igual; el coste por prueba varía. Se mide en el primer run (columna de duración de cada trozo) y, si el más lento supera en un 50 % al más rápido, se prueba 6 trozos antes de tocar nada más.

**Resultados de un trozo fallido.** El reporter `list` ya imprime la prueba que falla en el registro del trozo; `trace: 'retain-on-failure'` escribe en `test-results/`. Un paso `if: failure()` con `actions/upload-artifact` sube `test-results/` (nombre `trazas-o6-trozo-N`, 7 días de retención, `if-no-files-found: ignore`).

**Qué no cambia.** `npm run check`, `check:e2e`, `check:a11y`, las configuraciones de Playwright y las pruebas. `CONTRIBUTING.md` documenta el cambio.

### Alternativas descartadas

- Subir el límite de 15 min o quitar pruebas: no acorta o pierde cobertura.
- Un job único con `--workers` mayor: el runner tiene 2 CPU; no escala.
- Matriz única de ocho entradas y un solo job final: un fallo de a11y haría fallar O6.
- Job final con `needs` sin `if: always()`: si un trozo falla, el final se salta y GitHub lo da por pasado.
- Cachear con `--with-deps` entero: las dependencias del sistema no están en `~/.cache`.

## 3. Impacto en tiempo y coste

Estimado por trozo: preparación 1 min (instalar, caché caliente), compilación 1 min, pruebas 3,3 min (O6) y 3,5 min (O7): unos 5,5 min en paralelo más 0,3 min del job final: unos 6 min de pared. Minutos de ejecución: de unos 28 min (O6 + O7) a unos 45 (8 trozos × ~5,5); gratis en repo público. Si el repo pasara a privado, se vuelve a valorar.

## 4. Tareas

| Id | Tarea | Cubre | Riesgo | Done-check | Mutante que debe matar |
| --- | --- | --- | --- | --- | --- |
| T001 | `tools/require-success.mjs` (función pura `isSuccess(results)` + `run()`) y su test | CI-3 | 1 | `node --test tools/require-success.test.mjs` verde; `node tools/require-success.mjs success` sale 0 | (a) `failure`, (b) `cancelled`, (c) `skipped`, (d) cadena vacía, (e) sin argumentos: todos salen 1; (f) cambiar la comparación a `!== 'failure'`: el test de `skipped` cae |
| T002 | Comprobar el reparto en local: `--list --shard=i/4` de `e2e` y `a11y`; y que `check:e2e -- --shard=1/4` ejecuta solo ese trozo | CI-2, CI-8 | 0 | Suma de los cuatro = lista completa (1011 y 736); sin ficheros comunes repetidos entre cuartos para la misma prueba; nota en `progress/ci-shard-playwright.md` | Contar con 3 de 4 trozos: la suma falla |
| T003 | `checks.yml`: quitar O6 y O7 de la matriz; añadir jobs `e2e`, `a11y`, `o6`, `o7`; caché e instalación de Chromium (también en O12); subida de trazas; buscar y fijar los SHA de `actions/cache` y `actions/upload-artifact` | CI-1, CI-2, CI-4, CI-5, CI-7, CI-9 | 1 | Prettier (`check:style`) verde con el YAML; `grep` de que los doce nombres exactos están (los cuatro de O1 a O5 y O8 a O12 en la matriz, `O6 Recorridos` y `O7 Accesibilidad` en jobs finales); ningún `continue-on-error`; permisos intactos | Quitar `if: always()` del final: la prueba de T005 (trozo saltado) lo detecta |
| T004 | `CONTRIBUTING.md`: O6 y O7 son el resumen de cuatro trozos; cómo lanzar un trozo; caché | CI-10 | 0 | `check:style` verde; el texto aparece junto a la tabla de comprobaciones | n/a |
| T005 | Probar la puerta en la PR (commits temporales que se revierten): (1) forzar `exit 1` en un paso del trozo 2 de O6; (2) poner `if: false` en el trozo 3 de O7 | CI-3, CI-4, CI-6 | 1 | (1) «O6 Recorridos trozo 2/4» y «O6 Recorridos» rojos, los otros tres trozos de O6 terminan, O7 verde; (2) «O7 Accesibilidad» rojo aunque el trozo salte (el resumen de la matriz es skipped o failure, ambos fallan); los registros se citan en `progress/ci-shard-playwright.md`; tras revertir, todo verde y el último check termina en 8 min o menos; segunda ejecución con «Cache restored» (CI-5) | Quitar `if: always()`: en (2) el final aparece skipped y el test lo delata |

Sesiones: **S1** = T001 a T004 (local y YAML); **S2** = T005 (pruebas en la PR, lectura del primer y segundo run, ajustes). T005 necesita la PR abierta: lo ejecuta el coordinador con `gh` y el `developer` aplica el commit temporal y su reversión.

## 5. Riesgos

- Regla `Proteger develop`: si por error se cambia el nombre de un job final o de uno de la matriz, la PR queda bloqueada hasta corregirlo; T003 lo comprueba con `grep`.
- Un trozo desigual alarga el total: se mide y se ajusta el número (sección de balance).
- Caché fría en cada PR nueva: la primera ejecución no gana en la descarga (la ganancia grande viene de los trozos); se vigila y se decide el calentamiento después.
- Si falla la subida de trazas, no debe tapar el fallo del trozo: el paso usa `if: failure()` y no cambia el resultado del job.
- `needs.<job>.result` de una matriz es `failure` si falla cualquier trozo y `success` solo si todos pasan; si GitHub cambiara esa semántica, T005 lo detecta antes de integrar.
