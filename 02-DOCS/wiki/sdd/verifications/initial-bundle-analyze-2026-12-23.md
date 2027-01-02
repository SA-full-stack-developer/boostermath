---
type: analysis
title: Analyze (ronda 1) — initial-bundle
description: Lectura cruzada de spec, plan y tareas de initial-bundle contra la constitución y el código real. Veredicto BLOCKED por cuatro hallazgos altos de done-checks y de orden de tareas.
tags: [sdd, analyze, rendimiento]
timestamp: 2026-12-23T00:00:00Z
topic: sdd
slug: initial-bundle
---

# Analyze, ronda 1 — initial-bundle

Entradas: [spec](../specs/initial-bundle.md), [plan y tareas T001-T035](../plans/initial-bundle.md), [ADR-074](../decisions.md), [medición](initial-bundle-medicion-2026-12-23.md), constitución, `arquitectura.md` §9-§12 y el código de la rama `perf/initial-bundle`. Solo lectura: no se ha tocado ni spec, ni plan, ni código.

**GATE: BLOCKED** — 4 HIGH, 6 MEDIUM, 6 LOW, 0 CRITICAL.

No hay violación de la constitución ni de §9-§12 en el diseño. Los bloqueos son de las tareas: comandos que no se pueden ejecutar, comprobaciones que no pueden pasar y un orden que no compila. Se arreglan en `tasks` (y una línea en `plan`).

## Mapa de cobertura

| Criterio | Plan | Tareas | Estado |
| --- | --- | --- | --- |
| IB-1 | §5.1 | T001, T002, T009, T027, T031, T034, T035 | covered |
| IB-2 | §2.2, §5.1 | T003, T017, T024, T027, T029 | covered (ver M-6) |
| IB-3 | §5.1 | T017, T024 | covered |
| IB-4 | §2.4 | T022, T023 | AMBIGUOUS (M-1: el rojo de T022 no se puede demostrar) |
| IB-5 | §2.2, §3 | T012-T017, T024, T025 | covered, con orden roto (H-3) |
| IB-6 | §2.3, §4.2 | T016, T018-T021 | covered; M-4 (duplica nivel) |
| IB-7 | §5.2 | T002, T010, T014, T015, T023, T024, T028, T034 | AMBIGUOUS (M-2: hidratación solo se ve en desarrollo) |
| IB-8 | §2.1 | T003-T009, T011 | covered, done-check roto (H-2) |
| IB-9 | §5.1 | T006-T008, T011 | covered |
| IB-10 | §2.1 | T004, T005, T007, T008, T011 | covered |
| IB-11 | §6 S-C | T002, T030, T031 | covered |
| IB-12 | §6 S-C | T001, T009, T027, T032, T033 | covered |
| IB-13 | §5.1 | T011, T019, T026, T033 | covered |
| IB-14 | §5.1 | T020, T025, T034, T035 | covered |

Sin GAP de criterio y sin tarea huérfana de criterio. Dos puntos menores de trazabilidad: la «referencia visual» de la spec («What result they get», último punto) no tiene criterio ni tarea (L-3), y la medida de LCP de T032 no la pide la spec (L-4).

Sin dependencias circulares: el grafo T001→…→T035 es una cadena con dos ramas (T020/T021 y T022/T023) que vuelven a juntarse en T024.

## Hallazgos

| # | Sev. | Tipo | Dónde | Conflicto | Resolver en |
| --- | --- | --- | --- | --- | --- |
| H-1 | HIGH | Done-check no ejecutable | plan líneas 310, 313, 314, 324-330 (T004, T007, T008, T013-T019) | Usan `npx vitest run <fichero>`. El repo no tiene `vitest.config`, el runner es `@angular/build:unit-test` (`angular.json`, target `test`) y `progress/visual-review-text.md:78` ya anotó que `npx vitest run <fichero>` no resuelve los alias `@core/*` ni `@testing/*`. Con `TestBed` (casi todas estas specs) tampoco hay entorno. Esas diez filas no se pueden poner en rojo ni en verde como están escritas. | tasks: cambiar por `npx ng test --watch=false --no-coverage --include='<spec>'` (precedente: `plans/product-copy-move.md:229`). Con `--no-coverage` porque `angular.json` activa umbrales por fichero. |
| H-2 | HIGH | Done-check que no puede pasar | plan línea 312 (T006); se repite en T011 (línea 317) | `git grep -n -e "from '.*legacy-data'" -- src/app ':!src/app/core/migration'` debe salir con 1. `src/app/core/data/backup/backup-read.ts:5` tiene `import { Legacy } from '@core/migration/legacy-data'` (importación de tipo, fuera de `core/migration`), así que sale con 0 para siempre. T006 tampoco menciona ese fichero. | tasks: buscar solo el prefijo (`-e "LEGACY_PREFIX.*legacy-data"`) o excluir `backup-read.ts` de forma explícita y razonada. |
| H-3 | HIGH | Orden de tareas | plan líneas 323-324 (T012, T013); plan §6 S-B paso 1 (línea 233) | T012 hace que `translateKey`, `pageLinks` y `footerGroups` reciban el diccionario y obliga a cambiar los nueve ficheros que los llaman (`finding-summary`, `product-back`, `product-edit-form`, `product-item`, `product-transfer-form`, `announcer`, `field-error`, `site-header`, `inject-translate`, más `site-footer`). Hoy esos ficheros solo tienen la señal `language`. El diccionario (`LanguageService.dictionary`) no existe hasta T013. T012 no compila ni pasa `check:fast` sin adelantar T013 o sin código provisional (que luego sería código muerto, contra §10.10). El plan §6 sí pone la señal única primero. Además cada llamador cambia dos líneas (inyección y llamada), no una (§1, línea 61). | tasks: invertir T012 y T013, o fundir `dictionary` (aún con el inglés estático) dentro de T012. Corregir la frase de §1. |
| H-4 | HIGH | Done-check que no puede pasar | plan línea 325 (T014) | `git grep ... "DICTIONARIES" -- src/app ':!*.spec.ts' ':!src/app/testing' ':!src/app/core/i18n'` debe salir con 1, pero `src/app/core/seo/seo.service.ts:46` (`DICTIONARIES[page.language].common`) lo cambia T015, que va después. Sale con 0 en T014. | tasks: excluir `src/app/core/seo/seo.service.ts` en T014 o mover la comprobación a T015/T017. |
| M-1 | MEDIUM | Prueba que no puede ponerse en rojo | plan líneas 333-334 (T022, T023), §2.4 | T022 «falla porque, con `start()` sin esperar, la app hidrata antes de tener el inglés». Pero con la señal única (T013) nunca salen claves: idioma y diccionario cambian a la vez, así que «nunca aparece una clave» y «al final todo en inglés» (con espera automática de Playwright) pasan también sin esperar. Lo que cambia la espera es que no haya texto en español **después** de hidratar; la prueba no define cómo detectar «ya pinta la app» (no hay marca fiable; `ngh` no sirve en producción). T022 saldría verde sin código nuevo y T023 no demostraría nada. | plan/tasks: definir la señal observable (p. ej. `MutationObserver` en `addInitScript` que anote cualquier texto español dentro de `app-root` escrito después de que el trozo inglés se haya pedido, o contar el orden petición-del-trozo / primera mutación de `app-root`) y comprobar que falla con el inicializador sin esperar. |
| M-2 | MEDIUM | Comprobación que no falla | plan líneas 182, 267 (IB-7, riesgo 2) | «Sin `pageerror` ni errores NG05xx en consola» se corre sobre `ng build` de producción (`playwright.config.ts` sirve `dist` con `tools/preview-server.mjs`). La validación de nodos de hidratación (`NG0500`…) solo está en modo desarrollo; en producción un desajuste de texto se corrige en silencio. La prueba no puede fallar nunca. | plan: añadir una pasada de la misma comprobación contra una compilación de desarrollo (una sola vez, en S-B), o declarar que IB-7 en hidratación solo se prueba así. |
| M-3 | MEDIUM | Contrato sin cerrar | plan §2.2 líneas 97-103, §3 líneas 125-151; T013, T016, T017 | Falta decir quién registra el español en ngx-translate y cuándo. T017 quita «el `effect` que llamaba a `use`», pero §3 sigue hablando de un seguimiento del valor guardado («cambio desde otra pestaña, una vez por cambio; el valor que `start()` ya intentó no se vuelve a intentar solo en el primer ciclo») que es otro `effect`. Consecuencias: (a) las pruebas con `provideTestTranslate` (31 ficheros) y las que siembran inglés (`app.spec.ts:24,86,149,200`, `app.spec.ts:41` usa `appConfig.providers` y por tanto el inicializador real) dependen de que el constructor (o ese `effect`) cargue sin que nadie llame a `start()`; (b) al guardar con `use()`, `StorageService` emite y el seguimiento dispararía una segunda carga del mismo idioma. | plan: fijar en §3 si el constructor registra `es` de forma síncrona, qué `effect` queda y cómo se evita la carga doble; añadirlo a T016. |
| M-4 | MEDIUM | Constitución art. 7.2 / ADR-042 | plan línea 329 (T018) | El unitario de `app.spec.ts` «con `hasLoadFailed` se ven las dos frases; la inglesa lleva `lang="en"`» prueba un enlace de plantilla y repite la misma aserción que el e2e «IB-6» de la misma tarea. El art. 7.2 lo prohíbe expresamente. | tasks: dejar solo el e2e (y axe en T020); el unitario de `LanguageService` ya cubre `hasLoadFailed`. |
| M-5 | MEDIUM | Riesgo no cubierto | spec IB-4; plan §2.4, riesgo 1 (línea 266) | Si la petición del inglés **se cuelga** (red lenta, portal cautivo) y no falla, el inicializador no termina nunca: en rutas prerenderizadas la página queda sin hidratar y sin interacción; en `calendar`, `news`, `data`, marcas y `**` (`app.routes.server.ts`, `RenderMode.Client`) queda en blanco. El plan solo trata el rechazo. | plan o clarify: ¿plazo máximo de espera (p. ej. con `Promise.race`) que caiga al camino de fallo de IB-6? Decisión de producto que no se puede tomar aquí. |
| M-6 | MEDIUM | Done-check que nunca falla | plan línea 334 (T023) | `git grep -n -e "start()" -- src/app/app.config.ts` sale con 0 ya hoy: `app.config.ts:53` tiene `inject(StartupService).start();`. No prueba que el inicializador devuelva `LanguageService.start()`. Idéntico problema, menor: T012 (`-e "export"` sobre un fichero nuevo), T015 (`describe(`/`describeEntry(` en `src/app/features` coincide con cualquier `describe(` de una spec) y T033 (`initial-bundle` en `index.md` ya está, `git status` muestra `index.md` modificado). | tasks: T023, `-e "return .*start()"` (o la forma real) y control en negativo; los otros tres, sustituir por una comprobación que falle antes del cambio. |
| L-1 | LOW | Comando | plan líneas 311 (T005) | `-g "IB-8" -g "IB-10"`: la opción `-g` de Playwright no es repetible (gana la última). Usar `-g "IB-8\|IB-10"` (barra escapada si va en tabla). | tasks |
| L-2 | LOW | Nombre sin fijar | plan líneas 98, 325, 328, 337 | El diccionario español exportado por `dictionaries.ts` no tiene nombre. Si se llama `DICTIONARIES_ES` o similar, los `git grep -e "DICTIONARIES"` de T014, T017 y T026 (sin `-w`) lo cuentan como resto. | tasks/plan: fijar un nombre sin esa subcadena (p. ej. `SPANISH`). |
| L-3 | LOW | Spec sin tarea | spec «What result they get», último punto | «Referencia visual: capturas actuales de portada y páginas de texto en es/en» no tiene criterio IB ni tarea (el HTML idéntico de T010/T028 es otra cosa). | clarify: quitar el punto o añadir criterio. |
| L-4 | LOW | Deriva | plan línea 348 (T032); §6 S-C paso 2 | El LCP «antes y después» con red lenta de `check:perf` no lo pide la spec ni IB-12. El «antes» exige servir `SCR/base-browser`, pero `tools/preview-server.mjs` tiene `dist/boostermath/browser` fijo. Ya admite «si no se puede, con la razón»; es coste sin criterio. | plan: mantenerlo como opcional o cortarlo. |
| L-5 | LOW | Detalle | plan líneas 190, 308-311; §5.1 | El ayudante busca el trozo «por una frase o literal». Con `esbuild` las cadenas del JSON pueden salir escapadas (`\u00f3`, comillas). Conviene fijar que la frase sea ASCII y sin comillas, y que el control de T003 lo demuestre. También: `main-*.js` de IB-2 («frase de `es.json`») debe ser una que no exista en `en.json`. | tasks |
| L-6 | LOW | Cosas menores | plan T011 (línea 317), T029 (340) | `git status --short` «solo lista ficheros de S-A» no puede cumplirse mientras `.rsc.json`, `index.md`, `decisions.md`, spec, plan y medición estén sin confirmar. `SeoService`: `inject-hidden-page.ts` (`core/seo`) también llama `hide({ language })` y no está en T015 (el compilador lo señala). La tarea T014 toca páginas que generan HTML prerenderizado (tier 1) y la comparación de HTML no se corre hasta T028; el riesgo cae sobre T015 y T017, que sí son tier 2. | tasks |

## Comprobaciones hechas contra el código

- **Usos síncronos de `DICTIONARIES`** (`git grep -n -e DICTIONARIES -- src` sin specs): `inject-texts.ts:7`, `translate-key.ts:10`, `page-links.ts:6,11`, `seo.service.ts:46`, `structured-data.ts:72` (`.es`), `expansion-page.ts:220`, `game-page.ts:116`, `home-page.ts:68,90`, `info-page.ts:37,41` (`.es`), `not-found-page.ts:21`, `calculator-page.ts:23`, más `dictionary-loader.ts` y `dictionaries.ts`. Coincide con §1 del plan. En specs: `seo.service.spec.ts`, `info-page.spec.ts`. `tools/check-release.mjs` tiene su propia constante `DICTIONARIES`, no importa la de `src`. `text-sections.ts` solo importa el tipo `Dictionary`. Ningún uso síncrono del inglés queda fuera del plan.
- **`LEGACY_PREFIX`**: `startup.service.ts:2`, `backup.service.ts:6` y `legacy-data.ts:14`, como dice el plan. Falta `backup-read.ts:5` (solo tipo, H-2).
- **`BackupService`** solo lo inyectan `data-editor` y `expansion-backup`, ambos en rutas con carga diferida: `convert-legacy` y `legacy-file` seguirán fuera del paquete inicial (el plan acierta).
- **`provideAppInitializer`** hoy es síncrono (`app.config.ts:48-55`); el servidor usa la misma configuración (`app.config.server.ts`). En el servidor `StorageService` captura la falta de `localStorage` y el idioma queda en español: la suposición del plan sobre el prerender se confirma. `app.routes.server.ts` no cambia.
- **ngx-translate 18.1.0**: `setTranslation` seguido de `use` cambia de forma síncrona si el idioma ya está en el almacén (`loadOrExtendLanguage` devuelve `of(...)`, `use` llama a `changeLang` al momento). El diseño es viable sin cargador propio.
- **`injectAsync`** existe en `@angular/core` 22.3.2 (`core.d.ts:801`); el plan lo justifica con la medida (T009) como pide §12.
- **Chromium reintenta un `import()` fallido**: comprobado en el Chromium de Playwright con un servidor local, con `route.abort()` y con respuesta 503; en los dos casos la segunda llamada pidió el módulo otra vez y funcionó. La premisa del riesgo 5 (línea 270) se cumple en lo que mide T021, que probablemente no se parará. Safari y Firefox siguen sin comprobar (los mira el usuario).
- **Presupuesto**: `@angular/build` usa `BYTES_IN_KILOBYTE = 1000` (`bundle-calculator.js:15`), igual que el método del informe; `500kB` en `angular.json` y 500 kB de IB-1 son la misma cifra.
- **Cobertura**: `angular.json` solo exige 90 % por fichero en `core/domain/pricing` y `shared/pipes`; el repo no pide 100 %. Nada de lo que toca el plan entra en esas carpetas.
- **Capas** (`eslint.layers.config.mjs`): `testing` puede importar `core`, así que `src/app/testing/dictionaries.ts` con los dos JSON es válido; `tsconfig.app.json` excluye `src/app/testing/**`.
- **Reglas §9-§12**: sin conflicto. `DictionaryLoader` con rama real (no es una función que solo llama a otra), nombres `hasLoadFailed`/`dictionary` correctos, claves `common.languageLoadFailed.es|en` aceptables. La spec exige `Promise<Dictionary>` en el cargador, lo que conserva la comprobación de tipos de `en.json` que hoy da `Record<Language, Dictionary>`.
- **Documentación**: `arquitectura.md:244` (§8) dice «diccionarios incluidos en la compilación (ADR-027)»; T033 lo actualiza. ADR-027 no queda anotado como parcialmente sustituido (solo ADR-074 lo dice); pendiente menor para T033.

## Ruta de corrección recomendada

- **tasks** (todo lo de H y M-6, L-1, L-2, L-5, L-6): H-1, H-2, H-3, H-4, M-4, M-6.
- **plan** (una pasada corta): M-1, M-2, M-3, y la frase de §1 sobre «una línea en cada uno» (H-3).
- **clarify / usuario**: M-5 (plazo de espera del inglés al arrancar) y L-3.

Tras corregir, repetir `analyze` en ronda 2 solo sobre las filas cambiadas.


## Correcciones aplicadas

Aplicadas el 2026-12-23 en la spec, el plan, las tareas y ADR-074, cada una contrastada antes con el código. No se ha tocado código de la app. El veredicto de arriba es el de la ronda 1; falta la ronda 2 sobre las filas cambiadas.

| # | Comprobado | Corrección |
| --- | --- | --- |
| H-1 | Cierto. `npx ng test --watch=false --no-coverage --include=…` funciona, con varias rutas y con patrones (ejecutado). | Abreviatura `ngt` en «Cómo se lee cada fila»; ninguna fila usa `npx vitest`. |
| H-2 | Cierto. `backup-read.ts` importa solo el tipo `Legacy`, que desaparece al compilar, y va en trozos diferidos. | No se amplía el alcance: T006 y T011 buscan quién importa `LEGACY_PREFIX` de `legacy-data` (hoy, cuatro ficheros). |
| H-3 | Cierto. | T013 va antes que T012 y se reduce a añadir `dictionary` con el inglés estático; la señal única y `setTranslation` pasan a T017. Lista de ficheros de T012 y §1 corregidas. Los números no cambian. |
| H-4 | Cierto. | T014 excluye `seo.service.ts`; T015 repite la búsqueda sin excluirlo. |
| M-1 | Cierto. Señal medida en el navegador: las escrituras de `lang` en `<html>`. Con español guardado sale `es, es`; con inglés, hoy síncrono, `es, en`. | T022 exige `es, en` y su rojo es `es, es, en`. Se añade `/calendar`, sin prerender. El rojo exacto no se ha ejecutado, porque necesita el código de T017. |
| M-2 | Cierto. Con un `<h1>` cambiado por `<h2>`, la compilación de desarrollo da `NG0500` y la de producción no dice nada. | La prueba sale de la e2e. `hydration.mjs` corre sobre la compilación de desarrollo, con ese cambio como control (T002 y T028). |
| M-3 | Cierto. | §2.2 y §3: el constructor registra el español de forma síncrona, queda un solo `effect` y un campo con el último valor atendido evita la carga doble. Tabla de casos con `provideTestTranslate` y `app.spec.ts`; T016 comprueba el número de cargas. |
| M-4 | Cierto. | T018 se queda solo con la e2e. |
| M-5 | Decidido por el usuario: tope de 5 segundos. | IB-15 en la spec; `timeout` de RxJS en `start()` (§2.4); T036 en rojo y T037 en verde; ADR-074 ampliado. |
| M-6 | Cierto. | T012, T013, T015, T023 y T033 usan búsquedas que hoy dan el resultado contrario al esperado. |
| L-1 | Aceptado. | T005 usa un solo `-g`. |
| L-2 | Cierto. | El diccionario español se exporta como `SPANISH`. |
| L-3 | Cierto. | El punto de la spec remite a IB-7; no se piden capturas. |
| L-4 | Cierto. | Se quita la medida de LCP. |
| L-5 | Aceptado. | Frases fijadas en §5.1, ASCII y presentes una sola vez en `src` y `public`. |
| L-6 | Cierto. | `git status` acotado a código; `inject-hidden-page.ts` entra en T015, que además compara el HTML; ADR-027 anotado. |
| M-5b | Decidido por el usuario (2026-12-23): el mismo tope de 5 s rige al pulsar «English» con la app abierta. | IB-6 en la spec y la suposición resuelta; §2.3, §2.4, §3 y riesgo 11 del plan; T036 y T037 cubren también `use()`; ADR-074 ampliado. |

Además: Chromium reintenta un `import()` fallido, así que T021 deja de ser una parada.


## Ronda 2

Solo el delta (IB-4, IB-6, IB-15, §2.3, §2.4, §3, riesgos, filas T006, T012-T015, T017, T019, T021-T024, T036, T037, ADR-074 y ADR-027), contrastado con el código real y con `git grep`. Solo lectura: no se ha tocado spec, plan ni código.

**GATE: PASS** — 0 HIGH, 1 MEDIUM, 4 LOW. Las diez correcciones de la ronda 1 resuelven su hallazgo. Queda un done-check de T019 que no puede pasar, a corregir en `tasks` antes de `implement`.

### Verificación de las correcciones

| Punto | Resultado |
| --- | --- |
| H-1 `ngt` | Sin `npx vitest` en ninguna fila. OK. |
| H-2 T006 | `git grep -e "LEGACY_PREFIX.*from '.*legacy-data'" -- src/app` da hoy 0 con exactamente cuatro ficheros (`backup.service.ts:6`, `convert-legacy.spec.ts:3`, `migration.service.ts:15`, `startup.service.ts:2`) y sale con 1 cuando se muevan. `backup-read.ts` ya no coincide. OK. Las importaciones están en una sola línea. |
| H-3 orden T013 antes de T012 | Compila cada tarea sola: T013 añade `dictionary` con el inglés estático; T012 cambia los 12 ficheros (los siete de `translateKey`, `inject-translate`, `site-header`, `site-footer`, `InfoPage`, más `page-links`/`translate-key`), todos presentes en `git grep`. T014 deja `DICTIONARIES` solo en `core/i18n` y `seo.service.ts` (comprobado: la búsqueda de T014 sale hoy con `page-links.ts`, `structured-data.ts` y las seis páginas, que T012 y T014 cubren). T015 quita el último. OK. |
| H-4, M-6 | `seo.service.ts:46` queda fuera en T014 y dentro en T015. `language: Language` existe en `seo.service.ts:31` (T015 sale hoy con 0). `return .*\.start()` no coincide hoy en `app.config.ts` (T023 sale hoy con 1). `setTimeout` no existe hoy en `core/i18n` y `timeout(` sí hará de control (T037). OK. |
| M-1 T022 | `SeoService._start` escribe `documentElement.lang` (`seo.service.ts:76`) y es el único sitio que lo hace en `src/app`; la señal es observable y única. El rojo `es, es, en` es coherente con T017 (sin devolver `start()`), pero sigue sin ejecutarse (el plan lo admite). OK. |
| M-3 | Ver «Quién registra el español» más abajo. OK. |

### Hallazgos

| # | Sev. | Dónde | Hallazgo | Resolver en |
| --- | --- | --- | --- | --- |
| R2-1 | MEDIUM | plan T019 (done-check, `git grep -c -e "languageLoadFailed" -- es.json en.json "da dos en cada fichero"`) | Los diccionarios son JSON anidado (`src/app/core/i18n/es.json:2` `"common": {`). `common.languageLoadFailed.es` y `.en` son dos claves hijas de un solo objeto `"languageLoadFailed": {`, así que `-c` da **1** por fichero, no 2. El done-check no puede pasar tal como está. | tasks: contar `"languageLoadFailed"` = 1 por fichero y comprobar los dos valores con `-e "No se ha podido cargar el ingl"` y `-e "English could not be loaded"` (cada uno una vez por fichero), o `check:i18n` como prueba. |
| R2-2 | LOW | plan §2.4 última frase y §3 (cambio desde otra pestaña); T036 | «Carga por el mismo camino que `use()`» es cierto solo a medias: en `language.service.ts` hoy `language` es `_stored.value`, que `storage.service.ts:76-77` y `:93-98` actualizan en el evento `storage`; el `effect` verá ese valor. Pero el camino no puede ser `use()` entero (`use()` guarda; aquí ya está guardado). Tiene que existir un paso privado común (cargar con tope, `PendingTasks`, última petición gana, `hasLoadFailed`, mostrar) que usan `start()`, `use()` y el `effect`. Ni §3 ni T016/T036 lo nombran, y ninguna fila prueba el tope del caso de otra pestaña (el plan lo afirma en §2.4). | plan o T016/T036: añadir un caso unitario «otra pestaña guarda `en` y la descarga no responde: a los 5000 ms sigue en español con `hasLoadFailed`». |
| R2-3 | LOW | plan T021 | El rojo de T018 ya pide «segunda petición del trozo» (T018, T019 en verde con `-g "IB-6"`). T021 no cambia código ni prueba: su done-check pasa en cuanto pasa T019, y solo añade la nota «Safari» en `PR`. No bloquea, pero no demuestra nada propio. | tasks: fundir T021 en T019 o declararlo solo como nota documental. |
| R2-4 | LOW | plan §5.1 fila IB-6 («Los tres casos de §2.3»), cobertura de criterios | §2.3 tiene ahora cinco filas. La fila IB-6 de §5.1 dice «tres casos». En la tabla de cobertura IB-6 no lista T036 ni T037, que cubren el tope de `use()` (trazan solo IB-15). | plan/tasks: «los casos de §2.3» y añadir T036, T037 a IB-6 en la cobertura y en su columna Trace. |
| R2-5 | LOW | ADR-027 (`decisions.md:394`) y plan T014 | La anotación de ADR-027 dice «y ADR-074, que los dos diccionarios vayan incluidos»: se lee al revés (ADR-074 los saca). T014 usa `src/app/features/{info,catalog,not-found,tools}/**/*.spec.ts` con llaves: dentro de comillas lo resuelve el patrón de Angular, sin comillas lo expande la shell. | decisions.md: «ADR-074 sustituye que ambos diccionarios vayan incluidos»; tasks: separar en `--include` por carpeta, entre comillas. |

### Comprobaciones específicas

- **Cambio desde otra pestaña (§2.4):** confirmado en el código que un evento `storage` hace `refresh()` y cambia el valor guardado, que es lo que seguirá el único `effect`; ver R2-2 sobre lo que falta nombrar.
- **Quién registra el español y la carga doble:** el diseño es viable. ngx-translate 18 usa `TranslateNoOpLoader` por defecto (`ngx-translate-core.mjs:1404`), por lo que quitar el cargador en `app.config.ts` y `testing/translate.ts` (T017) es seguro; `setTranslation('es', SPANISH)` más `use('es')` en el constructor evita pedir nada. Con la tabla de §3 no hay carga doble: `start()` anota `en` antes de cargar (el `effect` no se dispara hasta el primer ciclo de detección, después de ejecutarse el inicializador); `use()` anota justo antes de `save`, que hace `settle` y cambia `_stored.value` de forma síncrona, sin otra carga. Caso `use('es')` con `en` guardado y español mostrado (tras un fallo de arranque): anota `es`, guarda, el `effect` ve el mismo valor y no hace nada. OK.
- **Temporizadores (punto 4):** `timeout` de RxJS usa `setInterval` (planificador asíncrono) y lo borra al completar, así que el control `vi.getTimerCount() === 0` de T036 funciona con relojes falsos (y T037 acierta al buscar `setTimeout` solo como resto propio). En el servidor y con español guardado `start()` no carga ni arma reloj, así que el prerender no se ve afectado. Una promesa de `import()` tardía queda sin suscriptor: no cambia nada y el módulo queda en caché del navegador, por lo que un segundo «English» tras vencer resuelve de inmediato (el riesgo 11 es solo el peor caso). La espera del inicializador es de 5 s como máximo y no compite con la hidratación, que empieza después. OK.
- **Contradicciones spec, plan y ADR-074:** IB-4, IB-6, IB-15, §2.3, §3, riesgos 1 y 11 y ADR-074 coinciden en: 5 s en `start()` y `use()`, `en` guardado tras vencer solo al abrir, `en` sin guardar al pulsar, inglés tardío descartado. Sin contradicciones salvo R2-4 y R2-5.
- **Tiers:** las seis filas tier 2 de la previsión (T007, T013, T015, T017, T023, T037) coinciden con la columna Risk.

### Correcciones de la ronda 2 (2026-12-23)

| # | Resolución |
| --- | --- |
| R2-1 | Cierto (`es.json` es JSON anidado). T019 sustituye el `git grep -c` por un `node -e` que lee `common.languageLoadFailed.es` y `.en` en los dos ficheros (hoy sale con 1), más `git grep -c` del texto inglés (1 por fichero) y `check:i18n`. |
| R2-2 | Cierto. §2.4, §3 y T017 nombran un paso privado común de carga (tope, `PendingTasks`, última gana, `hasLoadFailed`, mostrar) para `start()`, `use()` y el `effect`. T036 (rojo) añade el caso de otra pestaña a 4999 y 5000 ms; T037 lo pone en verde. |
| R2-3 | Cierto. T021 queda como nota documental (sin comando de prueba propio, solo `git grep Safari`). |
| R2-4 | Cierto. §5.1 dice «los casos de §2.3»; IB-6 incluye T036 y T037 en la cobertura y en su columna Trace. |
| R2-5 | Cierto. ADR-027: «ADR-074 sustituye que ambos diccionarios vayan incluidos en el paquete». T014 usa cuatro rutas entre comillas, una por carpeta. |
