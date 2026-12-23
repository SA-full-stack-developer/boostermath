# Informe final: adelgazar el paquete inicial (2026-12-23)

Rama `perf/initial-bundle`. Medida: `main-*.js` + `styles-*.css` de `ng build` de producción, en kB de 1000 bytes sin comprimir. Medición de partida: [informe](initial-bundle-medicion-2026-12-23.md).

## Antes y después

| Momento | main | styles | Total |
| --- | --- | --- | --- |
| Partida (T001) | 498,09 | 6,47 | 504,56 |
| Cierre de S-A, migración bajo demanda (T009) | 493,21 | 6,47 | 499,68 |
| Cierre de S-B, inglés bajo demanda (T027) | 461,25 | 6,47 | 467,72 |
| Final (T034) | 461,25 | 6,47 | 467,72 |

Ahorro total: 36,84 kB (7,3 %). El aviso del presupuesto `initial` de `angular.json` baja de 505 a 500 kB y el `ng build` de producción sale sin avisos. T009 se aceptó con 4,88 kB de ahorro (umbral 5) por decisión del usuario.

## Trozos aparte

| Trozo | Sin comprimir | gzip | brotli |
| --- | --- | --- | --- |
| Inglés (`en.json`, `chunk-D9M3SnR4.js`) | 34 086 B | 10 595 B | 9 026 B |
| Migración (`legacy-migrator`, `chunk-DS50q5-4.js`) | 2 144 B | 974 B | 904 B |
| Compartido con la migración (`chunk-BmxnMsWs.js`, `convert-legacy` y `merge-data`) | 6 929 B | 3 066 B | 2 856 B |

El estimador de Angular da 9,03 kB transferidos para el trozo inglés. `es.json` sigue en `main`; `en.json` y `convert-legacy.ts` no (comprobado en `browser-stats.json`).

## HTML prerenderizado

Mismas 21 rutas y mismo documento normalizado que la copia de partida tras S-A (T010), tras T015 (`SeoService`), tras S-B (T028) y en el final (T034). La comparación normaliza `ng-c<número>`, que cambia porque `app.html` cambió. Esa comparación no se versiona (descartada en el plan `bundle-checks`); lo que importa del HTML lo cubren `check:meta` y `check:site`.

## Hidratación

Ahora es `npm run check:hydration` (job O12): build de desarrollo, con español y con inglés guardados, sin `NG05xx` ni `pageerror`. Con un `<h1>` cambiado a propósito sale `NG0500` (el control falla donde debe). El peso y los módulos del paquete inicial los vigila `tools/check-bundle.mjs` (dentro de `check:build`, O3).

## Baterías finales

Ver `progress/initial-bundle.md`, «Cierre de S-C». `check:secrets` no corre en Windows: lo cubre la CI.
