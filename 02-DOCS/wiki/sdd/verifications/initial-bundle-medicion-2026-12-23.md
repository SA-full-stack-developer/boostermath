# Medición del paquete inicial (2026-12-23)

Rama `perf/initial-bundle`. Solo medición: no se ha cambiado código de la app. Build de producción con `ng build --stats-json` en un `outputPath` aparte; análisis con un script Node sobre `browser-stats.json` (esbuild metafile). Esa comprobación vive hoy en `tools/check-bundle.mjs` (dentro de `check:build`).

## Total

| Fichero | Sin comprimir | Transferido (est.) |
| --- | --- | --- |
| `main-*.js` | 498,09 kB | 134,15 kB |
| `styles-*.css` | 6,47 kB | 1,73 kB |
| **Initial total** | **504,56 kB** | **135,88 kB** |

Meta del usuario: <= 500 kB. Faltan 4,56 kB sin comprimir. Aviso actual en `angular.json`: 505 kB.

## Desglose de `main-*.js` (bytes en salida)

| kB | Origen | Nota |
| --- | --- | --- |
| 220,7 | `@angular/core` | 143,6 `_debug_node-chunk`, 35,8 `_pending_tasks`, 13,8 event-dispatch, 10 `core`, 8,7 resource |
| 106,0 | `@angular/router` | 92,1 `_router-chunk` + 13,9 `_router_module` |
| **90,3** | `src/app/core/i18n` | **es.json 46,2 + en.json 43,0**, los dos diccionarios completos |
| 39,6 | `@angular/common` | incluye `http.mjs` 4,9 |
| 27,0 | `rxjs` | |
| 24,1 | `@ngx-translate/core` | |
| 20,7 | `src/app/core/data` | repositorio/store/filtros del catálogo (código, no datos) |
| 18,1 | `@angular/platform-browser` | |
| 12,7 | `src/app/shared/ui` | `icon.ts` 6,3 (todos los SVG), `form-modal` 4,7 |
| 11,4 | `src/app/core/migration` | `convert-legacy.ts` 7,4 + `legacy-data` 1,4 + `merge-data` 1,3 + service 1,3 |
| 8,5 + 5,3 + 3,9 + 3,5 | `shell/*` | header, nav-panel, footer, preferences |
| 5,7 | `app.ts` | |
| otros | storage 3,5, domain 3,1, tslib 2,4, services 2,3, utils 2,1, seo 1,6, routes 1,2 | |

Notas:

- El catálogo (juegos, expansiones, calendario, noticias) NO está embebido: se carga por `HttpClient` desde `data/*.json`. Por ahí no hay nada que ahorrar.
- Todas las rutas ya son `loadComponent` (lazy). La portada `home-page` es un chunk aparte (9,8 kB).
- Los estilos de componente en `main` suman unos 9,8 kB (8 componentes del shell/app, medido por regex sobre `styles:[...]`). Estimación, no exacto.
- Mitad de `core` + `router` + `common` + `rxjs` (~395 kB) es framework: no se toca sin cambiar de enfoque.

## Estilos globales (`styles-*.css`, 6,47 kB, 1,73 kB transferido)

`src/styles.scss` (310 líneas) tiene tokens, `@font-face`, reset, botones, campos, `.tab`, `.notice`, formularios, listas.
Clases globales cuyo único uso está fuera de la portada: `.back-link`, `.button--danger`, `.form-*`, `.notice`, `.page--cards`, `.product-list*`, `.short-field*`, `.tab__label--clamped`. La portada solo usa `.booster-list*`, `.button`, `.button--primary` y las del shell (`.tab*`).
Estimación: sacar lo ajeno a la portada ahorra ~1,5-2,5 kB sin comprimir (~0,5 kB transferido). No hay CSS global muerto: todo se usa en alguna página. Es poco ahorro y mueve estilos entre global y componente (riesgo de regresión visual y de `check:dup`/BEM). **No compensa solo.**

## Candidatos (orden: ahorro / riesgo)

| # | Candidato | Ahorro raw (est.) | Ahorro transf. (est.) | Riesgo | Comentario |
| --- | --- | --- | --- | --- | --- |
| 1 | Cargar `en.json` bajo demanda (`import('./en.json')` en `DictionaryLoader`; `es` queda eager) | **~43 kB** | ~9-11 kB | Bajo-medio | `getTranslation` ya devuelve un Observable, no cambia la API. Con idioma guardado `en`, hay una carga extra al arrancar: puede haber parpadeo del texto o desajuste de hidratación si el prerender es ES. Tests que importan `DICTIONARIES` y `check-i18n` leen los JSON directamente; revisar `dictionaries.ts` (tipo `Dictionary`). |
| 2 | Migración legada perezosa: `await import('./convert-legacy')` y `merge-data` dentro de `MigrationService.run()`, solo tras `_isPending()` | **~9-10 kB** | ~3 kB | Bajo | Solo se ejecuta si hay claves `boostermath.*` v1 en `localStorage`; el usuario nuevo nunca las descarga. Tests de migración: usar `await` ya existente (run es async). `LEGACY_PREFIX` se queda en `legacy-data` (startup lo usa). |
| 3 | `@defer`/lazy de lo que no pinta la portada: `nav-panel` (5,3), `preferences` (3,5), partes de `form-modal` (4,7), iconos poco usados | ~3-8 kB | ~1-2 kB | Medio | Nav y preferencias son visibles/accesibles al instante; diferir cambia el orden de foco y el LCP. Poco ahorro, riesgo de a11y. |
| 4 | Dividir `es.json` por espacio de nombres y cargar `pages` (14,5 k de texto) y `catalog` (11 k) por ruta | ~10-20 kB | ~3-5 kB | Medio-alto | Obliga a `translate.setTranslation` por ruta y a `check-i18n`/tests por fichero; las claves de `pages` solo se usan en páginas lazy. Mayor cambio de estructura. |
| 5 | Sacar CSS global ajeno a la portada a componentes/`@defer` de estilos | ~2 kB | ~0,5 kB | Medio | Ver sección de estilos. No recomendado solo. |
| 6 | Sustituir `@ngx-translate/core` (24,1) por servicio propio con signals | ~20 kB | ~6 kB | Alto | ADR de stack; reescribe pipes, `inject-texts`, tests. Fuera de alcance de un ajuste de peso. |
| 7 | Quitar `provideClientHydration`/`withViewTransitions` | <2 kB | <1 kB | Alto | Rompe SSR/prerender y la transición visual. No se hace. |

Combinación recomendada: 1 + 2 = **~52 kB menos, de 504,56 a ~452 kB**, por debajo de 500 con margen; entonces el aviso de `angular.json` puede bajar a 480-490 kB. El candidato 1 por sí solo ya cumple la meta (~461 kB).

## Imágenes / WebP

Fuera del paquete inicial (no cuentan en el presupuesto `initial`): `booster.webp` ya está en `public/`; `brand-ghost.png` es un PNG que se puede pasar a WebP/AVIF, pero afecta al peso de la página, no a los 504 kB medidos.

## Siguiente paso sugerido

Spec corta por `ftd`: candidatos 1 y 2, tests rojos primero (`DictionaryLoader` async, `MigrationService` sin cargar `convert-legacy` si no hay datos legados), medir de nuevo con el mismo script y bajar `maximumWarning`.
