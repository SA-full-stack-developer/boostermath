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
