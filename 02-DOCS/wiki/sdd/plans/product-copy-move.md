---
type: plan
title: Plan — Copiar y mover un producto a otra expansión
description: Diseño técnico y tareas de product-copy-move.
tags: [sdd, plan]
timestamp: 2026-12-12T13:00:00Z
topic: sdd
slug: product-copy-move
status: approved-autopilot
---

# Plan — Copiar y mover un producto a otra expansión

> Spec: [product-copy-move](../specs/product-copy-move.md) · Constitución: [constitution](../constitution.md) · Decisión: ADR-059 · Estado: aprobado en piloto automático
> Actualizado: 2026-12-12

## 0. Global Constraints

- **Capas:** `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra. `src/app/testing/` solo desde specs.
- **Arquitectura §9:** ficheros y carpetas en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; selectores con prefijo `app-`; schemas en mayúsculas (`PRODUCT_TRANSFER_FORM_SCHEMA`); tipos derivados del schema (`ProductTransferForm`); claves i18n `<feature>.<bloque>.<clave>` en camelCase; booleanos con `is/has/can`; signals sin sufijo `Signal`; clases CSS en BEM (`bloque`, `bloque__elemento`, `bloque--modificador`, `bloque__elemento--modificador`).
- **Arquitectura §10:**
  1. `inject()` siempre; privados con `_`.
  2. `DestroyRef` como campo fuera del constructor; `takeUntilDestroyed()` sin args en constructor, con `this._destroyRef` fuera.
  3. Tipos inferidos siempre que se pueda; no anotar lo que TypeScript infiere, tampoco en los retornos de privados. Tipo explícito solo si no puede inferir o infiere otro.
  4. `signal`, `computed`, `linkedSignal`, `resource`/`rxResource`/`httpResource`, Signal Forms. Prohibido `FormGroup` y `BehaviorSubject` para estado.
  5. En HTML: `@let` para valores solo de plantilla; `ng-template` solo si se usa 2+ veces.
  6. Sin funciones que solo llamen a otra.
  7. Sin comentarios en el código.
  8. Reutilizar antes de crear: `shared/ui` → `shared/pipes` → `core/utils` → `core/validators` → `core/guards` → `shared/constants` → `shared/styles`. Si algo se repite 2 veces, extraer. `npm run check:dup` falla con un bloque repetido de 5 líneas o 50 tokens en `src/app` o `src/styles.scss` (sin specs ni `testing/`).
  9. `hasValue()` antes de `value()`.
  10. Código muerto fuera; reducir deuda en los ficheros que se tocan sin ampliar el alcance.
  11. CSS con BEM: el bloque es el componente y se llama como su fichero; solo clases de su bloque o de un bloque global de `src/styles.scss`; modificadores de una palabra; un estado accesible (`aria-current`, `aria-invalid`) se estiliza por su atributo; sin selectores por etiqueta en componentes (solo base global y `:host`); clases literales o `[class.bloque__elemento--modificador]`, nunca `[class]`, `[ngClass]` ni interpolación, tampoco en `host`; en SCSS sin `&--` ni `&__`; las pruebas no localizan por clase (rol, nombre, texto o atributos). Un componente tiene `.scss` solo si lo necesita; estilos solo con tokens, variables y mixins de `shared/styles`.
  12. Angular al día (ADR-051): servicios con `@Service()`, no `@Injectable({ providedIn: 'root' })`; sin `standalone: true` ni `changeDetection: OnPush` escritos; `input()`, `output()`, `model()`, enlaces del anfitrión en `host`; un formulario que se abre al pulsar va con `@defer (when abierto; prefetch on idle)`, el `@if` dentro y `@error` con `app-load-error-dialog`.
- **Arquitectura §12:** sin `innerHTML` con datos del usuario, estado global mutable fuera de un store, lógica de precio en la plantilla, tipos duplicados del schema, colores o textos fijos, `any` (se usa `unknown` y estrechamiento), suscripciones manuales para cargar datos, `ng-template` de un solo uso ni comentarios; catálogo y datos del usuario solo por repositorios.
- **Formularios:** Signal Forms de `@angular/forms/signals` (`form`, `FormField`, reglas en `<feature>Rules`); el schema se declara `as const`; el guardado pasa por el servicio editor y el resultado por `SaveOutcome`.
- **Dependencias:** ninguna nueva; `package.json` no cambia.
- **Textos:** español e inglés con las mismas claves en `src/app/core/i18n/es.json` y `en.json`; nada hardcodeado. Los nombres del usuario no se traducen.
- **Datos:** sin claves ni versiones de almacenamiento nuevas; `ExpansionData`, `ProductData`, `Library` y `Finding` no cambian de forma; `core/migration/` no cambia; el catálogo publicado no cambia; `price-rule` no cambia. Los ids nuevos siguen `createProduct` (`<expansión>/own-<nombre>`, con `-2`, `-3`… si choca) y `createExpansion` (ADR-018: un id no se reutiliza).
- **Valores de la spec:** nombres recortados, no vacíos, 120 caracteres como máximo (`NAME_LIMIT`); nombre repetido = igual tras `trim()` y sin distinguir mayúsculas (`toLocaleLowerCase`); numeración «nombre (n)» con n desde 2, el primer libre, añadida al nombre entero; si pasa de 120, se recorta el final del nombre (y sus espacios finales) antes de « (n)». Solo los productos propios se mueven (ADR-040). La expansión de origen no es destino. Juegos ocultos no se ofrecen.
- **Publicado:** sin datos del usuario en el HTML prerenderizado (art. 5.8, 8.7).
- **`old/`:** no se edita.
- **Git:** rama `feature/product-copy-move`; commit, push y PR solo en piloto automático, contra `develop`.

## 1. Context & constraints

- Dan forma al diseño AC3 (mover lleva todo y quita del origen), AC6 (numeración), AC8 (nada a medias ante fallo u otra pestaña), AC9 (aviso con enlace al destino), AC15 (expansión nueva creada junto con la copia).
- Constitución: arts. 5.1, 5.2, 5.5, 5.7, 5.8, 6.1–6.4, 6.6, 7.2, 7.3, 8.7 y 12.
- Lo que ya existe y se reutiliza:
  - `core/data/product/product-edit.ts`: `createProduct` (id libre en el destino), `withProduct`, `deleteProduct` (quita un propio y sus hallazgos).
  - `core/data/library/library-edit.ts`: `createExpansion` (id libre contra catálogo, biblioteca y claves guardadas, con `DEFAULT_LIMITS` y `DEFAULT_RATES`).
  - `CatalogStore.view(expansion)`: producto tal como se ve (ediciones, `hasExtras`, marcas, `notes`, `photo`, `asset`) y hallazgos con las semillas del catálogo (`addSeeds`). `CatalogStore.games()` ya excluye los juegos ocultos.
  - `StorageService.saveAll` escribe varias claves y deshace todo si una falla (lo usa la migración).
  - `CatalogEditor` (ids de expansión guardados), `ProductEditor`, `product-panel` (lo usan la ficha y las vistas de marcas, ADR-046), `ListFocus` (devuelve el foco al recuento si la tarjeta desaparece, como al borrar).
  - `shared/ui`: `form-modal`, `form-actions`, `select-field` (con `labels` y `emptyLabel`), `text-field`, `field-error`, `save-notice`, `SaveOutcome`, `load-error-dialog`. `nameRules` de `catalog-edit.types.ts`.
- Confirmado del supuesto de la spec: el precio escrito en la tarjeta para calcular es estado del componente, no del producto; no viaja.
- Fuera de alcance (spec §Non-goals): varios productos a la vez, hallazgos sueltos, deshacer, fusionar, cambiar el catálogo, `import-export`.

## 2. Architecture

```text
[ product-item ] --'copy' | 'move'--> [ product-panel ] --abre (@defer)--> [ product-transfer-form ]
                                              |                                   |
                                     outcome de la página <-- aviso con enlace ---+
                                                                                  v
                                                                   [ ProductTransferEditor ]
                                                     |                 |                     |
                                              CatalogStore      transferProduct (puro)   CatalogEditor.newExpansion
                                                     \                 |                     /
                                                      v                v                    v
                                     UserDataRepository.expansion(origen | destino), .library
                                                                   |
                                                       commitAll -> StorageService.saveTogether -> saveAll
```

- **product-transfer** (`core/data/product/product-transfer.ts`, puro): `freeName` y `transferProduct`. Construye el producto propio del destino con sus datos y hallazgos y, al mover, el origen sin él.
- **Escritura conjunta** (`core/storage`): cada almacén abierto prepara su texto (`stage`) y `StorageService.saveTogether` escribe todas las claves o ninguna; `commitAll` traduce a `'saved' | 'failed' | 'blocked'`.
- **ProductTransferEditor** (`features/catalog/product-transfer-editor.ts`): lista los destinos, comprueba que nada cambió desde que se abrió el formulario, compone la acción pura y guarda de una vez origen, destino y, si hay expansión nueva, biblioteca.
- **CatalogEditor.newExpansion** (sin guardar): la parte de `createExpansion` que calcula biblioteca e id; `createExpansion` pasa a ser `newExpansion` + guardar.
- **product-transfer-form** (`features/catalog`): juego, expansión (con la opción «Nueva expansión») y nombre de la nueva; dice qué se lleva y, al mover, que sale del origen.
- **product-item / product-panel:** «Copiar a…» siempre y «Mover a…» si `isOwn`; el panel abre el formulario con `@defer`.
- **SaveOutcome / save-notice** (`shared/ui/form/save-notice`): además del fallo, un aviso de éxito con texto y enlace, en el mismo sitio (cabecera de la página), sin posición fija, scroll ni foco nuevos y sin el estilo de error. Lo pintan la ficha y las vistas de marcas, que ya tienen `<app-save-notice>`.

**Decisión principal (ADR-059):** copiar y mover es una sola escritura conjunta de hasta tres claves (`boostermath.v2.expansion.<origen>`, `…<destino>` y `boostermath.v2.library`), todas o ninguna, sobre `saveAll`. Así un fallo no deja un producto duplicado, perdido ni una expansión vacía (AC8, AC15). La alternativa, guardar el destino y luego borrar del origen con dos `saveAtomic`, deja un duplicado si falla la segunda escritura y obliga a deshacer a mano.

## 3. Interfaces & contracts

```text
core/data/product/product-transfer.ts (puro)
  freeName(name: string, taken: readonly string[]) -> string
    - taken se compara con trim + toLocaleLowerCase; si name no choca, se devuelve igual
    - si choca: `${base} (n)`, n = 2, 3… el primero libre; base = name recortado por el final
      (y sin espacios finales) para que el total no pase de NAME_LIMIT (120)
  transferProduct({
    mode: 'copy' | 'move',
    product: producto visto (campos con ediciones, hasExtras, marcas, priority, notes, photo, asset),
    findings: hallazgos visibles de ese producto (con semillas),
    source: { id: string, data: ExpansionData },
    target: { id: string, data: ExpansionData, catalogIds: readonly string[], names: readonly string[] },
  }) -> { source: ExpansionData, target: ExpansionData, id: string, name: string }
    - own = { name: freeName(...), packs, pvp, extras, origin, language, date, image: image || asset }
      (solo las claves de PRODUCT_SHAPE, en su orden)
    - id con createProduct(target.data, target.id, catalogIds, own); entrada nueva al final de products
    - ProductData del destino: own + hasExtras (solo si es false) + isFavorite/priority/isWished/
      isObtained/notes/photo cuando tienen valor; transferProduct omite false, null y '' (withProduct solo quita undefined)
    - findings del destino = los suyos + copia de findings con productId = id nuevo (historial y
      updatedAt intactos)
    - mode 'move': source = deleteProduct(source.data, product.id); 'copy': source sin cambios (mismo objeto)
    - precondición (la comprueba el editor): source.id !== target.id

core/storage
  store.stage(next: T) -> Staged | 'blocked' | 'invalid'        (nuevo en lo que devuelve open())
    - 'blocked' con la misma regla que save sin isConfirmed (block() !== null, o hay en disco algo no leído)
    - 'invalid' si encode devuelve null
    - 'invalid' también si leer el almacenamiento lanza (acaba en 'failed')
    - Staged = { key, text, settle() }; settle hace lo que un save correcto: hasRead = true, value = next,
      block = null, hasSaveFailed = false
  StorageService.saveTogether(staged: readonly Staged[]) -> boolean
    - saveAll de todos los textos; si falla, nada cambia ni en disco ni en memoria; si sale bien, settle() de cada uno
  commitAll(storage: StorageService, ...stages) -> 'saved' | 'failed' | 'blocked'        (commit.ts)
    - algún 'blocked' -> 'blocked'; algún 'invalid' o saveTogether false -> 'failed'

features/catalog
  CatalogEditor.newExpansion(gameId, fields: Pick<ExpansionFields, 'name' | 'logo'>) -> { library, id } | null
    - null si el juego no es visible; no guarda
    - createExpansion(gameId, fields) = newExpansion + saveAtomic; con null devuelve { result: 'blocked', id: '' }
    - el editor de transferencia pasa { name: newName.trim(), logo: '' }
  ProductTransferEditor
    destinations(sourceId) -> { id, name, expansions: { id, name }[] }[]
      - CatalogStore.games() en su orden, sin la expansión de origen
    transfer({ mode, source: CatalogExpansion, seen: producto visto al abrir, gameId,
               target: { expansionId } | { newName } })
      -> { result: 'saved' | 'failed' | 'blocked', gameId, gameName, expansionId, name, expansionName }
      - gameId, gameName, expansionId: los del destino al guardar (expansión nueva: su id); name: nombre final
        del producto
      - catalogIds y names del destino: de su CatalogExpansion y de su view(...) al confirmar (nombres ya
        editados); expansión nueva: ambos vacíos
      - destino renombrado, con productos nuevos o llevado a otro juego: se guarda y se numera con lo actual
      - 'blocked': el producto ya no está o su vista (producto + hallazgos) no es igual a `seen`;
        'move' y no es propio; destino = origen, borrado u oculto; juego no visible con newName;
        alguna de las claves bloqueada
      - solo prepara las claves que cambian: destino siempre, origen al mover, biblioteca con newName
      - 'saved' y 'failed'/'blocked' cumplen commitAll: todo o nada
  PRODUCT_TRANSFER_FORM_SCHEMA = { gameId: '', expansionId: '', newName: '' } as const
    - NEW_EXPANSION: valor de expansionId para «Nueva expansión» que no puede ser un id (no lo da nameKey)
    - productTransferRules: gameId requerido; expansionId requerido (que exista lo comprueba el editor, no la regla);
      newName con nameRules solo si expansionId = NEW_EXPANSION
    - al cambiar de juego, expansionId vuelve a ''
  product-transfer-form: inputs expansion, product, mode, notice (outcome de la página); output closed
    - valores iniciales: juego del origen, sin expansión
    - al guardar bien: outcome de la página recibe el aviso (copiado | movido, nombre final,
      «juego · expansión», enlace ['/juegos', gameId, expansionId] con lo que devuelve transfer) y el formulario se cierra
    - 'failed' | 'blocked': se queda abierto con el aviso de form-actions
  ProductAction += 'copy' | 'move'

shared/ui/form/save-notice
  SaveOutcome.settle(result, notice?: { message: string, params, link: readonly string[], linkLabel: string })
    - notice solo se guarda si result = 'saved'; cualquier settle nuevo lo sustituye o lo borra
  SaveNotice: input notice; región role="status" siempre presente y distinta de .form-error; dentro, con
    notice, el bloque global .notice con texto traducido y enlace (RouterLink); sin posición fija, scroll ni foco
```

## 4. Data model & flow

- Sin formatos nuevos (ADR-059). Se escriben `products`, `findings` de `boostermath.v2.expansion.<id>` (origen al mover, destino siempre) y `expansions` de `boostermath.v2.library` al crear expansión.
- El producto del destino siempre es propio (`own`), sin `edits`: es una foto de lo que se ve (spec, suposición 6). Una imagen que solo venía del catálogo (`asset`) pasa a `image`.
- Las semillas del catálogo del producto copiado se copian con el id nuevo; en el origen no cambian. Al mover un propio no hay semillas.
- Flujo (mover a una expansión nueva):
  1. «Mover a…» → el panel abre el formulario (`@defer`) con una foto del producto visto.
  2. El usuario elige juego, «Nueva expansión» y escribe el nombre; confirma.
  3. `ProductTransferEditor.transfer` compara la vista actual con la foto; pide `newExpansion` → `{ library, id }`; abre `expansion(id)` (vacía); llama a `transferProduct`.
  4. `commitAll(storage, library.stage, origen.stage, destino.stage)` → `saveAll` escribe las tres o ninguna.
  5. Los signals de los almacenes cambian; la ficha pierde la tarjeta (el foco va al recuento con `ListFocus`), la biblioteca muestra la expansión nueva y las vistas de marcas la tarjeta en su sitio.
  6. La página muestra el aviso con el nombre final y el enlace al destino; el usuario no cambia de página.
- Otra pestaña: los almacenes se refrescan con el evento `storage`; la comparación con la foto (paso 3) y `stage` (clave bloqueada o no leída) dan `'blocked'`.
- Migración: ninguna.

## 5. Testing strategy

| Criterio | Nivel | Comprueba | Finge |
| --- | --- | --- | --- |
| AC1, AC2 | Unitario y E2E | `transferProduct` copia: campos vistos, `own` sin `edits`, `image || asset`, datos del usuario, origen intacto; recorrido con recarga | — |
| AC3 | Unitario y E2E | Mover: todo en destino, nada en origen; recuentos ±1; vista de favoritos una sola vez | — |
| AC4 | E2E | Editar y borrar la copia no cambia el original | — |
| AC5 | Unitario y E2E | `destinations` sin origen ni juegos ocultos; destino en otro juego | — |
| AC6 | Unitario y E2E | `freeName`: «Caja (3)», mayúsculas y espacios, 120 caracteres, «Caja (2) (2)»; aviso con el nombre final | — |
| AC7 | E2E | Cancelar y Escape, con nombre nuevo escrito: almacenamiento igual | — |
| AC8 | Unitario y E2E | `saveTogether`/`commitAll`: fallo en la 2.ª o 3.ª clave deja disco y memoria iguales; clave bloqueada; vista cambiada → `'blocked'`; en E2E, almacenamiento lleno y cambio desde otra pestaña | `setItem` que lanza `QuotaExceededError` |
| AC9 | E2E | Aviso con producto y destino; el enlace abre la expansión de destino | — |
| AC10 | E2E | Formulario y aviso en inglés; nombres sin traducir | — |
| AC11 | E2E (a11y) | Teclado completo, foco de vuelta (botón tras copiar, recuento tras mover), axe WCAG 2.1 AA, 360 px sin scroll horizontal | — |
| AC12 | `check:meta` | HTML publicado sin datos del usuario | — |
| AC13 | Comprobación | `npm run check` = 0; `package.json` sin cambios | — |
| AC14 | E2E | Del catálogo: «Copiar a…» sin «Mover a…»; propio: los dos | — |
| AC15 | Unitario y E2E | `newExpansion` + transferencia en una escritura; nombre vacío o > 120: error y nada cambia | — |

- Unitarios solo de lógica pura, almacenamiento, reglas y el editor (art. 7.2, ADR-042). El formulario no lleva test de componente: lo cubre el E2E.
- E2E en `e2e/product-copy-move.spec.ts` y `e2e/product-copy-move.a11y.spec.ts`, móvil y escritorio, con el almacenamiento real del navegador.

## 6. Sequencing & dependencies

| ID | [P] | Tarea | Hecho cuando | Depende de | Criterio | Riesgo |
| --- | --- | --- | --- | --- | --- | --- |
| T001 |  | Núcleo con TDD: `product-transfer.ts` (`freeName`, `transferProduct`), `stage` en `open()`, `saveTogether` y `commitAll` | Unitarios en rojo y luego en verde; `npm run check:fast` = 0 | — | AC1–AC4, AC6, AC8 | 2 |
| T002 | | `CatalogEditor.newExpansion`, `ProductTransferEditor`, `PRODUCT_TRANSFER_FORM_SCHEMA` y reglas; aviso de éxito en `SaveOutcome`/`save-notice` | Unitarios del editor (destinos, `'blocked'` por vista cambiada, expansión nueva en la misma escritura) y de las reglas en verde; `check:fast` = 0 | T001 | AC5, AC8, AC9, AC15 | 2 |
| T003 | | `product-transfer-form`, acciones en `product-item`/`product-panel`, aviso en ficha y marcas, textos es/en; E2E del camino principal | E2E de AC1–AC9, AC14, AC15 en verde en móvil y escritorio | T002 | AC1–AC9, AC14, AC15 | 2 |
| T004 | | Idioma, accesibilidad, 360 px, publicado, capturas y documentación | `npm run check` = 0 y archivo de verificación con capturas | T003 | AC10–AC13 | 1 |

- Ficheros previstos: T001 6 (3 + specs); T002 ~9; T003 ~13 (form ts/html/scss, item ts/html, panel ts/html, 2 páginas html, es/en, E2E). T003 puede pasar de 12 ficheros: se revisa en dos trozos (formulario y textos / cableado y E2E).
- Orden duro: T001 antes que todo (contrato de escritura); T002 antes que la UI.

## 7. Risks & open decisions

1. **Escritura conjunta en `core/storage` (ADR-032).** Un `settle` que no se aplique, o un fallo a medias, deja memoria y disco distintos. Mitigación: tests de `saveTogether` con fallo en cada posición y almacenes abiertos; `saveAll` ya restaura lo anterior.
2. **Producto cambiado en otra pestaña sin detectarlo.** Mitigación: comparar la vista completa (producto y hallazgos) con la foto al abrir, en el editor; E2E con dos pestañas.
3. **Foco al mover.** La tarjeta y el formulario desaparecen en el mismo ciclo. Mitigación: `ListFocus` ya lo resuelve al borrar; E2E con teclado de AC11.
4. **Imagen del catálogo (`asset`) como `image`.** Si el archivo no existe, la copia no tiene imagen. Impacto bajo: `app-picture` cae al siguiente origen, como hoy.
5. **Repetición (`check:dup`).** Otro bloque `@defer` en `product-panel` y otra lista de juegos/expansiones. Mitigación: reutilizar `select-field`, `nameRules` y el patrón existente; si `jscpd` salta, extraer.

**Decisiones abiertas:** ninguna.

Para deshacerlo se revierte la rama: no cambia ningún formato guardado ni ninguna dependencia.

## Tasks

<!-- generated by tasks on 2026-12-12; IDs are stable, do not renumber -->

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T001 |  | Implement el núcleo con TDD: `core/data/product/product-transfer.ts` (`freeName`, `transferProduct`), `stage` en `StorageService.open`, `saveTogether` y `commitAll` | `npx ng test --watch=false --no-coverage --include='src/app/core/data/product/product-transfer.spec.ts' --include='src/app/core/storage/storage.service.spec.ts' --include='src/app/core/storage/commit.spec.ts'` rojo antes y verde después, con los casos del bloque T001; `npm run check:fast` en 0 | — | AC1, AC2, AC3, AC4, AC6, AC8 | 2 |
| T002 |  | Add `CatalogEditor.newExpansion`, `ProductTransferEditor`, `product-transfer.types.ts` (schema y reglas) y el aviso de éxito en `SaveOutcome` y `save-notice`, con TDD | `npx ng test --watch=false --no-coverage --include='src/app/features/catalog/**/*.spec.ts' --include='src/app/shared/ui/form/save-notice/*.spec.ts'` rojo antes y verde después, con los casos del bloque T002; `npm run check:fast` en 0 | T001 | AC5, AC8, AC9, AC15 | 2 |
| T003 |  | Add `product-transfer-form`, las acciones en `product-item` y `product-panel`, el aviso en ficha y vistas de marcas, los textos es/en y `e2e/product-copy-move.spec.ts` | `npm run check:fast` y `npm run check:i18n` en 0; `npm run check:e2e` en 0, o con `e2e/calendar.spec.ts:140` como único fallo, anotado; un recorrido por AC1–AC9, AC14 y AC15 en móvil y escritorio | T002 | AC1, AC2, AC3, AC4, AC5, AC6, AC7, AC8, AC9, AC14, AC15 | 2 |
| T004 |  | Add `e2e/product-copy-move.a11y.spec.ts`, cubrir inglés, teclado, 360 px y HTML publicado, escribir la verificación con capturas y cerrar | `npm run check` termina con 0, o su único fallo es `e2e/calendar.spec.ts:140`, anotado (entonces `check:a11y`, `check:meta`, `check:secrets`, `check:ids` y `check:dup` en 0 uno a uno y la CI de la PR confirma el `check` completo); `git diff develop -- package.json package-lock.json` vacío; `02-DOCS/wiki/sdd/verifications/product-copy-move.md` con resultados y capturas | T003 | AC10, AC11, AC12, AC13 | 1 |

Orden: T001 → T002 → T003 → T004. Ninguna es paralela: cada una consume la anterior. El riesgo es previsto y **no calculado** (`rsc` no está en la caché local y no se descarga); `implement` lo calcula sobre el diff real y ese manda. En todas: restricciones de §0, sin dependencias nuevas, sin git salvo lo que diga el coordinador. Los contratos de §3 se copian abajo.

**T001 — Interfaces** (§3 `product-transfer`, `core/storage`; §4; spec «Qué se lleva», «Mover», «Nombre repetido», «Fallos»)

- Consumes: `createProduct(data, expansionId, catalogIds, fields) -> {data, id}`, `withProduct`, `deleteProduct` (`core/data/product/product-edit.ts`); `PRODUCT_SHAPE` y `NAME_LIMIT` (localizarlos con búsqueda); `encode`/`decode` (`core/storage/stored-data.ts`); `StorageService.open`, `saveAll`.
- Produces: `freeName(name: string, taken: readonly string[]) -> string`: compara con `trim()` + `toLocaleLowerCase`; sin choque devuelve igual; si choca, `${base} (n)`, n desde 2, el primero libre; `base` se recorta por el final (y sin espacios finales) para no pasar de `NAME_LIMIT`.
- Produces: `transferProduct({ mode: 'copy' | 'move', product, findings, source: { id, data }, target: { id, data, catalogIds, names } }) -> { source, target, id, name }`. `product` es el producto visto (`CatalogStore.view(...).products[n]`); `own = { name: freeName(...), packs, pvp, extras, origin, language, date, image: image || asset }` (solo claves de `PRODUCT_SHAPE`, en su orden); id con `createProduct`, al final de `products`; `ProductData` destino = `own` + `hasExtras` (solo si es `false`) + `isFavorite`, `priority`, `isWished`, `isObtained`, `notes`, `photo` si tienen valor (se omiten `false`, `null` y `''`; `withProduct` solo quita `undefined`); findings destino = los suyos + copia de `findings` con `productId` nuevo (historial y `updatedAt` intactos); `move`: `source = deleteProduct(source.data, product.id)`; `copy`: `source` es el mismo objeto. Precondición `source.id !== target.id`.
- Produces: `store.stage(next) -> Staged | 'blocked' | 'invalid'` (nuevo en lo que devuelve `open()`): `'blocked'` con la misma regla que `save` sin `isConfirmed` (o si `block() !== null`); `'invalid'` si `encode` da `null`; `Staged = { key, text, settle() }`, y `settle` hace lo que un `save` correcto (`hasRead = true`, `value`, `block = null`, `hasSaveFailed = false`); si leer el almacenamiento lanza, `'invalid'`.
- Produces: `StorageService.saveTogether(staged: readonly Staged[]) -> boolean` (`saveAll` de todos los textos; si falla, nada cambia en disco ni en memoria; si sale bien, `settle()` de cada uno); `commitAll(storage: StorageService, ...stages) -> 'saved' | 'failed' | 'blocked'` en `commit.ts` (algún `'blocked'` → `'blocked'`; algún `'invalid'` o `saveTogether` falso → `'failed'`).
- Casos: campos vistos y `own` sin `edits`; `image || asset`; datos del usuario; copiar no toca el origen; mover lo vacía del producto y sus hallazgos; «Caja (3)»; mayúsculas y espacios; 120 caracteres; «Caja (2) (2)»; fallo de `setItem` (`QuotaExceededError`) en la 1.ª, 2.ª y 3.ª clave deja disco y memoria iguales; clave bloqueada o no leída.

**T002 — Interfaces** (§3 `features/catalog`, `save-notice`; spec «Destino», «Expansión nueva», «Fallos»)

- Consumes: T001; `createExpansion` de `core/data/library/library-edit.ts` y `CatalogEditor.createExpansion` (con sus ids guardados); `CatalogStore.games()` (ya sin ocultos), `findGame`, `view(expansion)`; `UserDataRepository.expansion(id)`, `.library`; `ProductEditor.isOwn(expansion, id)`; `nameRules` (`catalog-edit.types.ts`).
- Produces: `CatalogEditor.newExpansion(gameId, fields: Pick<ExpansionFields, 'name' | 'logo'>) -> { library, id } | null` (`null` si el juego no es visible; no guarda); `createExpansion` = `newExpansion` + `saveAtomic`, mismo comportamiento (con `null`, `{ result: 'blocked', id: '' }`). El editor de transferencia pasa `{ name: newName.trim(), logo: '' }`.
- Produces: `ProductTransferEditor` (`features/catalog/product-transfer-editor.ts`): `destinations(sourceId) -> { id, name, expansions: { id, name }[] }[]` (orden de `games()`, sin la expansión de origen); `snapshot(source: CatalogExpansion, productId)` -> producto visto y sus hallazgos, o `undefined` (es el `seen`); `transfer({ mode, source, seen, gameId, target: { expansionId } | { newName } }) -> { result: 'saved' | 'failed' | 'blocked', gameId, gameName, expansionId, name, expansionName }` (`gameId`, `gameName` y `expansionId`: los del destino al guardar, o el id de la nueva; `name`: nombre final del producto); guarda con `commitAll(inject(StorageService), ...)`.
- Datos del destino: `catalogIds` y `names` salen de su `CatalogExpansion` y de su `view(...)` al confirmar (nombres ya editados); expansión nueva: ambos `[]`. Si otra pestaña lo renombró, le añadió productos o lo llevó a otro juego, se guarda igual y se numera con lo actual.
- `'blocked'`: el producto ya no está o `snapshot` actual no es igual a `seen`; `move` de un producto no propio; destino = origen, borrado u oculto; juego no visible con `newName`; alguna clave bloqueada. Solo se preparan las claves que cambian (destino siempre, origen al mover, biblioteca con `newName`) y van en un único `commitAll`.
- Produces: `features/catalog/product-transfer.types.ts`: `PRODUCT_TRANSFER_FORM_SCHEMA = { gameId: '', expansionId: '', newName: '' } as const`, `ProductTransferForm`, `NEW_EXPANSION` (valor que no puede ser un id), `productTransferRules` (`gameId` requerido; `expansionId` requerido, sin comprobar que exista (eso lo hace el editor, para que un destino borrado dé `'blocked'` con aviso); `newName` con `nameRules` solo con `NEW_EXPANSION`). El vaciado de `expansionId` al cambiar de juego lo hace el formulario (T003).
- Produces: `SaveOutcome.settle(result, notice?: { message: string, params, link: readonly string[], linkLabel: string })`: `notice` solo se guarda si `result === 'saved'`; cualquier `settle` posterior lo sustituye o lo borra; signal `notice` legible. `SaveNotice`: input `notice` opcional; región `role="status"` siempre presente, distinta de `.form-error` (no hereda el estilo de error); dentro, solo con `notice`, el bloque global `.notice` con texto traducido y enlace `RouterLink`. Se queda donde está `app-save-notice` (cabecera): sin posición fija, scroll ni foco nuevos. Los usos actuales no cambian.
- Casos: destinos sin origen ni juegos ocultos; destino en otro juego; `'blocked'` por vista cambiada, producto borrado y destino borrado u oculto; destino renombrado o con productos nuevos se guarda y numera; expansión nueva en la misma escritura; fallo de escritura sin expansión vacía; reglas con nombre vacío y de más de 120; `notice` guardado y borrado.

**T003 — Interfaces** (§2, §3 `product-transfer-form`; §4 flujo; spec «What the user can do», «What result they get», «Behaviour»; AC1–AC9, AC14, AC15)

- Consumes: T002; `shared/ui` `form-modal`, `form-actions`, `select-field` (`labels`, `emptyLabel`), `text-field`, `field-error`; `SaveOutcome`; `ListFocus`. Patrón de formulario: `product-notes`.
- Produces: `features/catalog/product-transfer-form/`: inputs `expansion`, `product`, `mode: 'copy' | 'move'`, `notice` (el `SaveOutcome` de la página); output `closed`. Nombra el producto, el modo y lo que va con él (hallazgos con historial, foto, observaciones, marcas); con `move` avisa de que sale del origen. Juego inicial = el de origen, sin expansión; al cambiar de juego `expansionId` vuelve a `''`; opción «Nueva expansión» con campo de nombre.
- `seen` se capta con `snapshot` una sola vez al abrir y no se recalcula (si se recalcula, no se detecta el cambio de otra pestaña).
- Al guardar bien: `notice.settle('saved', {...})` con «copiado» o «movido», nombre final, «juego · expansión» y enlace `['/juegos', gameId, expansionId]` (datos que devuelve `transfer`), y se cierra; `'failed'` o `'blocked'`: sigue abierto con el aviso de `form-actions`.
- `ProductAction` suma `'copy' | 'move'`; botones con el mismo patrón de `id` y `aria-labelledby` que los de `product-item`: «Copiar a…» siempre, «Mover a…» solo si `isOwn`. `product-panel` abre el formulario con `@defer (when …; prefetch on idle)`, `@if` dentro y `@error` con `app-load-error-dialog`.
- Aviso: `expansion-page` y `marks-page` pasan `[notice]` a su `app-save-notice`. Textos nuevos en `es.json` y `en.json`.
- E2E con almacenamiento real: recarga, recuentos ±1, vista de favoritos una sola vez, «Caja (3)» en el aviso, cancelar y Escape sin cambios, almacenamiento lleno y cambio desde otra pestaña, enlace del aviso, nombre no válido de expansión nueva. Las pruebas no localizan por clase.
- En este Windows `e2e/calendar.spec.ts:140` ya fallaba antes (campo de fecha): si es el único fallo, se anota y no se toca.
- `npm run check:dup` en 0: si el bloque `@defer` o las listas se repiten, se extraen.
- Unos 13 ficheros: se revisa en dos trozos (formulario, tipos y textos / cableado y E2E).

**T004 — Interfaces** (§5 AC10–AC13; spec «How it proves it»)

- Consumes: T003 completo.
- Produces: `e2e/product-copy-move.a11y.spec.ts` (teclado completo, foco de vuelta al botón tras copiar y al recuento tras mover, axe WCAG 2.1 AA, 360 px sin desplazamiento horizontal); recorrido en inglés con nombres sin traducir; `check:meta` en 0; capturas móvil y escritorio en el archivo de verificación. Corrige en el código lo que descubra.
- La documentación y el vault (`/documentar product-copy-move`) los lanza el coordinador, no el `developer`.

## Review Workload Forecast

| Dimension | Forecast | Why |
| --- | --- | --- |
| Estimated changed lines | 1100–1500 | T001 ~300, T002 ~350, T003 ~500, T004 ~150, con specs y E2E |
| Files / areas | ~30: `core` (product, storage, i18n), `shared/ui/form`, `features/catalog`, `e2e` | §6 |
| Risk | tier 2 previsto en T001–T003 (sin calcular) | Escritura conjunta de datos del usuario |
| Suggested delivery | una rama y una PR, revisión por tarea y panel de cierre troceado | El total supera `line_budget` (400); cada trozo de revisión cabe, T003 en dos |
