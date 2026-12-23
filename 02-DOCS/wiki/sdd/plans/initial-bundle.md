---
type: plan
title: Plan — Paquete inicial de 500 kB o menos
description: Diseño técnico de initial-bundle. Migración antigua en un servicio que se carga con injectAsync, idioma y diccionario en una sola señal que solo cambia cuando el diccionario ya está cargado, arranque que espera al inglés guardado y aviso del presupuesto en 500 kB.
tags: [sdd, plan, rendimiento]
timestamp: 2026-12-23T00:00:00Z
topic: sdd
slug: initial-bundle
spec: initial-bundle
status: aprobado
---

# Plan — Paquete inicial de 500 kB o menos

> Spec: [initial-bundle](../specs/initial-bundle.md), aprobada el 2026-12-23 (criterios IB-1 a IB-14, más IB-15 por decisión del usuario del mismo día) · Medición: [informe](../verifications/initial-bundle-medicion-2026-12-23.md) · Decisiones: ADR-074 (aceptada, cambia parte de ADR-027), ADR-029, ADR-042, ADR-051, ADR-056 · Constitución: [constitution](../constitution.md)
> Rama `perf/initial-bundle`, salida de `develop` con el trozo 5c dentro.
> Estado: **aprobado por el usuario 2026-12-23** (spec aprobada; U1 resuelta con la opción B). Corregido tras `analyze` ronda 1.

## 0. Global Constraints

- **Git y entrega:** el coordinador hace commit, push y PR contra `develop`. Ningún `developer` ni revisor hace commit ni push. Nunca contra `main`.
- **Dependencias:** ninguna nueva. `package.json` y `package-lock.json` no cambian (IB-13).
- **Límites:** `main-*.js` + `styles-*.css` ≤ 500 kB sin comprimir; `maximumWarning` de `initial` = `500kB`. `maximumError` (`1MB`) y `anyComponentStyle` no cambian. Punto de partida: 504,56 kB.
- **Medida:** siempre con `npx ng build --stats-json` y el método del informe, en kB de 1000 bytes. «Sin error» no basta: pasarse solo avisa.
- **Español en el paquete inicial, inglés fuera** (IB-2). Ningún fichero de `src/app` importa `en.json` de forma estática; solo `@testing/*` puede.
- **Invariante del idioma:** `LanguageService.language` solo vale un idioma cuyo diccionario ya está cargado. Idioma y diccionario cambian a la vez, en una sola señal. Ningún consumidor espera, comprueba si hay diccionario ni pone un texto de reserva.
- **Invariante de la migración:** entre la última comprobación de «pendiente» y el guardado no hay ningún `await` (otra pestaña podría terminar en medio).
- **Textos nuevos:** solo los de §4.2, en `es.json` y `en.json`. El resto de textos, diseño y rutas no cambia.
- **Pruebas existentes:** las de migración e importación pasan sin tocar sus expectativas (IB-9). Las demás solo cambian **de camino** (§5.3). Si alguna pide cambiar una aserción, se para y se pregunta. No se borra ninguna, salvo que su sujeto desaparezca y §5.3 lo diga.
- **Código muerto (regla del usuario):** cada sesión borra el código, las claves y las importaciones que deja sin uso.
- **Pruebas:** localizar por rol, nombre, texto o atributo, nunca por clase.
- **Memoria de Windows:** unitarios con `VITEST_MAX_WORKERS=2`; Playwright con `--workers=3`, siempre tras `npx ng build`.
- **Shell de los done-checks:** Git Bash. Restos con `git grep --untracked` y un `-e` por patrón; «sin restos» = código de salida 1, con un control positivo al lado. Un script de más de una línea va a un fichero. Dentro de una tabla, `\|`.
- **Scripts de medir y comparar:** en el scratchpad, no en el repo. Sus resultados van al informe.
- **Cierre de sesión:** `VITEST_MAX_WORKERS=2 npm run check:fast` y sus done-checks en verde, con la medida en kB anotada en `progress/initial-bundle.md`.
- **Capas:** `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra. `@testing/*` solo en specs.
- **Arquitectura §9:** ficheros y carpetas en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; selectores `app-`; tipos derivados del schema; clases CSS en BEM, en minúsculas con guiones; claves i18n `<feature>.<bloque>.<clave>` en camelCase; booleanos con `is/has/can`; signals sin sufijo `Signal`.
- **Arquitectura §10:**
  1. `inject()` siempre; privados con `_`.
  2. `DestroyRef` como campo fuera del constructor; `takeUntilDestroyed()` sin args en constructor, con `this._destroyRef` fuera.
  3. Tipos inferidos siempre que se pueda, tampoco se anotan los retornos de privados; si TypeScript no puede o infiere otro, tipo explícito.
  4. `signal`, `computed`, `linkedSignal`, `resource`/`rxResource`/`httpResource`, Signal Forms. Prohibido `FormGroup` y `BehaviorSubject` para estado.
  5. En HTML, `@let` para valores solo de plantilla; `ng-template` solo si se usa 2+ veces.
  6. Sin funciones que solo llamen a otra.
  7. Sin comentarios en el código.
  8. Reutilizar antes de crear: `shared/ui` → `shared/pipes` → `core/utils` → `core/validators` → `core/guards` → `shared/constants` → `shared/styles`. Si algo se repite 2 veces, extraer. `npm run check:dup` falla con un bloque repetido de 5 líneas o 50 tokens en `src/app` o `src/styles.scss`.
  9. `hasValue()` antes de `value()`.
  10. Código muerto fuera; reducir deuda en los ficheros que se tocan sin ampliar el alcance.
  11. CSS con BEM: el bloque se llama como el fichero del componente; un componente solo usa clases de su bloque o de un bloque global de `src/styles.scss`; modificadores de una palabra; un estado accesible se estiliza por su atributo, sin clase duplicada; sin selectores por etiqueta en los estilos de un componente (solo en la base global y en `:host`); clases literales o `[class.bloque__elemento--modificador]`, nada de `[class]`, `[ngClass]` ni interpolación, tampoco en `host`; en SCSS, sin `&--`, `&__` ni `[class…=]`. Lo comprueba `npm run check:style`.
  12. Angular al día (ADR-051): última forma estable, nada en versión preliminar ni experimental; servicios con `@Service()`; no se escribe `standalone: true` ni `changeDetection`; `input()`, `output()` y `model()`, no decoradores; enlaces del anfitrión en `host`; `injectAsync` y `@defer` solo si una medida de la compilación muestra que ahorran descarga que compense su coste (aquí la da el informe y la confirma S-A); un formulario que se abre al pulsar va con `@defer (when abierto; prefetch on idle)`, el `@if` dentro y `@error` con `app-load-error-dialog`.
- **Anti-patrones §12:** `innerHTML` con datos del usuario; estado global mutable fuera de un store; lógica de precio en la plantilla; duplicar tipos que se derivan del schema; hardcodear colores o textos; `any`; suscripciones manuales para cargar datos; `ng-template` de un solo uso; comentarios innecesarios; mezclar catálogo y datos de usuario sin repositorios.
- **Constitución:** art. 2 (solo lo aprobado), 3 (stack), 5.2, 5.3 y 5.7 (datos sin pérdida, fallo informado), 6 (es/en, errores explícitos), 7 (unitarios solo de lógica, ADR-042), 8.7, 9 y 12.1–12.3 y 12.11 (HTML prerenderizado en español, una URL, Web Vitals).

## 1. Context & constraints

Leído en el código:

| Hecho | Consecuencia |
| --- | --- |
| `DICTIONARIES[idioma]` se lee de forma síncrona en `inject-texts`, `translate-key`, `page-links`, `SeoService`, `HomePage`, `GamePage`, `ExpansionPage`, `InfoPage`, `CalculatorPage` y `NotFoundPage`. `structured-data` e `InfoPage` leen además `DICTIONARIES.es` fijo. | Basta con que idioma y diccionario salgan del mismo sitio; las lecturas siguen siendo síncronas. |
| `translateKey(idioma, clave)` se usa en ocho ficheros más, además de `inject-translate`; `pageLinks` en `InfoPage` y `footerGroups` en `site-footer`. | Pasan a recibir el diccionario. En cada fichero cambian la inyección (`dictionary` en vez de `language`, o las dos si aún usa el idioma) y las llamadas. Por eso `LanguageService.dictionary` tiene que existir antes (T013 va antes que T012). |
| `backup-read.ts` importa de `legacy-data` solo el tipo `Legacy`, que desaparece al compilar, y ya va en trozos diferidos. | No cambia. Las búsquedas de restos miran quién importa `LEGACY_PREFIX` de `legacy-data`, no quién importa el fichero. |
| `LanguageService.language` es hoy el idioma **guardado**, y un `effect` avisa a ngx-translate. Otra pestaña puede cambiarlo (evento `storage`). | Hay que separar «guardado» de «mostrado». |
| El inicializador de `app.config.ts` no espera a nada. | Angular espera la promesa que devuelva un inicializador antes de pintar los componentes. |
| Todas las rutas públicas se sirven ya prerenderizadas **en español** (ADR-029). | **Hoy, quien tiene el inglés guardado ya ve un instante en español:** el navegador pinta el HTML antes de ejecutar la app. Esperar en el arranque no lo evita y lo alarga un poco. El usuario lo aceptó (U1, opción B, 2026-12-23): no se oculta nada. |
| En el servidor no hay `localStorage`: el prerender usa español. | Se confirma la suposición de la spec: el prerender nunca pide el inglés. |
| `legacy-data.ts` contiene `LEGACY_PREFIX` y también los validadores. `StartupService` y `BackupService` importan el prefijo. | esbuild reparte por módulo: con el prefijo ahí, los validadores se quedan en `main`. **El prefijo pasa a su propio fichero** o IB-8 no se cumple. |
| `BackupService` importa `convertLegacy` para leer copias antiguas; lo usan `/data` y la ficha de expansión. | Esas dos rutas siguen cargando la conversión como parte de su trozo. No está en el paquete inicial ni lo lanza `MigrationService`; fuera de alcance. |
| `injectAsync` es API pública desde Angular 22.0. ADR-051 pide medir antes de usarla; los editores se descartaron porque ahorraban 0,9 kB. | Aquí el ahorro estimado es de 9–10 kB. S-A lo confirma. |

## 2. Architecture

```text
 arranque (app.config)
   |-- LanguageService.start() --espera--> DictionaryLoader --import()--> en.json   [trozo aparte]
   |         |
   |         +-- activo { language, dictionary }  <- una sola señal; empieza en español
   |                |-- TranslateService (pipe translate)
   |                |-- injectTexts, injectTranslate, translateKey
   |                |-- SeoService, pageLinks, páginas
   |         +-- hasLoadFailed --> aviso bilingüe en App
   |
   |-- StartupService.start() --> MigrationService.run()
                                     | sin claves antiguas: 'none', no pide nada
                                     +-- injectAsync --> LegacyMigrator            [trozo aparte]
                                                          readLegacy, convertLegacy, merge-data
```

**Decisión principal:** la espera vive en un solo sitio. `LanguageService` carga primero y publica después; los consumidores solo ven diccionarios completos. La alternativa, un diccionario que puede faltar y cada consumidor lo comprueba, repartiría esperas y textos de reserva por unos veinte ficheros y permitiría pantallas a medias (contra IB-5 e IB-6).

### 2.1 Migración (IB-8 a IB-10)

- `core/migration/legacy-prefix.ts`: solo `LEGACY_PREFIX`. Lo importan `StartupService`, `BackupService`, `MigrationService` y `legacy-data`.
- `core/migration/legacy-migrator.ts`: `LegacyMigrator`, servicio con `@Service()`. Recibe lo que hoy hace `MigrationService` tras tener el catálogo: leer, convertir, fusionar y guardar todo o nada.
- `MigrationService` se queda con: ¿hay algo pendiente?, cargar catálogo y `LegacyMigrator` **a la vez**, volver a comprobar, y delegar. El `catch` actual cubre también el fallo de carga y da `postponed`.

### 2.2 Idioma y diccionario (IB-2 a IB-6)

- `dictionaries.ts` se queda con el tipo `Dictionary` y el diccionario español, exportado como `SPANISH`. Desaparece `DICTIONARIES`.
- `DictionaryLoader` deja de ser el cargador de ngx-translate y pasa a ser el nuestro, con `@Service()`: español al momento, inglés con `import()`. Es la costura que las pruebas sustituyen para simular el fallo. El navegador guarda el módulo ya cargado, así que volver a inglés no descarga otra vez.
- `LanguageService` entrega el diccionario a ngx-translate con `setTranslation` y luego llama a `use`. Con el texto ya dentro, `use` cambia en el acto y el pipe y nuestras señales van a la par. ngx-translate se queda sin cargador propio: un solo camino de carga.
- **Quién registra el español:** el constructor de `LanguageService`, de forma síncrona y con ese mismo paso (`setTranslation` y `use` con `SPANISH`). Desde que existe el servicio hay textos en español, con o sin `start()`.
- **Un solo `effect`,** el que sigue el valor guardado. Compara con un campo privado, el último valor guardado ya atendido (empieza en `es`), y no hace nada si es el mismo. `start()` lo anota antes de cargar y `use()` justo antes de guardar, así que ninguno de los dos provoca una segunda carga. Tabla de casos en §3.
- La carga va dentro de `PendingTasks`, para que `whenStable` la espere. Así la mayoría de pruebas de componente no cambian.
- `SeoService` toma idioma y diccionario de `LanguageService`; sus llamadas dejan de pasar `language`. Los lee dentro del `effect` de cada página, así que siguen reaccionando.
- `structured-data` y las anclas de `InfoPage` usan `SPANISH` directamente: siempre está.

### 2.3 Fallo de carga (IB-6)

| Caso | Qué se ve | Qué queda guardado |
| --- | --- | --- |
| Se pulsa «English» y falla | Todo sigue en español, con el aviso bilingüe | Sigue como estaba: se guarda solo después de cargar |
| La app abre con inglés guardado y falla | Todo en español, con el aviso | Sigue `en`: la próxima apertura lo reintenta |
| La app abre con inglés guardado y la descarga no responde en 5 s (IB-15) | Todo en español, con el aviso; si llega tarde, no cambia sola | Sigue `en`: la próxima apertura lo reintenta |
| Se pulsa «English» y la descarga no responde en 5 s (IB-6) | Todo sigue en español, con el aviso; si llega tarde, no cambia sola | Sigue como estaba: no se guarda `en` |
| Otra pestaña cambia a inglés y aquí falla | Esta pestaña sigue en español, con el aviso | Lo que guardó la otra |

El aviso va en la primera zona `role="status"` de `app.html`, junto a «no se ha podido guardar el idioma», con el bloque `notice app__notice`. Son dos frases, y la inglesa lleva `lang="en"` para que el lector de pantalla la pronuncie bien. Se quita al empezar otro intento o al elegir español. En móvil, el panel «Más» es modal y tapa esa zona, como ya pasa con el aviso de guardado: se ve al cerrarlo.

### 2.4 Abrir con inglés guardado (IB-4)

Sin script ni servicio nuevos. El inicializador espera el diccionario inglés antes de que Angular pinte y se hidrate (§2.2), así que la app nunca muestra claves y, una vez pinta, todo está en inglés. El HTML prerenderizado en español puede verse un instante, igual que hoy; el usuario lo aceptó (U1, opción B). El HTML de `src/index.html` no cambia (IB-7).

**Tope de 5 segundos (IB-15 e IB-6).** En `start()` y en `use()`: la carga pasa por el operador `timeout` de RxJS (ya es dependencia) con una constante de 5000 ms. Si vence, rechaza y sigue el mismo camino que un fallo de carga. El operador cancela su reloj cuando la carga termina antes, así que no queda ningún temporizador vivo, tampoco en las pruebas. Una respuesta que llega tarde se descarta. En `use()` vencer el tope es un fallo de carga: no guarda, no cambia el idioma y activa `hasLoadFailed`; un inglés que llega después no se aplica. Con español guardado no hay carga ni reloj. El cambio desde otra pestaña usa el mismo paso privado de carga que `start()` y `use()` (cargar con tope, dentro de `PendingTasks`, la última petición gana, `hasLoadFailed`, mostrar) y lleva el mismo tope. No puede llamar a `use()` entero: `use()` guarda y aquí el valor ya está guardado.

**Cómo se ve desde fuera que la app esperó.** `SeoService` escribe `lang` en `<html>` en cuanto se pinta una página. Un `MutationObserver` puesto antes de cargar anota cada escritura, aunque el valor no cambie. La primera anotación es la del propio HTML (`es`); la segunda, la primera de la app. Con espera sale `es, en`; sin ella, `es, es, en`. Comprobado el 2026-12-23 en `/`, `/faq/` y `/calendar`, también con la compilación de producción: con español guardado sale `es, es` y con inglés, hoy síncrono, `es, en`.

### 2.5 Lo que desaparece

`DICTIONARIES` en código de producción; el cargador de ngx-translate en `app.config.ts` y en `testing/translate.ts`; el `effect` que llamaba a `use` sin esperar; el parámetro `language` de `SeoService`; la parte de conversión de `MigrationService`.

## 3. Interfaces & contracts

```text
DictionaryLoader.load(language) -> Promise<Dictionary>
  - español: resuelto, sin red. inglés: trozo aparte; rechaza si no llega.

LanguageService
  language      : señal de Language     (el idioma mostrado)
  dictionary    : señal de Dictionary   (siempre el de `language`)
  hasSaveFailed : señal                 (como hoy)
  hasLoadFailed : señal                 (el último intento de carga falló)
  start() -> Promise<void>
    - carga el idioma guardado y lo muestra. Nunca rechaza: si falla o pasan 5 s, español y
      hasLoadFailed. Si el guardado ya es el mostrado, termina sin cargar nada.
  use(language) -> Promise<void>
    - carga (con tope de 5 s), luego guarda, luego muestra. Si falla o vence el tope: ni guarda ni cambia, y `hasLoadFailed`. Nunca rechaza.
    - si hay dos peticiones a la vez, gana la última; la anterior no guarda ni muestra nada.
  cambio desde otra pestaña
    - un effect sigue el valor guardado y no hace nada si es el último ya atendido. Si cambia, llama al paso privado de carga que comparten `start()`, `use()` y el effect (sin guardar): con tope de 5 s; si falla o vence, sigue como estaba y `hasLoadFailed`.

translateKey(dictionary, key) -> string        (la clave, si no existe, como hoy)
pageLinks(dictionary, pages?), footerGroups(dictionary)
SeoService.describe / describeEntry / hide     (sin `language`)

MigrationService.run() -> 'none' | 'postponed' | 'done'     (sin cambios hacia fuera)
LegacyMigrator.migrate(catalog) -> 'postponed' | 'done'     (síncrono; puede lanzar)
```

Casos del seguimiento del valor guardado («atendido» = último valor guardado del que ya se ocupó el servicio):

| Caso | Atendido | Cargas |
| --- | --- | --- |
| Prueba con `provideTestTranslate` e inglés sembrado, sin `start()` | `es`; el primer ciclo ve `en` | una, la lanza el `effect`; `whenStable` la espera |
| `app.spec.ts` y la app real (`appConfig.providers`), inglés guardado | `start()` anota `en` | una; el primer ciclo no repite |
| Igual, y la carga falla o vence | sigue `en` | ninguna más hasta otra apertura, otro cambio o que el usuario pulse |
| `use('en')` | se anota `en` justo antes de guardar | una; el cambio del valor guardado no repite |
| `use('en')` falla | sin cambio | ninguna más; si otra pestaña guarda `en`, se intenta |

El inicializador de `app.config.ts` hace todos los `inject()` y arranques antes de devolver la promesa de `LanguageService.start()`. La migración no espera al idioma.

## 4. Data model & flow

### 4.1 Datos

Sin claves nuevas en `localStorage` ni cambios de formato. `boostermath.v2.language` se escribe igual, pero después de cargar.

### 4.2 Claves i18n

| Clave | Valor, idéntico en `es.json` y `en.json` |
| --- | --- |
| `common.languageLoadFailed.es` | No se ha podido cargar el inglés. Comprueba tu conexión y vuelve a intentarlo. |
| `common.languageLoadFailed.en` | English could not be loaded. Check your connection and try again. |

`check:i18n` obliga a tenerlas en los dos ficheros aunque solo se lean del español.

## 5. Testing strategy

Pirámide de ADR-042: unitarios para la lógica de carga, carreras y fallos; navegador para red, primera pintura e hidratación.

### 5.1 Por criterio

| Criterio | Nivel | Qué afirma | Qué se simula |
| --- | --- | --- | --- |
| IB-1, IB-11 | compilación | Suma ≤ 500 kB; `ng build` sin aviso con `500kB` | nada |
| IB-2 | compilación y e2e | En el metafile, `es.json` está entre las entradas de `main` y `en.json` no. Guarda permanente en e2e: `main-*.js` no contiene una frase de `en.json` y sí una de `es.json` | nada |
| IB-3 | e2e | Con español guardado y sin nada guardado, tras `networkidle` no se ha pedido el trozo inglés. Control: con inglés guardado sí se pide | peticiones observadas |
| IB-4 | e2e | Con inglés guardado y su trozo retrasado 500 ms, en `/`, `/faq/`, una ficha de juego y `/calendar`: las escrituras de `lang` son `es, en` (§2.4), nunca aparece una clave sin traducir y al final el título y la navegación están en inglés; el español prerenderizado previo se tolera. En `/calendar`, que no se prerenderiza, `app-root` no llega a tener texto en español. Control: con español guardado la app pinta en español sin pedir el trozo | `page.route` |
| IB-5 | unitario y e2e | Unitario: `language` y `dictionary` nunca van por separado, también con el pipe; con dos peticiones a la vez gana la última. E2e: es, en, es, en cambia texto, `lang`, título y `og:locale`, con una sola petición del trozo | cargador falso con promesas a mano |
| IB-6 | unitario y e2e | Los casos de §2.3 (tope de 5 s en T036 y T037). E2e: trozo abortado, a 1280 y 360 px: texto en español completo, las dos frases del aviso, `lang` y valor guardado sin cambio; al dejar pasar la red y pulsar otra vez, cambia a inglés y el aviso se va | `page.route` con `abort`; cargador que rechaza |
| IB-7 | scripts | Mismas rutas y mismo HTML normalizado (§5.2). Hidratación con `hydration.mjs` sobre una compilación **de desarrollo** (§5.2): en producción Angular no avisa del desajuste y la prueba no podría fallar | nada |
| IB-8 | unitario, e2e y metafile | Sin claves: `none` y `LegacyMigrator` no se crea. E2e en `/`: no se pide su trozo; con claves, una vez. Metafile: `convert-legacy`, `merge-data` y `legacy-data` no están en `main` | proveedor espía |
| IB-9 | unitario y e2e | `migration.service.spec`, `convert-legacy.spec`, `merge-data.spec`, `legacy-file.spec`, `backup-*.spec`, `e2e/migration.spec.ts` y `e2e/data.spec.ts` verdes | como hoy |
| IB-10 | unitario y e2e | `LegacyMigrator` que lanza da `postponed`. E2e: trozo abortado, la app funciona, sale el aviso de migración aplazada y las claves antiguas siguen; al recargar con red, migra | `page.route` con `abort` |
| IB-12 | revisión | El informe tiene antes, después y el peso de los dos trozos | — |
| IB-13 | comprobación | `git diff --stat develop -- package.json package-lock.json` vacío; `check:i18n` y `check:dup` verdes; búsqueda de restos de §2.5 | — |
| IB-14 | cierre | `npm run check` completo | — |
| IB-15 | unitario y e2e | Unitario con relojes falsos: a los 4999 ms sigue esperando; a los 5000, español, `hasLoadFailed` y `en` guardado; lo mismo en `use('en')` (sin guardar `en`); lo que llega tarde no cambia nada; si carga a tiempo no queda ningún temporizador. E2e en `/` y `/calendar`: con el trozo sin respuesta, la app acaba arrancando en español, con aviso y usable; al recargar con red, inglés y sin aviso | cargador con promesa que no se resuelve; `page.route` que no responde |

Los trozos no tienen nombre fijo. Un ayudante en `e2e/support/` los encuentra en `dist/` por una frase o literal que solo está en ellos, y falla si encuentra cero o más de uno. Las frases son ASCII, sin comillas ni barras, porque la compilación puede escapar el resto: `The catalog could not be loaded.` (solo `en.json`), `No se ha podido cargar el formulario` (solo `es.json`) y `The migrated data is not valid` (guardado de la migración, pasa a `LegacyMigrator`). No sirve ninguna frase del aviso de §4.2: está en los dos diccionarios.

Van en `e2e/initial-bundle.spec.ts`. No hay página ni componente nuevo; el aviso usa un bloque ya auditado, pero se añade un caso de axe con el aviso a la vista en `e2e/initial-bundle.a11y.spec.ts`.

### 5.2 Comparación del HTML prerenderizado (IB-7)

- **Antes de tocar código**, S-A compila y guarda una copia de `dist/boostermath/browser` y la salida del metafile en el scratchpad.
- El script compara la lista de `index.html` por ruta y, en cada una, el documento normalizado. Se ignora solo lo que depende de la compilación: huellas de `main`, `styles` y `chunk`, `modulepreload`, comentarios, atributos `ngh`, `_ngcontent-*` y `_nghost-*`, y el bloque `ng-state`. Se compara todo lo demás: elementos, atributos, textos, `head`, metadatos y JSON-LD.
- Ninguna diferencia admitida: el HTML sale idéntico. Cualquier diferencia para la sesión.
- Control: cambiar una palabra en una copia tiene que hacer fallar el script.
- Se pasa al final de S-A, S-B y S-C, y además en T015, que toca lo que escribe el `head`.
- **Hidratación** (`hydration.mjs`): se compila con `npx ng build --configuration development`, se sirve con `tools/preview-server.mjs` y se abren `/`, `/faq/`, un juego y una expansión con español e inglés guardados. Pide el mensaje «Angular hydrated … 0 component(s) were skipped» y ningún `NG05xx` ni `pageerror`. Control: con un `<h1>` cambiado por `<h2>` en la respuesta tiene que salir `NG0500`. Comprobado el 2026-12-23: en desarrollo sale; en producción, con el mismo cambio, la consola queda vacía. Después se vuelve a compilar en producción, porque las dos usan `dist/`. Se pasa una vez, en S-B.

### 5.3 Pruebas existentes que cambian de camino

| Fichero | Cambio, sin tocar aserciones |
| --- | --- |
| `language.service.spec` | Espera a `start()` o `use()` donde hoy basta un ciclo |
| `translate-key.spec`, `page-links.spec` | Pasan el diccionario en lugar del idioma |
| `seo.service.spec` | Elige el idioma en `LanguageService`; sin `language` en las llamadas; `DICTIONARIES` sale de `@testing/dictionaries` |
| `info-page.spec` | `DICTIONARIES` sale de `@testing/dictionaries` |
| `data-editor.spec`, `announcer.spec` | `await` al cambiar de idioma |
| `convert-legacy.spec` | Importa el prefijo de su fichero nuevo |
| `app.spec`, `updated-date.spec` y las demás | Se espera que no cambien, gracias a `PendingTasks`; si alguna falla, solo se añade la espera |

`@testing/dictionaries.ts` exporta `DICTIONARIES`, los dos diccionarios por idioma, solo para las pruebas. `provideTestTranslate` se mantiene con su nombre: lo usan unos 30 ficheros.

## 6. Sequencing & dependencies

| Sesión | Qué | Líneas (aprox.) | Medida al cerrar |
| --- | --- | --- | --- |
| S-A Migración | copia de partida; `legacy-prefix`, `LegacyMigrator`, `MigrationService`; IB-8 a IB-10 | ~250 | ~495 kB (−9 a −10) |
| S-B Inglés bajo demanda | cargador, `LanguageService`, consumidores, aviso, espera del arranque y su tope; IB-2 a IB-7 e IB-15 | ~600 | ~453 kB (−42 a −43) |
| S-C Presupuesto y cierre | `angular.json`, informe, documentación y baterías enteras; IB-1, IB-11 a IB-14 | ~80, más el informe | ≤ 500 kB, sin aviso |

En orden y una detrás de otra. S-A va primero porque es pequeña, prueba el ayudante de trozos y ya deja el paquete por debajo de 500 kB.

**S-A, TDD:**
1. Compilar, medir y guardar la copia de partida. Crear `progress/initial-bundle.md`.
2. Rojo: unitarios de IB-8 e IB-10; e2e «no se pide el trozo» y «trozo abortado».
3. Verde: separar el prefijo y `LegacyMigrator`. `migration.service.spec` no se toca.
4. Medir y comparar HTML. Si el ahorro es menor de 5 kB, se para y se pregunta (ADR-051).

**S-B, TDD:**
1. Refactor en verde, con el inglés aún estático: primero `LanguageService.dictionary`; después `translateKey`, `pageLinks`, páginas y `SeoService` con el diccionario. Los unitarios siguen verdes.
2. Rojo: carga, carreras, otra pestaña y fallo en `language.service.spec`. Verde: `import()`, `start`, `use` y el inicializador que espera.
3. Rojo y verde: aviso (IB-6) con sus claves.
4. Rojo y verde: arranque con inglés guardado (IB-4) y, después, su tope de 5 s (IB-15), con §2.4.
5. e2e de IB-2, IB-3 e IB-5; medir, comparar HTML y pasar la hidratación (IB-7). Las e2e existentes que usan inglés, enteras.

**S-C:**
1. `maximumWarning` a `500kB`. Rojo comprobado antes: con la copia de partida, 504,56 kB daría aviso.
2. Informe `verifications/initial-bundle-<fecha>.md`: antes y después, los dos trozos sin comprimir y transferidos, y resultado de la comparación de HTML y de la hidratación.
3. `arquitectura.md` §8, TO-DO §1.14 quater y `progress/`.
4. Baterías enteras.

**Revisión final:** ~40 ficheros y ~930 líneas; supera `review_budget`, así que va en 4 trozos de 12 ficheros como máximo: (1) migración; (2) núcleo del idioma, SEO y arranque; (3) consumidores de una línea; (4) pruebas e2e, `angular.json` y diccionarios.

**Subagentes:** `tasks`, `analyze`, 3 `developer` y el panel de cierre.

**Vuelta atrás:** revertir la PR. No hay datos ni formatos que deshacer. Las sesiones S-A y S-B se pueden revertir por separado; sin S-B, el aviso de 500 kB sigue cumpliéndose con unos 5 kB de margen.

## 7. Risks & open decisions

### Pregunta resuelta

- **U1 — El instante en español al abrir con inglés guardado:** resuelta por el usuario el 2026-12-23, opción B, dejarlo como hoy. Se ve español un instante, algo más largo por esperar el diccionario, y luego todo cambia a inglés. Sin script que oculte.

### Decisiones (aprobadas)

- **D1 — ADR-074:** el inglés y la migración se descargan aparte. Cambia de ADR-027 «los diccionarios se incluyen en la compilación, no se descargan».
- **D2 — Al abrir con inglés guardado y fallar la carga:** español, aviso, y se conserva `en`. La spec solo detalla el cambio en caliente.
- **D3 — Texto del aviso:** el de §4.2, aprobado por el usuario (2026-12-23).
- **D4 — `injectAsync`** para la migración, con la condición de medida de S-A.

### Riesgos

1. **Arranque que no termina con inglés guardado** (impacto alto, probabilidad baja): la espera del diccionario se cuelga. *Mitigación:* si falla, la app arranca en español con el aviso (IB-6); si no responde, igual a los 5 s (IB-15). Pruebas con el trozo abortado y con el trozo sin respuesta.
2. **Hidratación** (medio): el HTML está en español y la app empieza en inglés. Hoy ya ocurre y solo cambian textos. *Mitigación:* mismo árbol en los dos idiomas; `hydration.mjs` en cuatro páginas, sobre la compilación de desarrollo.
3. **LCP peor en inglés** (medio): una petición más antes de pintar. *Mitigación:* la espera tiene tope (IB-15) y la migración no bloquea. No se mide: la spec no lo pide. No afecta al español, que es lo que miden los buscadores.
4. **Pestaña abierta durante un despliegue** (medio): el trozo con el nombre viejo ya no existe y la carga falla. *Mitigación:* es el mismo camino que IB-6 e IB-10; recargar lo arregla.
5. **Reintento en el mismo navegador** (bajo): un navegador puede recordar que un `import()` falló y no volver a pedirlo. Chromium sí lo vuelve a pedir (comprobado en `analyze`, con petición abortada y con 503). *Mitigación:* la e2e de IB-6 lo deja fijado. Safari y Firefox los mira el usuario con la PR abierta.
6. **Pruebas e2e que eligen inglés** (medio): el cambio deja de ser inmediato. *Mitigación:* las aserciones de Playwright esperan solas; las que leen el texto sin esperar se arreglan añadiendo la espera.
7. **Carreras** (medio): pulsar dos idiomas seguidos u otra pestaña a la vez. *Mitigación:* gana la última petición, con unitarios de promesas controladas a mano.
8. **`import()` con relojes falsos** (bajo): `announcer.spec` usa `vi.useFakeTimers`. *Mitigación:* si se cuelga, se elige el idioma antes de activar los relojes.
9. **Cobertura** (bajo): `angular.json` exige el 90 % por fichero solo en `core/domain/pricing` y `shared/pipes`, que no se tocan. Las ramas nuevas de carga y fallo se cubren igualmente con los unitarios de §5.1.
10. **El aviso de 500 kB no detecta que el inglés vuelva** (bajo): con ~453 kB, sumar 43 kB seguiría por debajo. *Mitigación:* la guarda permanente de IB-2 en e2e.
11. **Descarga colgada al pulsar «English»** (bajo): rige el mismo tope de 5 s (decisión del usuario, 2026-12-23): la app sigue en el idioma anterior, avisa y no guarda `en`. El navegador puede compartir la petición pendiente: pulsar otra vez puede esperar a la misma y volver a vencer. *Mitigación:* la app sigue usable y recargar lo arregla.

### Aislamiento

La rama propia ya existe (`perf/initial-bundle`). No hace falta worktree salvo que haya otra sesión en la carpeta.

## Tasks
<!-- generated by tasks on 2026-12-23; corregido tras analyze ronda 1; IDs estables, no renumerar -->

**Orden:** manda el de las filas, no el número. En S-B, T013 va antes que T012, y T036 y T037 (IB-15) van entre T023 y T024.

Riesgo: **tier provisional** (0 documentos y scripts; 1 lo normal; 2 migración de datos, `LanguageService`, `SeoService`, arranque). No se ejecutó `rsc risk`; `implement` calcula el tier sobre el diff real y ese manda. Una tarea que salga un tier por encima de lo previsto se para y se avisa.

### Cómo se lee cada fila

- Cada fila hereda el §0 entero. El `developer` lee su fila, las secciones del plan que cita, la spec solo en los criterios que traza y `arquitectura.md` §9–§12.
- **check:fast** = `VITEST_MAX_WORKERS=2 npm run check:fast` en verde (incluye `check:dup` y `check:style`). **+i18n** = además `npm run check:i18n`. Toda tarea de código termina con check:fast.
- **Sin `[P]`:** un `developer` por sesión, en orden; las filas comparten ficheros (`LanguageService`, `app.config.ts`, `e2e/initial-bundle.spec.ts`) y el paquete se mide con una sola compilación. Ninguna fila es paralelo-seguro.
- **Shell:** Git Bash. «Sin restos» = `git grep --untracked` con un `-e` por patrón que **sale con código 1**, y al lado un control positivo (la misma búsqueda donde sí debe haber coincidencia, que sale con 0). Un script de más de una línea va a un fichero. Dentro de una tabla, `\|`; estas filas no usan tuberías.
- **Greps que coinciden con módulos ajenos:** se busca con la ruta entera (`src/app/core/migration/convert-legacy.ts`, nunca `legacy`) y se excluyen las pruebas con `':!*.spec.ts'` y `':!src/app/testing'` (`@testing/*` sí puede importar `en.json`). `en.json` se busca como `import .* from '.*en\.json'` (importación estática), porque `token.json` o `import('./en.json')` también contienen la cadena. `DICTIONARIES` es sensible a mayúsculas y no coincide con `@testing/dictionaries`.
- **e2e que fijan idioma:** toda prueba siembra la clave `boostermath.v2.language` de forma explícita (`LANGUAGE_KEY` de `e2e/support/visual.ts`) y no depende del idioma del navegador. Tras elegir un idioma, solo aserciones con espera propia (`expect(...).toHaveText`, `toHaveAttribute`); nada de leer el texto de golpe ni de `waitForTimeout`. Localizadores por rol, nombre o atributo. Los títulos de las pruebas nuevas empiezan por `IB-n` para poder filtrarlas con `-g`.
- **Playwright:** siempre tras `npx ng build`, con `--workers=3` (2 si cae el navegador); `perf`, solo.
- **Código muerto (regla del usuario):** cada fila borra en la misma tarea el código, claves, estilos e importaciones que deje sin uso (§2.5). No se declara una clave antes de la tarea que la usa.
- **Unitarios sueltos:** `ngt <ruta>` = `VITEST_MAX_WORKERS=2 npx ng test --watch=false --no-coverage --include='<ruta>'`, con un `--include` por ruta; admite patrones (`src/app/core/migration/**/*.spec.ts`). Nunca `npx vitest`: el repo no tiene su configuración y no resuelve los alias. Comprobado el 2026-12-23. Un rojo por miembros que aún no existen es un error de compilación que los nombra; si nombra otra cosa, no vale.
- **TDD:** donde haya prueba nueva, primero en rojo y con el motivo del fallo.
- **Pruebas existentes:** solo cambian de camino (§5.3). Si alguna pide cambiar una aserción, se para y se pregunta.
- **Parada prevista por el plan:** T009, si S-A ahorra menos de 5 kB (ADR-051). Además, si una medida de cierre de sesión pasa de 500 kB, se para y se pregunta.
- **Medida (kB de 1000 bytes, sin comprimir):** `main-*.js` + `styles-*.css` de `npx ng build --stats-json`, con el script de medir. Se anota en `PR` al cerrar cada sesión (T009, T028, T034).
- **Abreviaturas:** `SCR` = carpeta scratchpad de la sesión (los scripts viven ahí, no en el repo); `PR` = `02-DOCS/wiki/sdd/progress/initial-bundle.md`; `IBS` = `e2e/initial-bundle.spec.ts` (nuevo); `IBA` = `e2e/initial-bundle.a11y.spec.ts` (nuevo); `DIST` = `dist/boostermath/browser`.
- **Scripts de `SCR`:** `measure.mjs <dist> [límite en kB]` imprime main, styles y total, y sale con 1 si el total supera el límite; `html-compare.mjs <distA> <distB>` compara la lista de `index.html` y el documento normalizado de §5.2, y sale con 1 ante cualquier diferencia; `metafile.mjs <stats.json> has|hasnot <ruta de entrada>…` sale con 0 si cada ruta está (o no) entre las entradas de `main-*.js`; `hydration.mjs [--broken]` hace la comprobación de §5.2 sobre lo que haya en `DIST` y sale con 1 ante un `NG05xx`, un `pageerror` o si falta el mensaje de hidratación (`--broken` cambia el `<h1>`). Los que usan Playwright lo cargan con `createRequire` desde el `package.json` del repo.

### S-A — Migración (~250 líneas)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T001 |  | Compilar la copia de partida con `npx ng build --stats-json`; guardar `DIST` y el `stats.json` en `SCR` (`base-browser`, `base-stats.json`); crear `PR` con la medida de partida (504,56 kB) y el reparto de sesiones. | `npx ng build --stats-json` sin error; `ls SCR/base-browser/index.html` existe; `git grep --untracked -n -e "504,56" -- 02-DOCS/wiki/sdd/progress/initial-bundle.md` sale con 0. | — | IB-1, IB-12 | 0 |
| T002 |  | Escribir en `SCR` `measure.mjs`, `html-compare.mjs`, `metafile.mjs` y `hydration.mjs`, cada uno con su control. | `node SCR/measure.mjs SCR/base-browser` imprime 504,56 kB; `node SCR/measure.mjs SCR/base-browser 500` sale con 1 (rojo de IB-11: la copia de partida supera el límite nuevo); `node SCR/html-compare.mjs SCR/base-browser SCR/base-browser` sale con 0 y lista al menos 21 rutas; control: copiar `base-browser` a `SCR/ctl`, cambiar una palabra de un `index.html` y `node SCR/html-compare.mjs SCR/base-browser SCR/ctl` sale con 1; `node SCR/metafile.mjs SCR/base-stats.json has src/app/core/i18n/en.json` sale con 0 y con `hasnot` sale con 1; tras `npx ng build --configuration development`, `node SCR/hydration.mjs` sale con 0 y `node SCR/hydration.mjs --broken` sale con 1 con `NG0500`; al final, `npx ng build` para dejar `DIST` en producción. | T001 | IB-1, IB-2, IB-7 | 0 |
| T003 |  | Crear el ayudante `e2e/support/chunks.ts`: encuentra en `DIST` el trozo que contiene una frase o literal dado y falla si encuentra cero o más de uno; también devuelve el contenido de `main-*.js`. | `npx tsc --noEmit -p tsconfig.e2e.json` sin error; check:fast; el caso de fallo con frase inexistente se prueba en T005 (`expect(...).toThrow`). | T001 | IB-2, IB-8 | 1 |
| T004 |  | Escribir en rojo los unitarios de IB-8 e IB-10 en `core/migration/legacy-migrator.spec.ts` y `core/migration/migration-loading.spec.ts` (`migration.service.spec.ts` no se toca): sin claves antiguas `run()` da `none` y el proveedor espía de `LegacyMigrator` no se crea; con claves se crea una vez; si falla la carga de `LegacyMigrator` o de catálogo, `postponed` sin lanzar; si `LegacyMigrator.migrate` lanza, `postponed`; no hay `await` entre la última comprobación y el guardado. | `ngt src/app/core/migration/legacy-migrator.spec.ts` y `ngt src/app/core/migration/migration-loading.spec.ts` fallan porque `LegacyMigrator` y `legacy-prefix` no existen; `git diff --stat develop -- src/app/core/migration/migration.service.spec.ts` vacío. | T001 | IB-8, IB-10 | 1 |
| T005 |  | Escribir en rojo en `IBS` los casos «IB-8» e «IB-10»: sin claves antiguas, en `/`, no se pide el trozo de migración; con claves se pide una vez; con el trozo abortado (`page.route` con `abort`) la app funciona, sale el aviso de migración aplazada, las claves antiguas siguen y al recargar con red migra. Incluye el caso del ayudante: una frase inexistente lanza. Siembra español de forma explícita. | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/initial-bundle.spec.ts -g "IB-8\|IB-10"` (sin la barra invertida al ejecutarlo) falla porque el ayudante no encuentra un trozo aparte con la frase de la migración (hoy está en `main`); `git diff --stat develop -- e2e/migration.spec.ts e2e/data.spec.ts` vacío. | T003 | IB-8, IB-10 | 1 |
| T006 |  | Mover `LEGACY_PREFIX` a `core/migration/legacy-prefix.ts`; `StartupService`, `BackupService`, `MigrationService` y `legacy-data` lo importan de ahí; `convert-legacy.spec` cambia solo su importación (§5.3). Nada más. | check:fast; `git grep --untracked -c -e "export const LEGACY_PREFIX" -- src/app` da exactamente `src/app/core/migration/legacy-prefix.ts:1`; `git grep --untracked -n -e "LEGACY_PREFIX.*from '.*legacy-data'" -- src/app` sale con 1 (hoy sale con 0, con cuatro ficheros; control: `-e "LEGACY_PREFIX.*from '.*legacy-prefix'"` sale con 0). `backup-read.ts` sigue importando el tipo `Legacy` de `legacy-data`: es correcto y no se toca; los hunks de `git diff -U0 develop -- src/app/core/migration/convert-legacy.spec.ts` son solo de `import`. | T001 | IB-8, IB-9 | 1 |
| T007 |  | Crear `LegacyMigrator` (`core/migration/legacy-migrator.ts`, `@Service()`, `migrate(catalog)` síncrono: leer, convertir, fusionar y guardar todo o nada) y reducir `MigrationService` a: ¿hay algo pendiente?, cargar catálogo y `LegacyMigrator` a la vez con `injectAsync`, volver a comprobar sin `await` hasta guardar, y delegar. El `catch` actual cubre también el fallo de carga y da `postponed`. Se borra de `MigrationService` lo que pasó a `LegacyMigrator`. | `ngt 'src/app/core/migration/**/*.spec.ts'` verde, incluidos los de T004 y `migration.service.spec` sin tocar (`git diff --stat develop -- src/app/core/migration/migration.service.spec.ts` vacío; control: `git diff --stat develop -- src/app/core/migration/migration.service.ts` no vacío); check:fast; `git grep --untracked -n -e "injectAsync" -- src/app/core/migration/migration.service.ts` sale con 0; `git grep --untracked -n -e "convert-legacy" -e "merge-data" -e "legacy-data" -- src/app/core/migration/migration.service.ts` sale con 1 (control: la misma búsqueda en `legacy-migrator.ts` sale con 0). | T004, T006 | IB-8, IB-9, IB-10 | 2 |
| T008 |  | Poner en verde `IBS` (IB-8 e IB-10) y comprobar que migración e importación siguen como hoy. | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/initial-bundle.spec.ts e2e/migration.spec.ts e2e/data.spec.ts` verde, los dos últimos sin modificar (`git diff --stat develop -- e2e/migration.spec.ts e2e/data.spec.ts` vacío); `ngt` con `src/app/core/migration/**/*.spec.ts` y `src/app/core/data/**/*.spec.ts` verde. | T005, T007 | IB-8, IB-9, IB-10 | 1 |
| T009 |  | **Medida de S-A y primera parada.** Compilar con `npx ng build --stats-json`, medir y anotar en `PR`. Si el ahorro es menor de 5 kB, se PARA y se pregunta (ADR-051); no se sigue a S-B. | `node SCR/metafile.mjs <stats.json> hasnot src/app/core/migration/convert-legacy.ts src/app/core/migration/merge-data.ts src/app/core/migration/legacy-data.ts` sale con 0 y `has src/app/core/migration/legacy-prefix.ts` sale con 0; `node SCR/measure.mjs DIST 499.56` sale con 0 (ahorro de 5 kB o más; esperado ~495) y la cifra queda anotada en `PR`. | T008 | IB-1, IB-8, IB-12 | 0 |
| T010 |  | Comparar el HTML prerenderizado de S-A con la copia de partida. | `node SCR/html-compare.mjs SCR/base-browser DIST` sale con 0 (mismas rutas y mismo documento normalizado; ninguna diferencia admitida). | T009 | IB-7 | 0 |
| T011 |  | Cierre de S-A: restos y verificación. | `VITEST_MAX_WORKERS=2 npm run check:fast` verde; `git diff --stat develop -- package.json package-lock.json` vacío (control: `git diff --stat develop -- src/app/core/migration` no vacío); las búsquedas sin restos de T006 y T007 siguen saliendo con 1; `git status --short -- src e2e angular.json package.json package-lock.json` solo lista ficheros de S-A; `PR` con la medida de T009. | T010 | IB-1, IB-8, IB-9, IB-10, IB-13 | 1 |

### S-B — Inglés bajo demanda (~600 líneas)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T013 |  | Va antes que T012. `LanguageService` gana `dictionary`, derivado de `language` y de `DICTIONARIES`, con el inglés aún estático; el `effect` y el cargador de ngx-translate no cambian todavía (los cambia T017). `injectTexts` lee `dictionary`. | check:fast; `ngt 'src/app/core/i18n/**/*.spec.ts'` verde sin tocar ninguna prueba; `git grep --untracked -n -e "DICTIONARIES" -- src/app/core/i18n/inject-texts.ts` sale con 1 (hoy sale con 0). | T011 | IB-5 | 2 |
| T012 |  | Va después de T013. Refactor en verde. Crear `src/app/testing/dictionaries.ts` (`DICTIONARIES`, solo para pruebas). `translateKey(dictionary, key)`, `pageLinks(dictionary, pages?)` y `footerGroups(dictionary)` reciben el diccionario; se actualizan `inject-translate`, los siete ficheros que llaman a `translateKey` (`finding-summary`, `product-back`, `product-edit-form`, `product-item`, `product-transfer-form`, `announcer`, `field-error`), `site-header`, `site-footer` e `InfoPage` (solo `pageLinks`), que toman `dictionary` de `LanguageService`. Sus pruebas cambian solo el primer argumento (§5.3). | check:fast (el compilador rechaza cualquier llamada que siga pasando el idioma); `git grep --untracked -n -e "DICTIONARIES" -- src/app/core/i18n/translate-key.ts src/app/core/seo/page-links.ts` sale con 1 (hoy sale con 0); `git diff -U0 develop -- src/app/core/i18n/translate-key.spec.ts src/app/core/seo/page-links.spec.ts`: solo cambian importaciones y llamadas, no los valores esperados. | T013 | IB-5 | 1 |
| T014 |  | Páginas y estructura: `HomePage`, `GamePage`, `ExpansionPage`, `InfoPage`, `CalculatorPage` y `NotFoundPage` leen `dictionary` en lugar de `DICTIONARIES[idioma]`; `dictionaries.ts` exporta `SPANISH`, que usan `structured-data` y las anclas de `InfoPage`. `info-page.spec` toma los diccionarios de `@testing/dictionaries` (§5.3). | check:fast; `git grep --untracked -n -e "DICTIONARIES" -- src/app ':!*.spec.ts' ':!src/app/testing' ':!src/app/core/i18n' ':!src/app/core/seo/seo.service.ts'` sale con 1 (`seo.service.ts` lo cambia T015; control: la misma búsqueda solo en `src/app/core/i18n` sale con 0); `ngt 'src/app/features/info/**/*.spec.ts' 'src/app/features/catalog/**/*.spec.ts' 'src/app/features/not-found/**/*.spec.ts' 'src/app/features/tools/**/*.spec.ts'` verde (un `--include` por carpeta, entre comillas). | T012 | IB-5, IB-7 | 1 |
| T015 |  | `SeoService` toma idioma y diccionario de `LanguageService`; `describe`, `describeEntry` y `hide` pierden el parámetro `language`; las páginas e `inject-hidden-page.ts` dejan de pasarlo y lo leen dentro de su `effect`. `seo.service.spec` elige el idioma en `LanguageService` y toma los diccionarios de `@testing/dictionaries` (§5.3). | `ngt 'src/app/core/seo/**/*.spec.ts'` verde; check:fast (el compilador rechaza cualquier llamada que conserve `language`); `git grep --untracked -n -e "language: Language" -- src/app/core/seo/seo.service.ts` sale con 1 (hoy sale con 0); la búsqueda de `DICTIONARIES` de T014, ya sin excluir `seo.service.ts`, sale con 1; `npx ng build` y `node SCR/html-compare.mjs SCR/base-browser DIST` sale con 0. | T014 | IB-5, IB-7 | 2 |
| T016 |  | Escribir en rojo en `language.service.spec.ts`, con cargador falso de promesas a mano: español al momento; inglés asíncrono; `language` y `dictionary` nunca por separado, también con el pipe; dos peticiones a la vez, gana la última y la anterior no guarda ni muestra; cambio desde otra pestaña, una vez por cambio; el número de cargas de cada caso de la tabla de §3, con y sin `start()`; los fallos de carga de §2.3 sin tope (el tope va en T036) (no guarda, no cambia, `hasLoadFailed`); el aviso se quita al empezar otro intento o al elegir español. Lo existente solo gana `await` (§5.3). | `ngt src/app/core/i18n/language.service.spec.ts` falla porque `start`, `hasLoadFailed` y la costura del cargador no existen; los hunks de lo existente son solo de espera. | T015 | IB-5, IB-6 | 1 |
| T017 |  | Poner en verde T016. `DictionaryLoader` pasa a ser el nuestro (`@Service()`, español resuelto, inglés con `import('./en.json')`, rechaza si no llega); `LanguageService` pasa a la señal única `{ language, dictionary }`, registra el español en el constructor y sigue el valor guardado como dice §3 (con el paso privado de carga común a `start()`, `use()` y el `effect`); `LanguageService.start()` y `use()` (cargan, luego guardan, luego muestran; nunca rechazan) dentro de `PendingTasks`; `hasLoadFailed`. `dictionaries.ts` se queda con el tipo y el diccionario español; fuera `DICTIONARIES`, el `effect` antiguo que llamaba a `use` de ngx-translate y el cargador de ngx-translate en `app.config.ts` y en `testing/translate.ts`. `app.config.ts` llama a `start()` sin devolverlo todavía. Ajustar `data-editor.spec` y `announcer.spec` con `await` (§5.3; con relojes falsos, se elige el idioma antes de activarlos). | `ngt src/app/core/i18n/language.service.spec.ts` y `ngt src/app/app.spec.ts` verdes, `app.spec.ts` sin tocar aserciones; check:fast; `npm run build` sin error; `git grep --untracked -n -e "DICTIONARIES" -- src/app ':!*.spec.ts' ':!src/app/testing'` sale con 1; `git grep --untracked -n -e "import .* from '.*en\.json'" -- src/app ':!src/app/testing'` sale con 1 (control: `git grep --untracked -n -e "import('./en.json')" -- src/app/core/i18n/dictionary-loader.ts` sale con 0); `git grep --untracked -n -e "TranslateLoader" -- src` sale con 1. | T016 | IB-2, IB-3, IB-5 | 2 |
| T018 |  | Escribir en rojo el aviso (IB-6), solo en navegador: el estado ya lo cubre T016 y un unitario de la plantilla repetiría la misma aserción (constitución, art. 7.2). En `IBS`, el caso «IB-6» a 1280 y 360 px con el trozo abortado: texto en español completo, las dos frases (la inglesa con `lang="en"`), `lang` del documento y valor guardado sin cambio; al dejar pasar la red y pulsar otra vez, cambia a inglés y el aviso se va, con segunda petición del trozo. | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/initial-bundle.spec.ts -g "IB-6"` falla porque el aviso aún no existe. | T017 | IB-6 | 1 |
| T019 |  | Poner en verde T018. Añadir `common.languageLoadFailed.es` y `common.languageLoadFailed.en` (§4.2) idénticas en `es.json` y `en.json`; el aviso va en la primera zona `role="status"` de `app.html` con `notice app__notice`, dos frases, la inglesa con `lang="en"`. Sin CSS nuevo. | `ngt src/app/app.spec.ts` verde; `npx ng build && npx playwright test --project=e2e --workers=3 e2e/initial-bundle.spec.ts -g "IB-6"` verde; check:fast +i18n; `node -e "for (const f of ['es', 'en']) { const m = require('./src/app/core/i18n/' + f + '.json').common.languageLoadFailed; if (!m.es.startsWith('No se ha podido cargar el ingl')) process.exit(1); if (!m.en.startsWith('English could not be loaded')) process.exit(1); }"` sale con 0 (hoy sale con 1: la clave no existe; JSON anidado, así que `git grep -c` daría 1 por fichero y no vale); `git grep --untracked -c -e "English could not be loaded" -- src/app/core/i18n/es.json src/app/core/i18n/en.json` da 1 en cada fichero; check:i18n verde (paridad de claves); `git grep --untracked -n -e 'lang="en"' -- src/app/app.html` sale con 0; `git diff --stat develop -- '*.scss'` vacío (el aviso reutiliza `notice app__notice`). | T018 | IB-6, IB-13 | 1 |
| T020 |  | Caso de axe del aviso a la vista en `IBA`: español, 360 y 1280 px, trozo abortado; letra ancha y objetivo táctil de lo que sea interactivo. | `npx ng build && npx playwright test --project=a11y --workers=3 e2e/initial-bundle.a11y.spec.ts` verde; control automático: con un estilo inyectado que baja el contraste del aviso, axe devuelve `color-contrast`. | T019 | IB-6, IB-14 | 1 |
| T021 |  | Solo nota documental, sin código ni prueba propia (la aserción de las dos peticiones del trozo ya es de T018 y T019): anotar en `PR` que Safari y Firefox los mira el usuario con la PR abierta, porque el reintento tras un fallo del `import()` solo está comprobado en Chromium. | `git grep --untracked -n -e "Safari" -- 02-DOCS/wiki/sdd/progress/initial-bundle.md` sale con 0. | T019 | IB-6 | 1 |
| T022 |  | Escribir en rojo en `IBS` el caso «IB-4»: con inglés guardado y el trozo inglés retrasado 500 ms (`page.route`), en `/`, `/faq/`, una ficha de juego y `/calendar`: un `MutationObserver` puesto con `addInitScript` anota cada escritura de `lang` en `<html>` y la lista final es `es, en` (§2.4); nunca aparece una clave sin traducir; al final el título y la navegación están en inglés. En `/calendar`, `app-root` nunca contiene «Calendario». El español prerenderizado previo se tolera. Control: con español guardado la app pinta en español sin pedir el trozo. | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/initial-bundle.spec.ts -g "IB-4"` falla porque la lista es `es, es, en`: con `start()` sin esperar, la app escribe primero `es`. Si falla por otra cosa o sale verde, la prueba está mal y se corrige antes de T023. | T017 | IB-4 | 1 |
| T023 |  | Poner en verde T022: el inicializador de `app.config.ts` hace todos sus `inject()` y arranques (la migración no espera al idioma) y devuelve la promesa de `LanguageService.start()`. | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/initial-bundle.spec.ts -g "IB-4"` verde; check:fast; `git grep --untracked -n -e "return .*\.start()" -- src/app/app.config.ts` sale con 0 (antes de esta tarea sale con 1); `git diff --stat develop -- src/index.html` vacío (IB-7: el HTML de arranque no cambia). | T022 | IB-4, IB-7 | 2 |
| T036 |  | Escribir en rojo el tope (IB-15). Unitario en `language.service.spec.ts`, con relojes falsos y un cargador cuya promesa no se resuelve; el resultado de `start()` se anota con `then`, sin `await`, para que el rojo no deje la prueba colgada: a los 4999 ms sin terminar; a los 5000, terminado, español, `hasLoadFailed` y `en` guardado; si el inglés llega después, nada cambia. Lo mismo para el cambio desde otra pestaña (el valor guardado pasa a `en` con la app en español y la descarga no responde): a los 4999 ms sigue en español; a los 5000, sigue en español, `hasLoadFailed`, el valor que guardó la otra pestaña no se toca y un inglés tardío no cambia nada. Lo mismo para `use('en')` con la app abierta en español: a los 4999 ms sigue pendiente; a los 5000, sigue en español, `hasLoadFailed` y `en` sin guardar, y un inglés tardío no cambia nada; si llega a tiempo, `vi.getTimerCount()` es 0. E2e «IB-15» en `IBS`, en `/` y `/calendar`, con inglés guardado y una ruta que no responde: el aviso se ve (espera de hasta 10 s), los textos están en español, un botón de la cabecera responde y `en` sigue guardado; al dejar pasar la red y recargar, inglés y sin aviso. Otro caso en `/`: con español, ruta del trozo que no responde y pulsar «English»: a los 5 s el aviso, todo en español y `en` sin guardar; al dejar pasar la red no cambia solo. Se abre con `waitUntil: 'commit'` y se limpia con `unrouteAll({ behavior: 'ignoreErrors' })`. | `ngt src/app/core/i18n/language.service.spec.ts` falla en la aserción de los 5000 ms; `npx ng build && npx playwright test --project=e2e --workers=3 e2e/initial-bundle.spec.ts -g "IB-15"` falla porque la app no arranca y el aviso no aparece. | T019, T023 | IB-15, IB-6 | 1 |
| T037 |  | Poner en verde T036: `start()`, `use()` y el cambio desde otra pestaña pasan la carga por un único paso privado que aplica `timeout` de RxJS con una constante de 5000 ms (§2.4); al vencer sigue el camino de fallo que ya existe y lo que llegue tarde se descarta. Sin `setTimeout` propio. En `use()`, vencer es un fallo de carga: ni guarda ni cambia, y un inglés tardío se descarta. | Los dos comandos de T036, en verde; el caso «IB-4» sigue verde; check:fast; `git grep --untracked -n -e "setTimeout" -- src/app/core/i18n ':!*.spec.ts'` sale con 1 (control: `-e "timeout("` en `language.service.ts` sale con 0). | T036 | IB-15, IB-6 | 2 |
| T024 |  | Completar `IBS`: «IB-3» (con español guardado y sin nada guardado, tras `networkidle` no se pidió el trozo inglés; control: con inglés guardado sí); «IB-5» (es, en, es, en cambia texto, `lang`, título y `og:locale`, con una sola petición del trozo); «IB-2», guarda permanente (`main-*.js` contiene una frase de `es.json` y ninguna de `en.json`; control: el trozo inglés encontrado por el ayudante sí contiene su frase). | `npx ng build && npx playwright test --project=e2e --workers=3 e2e/initial-bundle.spec.ts` verde; las frases son las de §5.1; control automático dentro de la prueba de IB-2: la guarda falla si se le da un fragmento del trozo inglés como si fuera de `main`. | T021, T037 | IB-2, IB-3, IB-5 | 1 |
| T025 |  | Pasar enteras las e2e existentes que usan idioma, sin tocar aserciones; si alguna lee texto sin esperar tras elegir inglés, se arregla añadiendo la espera. | `npx ng build && npx playwright test --project=e2e --project=a11y --workers=3 $(git grep -l -e "LANGUAGE_KEY" -e "boostermath.v2.language" -e "English" -- 'e2e/*.spec.ts')` verde; revisión de `git diff -U0 develop -- 'e2e/*.spec.ts' ':!e2e/initial-bundle.spec.ts' ':!e2e/initial-bundle.a11y.spec.ts'`: solo líneas de espera añadidas, ninguna aserción cambiada. | T024 | IB-5, IB-14 | 1 |
| T026 |  | Restos de S-B: nada sin uso tras el cambio. | `git grep --untracked -n -e "DICTIONARIES" -- src/app ':!*.spec.ts' ':!src/app/testing'` sale con 1; `git grep --untracked -n -e "import .* from '.*en\.json'" -- src/app ':!src/app/testing'` sale con 1; `git grep --untracked -n -e "TranslateLoader" -- src` sale con 1; `git grep --untracked -n -e "dictionary() ??" -e "dictionary() &&" -e "dictionary()?" -- src/app ':!*.spec.ts'` sale con 1; control positivo: `git grep --untracked -n -e "hasLoadFailed" -- src/app/core/i18n/language.service.ts` sale con 0; `npm run check:i18n` y `npm run check:dup` verdes; `git diff --stat develop -- package.json package-lock.json` vacío. | T025 | IB-13 | 1 |
| T027 |  | **Medida de S-B.** Compilar con `npx ng build --stats-json`, medir, comprobar el metafile y anotar en `PR`. Si pasa de 500 kB, se PARA y se pregunta; si se aleja más de 15 kB de los ~453 estimados, se anota la causa. | `node SCR/measure.mjs DIST 500` sale con 0 y la cifra queda en `PR`; `node SCR/metafile.mjs <stats.json> has src/app/core/i18n/es.json` sale con 0 y `hasnot src/app/core/i18n/en.json` sale con 0; el ayudante `e2e/support/chunks.ts` encuentra un solo trozo con una frase de `en.json` (lo cubre T024). | T026 | IB-1, IB-2, IB-12 | 0 |
| T028 |  | Comparar el HTML prerenderizado de S-B con la copia de partida y comprobar la hidratación en desarrollo. | `node SCR/html-compare.mjs SCR/base-browser DIST` sale con 0 (ninguna diferencia admitida; cualquiera para la sesión); después, `npx ng build --configuration development` y `node SCR/hydration.mjs` sale con 0 y con `--broken` sale con 1; al final, `npx ng build` para dejar `DIST` en producción. | T027 | IB-7 | 0 |
| T029 |  | Cierre de S-B. | `VITEST_MAX_WORKERS=2 npm run check:fast` verde; `git status --short -- src e2e angular.json package.json package-lock.json` solo lista ficheros de S-A y S-B; `PR` con la medida de T027 y lo que queda para el usuario (Safari y Firefox). | T028 | IB-2 a IB-7, IB-13, IB-15 | 1 |

### S-C — Presupuesto, informe y baterías (~80 líneas más el informe)

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T030 |  | Comprobar el rojo del aviso antes de tocar `angular.json`: con la copia de partida, 504,56 kB daría aviso al nuevo límite. | `node SCR/measure.mjs SCR/base-browser 500` sale con 1; `git grep -n -e '"maximumWarning": "505kB"' -- angular.json` sale con 0 (todavía sin cambiar). | T029 | IB-11 | 0 |
| T031 |  | Bajar a `500kB` el `maximumWarning` del presupuesto `initial` de `angular.json`; `maximumError` y `anyComponentStyle` no cambian. | `git diff --numstat develop -- angular.json` da una línea añadida y una borrada; `git grep -n -e '"maximumWarning": "500kB"' -- angular.json` sale con 0; `npx ng build > SCR/build.log 2>&1` sale con 0 y `grep -c -i -e "budget" SCR/build.log` sale con 1 (sin aviso de presupuesto). | T030 | IB-1, IB-11 | 1 |
| T032 |  | Escribir el informe `02-DOCS/wiki/sdd/verifications/initial-bundle-<fecha>.md` con los apartados «Antes y después» (504,56 kB y la cifra final), «Trozos aparte» (`en.json` y migración, sin comprimir y transferidos), «HTML prerenderizado» (resultado de T010, T015 y T028; T034 añade el suyo) e «Hidratación» (T028). | `git grep --untracked --all-match -l -e "Antes y después" --or -e "Trozos aparte" --or -e "HTML prerenderizado" --or -e "Hidratación" --or -e "504,56" -- '02-DOCS/wiki/sdd/verifications/initial-bundle-2*.md'` sale con 0; `npm run check:meta` verde. | T031 | IB-12 | 0 |
| T033 |  | Documentación: `arquitectura.md` §8 (inglés y migración bajo demanda, aviso de fallo, tope de 5 s, ADR-074), `todo.md` §1.14 quater y `PR` al día. La sincronización con el vault (`/documentar`) la lanza el coordinador, no esta tarea. | `git grep -n -e "ADR-074" -- 02-DOCS/wiki/product/arquitectura.md` sale con 0; `git grep -n -e "initial-bundle" -- 02-DOCS/wiki/sdd/todo.md` sale con 0 (las dos salen con 1 antes de esta tarea); `git diff --stat develop -- src e2e` no cambia respecto a T029 (esta tarea solo toca `02-DOCS`). | T032 | IB-12, IB-13 | 0 |
| T034 |  | Baterías enteras, medida final y HTML. Un fallo de camino se arregla como en T025; si hace falta cambiar otra aserción, parar y preguntar. | `npm run check:e2e -- --workers=3` y `npm run check:a11y -- --workers=3` verdes (`tools.spec` AC2 y `control-contrast` se repiten solas antes de buscar causa); `npm run check:meta` verde; `node SCR/measure.mjs DIST 500` sale con 0 y la cifra final queda en `PR` y en el informe; `node SCR/html-compare.mjs SCR/base-browser DIST` sale con 0. | T033 | IB-1, IB-7, IB-14 | 1 |
| T035 |  | Cierre: todos los done-checks y los scripts de `npm run check` en verde, uno a uno, salvo `check:secrets` (no corre en Windows; lo cubre la CI y se dice en `PR`), los `ng build` del `check`, restos comprobados y `PR` con lo que queda para el usuario (Safari y Firefox: reintento y espera del inglés). El panel de cierre va en 4 trozos de ≤12 ficheros (§6). | los scripts de `npm run check` salen con 0 uno a uno; `git diff --stat develop -- package.json package-lock.json` vacío (control: `git diff --stat develop -- src/app/core/i18n` no vacío); las búsquedas de T026 siguen saliendo con 1; `git grep --untracked -n -e "injectAsync" -- src/app/core/migration/migration.service.ts` sale con 0 (positivo); `git status --short` sin ficheros ajenos a la feature (código, pruebas y `02-DOCS`; `.rsc.json` ya estaba modificado y no es de esta feature). | T034 | IB-1 a IB-15 | — |

### Cobertura de criterios

| Criterio | Tareas |
| --- | --- |
| IB-1 | T001, T002, T009, T027, T031, T034, T035 |
| IB-2 | T003, T017, T024, T027, T029 |
| IB-3 | T017, T024 |
| IB-4 | T022, T023 |
| IB-5 | T012, T013, T014, T015, T016, T017, T024, T025 |
| IB-6 | T016, T018, T019, T020, T021, T036, T037 |
| IB-7 | T002, T010, T014, T015, T023, T028, T034 |
| IB-8 | T003, T004, T005, T006, T007, T008, T009, T011 |
| IB-9 | T006, T007, T008, T011 |
| IB-10 | T004, T005, T007, T008, T011 |
| IB-11 | T002, T030, T031 |
| IB-12 | T001, T009, T027, T032, T033 |
| IB-13 | T011, T019, T026, T033 |
| IB-14 | T020, T025, T034, T035 |
| IB-15 | T036, T037, T029, T035 |

## Review Workload Forecast

| Dimensión | Previsión | Por qué |
| --- | --- | --- |
| Líneas | ~930 | S-A 250, S-B 600, S-C 80, más el informe |
| Ficheros | ~40 | `core/migration`, `core/i18n`, `core/seo`, seis páginas, `app.config.ts`, `app.html`, diccionarios, `angular.json`, `@testing/*` y e2e (`IBS`, `IBA`, `e2e/support/chunks.ts`); sin dependencias |
| Riesgo | tier máximo 2 (provisional); seis filas tier 2 (T007, T013, T015, T017, T023, T037) | migración de datos sin pérdida, `LanguageService`, `SeoService` y arranque; las filas tier 2 piden los tres refutadores en el cierre |
| Entrega | una PR; revisor de cierre en 4 trozos de ≤12 ficheros (§6): migración; núcleo del idioma, SEO y arranque; consumidores de una línea; e2e, `angular.json` y diccionarios | supera 400 líneas y 12 ficheros |
