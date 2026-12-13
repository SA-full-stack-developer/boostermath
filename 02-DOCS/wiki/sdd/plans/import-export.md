---
type: plan
title: Plan — Exportar, importar y restablecer los datos
description: Diseño técnico de import-export — formato del archivo, validación de entrada no confiable, combinación pura y escritura de todo o nada.
tags: [sdd, plan]
timestamp: 2026-12-13T15:00:00Z
topic: sdd
slug: import-export
status: approved-autopilot
---

# Plan — Exportar, importar y restablecer los datos

> Spec: [import-export](../specs/import-export.md) · Constitución: [constitution](../constitution.md) · Decisiones: ADR-060 (nueva), ADR-018, ADR-021, ADR-032, ADR-033, ADR-044, ADR-055, ADR-057, ADR-059 · Estado: aprobado en piloto automático (P6 respondida: opción A)
> Actualizado: 2026-12-13

## 0. Global Constraints

- **Git y entrega (indicación del usuario para esta tarea):** nadie ejecuta `git add`, `git commit`, `git push` ni abre una PR: ni el coordinador ni ningún subagente, en ninguna fase. El usuario revisa antes de cada `git add`, también en las correcciones. No se lanza `/documentar` en OpenCode. Rama `feature/import-export`.
- **Dependencias:** ninguna nueva; `package.json` y `package-lock.json` no cambian. Nada de Zod ni de librerías de descarga o lectura de archivos: validadores propios con `core/utils/type-guards` y APIs del navegador (`File.text()`, `Blob`, `URL.createObjectURL`).
- **Capas:** `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra. `src/app/testing/` solo desde specs. `core/data/` por tema (ADR-055), sin barrels: `@core/data/<tema>/<fichero>`.
- **Arquitectura §9:** ficheros y carpetas en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; selectores con prefijo `app-`; schemas en mayúsculas; tipos derivados (`ProductForm`, `ProductRequest`); claves i18n `<feature>.<bloque>.<clave>` en camelCase; booleanos con `is/has/can`; signals sin sufijo `Signal`; clases CSS en BEM (`bloque`, `bloque__elemento`, `bloque--modificador`, `bloque__elemento--modificador`), en minúsculas con guiones.
- **Arquitectura §10:**
  1. `inject()` siempre; privados con `_`.
  2. `DestroyRef` como campo fuera del constructor; `takeUntilDestroyed()` sin args en constructor, con `this._destroyRef` fuera.
  3. Tipos inferidos siempre que se pueda; no anotar lo que TypeScript infiere, tampoco en los retornos de privados. Si no puede inferir el tipo, o infiere otro distinto, tipo explícito.
  4. `signal`, `computed`, `linkedSignal`, `resource`/`rxResource`/`httpResource`, Signal Forms. Prohibido `FormGroup` y `BehaviorSubject` para estado.
  5. En HTML: `@let` para valores solo de plantilla; `ng-template` solo si se usa 2+ veces.
  6. Sin funciones que solo llamen a otra.
  7. Sin comentarios en el código.
  8. Reutilizar antes de crear: `shared/ui` → `shared/pipes` → `core/utils` → `core/validators` → `core/guards` → `shared/constants` → `shared/styles`. Si algo se repite 2 veces, extraer. `npm run check:dup` (`jscpd`, ADR-056) falla con un bloque repetido de 5 líneas o 50 tokens en `src/app` o `src/styles.scss`, sin contar specs ni `testing/`.
  9. `hasValue()` antes de `value()`.
  10. Código muerto fuera; reducir deuda en los ficheros que se tocan sin ampliar el alcance.
  11. CSS con BEM: el bloque es el componente y se llama como su fichero (selector sin `app-`); un componente solo usa clases de su bloque o de un bloque global de `src/styles.scss`; modificadores de una palabra; un estado accesible que pone el propio componente (`aria-current`, `aria-invalid`) se estiliza por su atributo (excepción: `routerLinkActive` usa un modificador BEM); un hijo como `app-picture` se estiliza con una clase del padre puesta en su etiqueta; sin selectores por etiqueta en los estilos de un componente (solo base global y `:host`); clases literales o `[class.bloque__elemento--modificador]`, nunca `[class]`, `[ngClass]` ni interpolación en `class`, tampoco en `host`; en SCSS sin `&--`, `&__` ni `[class…=]`; las pruebas E2E y unitarias no localizan por clase (rol, nombre, texto o atributos). `npm run check:style` lo comprueba. Un componente tiene `.scss` solo si lo necesita; estilos solo con tokens, variables y mixins de `shared/styles`.
  12. Angular al día (ADR-051): servicios únicos con `@Service()`, no `@Injectable({ providedIn: 'root' })`; sin `standalone: true` ni `changeDetection: ChangeDetectionStrategy.OnPush` escritos; `strictUnclaimedEventNames` y `strictUnknownElements` siguen activadas; `injectAsync` y `@defer` solo si una medida lo justifica (un diálogo que se abre al pulsar va con `@defer (when abierto; prefetch on idle)`, el `@if` dentro y `@error` con `app-load-error-dialog`); `input()`, `output()`, `model()`, enlaces del anfitrión en `host`. Nada en versión preliminar o experimental.
- **Arquitectura §12:** prohibidos `innerHTML` con datos del usuario, estado global mutable fuera de un store, lógica de precio en la plantilla, duplicar tipos que se derivan del schema, colores o textos fijos, `any` (se usa `unknown` y estrechamiento), suscripciones manuales para cargar datos, `ng-template` de un solo uso, comentarios innecesarios, y mezclar catálogo y datos del usuario sin pasar por repositorios.
- **Entrada no confiable (constitución, seguridad; RF-094; `security-audit` en modo consulta):**
  - Tamaño máximo del archivo: **20 MB** (`20 * 1024 * 1024` bytes), comprobado con `File.size` antes de leerlo y con la longitud del texto leído.
  - Se valida **entero antes de escribir nada**. Un solo dato inválido rechaza el archivo nuevo entero.
  - El validador **devuelve un objeto nuevo construido solo con los campos conocidos**; nunca se guarda, se extiende (`...`) ni se recorre el objeto de entrada después de validarlo. Lo desconocido se ignora y no se guarda.
  - Claves de registro y ids (expansión, juego, producto, entrada de calendario): cadena no vacía que empieza por letra o número Unicode y solo tiene `\p{L}`, `\p{N}`, `.`, `_`, `-` y `/` (los ids salen de `nameKey`: japonés y coreano valen, y un nombre largo da un id largo, así que no hay tope propio; lo limita el tamaño del archivo); prohibidas `__proto__`, `constructor` y `prototype` en **cualquier** clave de objeto del archivo.
  - Enlaces: solo `http:` o `https:` y que `URL` pueda leer (`parseWebLink`). Imágenes: `''`, enlace `http(s)`, ruta `assets/` sin `..`, sin `//` y sin esquema, o `data:image/<subtipo>;base64,<base64>` de cualquier subtipo de imagen, incluido `svg+xml`, porque la migración ya guarda así las fotos antiguas (`convert-legacy`, `startsWith('data:image/')`). Nunca `javascript:`, `data:` que no sea `image/` en base64 (`data:text/html`…), `blob:` ni otro esquema. Una imagen del archivo solo llega al DOM como `[src]` de `<img>` en `app-picture` tras `safeImage`: nunca en `href`, `innerHTML`, `<object>`, `<iframe>` ni CSS `url()`, porque una SVG solo ejecuta script fuera de `<img>`. Subir fotos nuevas sigue limitado a `IMAGE_TYPES` en el formulario.
  - Longitudes de texto (P6, opción A): al importar no se aplican `NAME_LIMIT`, `NOTES_LIMIT`, `SHOP_LIMIT` ni `ORIGIN_LIMIT`; las limita solo el tamaño del archivo. Sí se exige texto no vacío donde el formato lo pide (nombres).
  - El texto del archivo se muestra solo por interpolación de Angular; nunca `innerHTML`, `bypassSecurityTrust*`, `[href]` sin `safeLink` ni `[src]` sin `safeImage`.
  - Archivo de versión más nueva (`version` > 1): se rechaza con su motivo, no se lee el resto.
- **Datos guardados:** sin claves nuevas en `localStorage` ni versiones nuevas; `ExpansionData`, `ProductData`, `Library`, `Finding`, `CALENDAR`, `NEWS` y `RATES` no cambian de forma. Los ids del catálogo no cambian ni se reutilizan (ADR-018); los ids nuevos siguen `createProduct` (`<expansión>/own-<nombre>`, `-2`, `-3`…). Lo que el usuario guardó, editó o borró gana a las novedades del catálogo (RF-098). Un dato dañado, más nuevo o sin leer no se sobrescribe sin confirmación explícita (ADR-032). `core/migration/convert-legacy.ts` y `readLegacy` se reutilizan sin cambiar su resultado.
- **Escritura:** importar, restablecer una y restablecer todas escriben con **una sola** llamada a `StorageService.saveAll` (todo o nada, con vuelta atrás). Sin espacio o almacenamiento bloqueado → no cambia nada y se avisa.
- **Valores de la spec:** marca de formato `boostermath-backup`, versión `1`; nombre de archivo `boostermath-<todo|id de expansión>-<AAAA-MM-DD>.json` (día local); exportar no cambia nada; hallazgo igual = mismo producto, tienda, precio y enlace; producto propio igual = mismo id o, si no, mismo nombre en la expansión (`matchName`); importar nunca desmarca ni vuelve a mostrar lo oculto; restablecer no toca juegos ni expansiones propios, calendario, noticias, tipos de cambio ni idioma, y no se ofrece en expansiones propias.
- **Textos:** español e inglés con las mismas claves en `src/app/core/i18n/es.json` y `en.json` (bloque `data.*` y lo que se añada a `catalog.*`); nada hardcodeado. Los nombres del usuario no se traducen.
- **Rutas y SEO:** página privada `/data` con `renderMode: Client`, `noindex` con `injectHiddenPage` y fuera del sitemap (ADR-021). Sin datos del usuario en el HTML prerenderizado.
- **Accesibilidad:** cada acción se hace con teclado; el resultado se anuncia (`save-notice`, región viva); el foco vuelve al botón que abrió el diálogo; el selector de archivo tiene nombre accesible.
- **`old/`:** no se edita.

## 1. Context & constraints

- Dan forma al diseño: AC2 (ida y vuelta exacta, fotos incluidas), AC3 (nada cambia hasta confirmar), AC4–AC4d (reglas de combinar, idempotencia), AC5–AC6 (rechazo total y motivos), AC7 (todo o nada), AC8 (archivos de la app antigua y lo descartado), AC9–AC10 (restablecer sin tocar los tipos en uso).
- Constitución: arts. 2, 3, 5-9 y 12 (seguridad: entrada no confiable).
- Lo que ya existe y se reutiliza:
  - `StorageService.saveAll` (varias claves, vuelta atrás) y `decode`/`encode` de `stored-data.ts`: el patrón de `MigrationService` (leer en crudo, decidir, escribir todo junto). `saveAll` emite `_saved`, así que los almacenes abiertos se refrescan sin recargar; las demás pestañas reciben el evento `storage`.
  - `readLegacy` + `convertLegacy` (ADR-033): convierten la app antigua y cuentan lo unido y lo descartado (`summary`).
  - `restoreExpansion` (biblioteca), `createProduct`, `withProduct`, `matchName`, `findingKey`, `addSeeds` (las semillas vuelven solas con `seedRevision: 0`).
  - `effectiveRates` y `PUBLISHED_RATES` (ADR-057).
  - `safe-url.ts`, `IMAGE_TYPES`, `isDay`, `safeColor`, `NAME_LIMIT`, `NOTES_LIMIT`, `HISTORY_LIMIT`.
  - `CatalogStore` (`source`, `isLoading`, `hasFailed`, `isPartial`), `UserDataRepository`, `injectHiddenPage`, `app-confirm-dialog`, `save-notice`/`SaveOutcome`, `link-groups` de `app.ts`.
- Las reglas de precio, sobres, idioma, fecha e imagen de `features/catalog/*.types.ts` que el validador de `core` necesita **suben a `core`** y los formularios las importan de allí (no se duplican). `SHOP_LIMIT` y `ORIGIN_LIMIT` no hacen falta en el validador (P6, A) y se quedan donde están.
- Fuera de alcance (spec §Non-goals): nube, juego suelto, pegar texto, elegir partes, deshacer, copias automáticas, cifrado, borrar los datos antiguos, catálogo publicado, sin conexión.

## 2. Architecture

```text
features/data/data-page ──┐                         features/catalog/expansion-page
 (exportar todo, importar,│                          (exportar y restablecer esta)
  restablecer todas,      │                                     │
  datos antiguos)         ▼                                     ▼
                     core/data/backup/backup.service.ts  (@Service, único con efectos)
                      │  lee claves en crudo (StorageService.read/keys + decode)
                      │  descarga (DOCUMENT, Blob)       escribe (StorageService.saveAll)
                      ▼
   ┌───────────── funciones puras, sin DOM ni almacenamiento ─────────────┐
   │ backup-read.ts    texto → Incoming | error  (reconoce tres familias)  │
   │   ├─ backup-format.ts   validador estricto → objeto nuevo            │
   │   └─ core/migration/legacy-file.ts  app antigua → Legacy             │
   │        └─ readLegacy + convertLegacy (existentes)                    │
   │ backup-merge.ts   Snapshot + Incoming → Snapshot' + Summary          │
   │ backup-export.ts  Snapshot → BackupFile (todo | una expansión)       │
   │ backup-reset.ts   Snapshot → Snapshot' (una | todas del catálogo)    │
   └──────────────────────────────────────────────────────────────────────┘
```

- **`core/data/backup/backup-format.ts`** (interno) — define `BackupFile` v1 y su validador estricto; es la única puerta por la que un dato del archivo llega a lo guardado.
- **`core/data/backup/backup-read.ts`** (interno) — reconoce el archivo (nuevo, export de la app antigua, volcado `v1`) y lo convierte a un `Incoming` común, validado con el mismo validador.
- **`core/migration/legacy-file.ts`** (interno) — adapta un export de la app antigua (una expansión `{csv, finds…}` o `{v: 3, all: true, games, exps}`) y el volcado de claves `boostermath.v1.*` a `Legacy`, para pasarlos por `convertLegacy`.
- **`core/data/backup/backup-merge.ts`** (interno) — aplica la tabla «Combinar» de la spec y produce el resumen.
- **`core/data/backup/backup-export.ts`** y **`backup-reset.ts`** (internos) — construyen el archivo y el estado restablecido.
- **`core/data/backup/backup.service.ts`** (interno) — compone lo anterior con el almacenamiento y el catálogo; dueño de la escritura todo o nada y de la descarga.
- **`features/data/`** (interno) — página privada `/data` y su editor (estado de la pantalla: archivo elegido, resumen, resultado).
- **`features/catalog/expansion-page`** (interno, ya existe) — gana «Exportar expansión» y, solo en expansiones del catálogo, «Restablecer expansión».
- **`shared/ui/dialog/confirm-dialog`** (interno, ya existe) — gana contenido proyectado para el resumen de importación y la oferta de exportar antes.
- **Navegador** (externo) — `localStorage`, `File`, `Blob`, descarga por enlace.

**Decisión principal: un `Snapshot` en memoria y funciones puras, con una sola escritura.** `BackupService` lee una vez, en crudo, todas las claves afectadas (biblioteca, calendario, noticias, tipos y cada `boostermath.v2.expansion.*`) con `decode`, obteniendo para cada una su valor o su estado (`damaged`, `newer`). Las funciones puras calculan el estado siguiente; el servicio lo codifica con `encode` y lo escribe con un `saveAll`. Se elige frente a escribir por los almacenes abiertos (`stage`/`commitAll`, ADR-059) porque una importación toca claves que nadie ha abierto (expansiones sin visitar, expansiones nuevas) y porque `stage` no permite reemplazar con confirmación un dato bloqueado. Es el patrón que ya usa `MigrationService`, lo que hace todo el cálculo testeable sin navegador y garantiza AC3 (el resumen se calcula sin escribir) y AC7 (todo o nada).

**Segunda decisión: un solo validador para las tres familias de archivo.** El archivo nuevo se valida al leerlo; los de la app antigua se convierten con `convertLegacy` y el resultado pasa por el mismo validador antes de combinar. Así hay una sola barrera de seguridad que revisar.

## 3. Interfaces & contracts

```text
backupFormat.readBackup(data: unknown) -> Incoming | 'newer' | 'invalid'
  - data es el resultado de JSON.parse; precondición: ya se comprobó format === 'boostermath-backup'
  - postcondición: Incoming es un objeto nuevo; ninguna referencia al objeto de entrada
  - invariante: cualquier clave prohibida o id con forma inválida en cualquier nivel → 'invalid'
  - reglas por campo (P6, opción A: tipos, rangos, ids, enlaces e imágenes; sin límites de longitud):
      nombres no vacíos tras trim; precios y PVP con el rango del formulario; sobres entero > 0;
      prioridad en el rango de priority-field; idioma en PRODUCT_LANGUAGES o '';
      fechas isDay o ''; color con safeColor; historial ≤ HISTORY_LIMIT entradas;
      límites ideal y max > 0 con el orden de ADR-035; enlaces e imágenes según §0

backupRead.readFile(text: string, catalog: Catalog) -> Incoming | ReadError
  ReadError = 'notJson' | 'notBoosterMath' | 'newer' | 'invalid'
  - reconoce, en este orden: format 'boostermath-backup' → readBackup;
    format 'boostermath-v1-storage' → readLegacy(keys) → convertLegacy → validar;
    export antiguo ({csv: string, finds: array} o {all: true, exps: array}) → legacyFile → convertLegacy → validar;
    otro JSON → 'notBoosterMath'
  - Incoming.discarded = summary de convertLegacy (0 en archivos nuevos)
  - tipos de la app antigua: solo cuentan los que difieren de PUBLISHED_RATES (ADR-057)

legacyFile.fromOldExport(data: unknown) -> Legacy | null
legacyFile.fromStorageDump(data: unknown) -> Legacy | null
  - reutilizan los guardas de legacy-data.ts (se exportan isState e isCustom); null si no encajan
  - nunca escriben; el resultado se entrega a convertLegacy sin tocarlo

backupMerge.mergeBackup(current: Snapshot, incoming: Incoming, catalog: CatalogSource & product ids)
  -> { next: Snapshot, summary: Summary }
  - pura; idempotente: mergeBackup(mergeBackup(s, i).next, i).next ≡ mergeBackup(s, i).next (AC4b)
  - solo cambia las claves que el archivo menciona; las demás salen idénticas (misma referencia)
  - una clave local bloqueada (damaged/newer) que el archivo menciona se sustituye por la del archivo
    combinada con el valor inicial, y se lista en summary.replaced
  - no transmite borrados: nada local desaparece salvo lo que la tabla marca «como bloque»

backupExport.exportAll(snapshot: Snapshot, rates: inherited+edits, now: number) -> { file: BackupFile, missing: string[] }
backupExport.exportExpansion(snapshot: Snapshot, expansionId: string, now: number) -> { file: BackupFile, missing: string[] }
  - puras; missing = claves que no se pudieron leer (damaged/newer); la pantalla avisa antes de descargar
  - readBackup(exportAll(s).file) devuelve un Incoming que, combinado sobre un navegador vacío, da s (AC2)

backupReset.resetExpansion(snapshot: Snapshot, expansionId: string) -> Snapshot
backupReset.resetAll(snapshot: Snapshot, catalogExpansionIds: string[]) -> Snapshot
  - expansión → valor inicial conservando su campo rates (los tipos heredados en uso no cambian, ADR-057)
  - biblioteca → restoreExpansion(id) (quita sus ediciones de nombre, serie, fechas y logo)
  - una expansión damaged/newer → valor inicial (sus rates no se leen y no estaban en uso)
  - biblioteca damaged/newer → no se toca ni se escribe: restablecer no borra juegos ni expansiones propios (ADR-032)
  - solo ids del catálogo actual; una expansión propia no se restablece (precondición)

BackupService (core/data/backup/backup.service.ts, @Service)
  .canWrite: Signal<boolean>                 catálogo cargado y completo (no isLoading, no hasFailed, no isPartial)
  .hasLegacy: Signal<boolean>                hay claves boostermath.v1.* (AC11)
  .exportAll() / .exportExpansion(id) -> { missing: string[] } | 'failed'
  .downloadLegacy() -> 'saved' | 'failed'    volcado {format:'boostermath-v1-storage', version:1, keys:{clave: texto}}
  .preview(file: File) -> Promise<Preview | ReadError | 'tooLarge' | 'noCatalog'>
      Preview = { summary: Summary, token }   no escribe nada (AC3)
  .apply(preview: Preview) -> 'saved' | 'failed' | 'changed' | 'noCatalog'
      - vuelve a leer el Snapshot, vuelve a combinar y escribe con un saveAll
      - 'changed' si aparece un bloqueo que la confirmación no mostró (otra pestaña)
  .resetBlocks(id?: string) -> ResetBlocks   sin id = todas; no escribe
      ResetBlocks = { expansions: { id, name }[], isLibraryBlocked: boolean }
  .resetExpansion(id, seen: ResetBlocks) / .resetAll(seen: ResetBlocks)
      -> 'saved' | 'failed' | 'changed' | 'noCatalog'
      - 'changed' si hay un bloqueo que `seen` no tenía; nada se escribe
  - invariante: un solo saveAll por acción; 'failed' deja el almacenamiento como estaba (AC7)

ConfirmDialog (shared/ui)
  + contenido proyectado entre el mensaje y las acciones (resumen, botón «Exportar antes»)
  - las entradas actuales no cambian; los usos existentes se ven igual
```

## 4. Data model & flow

**Entidades**

- **`BackupFile` v1** (en el archivo): `{ format: 'boostermath-backup', version: 1, scope: 'all' | 'expansion', exportedAt: number, games, gameEdits, hiddenGames, expansions (propias, `ExpansionInfo`), expansionEdits, data: { <expansionId>: ExpansionData sin `rates` }, calendar?, news?, rates? }`. `rates` son las monedas editadas en uso: las de `boostermath.v2.rates` más las heredadas que no son una referencia publicada (ADR-057), para que la ida y vuelta mantenga los tipos que se ven. En `scope: 'expansion'` solo va esa expansión, su edición, y su expansión y juego propios si lo son; sin calendario, noticias ni tipos. No se exportan `game`, `expansion`, `lastExpansions`, `recentExpansions`, preferencias, filtros, idioma ni `migration`.
- **`Incoming`**: la misma forma que `BackupFile` ya validada y normalizada, más `discarded: { findings, marks }`.
- **`Snapshot`**: por clave, `{ status: 'valid', value } | { status: 'damaged' | 'newer' }` para biblioteca, calendario, noticias, tipos y cada expansión guardada.
- **`Summary`**: expansiones nuevas, combinadas y reemplazadas (con nombre), hallazgos añadidos, expansiones cuyos ajustes o ediciones se reemplazan, si trae calendario, noticias o tipos (monedas), y lo descartado.

**Reglas de combinar** (spec «Combinar», ADR-060), por expansión del archivo:

- Hallazgos: unión por `[productId, shop, price, url]`; el local se queda con su historial y disponibilidad.
- Productos del catálogo: marcas `local || archivo`; prioridad `archivo ?? local`; `notes` y `photo` del archivo si los trae, si no los locales; `edits` y `hasExtras` del archivo como bloque (sin ellos en el archivo, se quitan); `ideal`/`max` igual.
- Productos propios: mismo id, o si no mismo `matchName` (bajo el id local), es el mismo producto. Del archivo queda solo `own` (sus datos; si `own.image` viene vacía se conserva la local); marcas, prioridad, observaciones, foto y lo demás siguen las reglas generales de arriba y nunca se borran por sustituir la entrada. En el segundo caso los hallazgos del archivo se reescriben al id local; si el id del archivo choca con un producto del catálogo actual, se le da un id nuevo con `createProduct`. Los locales que no están en el archivo se conservan (P5).
- El enlace de foto (`own.image` o `edits.image`) gana desde el archivo si lo trae; si no, se conserva el local, también dentro de `edits`.
- Entradas de producto vacías se eliminan (`withProduct`).
- `seedRevision` = máximo; `seedKeys` = unión. `rates` de la expansión: el local (los del archivo van a `rates` global).
- Biblioteca: juegos y expansiones propios que faltan se crean y los existentes quedan como en el archivo; `gameEdits` y `expansionEdits` de los juegos y expansiones del archivo, del archivo como bloque; `hiddenGames` unión.
- Calendario y noticias: unión; el mismo id (o enlace en noticias) queda como en el archivo; `hidden` unión.
- Tipos: `edits` = local con cada moneda del archivo encima.

**Flujo principal — importar (AC3, AC4, AC7)**

1. `data-page`: el usuario elige un archivo → `BackupService.preview(file)`.
2. Si `file.size` > 20 MB → `'tooLarge'`. Sin catálogo completo → `'noCatalog'`. Lee `file.text()`.
3. `readFile(text, catalog)` → `Incoming` o motivo. Con motivo, la página lo anuncia; nada cambia.
4. El servicio lee el `Snapshot`, llama a `mergeBackup` y devuelve el resumen; no escribe.
5. La página muestra el resumen en `app-confirm-dialog` (con el aviso de las claves que se reemplazarán por estar dañadas o ser más nuevas).
6. Confirmar → `apply`: vuelve a leer, vuelve a combinar, `encode` de cada clave cambiada (si alguna da `null` → `'failed'`), un `saveAll`. Cancelar → nada.
7. `saveAll` emite `_saved`: los almacenes abiertos se refrescan; otras pestañas reciben `storage`. La página anuncia el resultado.

**Flujo — restablecer (AC9, AC10):** `resetBlocks` → confirmación con «Exportar antes» y, si hay bloqueos, aviso de qué expansiones dañadas o más nuevas se borrarán (spec «Errores», ADR-032) y de que una biblioteca bloqueada no se toca → `resetExpansion`/`resetAll` sobre el `Snapshot` → un `saveAll`. La vista vuelve a sembrar los hallazgos del catálogo con `addSeeds` porque `seedRevision` vuelve a 0.

- Consistencia: cada acción es una transacción de varias claves con `saveAll`. Orden de escritura: expansiones, después biblioteca, calendario, noticias y tipos (si falla la vuelta atrás, el peor caso es una expansión con datos sin su entrada en la biblioteca, que se ve como datos ocultos, nunca una pérdida).
- Migración: ninguna. Ningún formato guardado cambia.

## 5. Testing strategy

| Criterio | Nivel | Qué afirma | Qué se finge |
| --- | --- | --- | --- |
| AC1 | unitario (`backup-export`) + servicio | El archivo de una expansión solo trae esa expansión (y su juego y expansión propios); el almacenamiento no cambia | Descarga (enlace) espiada |
| AC2 | unitario (ida y vuelta pura) + E2E | `merge(vacío, read(exportAll(s)))` reproduce `s` (fotos subidas incluidas); en navegador: exportar, borrar, importar, ver lo mismo | Nada en E2E; catálogo fixture en unitario |
| AC3 | servicio + E2E | `preview` no escribe ninguna clave; cancelar no cambia nada | `localStorage` real de jsdom |
| AC4, AC4b, AC4c, AC4d | unitario (`backup-merge`) | Cada fila de la tabla «Combinar»; segunda importación sin cambios; propio local conservado; calendario, noticias y monedas | Catálogo fixture |
| AC5 | unitario (`backup-read`, `backup-format`) + servicio | No JSON, no BoosterMath, versión 2, > 20 MB (`File` falso con `size`) y un dato inválido por cada regla → motivo y nada escrito | `File` con `size` simulado |
| AC6 | unitario (`backup-format`) + componente | `javascript:`, `data:text/html`, `data:image/svg+xml` sin base64, `__proto__`/`constructor` como clave → rechazo; `data:image/svg+xml;base64` se acepta (P6); un texto con `<img onerror>` se pinta como texto | — |
| AC7 | servicio | `setItem` que lanza `QuotaExceededError` a mitad → resultado `'failed'` y cada clave igual que antes | `localStorage` con cuota simulada |
| AC8 | unitario (`legacy-file`, `backup-read`) | Export antiguo de una expansión, de un juego y de todo, y volcado `v1`, se importan; el resumen cuenta lo descartado | Fixtures de `old/` |
| AC9, AC10 | unitario (`backup-reset`) + servicio + E2E | Queda el valor inicial con `rates` conservado y la edición de la expansión quitada; lo propio, calendario, noticias y tipos en uso no cambian; cancelar no cambia nada | Catálogo fixture |
| AC11 | servicio + componente | Con claves `boostermath.v1.*` aparece la descarga y el archivo trae las claves tal cual; sin ellas no aparece | — |
| AC12 | componente + E2E | Claves es/en iguales; teclado, foco devuelto y anuncio del resultado | — |
| AC13 | componente | La página llama a `injectHiddenPage` (`noindex`); `/data` es `RenderMode.Client` | `SeoService` espiado |

- Accesibilidad (constitución art. 7.3): `e2e/data.a11y.spec.ts` cubre `/data`, sus diálogos y los botones de la expansión.
- La frontera E2E: un recorrido de exportar todo → limpiar → importar → comprobar, uno de archivo inválido y uno de restablecer. Todo lo demás es unitario o de servicio, porque la lógica es pura (ADR-042).
- Debe ser real: `JSON.parse`, `decode`/`encode` y `StorageService.saveAll` (la vuelta atrás es lo que se prueba en AC7). Se finge solo la cuota y la descarga.
- Prueba de propiedad en `backup-merge`: idempotencia sobre los fixtures de AC4.

## 6. Sequencing & dependencies

Cada paso cabe en `review_budget` (≤ 400 líneas y ≤ 12 ficheros, specs incluidas). Tiers previstos con `rsc risk`; el presupuesto es un `developer` y, como mucho, un revisor por tarea.

1. **Reglas a `core` y validador estricto** — las comprobaciones de precio, sobres, prioridad, idioma, fecha e imagen que hoy están en `features/catalog/*.types.ts` suben a `core` y los formularios las usan desde allí (sin duplicar); `backup-format.ts` con `readBackup` y su spec (AC5, AC6), incluida una foto SVG migrada que se acepta y `data:text/html` que se rechaza. — depende de: nada — serie — tier 2.
2. **Archivos de la app antigua** — `core/migration/legacy-file.ts` (export antiguo y volcado `v1` → `Legacy`), exportar `isState`/`isCustom`, y `backup-read.ts` (reconocer, convertir, validar, tipos ADR-057) con specs (AC5, AC8). — depende de: 1 — serie — tier 2.
3. **Combinar** — `backup-merge.ts` con `Snapshot`, `Summary`, reglas de expansión, biblioteca, listas y tipos, y spec con idempotencia (AC4–AC4d). — depende de: 1 — paralelizable con 2 — tier 1.
4. **Exportar y restablecer puros** — `backup-export.ts` y `backup-reset.ts` con specs, incluida la ida y vuelta pura con `readBackup` + `mergeBackup` (AC1, AC2, AC9, AC10). — depende de: 1 y 3 — tier 1.
5. **`BackupService`** — lectura del `Snapshot`, `preview`/`apply` con un `saveAll`, reset, descargas y volcado `v1`, `canWrite`, `hasLegacy`; spec con cuota simulada (AC3, AC5 tamaño, AC7, AC11). — depende de: 2, 3 y 4 — tier 2.
6. **Página `/data`** — `features/data/` (página y editor), ruta cliente, enlace en «Secciones» de `app.ts`, `ConfirmDialog` con contenido proyectado, textos `data.*` es/en, `noindex` (AC3, AC11–AC13). — depende de: 5 — tier 1.
7. **Expansión** — «Exportar expansión» y «Restablecer expansión» (solo del catálogo) en `expansion-page`, con confirmación y «Exportar antes», textos es/en (AC1, AC9, AC12). — depende de: 5 y 6 (`ConfirmDialog`) — tier 1.
8. **E2E y documentación de arquitectura** — tres recorridos Playwright (AC2, AC5, AC9) y `arquitectura.md`: §1 (`core/data/backup/`), §5.2 (formato de export) y §6 (`/data`). — depende de: 6 y 7 — tier 0.

- En las tareas, el paso 6 se parte en T006 y T009.
- Paralelo posible: 2 y 3 (ficheros disjuntos). El resto en serie.
- Orden obligado: el validador (1) antes que todo lo que lo usa; el servicio (5) antes de la UI.

## 7. Risks & open decisions

**Riesgos** (de más a menos)

| Riesgo | Disparador | Impacto | Mitigación |
| --- | --- | --- | --- |
| Un export propio no vuelve a entrar | Un dato migrado de la app antigua fuera de un rango del formulario (p. ej. precio 0) | Rompe AC2 | P6 (A) quita longitudes y admite las SVG; para rangos, prueba de ida y vuelta con un fixture migrado desde `old/`; si falla, se para y se pregunta |
| Combinar mal un propio por nombre | Dos propios con el mismo nombre en una expansión, o id del archivo que choca con uno del catálogo | Datos mezclados o hallazgos huérfanos | Remapeo de id con reescritura de hallazgos; tests de choque; supuesto de la spec |
| Archivo grande bloquea la página | 20 MB de JSON con fotos, validación síncrona | La pestaña se congela unos segundos | Lectura asíncrona con `File.text()`; validación lineal sin regex con retroceso; prueba con un archivo de ~5 MB. Sin Web Worker salvo medida |
| La cuota real es menor que el archivo | `localStorage` ~5 MB por origen | La importación falla con «No hay espacio» | Es el comportamiento pedido (AC7); el aviso lo explica |
| Vuelta atrás incompleta | El navegador acepta unas escrituras y rechaza deshacerlas | Estado mezclado | Orden de escritura de §4; mismo riesgo aceptado en ADR-059 |
| Tipos en uso cambian al importar o restablecer | Se importan o borran `rates` de expansiones | Precios en euros distintos | `rates` de la expansión nunca se importa ni se borra; las monedas del archivo van a `boostermath.v2.rates` |
| Otra pestaña cambia datos entre resumen y confirmación | Dos pestañas abiertas | El resumen no coincide | `apply` vuelve a combinar sobre lo actual; un bloqueo nuevo → `'changed'` y se repite |

**Decisión abierta**

- Ninguna. P6 se respondió el 2026-12-13 con la opción A (aplicada en §0, §3 y el paso 1). Texto original de la pregunta: **P6 — Reglas de validación frente a datos que ya están guardados.** La spec pide «las mismas reglas que al escribirlo a mano (tipos, rangos, longitudes)», pero la migración desde la app antigua guardó datos sin esos límites (la app antigua no limitaba observaciones, tiendas ni nombres, y aceptaba fotos `data:image/*` de cualquier tipo). Opciones: **(A, recomendada)** el archivo cumple tipos, enumerados, rangos numéricos, ids, enlaces e imágenes; las longitudes de texto solo las limita el tamaño del archivo (el texto nunca se ejecuta); **(B)** reglas completas del formulario y un export con datos antiguos largos se rechaza; **(C)** reglas completas, pero los textos largos se recortan y el resumen lo dice. Cierra cuando responda el usuario; cambia solo el paso 1.

**Supuestos tomados en el plan** (no cambian lo que se construye; se registran aquí)

- Ruta `/data` (las privadas existentes van en inglés: `/favorites`, `/calendar`, `/news`), en el grupo «Secciones» del menú.
- El código va en `core/data/backup/` (nuevo tema de ADR-055) y el adaptador de la app antigua en `core/migration/`.
- Catálogo incompleto (`isPartial`) cuenta como no cargado para importar y restablecer, como en la migración.
- Exportar con claves que no se pueden leer: se pregunta antes de descargar, nombrando lo que falta.
- El volcado de datos antiguos es `{ format: 'boostermath-v1-storage', version: 1, keys: { <clave>: <texto> } }`, y se importa por `readLegacy` + `convertLegacy`.
- «Restablecer todas» afecta solo a las expansiones del catálogo actual; los datos de expansiones que ya no están en el catálogo no se tocan.
- Restablecer conserva el `rates` guardado de la expansión para no cambiar los tipos en uso.
- El nombre del archivo no se traduce (`boostermath-todo-…` / `boostermath-<id>-…`).

## Tasks
<!-- generated by tasks on 2026-12-13; IDs are stable, do not renumber -->

### Reglas comunes a todas las tareas

- El `developer` lee: su fila y su bloque de abajo, §0 (restricciones globales) de este plan, las secciones que su bloque cita y §9, §10 y §12 de `02-DOCS/wiki/product/arquitectura.md`.
- **Sin git de escritura:** nadie ejecuta `git add`, `commit`, `push`, `stash`, `checkout` ni abre PR. Ninguna tarea se cierra con un commit. No se lanza `/documentar`. Sin dependencias nuevas (`package.json` y `package-lock.json` no cambian). `old/` solo se lee.
- **Diff de una tarea sin commits:** es exactamente la lista «Ficheros» de su bloque. Un fichero nuevo se revisa entero. Un fichero existente que ninguna tarea anterior tocó: `git diff -- <ficheros>`. Un fichero ya tocado por una tarea anterior: antes de editarlo se copia a la carpeta temporal `Tnnn/` que indique el coordinador (fuera del repo) y el diff es `git diff --no-index <copia> <fichero>`.
- Tocar un fichero fuera de la lista se avisa en la respuesta, con el motivo. Si el diff supera 400 líneas o 12 ficheros, se para y se avisa (salvo T003 y T005, abajo).
- **Comprobación:** `npm run check:fast` en verde en cada tarea. `npm run check` solo al cierre. TDD: el test primero, en rojo por el motivo correcto.
- Test de componente solo para lo que el E2E no alcanza (constitución art. 7.2 y 7.3, `REVIEW.md`); la lógica se prueba en el editor.
- T003 y T005 rondan las 420 líneas, specs incluidas: no se paran por eso; se terminan y su revisión se trocea (código y spec), como pide `AGENTS.md`.
- `[P]`: ficheros disjuntos. Comparten árbol de trabajo, así que `check:fast` se da por válido cuando las dos han terminado.

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T001 |  | Implementar el validador estricto `readBackup` | `backup-format.spec.ts` rojo y luego verde; `npm run check:fast` | — | AC5, AC6 | 2 |
| T002 | [P] | Leer archivos de la app antigua y reconocer las tres familias | `legacy-file.spec.ts` y `backup-read.spec.ts` verdes; `npm run check:fast` | T001 | AC5, AC8 | 2 |
| T003 | [P] | Implementar `mergeBackup` | `backup-merge.spec.ts` verde, con idempotencia; `npm run check:fast` | T001 | AC4, AC4b, AC4c, AC4d | 1 |
| T004 |  | Implementar exportar y restablecer puros, con la ida y vuelta de `old/` | `backup-export.spec.ts` y `backup-reset.spec.ts` verdes, incluida la ida y vuelta; `npm run check:fast` | T001, T002, T003 | AC1, AC2, AC9, AC10 | 1 |
| T005 |  | Implementar `BackupService` | `backup.service.spec.ts` verde; `npm run check:fast` | T002, T003, T004 | AC1, AC3, AC5, AC7, AC9, AC10, AC11 | 2 |
| T006 |  | Añadir la página `/data` con exportar todo y datos antiguos | `data-editor.spec.ts` verde; `npm run check:fast` | T005 | AC11, AC12, AC13 | 1 |
| T009 |  | Añadir importar y restablecer todas en `/data` (va antes de T007) | `data-editor.spec.ts` verde; `npm run check:fast` | T006 | AC3, AC8, AC10, AC12 | 1 |
| T007 |  | Añadir exportar y restablecer en la expansión | `expansion-backup.spec.ts` verde; `npm run check:fast` | T005, T009 | AC1, AC9, AC12 | 1 |
| T008 |  | Cubrir los recorridos E2E y de accesibilidad y documentar la arquitectura | `npm run check:fast`; `npx playwright test --project=e2e e2e/data.spec.ts` y `npx playwright test --project=a11y e2e/data.a11y.spec.ts` verdes; `data.spec.ts` comprueba que `/data` es `noindex`, como `news.spec.ts` | T006, T007, T009 | AC2, AC5, AC6, AC9, AC12, AC13 | 0 |

Riesgo: tiers de §6 (previstos con `rsc risk`); `implement` los recalcula sobre el diff real.

### T001 — Validador estricto

**Leer además:** spec «Behaviour» (Exportar, Validación del archivo); §3 `backupFormat.readBackup`; §4 «Entidades».

**Ficheros:** nuevos `src/app/core/data/backup/backup-format.ts` y `.spec.ts`; existentes `src/app/features/catalog/product-edit.types.ts`, `product-edit-form/product-edit-form.ts` (único que importa `PVP_CURRENCIES`), `src/app/core/data/product/product.ts`, `src/app/core/utils/safe-url.ts` y `safe-url.spec.ts`.

**Hacer:** subir a `core` solo lo que el validador necesita y hoy vive en `features/catalog` (`PVP_CURRENCIES`); los formularios lo importan de `core`. Reutilizar `core/utils/type-guards`, `parsePrice` (mismo rango numérico), `readPriority` (entero >= 1), `PRODUCT_LANGUAGES`, `isDay`, `safeColor`, `HISTORY_LIMIT`, `parseWebLink` y los guardas `isInfo`, `isFinding`, `isProductFields`, `isProductEdits`. Las reglas de ids, imágenes, claves prohibidas y longitudes son las de §0. No se cambia qué aceptan los formularios.

**Interfaces**
- Produces:
  ```ts
  interface BackupFile {
    format: 'boostermath-backup'; version: 1; scope: 'all' | 'expansion'; exportedAt: number;
    games: Library['games']; gameEdits: Library['gameEdits']; hiddenGames: string[];
    expansions: ExpansionInfo[]; expansionEdits: Library['expansionEdits'];
    data: Record<string, Omit<ExpansionData, 'rates'>>;
    calendar?: typeof CALENDAR.initial; news?: typeof NEWS.initial;
    rates?: Record<string, number>;
  }
  type Incoming = BackupFile & { discarded: { findings: number; marks: number } };
  readBackup(data: unknown): Incoming | 'newer' | 'invalid'
  ```
- `discarded` es cero en archivos nuevos. El objeto devuelto se construye campo a campo, sin referencias ni `...` del de entrada.
- El spec tiene un caso de rechazo por cada regla, una foto `data:image/svg+xml;base64` aceptada, `data:text/html` y `javascript:` rechazados, `__proto__`, `constructor` y `prototype` rechazados, y textos largos aceptados (P6). Ids: se aceptan un propio con nombre en japonés y en coreano y un id de más de 200 caracteres (generados con `createProduct`); se rechazan los que empiezan por símbolo o tienen espacios.

### T002 — Archivos de la app antigua

**Leer además:** spec «Archivos de la app antigua»; §3 `backupRead` y `legacyFile`; en `old/app.js`, solo las funciones que escriben el export (buscar `v: 3`).

**Ficheros:** nuevos `src/app/core/migration/legacy-file.ts`, `legacy-file.spec.ts`, `src/app/core/data/backup/backup-read.ts`, `backup-read.spec.ts`; existente `src/app/core/migration/legacy-data.ts` (solo exportar `isState` e `isCustom`).

**Interfaces**
- Consumes: `readBackup`, `Incoming` (T001); `readLegacy(texts: ReadonlyMap<string, string>)`, `LEGACY_PREFIX`, `convertLegacy(legacy, catalog)` (sin cambiar su resultado).
- Produces:
  ```ts
  fromOldExport(data: unknown): Legacy | null
  fromStorageDump(data: unknown): Legacy | null
  type ReadError = 'notJson' | 'notBoosterMath' | 'newer' | 'invalid';
  readFile(text: string, catalog: { games; expansions }): Incoming | ReadError
  ```
- Orden de reconocimiento: `format: 'boostermath-backup'`; `format: 'boostermath-v1-storage'` (`{ format, version: 1, keys: Record<string, string> }`); export antiguo (`{csv: string, finds: array}` o `{all: true, exps: array}`); otro JSON es `'notBoosterMath'`.
- Lo convertido pasa por `readBackup` antes de devolverse. `discarded = { findings: summary.findings.discarded, marks: summary.marks.discarded }`. De los tipos antiguos solo entran los que difieren de `PUBLISHED_RATES` (ADR-057).
- El spec incluye `old/nav_backup/boostermath-kz-v17.json` (import de JSON) con el catálogo de `public/data`. **Si ese archivo real sale `'invalid'`, no se relaja ninguna regla: se para y se pregunta.**

### T003 — Combinar

**Leer además:** spec «Combinar» (tabla entera); §3 `backupMerge`; §4 «Entidades» y «Reglas de combinar».

**Ficheros:** nuevos `src/app/core/data/backup/backup-merge.ts` y `backup-merge.spec.ts`.

**Interfaces**
- Consumes: `Incoming` (T001); `findingKey`, `createProduct(data, expansionId, catalogIds, fields) -> {data, id}`, `withProduct`, `matchName`, los tipos `Library` y `ExpansionData`, y las definiciones `LIBRARY`, `CALENDAR`, `NEWS`, `RATES`, `expansionDefinition(id)` (sus `initial`).
- La «misma oferta» es `[productId, shop, price, url]` (spec), que no es `findingKey` (incluye el idioma): comparar por los cuatro campos.
- Produces:
  ```ts
  type Slot<T> = { status: 'valid'; value: T } | { status: 'damaged' | 'newer' };
  interface Snapshot {
    library: Slot<Library>; calendar: Slot<typeof CALENDAR.initial>;
    news: Slot<typeof NEWS.initial>; rates: Slot<typeof RATES.initial>;
    expansions: Record<string, Slot<ExpansionData>>;   // sin clave = valor inicial
  }
  interface Summary {
    added: string[]; merged: string[]; overwritten: string[]; replacedExpansions: string[];   // nombres
    replacedLists: ('library' | 'calendar' | 'news' | 'rates')[];
    addedFindings: number; hasCalendar: boolean; hasNews: boolean; currencies: string[];
    discarded: { findings: number; marks: number };
  }
  mergeBackup(current: Snapshot, incoming: Incoming, catalog: { games; expansions }): { next: Snapshot; summary: Summary }
  ```
- Producto propio coincidente: del archivo queda solo `own`; marcas (`local || archivo`), prioridad, observaciones y foto locales no se borran (§4). El spec lo prueba, también con `image` vacía en el archivo.
- Pura: no muta `current` ni `incoming`; lo no mencionado sale con la misma referencia.

### T004 — Exportar y restablecer puros

**Leer además:** spec «Exportar» y «Restablecer»; §3 `backupExport` y `backupReset`; §7, primer riesgo.

**Ficheros:** nuevos `src/app/core/data/backup/backup-export.ts`, `backup-export.spec.ts`, `backup-reset.ts`, `backup-reset.spec.ts`.

**Interfaces**
- Consumes: `BackupFile` (T001), `readFile` (T002), `Snapshot` y `mergeBackup` (T003), `restoreExpansion(library, id)`.
- Produces:
  ```ts
  exportAll(snapshot: Snapshot, rates: Record<string, number>, now: number): { file: BackupFile; missing: string[] }
  exportExpansion(snapshot: Snapshot, expansionId: string, now: number): { file: BackupFile; missing: string[] }
  resetExpansion(snapshot: Snapshot, expansionId: string): Snapshot
  resetAll(snapshot: Snapshot, catalogExpansionIds: string[]): Snapshot
  ```
- `missing` son las claves de `localStorage` en estado `damaged` o `newer`. `scope: 'expansion'` no lleva calendario, noticias ni tipos, y solo su juego y expansión propios. `rates` de cada expansión no va en `data`. Restablecer conserva el `rates` de la expansión. Una expansión `damaged`/`newer` queda en su valor inicial; una biblioteca `damaged`/`newer` sale igual (misma referencia), para no borrar lo propio. El spec cubre ambos.
- **Ida y vuelta (obligatoria):** `readFile(old/nav_backup/boostermath-kz-v17.json)` -> `mergeBackup` sobre vacío = `s`; `exportAll(s)` -> `JSON.stringify` -> `readFile` -> `mergeBackup` sobre vacío es igual a `s`, salvo los `rates` de expansión, que van a `rates` global. Repetirla con añadidos sintéticos: foto subida (también SVG), textos largos, producto, juego y expansión propios, calendario, noticias y tipos. **Si falla, se para y se pregunta: no se cambia una regla de validación ni se recorta el dato.**

### T005 — BackupService

**Leer además:** spec «Importar» y «Errores»; §3 `BackupService`; §4 «Flujo principal», «Flujo restablecer» y orden de escritura; §0 «Entrada no confiable» y «Escritura».

**Ficheros:** nuevos `src/app/core/data/backup/backup.service.ts` (`@Service()`) y `backup.service.spec.ts`.

**Interfaces**
- Consumes: `StorageService.read(key)`, `keys(prefix)`, `saveAll(texts): boolean`; `decode`, `encode`; `CatalogStore.source`, `isLoading`, `hasFailed`, `isPartial`; `LEGACY_PREFIX`; las funciones de T002 a T004; `PUBLISHED_RATES`.
- Produces:
  ```ts
  canWrite: Signal<boolean>; hasLegacy: Signal<boolean>;
  exportAll({ isConfirmed? }): { missing: string[] } | 'failed'
  exportExpansion(id, { isConfirmed? }): { missing: string[] } | 'failed'
  downloadLegacy(): 'saved' | 'failed'
  preview(file: File): Promise<{ summary: Summary; token } | ReadError | 'tooLarge' | 'noCatalog'>
  apply(preview): 'saved' | 'failed' | 'changed' | 'noCatalog'
  interface ResetBlocks { expansions: { id: string; name: string }[]; isLibraryBlocked: boolean }
  resetBlocks(id?): ResetBlocks      // sin id = todas las del catálogo; no escribe
  resetExpansion(id, seen: ResetBlocks) / resetAll(seen): 'saved' | 'failed' | 'changed' | 'noCatalog'
  ```
- Con `missing` no vacío y sin `isConfirmed`, no descarga. Los tipos exportados son los de `boostermath.v2.rates` más los heredados de expansiones que no son una referencia publicada. Nombre: `boostermath-<todo|id>-<AAAA-MM-DD>.json` (día local). Un solo `saveAll` por acción; si algún `encode` da `null`, `'failed'`.
- El spec cubre: `preview` no escribe; `File.size` > 20 MB; cuota que falla a mitad y deja cada clave igual; `'changed'` al importar y al restablecer; expansión y biblioteca bloqueadas (la biblioteca no se escribe); volcado `v1` con las claves tal cual; un archivo de ~5 MB.

### T006 — Página `/data`: exportar y datos antiguos

**Leer además:** spec «What the user can do», «What result they get» (tabla de textos) y «Exportar»; §0 «Textos», «Rutas y SEO» y «Accesibilidad».

**Ficheros (9):** nuevos `src/app/features/data/data-page/data-page.ts`, `.html`, `src/app/features/data/data-editor.ts` y `data-editor.spec.ts`; existentes `src/app/app.ts`, `app.routes.ts`, `app.routes.server.ts`, `core/i18n/es.json`, `en.json`. Sin `.scss` salvo necesidad.

**Interfaces**
- Consumes: `BackupService.exportAll({ isConfirmed })`, `downloadLegacy()`, `hasLegacy` (T005); `app-confirm-dialog`; `app-save-notice`/`SaveOutcome`; `injectHiddenPage`.
- Produces: ruta `data` (`RenderMode.Client`, `noindex`; el proyecto no tiene sitemap), enlace en el grupo «Secciones» con `data.page.title`, claves `data.*`, `DataPage` y su editor.
- Exportar todo (si hay `missing`, se nombra lo que falta y se pregunta) y descargar datos antiguos solo si `hasLegacy`. El resultado se anuncia.

### T009 — Página `/data`: importar y restablecer todas

**Leer además:** spec «Importar», «Restablecer», «Errores» y la tabla de textos; §4 «Flujo principal» y «Flujo restablecer»; §0 «Accesibilidad».

**Ficheros (9):** nuevos `src/app/shared/ui/dialog/reset-dialog/reset-dialog.ts` y `.html`; existentes `features/data/data-page/data-page.ts`, `.html`, `features/data/data-editor.ts`, `data-editor.spec.ts`, `shared/ui/dialog/confirm-dialog/confirm-dialog.html`, `core/i18n/es.json`, `en.json`. Los que creó T006 y los JSON se copian antes (reglas comunes).

**Interfaces**
- Consumes: `preview`, `apply`, `resetBlocks`, `resetAll(seen)`, `canWrite`, `exportAll` (T005); la página de T006.
- Produces:
  - `ConfirmDialog` con `<ng-content />` entre el mensaje y las acciones; los usos actuales se ven igual.
  - `app-reset-dialog` (`shared/ui`, presentacional, sin servicios): inputs `heading`, `message`, `confirmLabel`, `lost: string[]` (nombres dañados o más nuevos) e `isLibraryBlocked`; outputs `exportRequested`, `confirmed`, `closed`. Usa `app-confirm-dialog` y proyecta el aviso y «Exportar antes».
- Importar: resumen (con lo descartado y lo que se reemplaza), confirmar o cancelar, motivo de cada error, `'changed'` repite el resumen. Restablecer todas: `resetBlocks`, diálogo, `resetAll(seen)`; `'changed'` vuelve a preguntar. El aviso dice que lo nombrado se borrará y, si la biblioteca está bloqueada, que no se toca. Sin catálogo completo lo explica y no importa ni restablece. El foco vuelve al botón que abrió el diálogo y el selector de archivo tiene nombre accesible.

### T007 — Expansión

**Leer además:** spec «Exportar», «Restablecer» y «Errores»; §0 «Valores de la spec», «Textos» y «Accesibilidad».

**Ficheros (6):** existentes `src/app/features/catalog/expansion-page/expansion-page.ts`, `.html`, `core/i18n/es.json`, `en.json` (copiar los JSON antes, reglas comunes); nuevos `features/catalog/expansion-backup.ts` (editor) y `expansion-backup.spec.ts`.

**Interfaces**
- Consumes: `BackupService.exportExpansion(id, { isConfirmed })`, `resetBlocks(id)`, `resetExpansion(id, seen)`; `app-reset-dialog` (T009: `heading`, `message`, `confirmLabel`, `lost`, `isLibraryBlocked`, `exportRequested`, `confirmed`, `closed`); `found().isOwn`.
- Produces: «Exportar expansión» en toda expansión; «Restablecer expansión» solo en las del catálogo, con confirmación que dice qué se pierde, ofrece «Exportar antes» y avisa si sus datos están dañados o son más nuevos (se borrarán) o si la biblioteca está bloqueada (no se toca); `'changed'` vuelve a preguntar; claves `catalog.*`. La acción `restore` que ya existe (deshacer ediciones de la expansión) no cambia: la nueva es `reset`.

### T008 — E2E y arquitectura

**Leer además:** §5 (AC2, AC5, AC6, AC9, AC12); `arquitectura.md` §1, §5.2 y §6; `e2e/migration.spec.ts` solo como patrón.

**Ficheros:** nuevos `e2e/data.spec.ts` y `e2e/data.a11y.spec.ts` (patrón de los `*.a11y.spec.ts` del repo); existente `02-DOCS/wiki/product/arquitectura.md`.

**Hacer:** tres recorridos: exportar todo, limpiar, importar y comparar (con una foto subida); archivo inválido, motivo y nada cambia; restablecer una expansión, cancelando y confirmando. En el de importar, un nombre con etiquetas HTML (`<img src=x onerror=...>`) se ve como texto (AC6). `data.a11y.spec.ts`: `/data`, el diálogo del resumen, el de restablecer y la expansión con sus botones nuevos. Localizar por rol, nombre o texto. En `arquitectura.md`: §1 (`core/data/backup/`), §5.2 (formato de export) y §6 (`/data`).

### Cierre (no es una tarea)

1. T001 a T009 con su comprobación hecha.
2. `npm run check` completo en verde, `verify` y panel de revisión.
3. `security-audit` vuelve a `"off"` en `.claude/settings.json`, y se comprueba que `git diff -- .claude/settings.json` sale vacío. Antes de que el usuario revise para el `git add`.
4. Sin commit, push ni PR: el usuario revisa antes de cada `git add`.

## Review Workload Forecast

| Dimension | Forecast | Why |
| --- | --- | --- |
| Estimated changed lines | 2000 a 2600 | 9 tareas de 150 a 420 líneas, specs incluidas |
| Files / areas | unos 35: `core/data/backup`, `core/migration`, `features/data`, `features/catalog`, i18n, rutas, E2E, arquitectura | §2 y bloques de tarea |
| Risk | máximo 2; tres tareas tier 2 (T001, T002, T005) | entrada no confiable y escritura |
| Suggested delivery | revisión troceada por tarea; una sola entrega, sin PR hasta que el usuario lo diga | supera `line_budget` 400; T003 y T005 pasan por poco y se revisan en dos trozos |
