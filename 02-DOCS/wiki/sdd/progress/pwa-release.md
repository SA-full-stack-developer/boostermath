# Progreso — pwa-release

## T001 (1a) — hecha, sin commit (2026-12-30)

- Paquete inicial: 483,95 kB antes del registro, 489,99 kB después (límite de la puerta: 496 kB). `preloadInitial: true` no añade enlaces hoy: el inicial es un solo `main`.
- `createPreviewServer({ root, fallback })` devuelve el servidor con `setRoot(carpeta)` para la «versión nueva» de T002; `fallback` es un nombre de fichero relativo a la raíz.
- `e2e/support/pwa.ts` importa el servidor con `import()` (Playwright no carga el `.mjs` con import estático) y `tsconfig.e2e.json` lleva `allowJs` para sus tipos (fichero no previsto en la fila).
- La red se corta cerrando el servidor y con `setOffline`; «listo sin conexión» es que todo `ngsw.json` esté en caché.
- El proyecto `perf` permite el service worker (§5 del plan); el resto lo bloquea.

### Revisión de T001

- La prueba de instalabilidad exige la URL y el contenido del manifiesto (antes pasaba sin él).
- Decisión del usuario: portadas de juegos y expansiones precargadas (grupo `covers`). La prueba sin red vacía la caché HTTP y mira `img.picture__image`, no el fondo del sobre.
- Riesgo abierto: la navegación `freshness` no tiene `timeout`; con mala cobertura espera a la red antes de usar lo guardado.

### Controles de T001

- tests: pasado. `check:fast` EXIT 0 (node 233/0, vitest 133 ficheros), `node --test tools/pwa-files.test.mjs` 7/0, e2e pwa+home 19 pasan; `check:e2e` completo 985 pasan, antes de los arreglos de la revisión.
- build: pasado. `ng build`, inicial 489,99 kB (límite 496).
- security: pasado. `check:audit` EXIT 0 (umbral high); 1 aviso moderate en `minimatch`.
- traceability: fallado. `check:traceability` sin test para AC5 a AC14 (no son de T001); AC1, AC2, AC3, AC4 y AC15 sí están citados.
- Revisión: 2 should-fix, corregidos.

### `check:perf` de partida (antes de tocar nada)

7 pasan y 5 fallan, igual que después: LCP de `/juegos/pokemon/30-aniversario/` 1224 ms (límite 648) y de `/tools` 3068 ms (544); CLS 0,524 en `/tools` (dos pruebas); tiempo agotado al tocar un producto; ningún logo pedido en móvil pequeño.

Después: los mismos 5 fallos, 1216 ms y 3092 ms. Con el service worker, la carga de `/tools` da a veces CLS 0,908 en lugar de 0,524 (1 de 6 repeticiones; 0 de 4 bloqueado). Pendiente para el cierre (T006 pide `check:perf` en verde).

## T002 (1b) — hecha, sin commit (2026-12-30)

- `freshDataInterceptor` como en §3 del plan. El plan no lo preveía: pedir con `cache: 'no-cache'` hace que Angular ignore la caché de hidratación; se activa `includeNonCacheableRequests` en `withHttpTransferCacheOptions` para que las páginas prerenderizadas no vuelvan a pedir el catálogo.
- Paquete inicial: 491,01 kB (antes 489,99).
- Relevo de la app antigua (AC6): la nueva se ve en la primera apertura. En unas 1 de 10 pruebas `ngsw-worker.js` queda en espera tras `sw.js` hasta cerrar la app y volver a abrirla; después toma el control y funciona sin conexión. Comprobarlo en el móvil al cortar.
- La «versión nueva» de las pruebas (`e2e/support/pwa-version.ts`) renombra todo el JavaScript, así que una pestaña antigua solo abre otra pantalla con su caché.
- Riesgo: los JSON de `/data` deben seguir siendo compatibles con la versión anterior de la app, porque una pestaña antigua pide los datos nuevos.

### Controles de T002

- tests: pasado. `check:fast` EXIT 0 (node 233/0, vitest 1730/0), interceptor 6/0, `check:e2e` 991 pasan, `pwa-update` repetido 20 veces 100/100; las pruebas de actualización se vieron fallar al quitar lo que protegen. La de «precio antiguo en página pública» (ya tras hidratar) falla sin navegación `freshness`, pero pasa sin el interceptor: el HTML nuevo trae los datos nuevos. El interceptor lo cubren el unitario y `/news`.
- build: pasado. `ng build`, inicial 491,01 kB (límite 500).
- security: pasado. `check:audit` EXIT 0 (umbral high); 1 aviso moderate en `minimatch`.
- traceability: fallado. `check:traceability` sin test para AC8 a AC14 (T003 a T005); AC5, AC6 y AC7 ya están citados.

## T003 (2a) — hecha, sin commit (2026-12-30)

- `InstallService` no escucha nada si la app ya está abierta en ventana propia; `install()` no hace nada sin un diálogo guardado (en `'steps'` el botón sigue).
- La prueba de que se crea en el arranque está en `src/app/app.spec.ts` (una prueba de `core/` no puede importar `app.config`: `check:layers`).
- El done-check literal pasa sus pruebas pero sale con código 1: con `--include` la cobertura global no llega al umbral. La cobertura la comprueba `check:fast`.

- Pasos solo en Safari: se excluyen DuckDuckGo (`Ddg/`, `DuckDuckGo/`, según `duckduckgo/apple-browsers`) y Yandex (`YaBrowser/`). Brave usa el mismo agente que Safari y no se distingue: ve los pasos.

### Controles de T003

- tests: pasado. `check:fast` EXIT 0 (node 233/0, vitest 1749/0), `install.service.spec.ts` 18/0; RED visto en el servicio (3 fallos) y en el arranque (1 fallo).
- build: pasado. `ng build`, inicial 491,69 kB (antes 491,01; límite 500), 20 rutas prerenderizadas.
- security: pasado. `check:audit`, 1 aviso moderate en `minimatch` (umbral high).
- traceability: fallado. `check:traceability` sin test para AC11 a AC14 (T005); AC8, AC9 y AC10 ya están citados.

## T004 (2b) — hecha (2026-12-30)

- «Instalar» (`shell/install-action`) va en el panel «Más»; los pasos (`shell/install-steps`) se abren desde la cabecera, fuera del panel, que se cierra: dentro, su Escape cerraba el panel y no la ventana. Al cerrar, el foco vuelve a «Más».
- Los pasos van con `@defer` sin `@error` (ADR-090, aprobado por el usuario): inicial 493,40 kB frente a 499,20 con import directo. Si el archivo no llega, no se abren.

- Revisión de T004: al instalar desaparecía el botón con foco y «Más» quedaba abierto; ahora cualquier pulsación cierra el panel y devuelve el foco a «Más». Se quitó `install-action.spec.ts`, que repetía el e2e (ADR-042).
- La tarea toca 13 ficheros de código y test (14 antes de quitar ese spec), más de 12.

### Controles de T004

- tests: pasado. `check:fast` EXIT 0 (node 233/0, vitest 1749/0), e2e completo 1007, a11y completo 716, `check:hydration` 45, `check:i18n` 638 claves; RED visto en el foco a 390 y 1280 px (2 fallos).
- build: pasado. `ng build`, inicial 493,36 kB (antes de T004, 491,72; límite 500).
- security: pasado. `check:audit` EXIT 0 (umbral high); 1 aviso moderate en `minimatch`.
- traceability: fallado. `check:traceability` sin test para AC11 a AC14 (T005); AC8, AC9 y AC10 citados.

## T005 (3) — hecha, sin commit (2026-12-30)

- `prepare-release` va al final de `build:site`; `publish.yml` sube la build que deja `check:release` (la última de `npm run check` sobre `dist` es `check:meta`, y lo vigila un test).
- La petición de construcción a Pages solo se hace si su origen ya es `gh-pages`; si falla, el flujo queda en rojo.
- `download-artifact` v8.0.2 fijada por SHA (`git ls-remote` del repositorio oficial).
- Los pasos de publicar y pedir la construcción se prueban en local ejecutando el script del flujo contra un repositorio temporal y un `gh` falso.

### Controles de T005

- tests: pasado. `prepare-release` y `publish-workflow` 21/0, `pwa-routes.spec.ts` 19/0, `check:fast` EXIT 0 (node 254/0, vitest 1749/0), `check:meta` EXIT 0; RED visto sin las herramientas y el flujo, sin `404.html`, con `fetch-depth: 1` y con permiso de escritura en otro flujo. e2e y a11y completos: no ejecutados.
- build: pasado. `npm run build:site` deja `404.html`, `.nojekyll` y `CNAME`; inicial 493,36 kB (límite 500). `check-release.mjs` sobre esa build: nada pendiente.
- security: pasado. `check:secrets` sin fugas; `check:audit` EXIT 0 (umbral high), 1 aviso moderate.
- traceability: pasado. `check:traceability` sin fallos (2 specs exigidas, 24 criterios; 33 heredadas sin verificar).
- no ejecutado: `publish.yml` en GitHub, `npm run check:release` completo, petición de construcción a la API de Pages, publicación real y prueba en móvil.

## Decisiones del cierre (2026-12-30)

- `check:perf` ya fallaba antes de la feature (5 de 12). El usuario decidió cerrar sin arreglarlo si no empeora y abrir una tarea aparte.
- El usuario decidió lanzar el panel de tres revisores en esta sesión, sobre toda la rama; vale como panel de cierre.

## Panel de cierre — correcciones (2026-12-30)

- e2e nuevo en `pwa.spec.ts`: fuente, logo, webp, favicon e iconos se sirven sin red.
- AC5 en `pwa-update.spec.ts` recoge además cualquier texto nuevo en `role` `status` o `alert`.
- `publish.yml`: la copia del artefacto excluye `.git`; el paso `Require develop` corta si el commit etiquetado no está en `develop` (spec AC14 y ADR-089).
- Límite: esa comprobación evita un error, no un ataque; el flujo que corre es el del commit etiquetado.

## T006 — verificación de cierre (2026-12-30)

- `publish.yml`: `set -o pipefail` en la copia a `gh-pages`, con test visto en rojo; sin commit.
- Puerta completa en verde; `check:perf` 5 de 12 como antes, pero `/tools` da CLS 0,908 en 2 de 9 cargas. Veredicto FAIL hasta que el usuario decida ([verificación](../verifications/pwa-release-2026-12-30.md)).

## Diagnóstico de `/tools` (2026-12-31)

- El CLS 0,908 es previo: 4 de 40 cargas sin la feature, 6 de 40 con ella. No se cambia código. El LCP sube 35 a 66 ms por los 9,41 kB de paquete inicial.
- Nuevo: con service worker, el INP al escribir en el producto nuevo pasa de 200 ms en 7 de 15 (0 de 15 antes; 0 de 10 bloqueándolo). Sin diagnosticar ni tocar; pendiente de decisión ([verificación](../verifications/pwa-release-2026-12-31.md)).

## INP al escribir en el producto nuevo (2026-12-31)

- Causa demostrada: no es la precarga. El render de la ventana cuesta 150 a 200 ms a 4x de CPU. En la primera visita sin caché, su trozo tardaba más que el primer pintado y ese coste quedaba fuera del INP. Con el trozo ya cargado cae dentro del clic, con o sin service worker (sin él, esperando 4 s: 176 a 224 ms; en `origin/develop`, 176 a 192 ms).
- Arreglo: `afterNextPaint` en `core/utils` abre la ventana después de pintar el clic. No se retrasa el registro: solo habría escondido el coste en la primera visita. La ventana tarda lo mismo en salir.
- Las demás ventanas diferidas tienen el mismo patrón y no se han medido ni tocado.

## Cierre de rama (2026-12-31)

- El arreglo de `afterNextPaint` quedó en el commit `ca14e23`. La rama `feature/pwa-release` va 14 commits por delante de `origin/develop` (`0004758`) y 0 por detrás.
- Las skills `performance`, `deployment` y `github-actions` se encendieron para esta tarea y quedan apagadas de nuevo.
- Tareas T001 a T005 hechas y revisadas; T006 verificada. Criterios AC1 a AC15 con test citado y en verde. Puerta `npm run check` PASS (Vitest 1751/0, e2e 1027, a11y 716, hidratación 45, 0 clones; inicial 493,36 kB).
- `check:perf`: FAIL con 7 pasan y 5 fallan; los 5 fallos son previos a la feature y están en `todo.md` como tarea aparte. Queda anotado un fallo de 208 ms de INP sin reproducir en una pasada completa de `perf`.
- Veredicto de la [tercera verificación](../verifications/pwa-release-2026-12-31-r2.md): PASS con una observación; el INP deja de ser un punto abierto.
- `arquitectura.md` §5.5 documenta la PWA y `core/install` (plan §6).
- Pendiente para el corte (no ejecutado): `publish.yml` en GitHub, publicación real, petición de construcción a la API de Pages, instalación en móvil real y relevo de la app antigua en producción; comprobación manual del usuario en local; aprobación de paridad (§1.16) antes de los pasos de publicación.
- Estado: **lista para integrar** en `develop` (sin PR todavía).

## Fallo de CI en la PR #92 (2026-12-31)

- Causa reproducida: el servidor de pruebas se caía (ENOENT) al pedir un fichero inexistente con `old/` como raíz. No se identificó la petición que lo provocó en CI.
- Arreglo: `createPreviewServer` responde 404 sin fichero de fallback. Test en `tools/pwa-files.test.mjs` (AC6).
- Controles: tests y compilación, `check:fast` PASS (tools 259, unitarios 1751) y `pwa-update.spec.ts` 5/5; seguridad, lo cubre el panel; trazabilidad, AC6. No ejecutado: `npm run check` completo.
