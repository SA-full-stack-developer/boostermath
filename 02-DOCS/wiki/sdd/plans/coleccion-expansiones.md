---
type: plan
title: Plan — Colecciones de expansiones
description: Cómo se construye coleccion-expansiones — colecciones del catálogo en games.json, colecciones propias en la biblioteca, conversión de «serie», sobres en secciones y selectores agrupados.
tags: [sdd, plan, catalogo, colecciones]
timestamp: 2027-01-01T00:00:00Z
topic: sdd
slug: coleccion-expansiones
status: approved-autopilot
---

# Plan — Colecciones de expansiones

> Aprobado en piloto automático el 2027-01-01, con las respuestas del usuario a D1 y D2 (§7). Origen: [spec coleccion-expansiones](../specs/coleccion-expansiones.md), aprobada, con el boceto también aprobado. Decisión: [ADR-092](../decisions.md), aceptada. Rama `feature/coleccion-expansiones`.

## 0. Restricciones globales

Alcance y seguridad:

- Sin dependencias nuevas. No se edita `old/`. Sin secretos. Nada contra `main`.
- No se editan colecciones ni expansiones del catálogo (ADR-086). No hay subcolecciones ni página, dirección, metadatos, filtros, límites o totales por colección.
- Una regla que no se pueda cumplir: parar y preguntar.

Valores exactos:

- Colección del catálogo: id `megaevolucion`, nombre `Megaevolución`, logo `assets/expansiones/megaevolucion.webp` (480x108) y logo inglés `assets/expansiones/megaevolucion-en.webp` (480x98). No se añaden imágenes.
- Sus ocho expansiones: `megaevolucion`, `fuegos-fantasmales`, `heroes-ascendentes`, `equilibrio-perfecto`, `caos-creciente`, `oscuridad-absoluta`, `dominio-delta` y `flowing-fists`. Sin colección: `30-aniversario` y `gem-pack`.
- Orden de las secciones: colecciones del catálogo, «Otras expansiones», colecciones propias. Dentro de cada bloque, por la expansión más reciente (`releaseDay`); dentro de una colección, el orden actual.
- Textos: «Otras expansiones» / «Other expansions»; «Nueva colección» / «New collection»; «Sin colección» / «No collection».
- Nombre: obligatorio, 120 caracteres como máximo (`NAME_LIMIT`), único en su juego según `matchName`.
- `boostermath.v2.library` pasa de la versión 1 a la 2. El archivo de copia sigue en `version: 1`.
- Paquete inicial: 500 kB como máximo (última medida anotada, 493,36 kB). El presupuesto no se sube sin preguntar.
- WCAG 2.1 AA (spec, AC14); controles nuevos de 44 px. Sin desplazamiento horizontal. CLS 0,1 o menos.

Reglas de `arquitectura.md` que aplican:

- §1: las features no se importan entre sí; `core/` no tiene UI ni importa `features/`; sin barriles; los ficheros nuevos nacen agrupados por tema. §5.2: un formato guardado que cambia sube `version` y trae `upgrade` con test; los identificadores del catálogo no se cambian ni se reutilizan. §7: estilos solo con tokens. §8: `es.json` y `en.json` con las mismas claves.
- §9: ficheros `kebab-case`; clases `PascalCase`; miembros `camelCase` y privados con `_`; selectores `app-`; esquemas `*_FORM_SCHEMA`; claves `<feature>.<bloque>.<clave>`; booleanos `is/has/can`; signals sin sufijo `Signal`.
- §10.1 `inject()` siempre. §10.2 `DestroyRef` como campo; `takeUntilDestroyed()` sin argumento en el constructor y con `this._destroyRef` fuera. §10.3 tipos inferidos. §10.4 signals y Signal Forms, sin `FormGroup` ni `BehaviorSubject`. §10.5 `@let` para valores solo de plantilla; `ng-template` solo si se usa dos veces o más.
- §10.6 sin funciones que solo llamen a otra. §10.7 sin comentarios en el código. §10.8 reutilizar antes de crear y extraer a la segunda repetición (`check:dup`: 5 líneas o 50 tokens). §10.9 `hasValue()` antes de `value()`. §10.10 sin código muerto.
- §10.11 bloque BEM igual al nombre del fichero; sin selectores de etiqueta salvo `:host`, `&--`, `&__`, `[class]` ni `ngClass`; clases literales o `[class.x]`; los tests no localizan por clase.
- §10.12 `@Service()`, no `@Injectable`; sin `standalone: true` ni OnPush explícito; nada experimental; `input()/output()/model()`; eventos del anfitrión en `host`. Ventana que se abre con un clic: `@defer (when …; prefetch on idle)`, con `@if` dentro y `@error` con `app-load-error-dialog`.
- §12 prohíbe: `innerHTML` con datos del usuario, estado global mutable fuera de un store, lógica de precios en plantillas, tipos duplicados del esquema, colores o textos fijos en el código, `any`, suscripciones manuales para cargar datos, comentarios innecesarios y mezclar catálogo y datos del usuario fuera de los repositorios.

## 1. Contexto y restricciones

| Hecho | Consecuencia |
| --- | --- |
| Una colección pertenece a un juego y hay un solo nivel (spec, Comportamiento) | La identidad es juego + id; la expansión guarda un `collectionId` opcional |
| `serie` vale «Megaevolución» o «Edición especial» en el catálogo; «30.º Aniversario» va suelta (AC2b) | La agrupación se declara aparte; no se deduce de `serie` |
| `games.json` ya lista los ficheros de cada juego | La colección y sus miembros se declaran ahí: un fichero en vez de ocho |
| `expansionEdits` conserva la «serie» que el usuario puso a expansiones del catálogo, y `changedFields` la compara con la publicada | `series` no se borra del modelo: sin ella, todas las ediciones antiguas parecerían cambios. No se muestra ni agrupa (ADR-086) |
| El lector de copias solo conserva las claves que conoce | Sin ampliarlo, las colecciones se perderían al importar sin avisar |
| El `upgrade` de un dato guardado no puede leer el catálogo | No sabe si «Megaevolución» ya existe: se resuelve al mostrar |
| La app solo permite editar expansiones propias | El selector de colección aparece solo en ellas (AC7) |
| ADR-075: `/juegos/:game` lleva a la portada con el juego elegido; los sobres solo los pinta `game-detail` | Un único sitio que cambiar para «página del juego» y «portada» |
| `.booster-list` centra los sobres y solo la usa `game-detail` | Se alinea a la izquierda en la regla global |
| La calculadora elige por defecto la primera expansión de la lista | El valor inicial sigue saliendo del orden actual; solo se agrupa lo que se ve |
| Una colección vacía no sale como grupo, pero se edita y se borra (AC4c) | Hace falta un sitio que las liste: ventana «Colecciones» (D1) |

## 2. Arquitectura

```text
public/data/games.json ──> CatalogRepository ─┐
   (collections por juego)                    ├─> viewGames ──> CatalogStore.games()
localStorage library v2 ──> UserDataRepository┘        │        juego { collections, expansions }
        ^          ^                                   │
        │          │                     core/data/library/collection-view
        │          │                       (orden y grupos, funciones puras)
        │          │                                   │
        │          │          ┌────────────────────────┼──────────────────────┐
        │          │     pack-sections          expansion-page        selectores agrupados
        │          │     (en game-detail)       (nombre)              (calculadora, copiar o mover)
        │          │
        │     CatalogEditor <── collections-dialog, collection-form, expansion-form
        │
   series-to-collections <── upgrade v1 a v2, convertLegacy, readBackup
```

Responsabilidades:

- `core/data/catalog`: lee y valida las colecciones de `games.json` y pone su `collectionId` a cada expansión. `logosIn` da los logos por idioma, para el sobre y el título.
- `core/data/library/collection-view` (nuevo): junta colecciones del catálogo y propias, resuelve la de cada expansión y forma los grupos ordenados.
- `core/data/library/collection-edit` (nuevo): crear, editar y borrar colecciones propias sobre la biblioteca, sin efectos.
- `core/data/library/series-to-collections` (nuevo): convierte la «serie» de las expansiones propias en colecciones propias. Una función para las tres entradas.
- `features/catalog/games/pack-sections` (nuevo): pinta las secciones; sale de `game-detail`, que conserva acciones y ventanas.
- `features/catalog/collections/collections-dialog` y `collection-form` (nuevos): lista, alta, edición y borrado.
- `features/catalog/collections/collection-fields` (nuevo): campos de nombre y logo con sus reglas. Los usan `collection-form` y `expansion-form`, para no repetirlos.
- `shared/ui/form/select-field` y `search-select-field`: admiten grupos opcionales; sin ellos se comportan como hoy.

**Decisión principal: la colección es una entidad con id, no un texto en la expansión.** El logo, el cambio de nombre en todos los sitios (AC5) y las colecciones vacías (AC4c) necesitan un registro propio. Agrupar por el texto `series` evitaría migrar, pero cada cambio de nombre tocaría todas las expansiones y una colección vacía no podría existir.

**Coincidencia de nombres.** Si una colección propia tiene el mismo nombre (`matchName`) o el mismo id que una del catálogo en su juego, manda la del catálogo: la propia no se lista y sus expansiones salen en la del catálogo. Se resuelve en la vista y no se reescribe nada. Cubre la «serie» antigua «Megaevolución» y las colecciones que el catálogo añada después.

## 3. Interfaces y contratos

```text
games.json, por juego
  collections?: [{ id, name, logo?, logoEn?, expansions: [fichero] }]
  - una expansión figura en una colección como máximo y su fichero está en el juego
  - sin el campo, el juego no tiene colecciones

Colección en la vista: { id, gameId, name, logo, logoEn?, isOwn }

viewGames(catalog, library) -> juegos con collections y expansions
  - collections: las del catálogo y las propias no tapadas, también las vacías
  - collectionId de cada expansión: el de una colección visible del juego, o ausente
  - un collectionId que no existe cuenta como «sin colección»; nunca falla

groupExpansions(juego) -> [{ collection | null, expansions }]
  - sin grupos vacíos; cada expansión sale una sola vez
  - orden de §0; sin ninguna expansión con colección, un solo grupo null

optionGroups(juego, textoOtras, prefijo?) -> [{ label, options }]
  - mismo orden que los sobres; label vacío = sin encabezado

createCollection(library, catalog, gameId, { name, logo }) -> { library, id }
editCollection(library, catalog, gameId, id, { name, logo }) -> library
deleteCollection(library, catalog, gameId, id) -> library
  - una colección que no es propia devuelve la misma biblioteca («blocked»)
  - borrar quita el collectionId de sus expansiones y no toca nada más

createExpansion / editExpansion aceptan collectionId opcional
  - cambiar de juego lo borra, salvo que el formulario traiga una colección del juego nuevo
deleteGame borra también las colecciones propias del juego

CatalogEditor.saveExpansion con «Nueva colección»
  - colección y expansión van en una sola escritura: o las dos o ninguna

seriesToCollections({ collections, expansions }) -> { collections, expansions }
  - solo expansiones propias con series y sin collectionId
  - una colección por juego y nombre (matchName); reutiliza la que exista
  - deja series vacía: aplicarla dos veces da lo mismo; ids deterministas

select-field / search-select-field: groups?: [{ label, options }]
  - sin groups, como hoy
  - con groups, options lleva el mismo orden aplanado; teclado y búsqueda recorren opciones, no títulos
  - la búsqueda oculta los grupos sin resultados
```

Formularios:

- `collection-form`: nombre e imagen con `nameRules` e `imageRules`. Nombres ocupados: todos los de las colecciones visibles del juego menos el suyo. El aviso de «repetido» tiene texto propio.
- `expansion-form`: «Colección» sustituye a «Serie», al crear y al editar. Opciones: «Sin colección», las del juego elegido y «Nueva colección», que muestra el nombre y el logo opcional (enlace o archivo), con las mismas reglas que `collection-form`. Sus errores solo cuentan con «Nueva colección» elegida. Cambiar el juego vacía la elección.

Interfaz:

- `pack-sections`: `h2` «Expansiones» como hoy; cada sección con un `h3` que contiene `app-picture` con `alt` igual al nombre y, como alternativa, el nombre escrito. Alto reservado para el logo. «Otras expansiones» es un `h3` de texto. Sin colecciones no hay `h3`. Solo el primer sobre de la página lleva prioridad de carga.
- `collections-dialog`: botón «Colecciones» en las acciones del juego. Lista las propias con editar y borrar, y «Nueva colección». Lista, formulario y confirmación se sustituyen en el sitio, sin apilar ventanas. Las del catálogo no aparecen.
- `expansion-page`: nombre de la colección bajo el título, solo si tiene.
- El aviso de borrar un juego propio nombra también sus colecciones. El de restaurar una expansión deja de mencionar la serie.

## 4. Modelo de datos y flujo

| Dato | Dónde | Cambio |
| --- | --- | --- |
| Colecciones del catálogo | `public/data/games.json` | `collections` en Pokémon; `serie` queda en los ficheros de expansión |
| Ids del catálogo | `tools/catalog-ids.json` | `collection:<juego>/<id>`; `check-catalog-ids.mjs` los recoge |
| Colecciones propias | `library.collections` | lista de `{ id, gameId, name, logo }` |
| Asignación | expansión propia | `collectionId` opcional |
| «Serie» en `expansionEdits` | biblioteca | se guarda, exporta e importa como hoy; no agrupa |

**Migración de la biblioteca, 1 a 2.** Si los datos tienen la forma de la versión 1, `upgrade` añade `collections: []` y aplica `seriesToCollections`. Si no la tienen, siguen siendo «dañados» y no se sobrescriben. El resultado se escribe en el siguiente guardado.

**App antigua.** `convertLegacy` aplica la misma función a las expansiones propias. `mergeLibraries` (`core/migration/merge-data.ts`) une además las colecciones: dentro de cada juego, solo por nombre (`matchName`), nunca por id; si el id de la entrante ya lo usa otro nombre, recibe un id libre. El `collectionId` de las expansiones migradas se reasigna en los dos casos. La «serie» de expansiones del catálogo sigue el camino actual.

**Copias.**

- `collections` es opcional en el archivo y `collectionId` en la expansión. Un archivo anterior no los trae: se lee igual y su «serie» se convierte.
- Exportar todo lleva todas las colecciones propias. Exportar una expansión lleva la suya, si es propia.
- Importar combina (ADR-060). Con el mismo juego e id gana el archivo. Con el mismo nombre e id distinto se usa la local y se reasignan las expansiones del archivo; una local cuyo id ya viene en el archivo no se usa para casar por nombre. Importar dos veces no duplica.
- Si la expansión del archivo no trae colección y la local sí, en el mismo juego, se conserva la local.
- Un archivo que solo trae colecciones cuenta como contenido de biblioteca.

**Publicado.** El prerender solo conoce el catálogo, así que el HTML lleva la agrupación del catálogo y ningún dato propio.

## 5. Estrategia de pruebas

Cada criterio se cita como `[coleccion-expansiones] ACn` en el título. Las de navegador corren en móvil y escritorio.

| Criterio | Nivel | Qué afirma | Qué simula |
| --- | --- | --- | --- |
| AC1 | Componente y e2e | Un `h3` con imagen de nombre «Megaevolución» y sus ocho sobres | Catálogo mínimo; e2e con el real |
| AC2 | Unidad y e2e | Orden catálogo, otras, propias; también con expansión propia en la del catálogo | Biblioteca sembrada |
| AC2b | Unidad sobre `public/data` | Ocho en `megaevolucion`, dos sueltas, sin ficheros desconocidos ni repetidos | Nada |
| AC3 | Componente | Sin `h3`; mismos sobres y orden que hoy | Juego propio |
| AC4 | e2e | Crear con logo, asignar, recargar y seguir ahí | Nada |
| AC4b | Unidad e e2e | Con logo y sin él, una sola escritura; imagen no válida no guarda nada; cancelar deja el almacenamiento igual; si falla, nada a medias | Almacenamiento que falla |
| AC4c | Componente y e2e | Crear, editar y borrar una vacía desde la ventana | Nada |
| AC5 | Unidad y e2e | Nombre y logo nuevos en sobres, expansión, formulario y selectores | Nada |
| AC6 | Unidad y e2e | Expansiones intactas y sueltas; cancelar no cambia nada | Nada |
| AC7 | Unidad y componente | Ventana sin las del catálogo; las funciones devuelven «blocked» | Catálogo mínimo |
| AC8 | Componente y e2e | Se lee el nombre sin logo y con logo que da 404 | Ruta que falla |
| AC9 | Unidad | `upgrade` de v1, `convertLegacy` y copia antigua dan la misma colección; repetir no cambia; «Megaevolución» cae en la del catálogo; datos dañados siguen dañados | Datos literales de v1 |
| AC10 | Unidad e e2e | Ida y vuelta en navegador limpio; archivo anterior sin colecciones; importar dos veces; mismo nombre con otro id; asignación local conservada | Archivos en memoria |
| AC11 | Componente y e2e | Grupos con nombre accesible; teclado y búsqueda sobre opciones; valor inicial sin cambios | Opciones de ejemplo |
| AC12 | Componente y e2e | Textos en inglés y `megaevolucion-en.webp` | Idioma guardado |
| AC13 | Recorrido sobre la build | HTML de la portada, que es donde se ve Pokémon (ADR-075), con «Megaevolución» y «Otras expansiones» y sin datos sembrados | Nada |
| AC14 | axe | Página agrupada, ventana de colecciones, formularios y selectores, en los dos temas | Nada |

Además: errores de nombre vacío, repetido y de más de 120 caracteres, e imagen no válida (componente); borrar un juego propio borra sus colecciones, y mover una expansión la deja suelta (unidad); capturas de los dos temas en `verifications/`.

## 6. Secuencia y dependencias

Ocho trozos en una rama y una PR. Cada uno cabe en 400 líneas y 12 ficheros y cierra con `npm run check:fast`. Con un `developer` y como mucho un revisor por trozo, son **16 subagentes como máximo**, más `tasks`, `analyze` y el panel de cierre.

| Trozo | Qué entrega | Depende de | Comprobable con |
| --- | --- | --- | --- |
| 1. Catálogo | `collections` en `games.json`, lectura, ids vigilados, `collection-view` con las del catálogo | — | AC2b y orden, en unidad |
| 2. Biblioteca | Versión 2, `series-to-collections`, `collection-edit`, colecciones propias en la vista, conversión de la app antigua y `mergeLibraries` | 1 | AC6, AC7 y AC9, en unidad |
| 3. Copias | Leer, exportar y combinar colecciones | 2 | AC10, en unidad |
| 4. Secciones | `pack-sections`, sobres a la izquierda, `logosIn`, nombre en la expansión, textos; `ng build` y peso | 1 | AC1, AC3, AC8 y AC12 |
| 5. Gestión | `collections-dialog`, `collection-form`, `collection-fields`, acciones de `CatalogEditor`, avisos | 2, 4 | AC4c, AC5 y AC6 |
| 6. Formulario de expansión | «Colección» en vez de «Serie»; «Nueva colección» con nombre y logo, reutilizando `collection-fields`, en una escritura | 2, 5 | AC4b |
| 7. Selectores | Grupos en los dos campos, calculadora y copiar o mover | 1 | AC11 |
| 8. Recorridos | e2e, axe, HTML publicado, capturas y ajuste de las pruebas que dependen del orden | 3 a 7 | AC4, AC13 y AC14; todos citados |

El reparto no cambia por pedir el logo en el trozo 6: los campos llegan hechos del 5. Si el 5 supera las 400 líneas o los 12 ficheros, la revisión se trocea en campos con formulario y ventana.

Los trozos 3, 4 y 7 no dependen entre sí, pero 4, 5, 6 y 7 tocan los diccionarios: van en serie en la misma carpeta. El 3 va antes de publicar cualquier pantalla que cree colecciones, para que exportar nunca las pierda.

`npm run check` completo, una vez, en el cierre. Vuelta atrás: revertir la PR antes de publicar. Después de publicar no basta: una app anterior vería la biblioteca de versión 2 como «más nueva» y la dejaría en solo lectura; haría falta una corrección hacia delante.

## 7. Riesgos y decisiones

| # | Riesgo | Cuándo | Impacto | Qué se hace |
| --- | --- | --- | --- | --- |
| R1 | La migración daña o duplica datos propios | `upgrade` con datos raros o repetido | Alto: pérdida de datos | Función pura, idempotente y con ids deterministas; valida la forma de v1; pruebas con datos reales de v1 |
| R2 | Una copia pierde colecciones sin avisar | El lector no conoce la clave | Alto | Trozo 3 antes que las pantallas; prueba de ida y vuelta |
| R3 | El paquete inicial pasa de 500 kB | Vista, migración y textos en español entran al inicio; quedan unos 6,6 kB según la última medida | Medio: la build falla | Ventanas con `@defer`; medir en los trozos 4 y 6; si no cabe, parar y preguntar |
| R4 | Las pruebas actuales suponen el orden antiguo o `v: 1` al leer la biblioteca | Trozos 2, 4 y 8 | Medio | Se ajusta la expectativa solo donde la spec cambia el orden o la versión |
| R5 | El logo de Megaevolución no se lee sobre el fondo de un tema | Está pensado para el sobre, oscuro | Medio | Capturas de los dos temas en el trozo 4; si falla, parar y preguntar |
| R6 | El foco se pierde al cambiar de lista a formulario en la misma ventana | Trozo 5 | Medio: accesibilidad | Prueba de foco al abrir, guardar, cancelar y borrar |
| R7 | Los títulos dentro del selector con búsqueda rompen el teclado o el desplazamiento | `reveal` usa la posición del hijo | Bajo | Localizar la opción por su id; prueba de flechas entre grupos |
| R8 | Dos colecciones propias acaban con el mismo nombre al importar archivos cruzados | Nombres intercambiados entre ids | Bajo: se ven dos secciones | Se acepta; el usuario renombra o borra |

**D1, resuelta por el usuario el 2027-01-01.** Las colecciones propias se editan y se borran desde un botón «Colecciones» en la página del juego, con una ventana que las lista, también las vacías. Se descarta el lápiz y la papelera en cada sección: no alcanza a las vacías (AC4c).

**D2, resuelta por el usuario el 2027-01-01.** «Nueva colección» en el formulario de expansión pide nombre y logo opcional, como en el boceto aprobado.

No queda ninguna decisión abierta.

**Tomadas sin preguntar:** el nombre de una colección del catálogo no se traduce, como los de las expansiones; la «serie» que el usuario puso a una expansión del catálogo se conserva pero no la cambia de grupo.

## Tasks
<!-- generated by tasks on 2027-01-01; IDs are stable, do not renumber -->

Una tarea por trozo de §6, en serie: ninguna lleva `[P]`. Cada `developer` lee su fila, su bloque Interfaces, §0, las secciones que cite de este plan y los AC de su fila en la spec. Los tests se escriben antes (rojo, luego verde) y citan `[coleccion-expansiones] ACn`.

Subagentes: un `developer` y un revisor por tarea, 16 en total. T002 sale tier 2 (`convert-legacy.ts` cuenta como migración): en su tarea lleva un solo revisor, y los tres refutadores son el panel de cierre, una vez. El tier 2 exige además aprobación humana de la PR.

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T001 (hecha) |  | Añadir las colecciones del catálogo: `games.json`, lectura y validación, `tools/catalog-ids.json`, `check-catalog-ids.mjs` y `collection-view` (§6 trozo 1) | `npm run check:fast` en verde, y `npm run check:ids` en verde, con tests nuevos de AC2b (sobre `public/data`) y del orden de AC2 | — | AC2, AC2b | 1 |
| T002 (hecha) |  | Pasar la biblioteca a la versión 2: `series-to-collections`, `collection-edit`, colecciones propias en la vista, `upgrade`, `convertLegacy` y `mergeLibraries` en `core/migration/merge-data.ts` (trozo 2) | `npm run check:fast` en verde, con tests de AC6, AC7 y AC9: v1 literal, repetir no cambia, datos dañados siguen dañados, borrar juego propio borra sus colecciones; y de AC9 para `mergeLibraries`: unir por juego y `matchName`, con id libre si está ocupado, reasignando `collectionId`, sin perder colecciones | T001 | AC6, AC7, AC9 | 2 |
| T003 (hecha) |  | Leer, exportar y combinar colecciones en las copias (trozo 3) | `npm run check:fast` en verde, con tests de AC10: ida y vuelta, archivo anterior, importar dos veces, mismo nombre con otro id, asignación local conservada; colecciones importadas validadas (logo con el validador `image`, nombre obligatorio de 120 como máximo, archivo inválido rechazado) | T002 | AC10 | 1 |
| T004 (hecha) |  | Pintar las secciones: `pack-sections`, sobres a la izquierda, `logosIn`, nombre en la expansión y textos es/en (trozo 4) | `npm run check:fast` y `npm run check:i18n` en verde con tests de AC1, AC3, AC8 y AC12; `npm run build` en verde con el paquete inicial de 500 kB o menos, medida anotada; capturas de los dos temas con el logo legible (R5) | T003 | AC1, AC2, AC3, AC8, AC12 | 1 |
| T005 (hecha) |  | Crear la ventana «Colecciones»: `collections-dialog`, `collection-form`, `collection-fields`, acciones de `CatalogEditor` y avisos (trozo 5) | `npm run check:fast` y `npm run check:i18n` en verde con tests de AC4c, AC5, AC6 y AC7, errores de nombre e imagen y foco al abrir, guardar, cancelar y borrar (R6) | T004 | AC4c, AC5, AC6, AC7 | 1 |
| T006 (hecha) |  | Sustituir «Serie» por «Colección» en `expansion-form`, con «Nueva colección» en una sola escritura (trozo 6) | `npm run check:fast` y `npm run check:i18n` en verde con tests de AC4b (con y sin logo, imagen no válida, cancelar, fallo de almacenamiento); `npm run build` en verde, 500 kB o menos | T005 | AC4, AC4b | 1 |
| T007 (hecha) |  | Agrupar los selectores: `groups` en `select-field` y `search-select-field`, calculadora y copiar o mover (trozo 7) | `npm run check:fast` y `npm run check:i18n` en verde con tests de AC11: nombre accesible del grupo, flechas entre grupos, búsqueda sin grupos vacíos, valor inicial sin cambios | T006 | AC5, AC11 | 1 |
| T008 (hecha) |  | Añadir recorridos, axe, comprobación del HTML publicado y capturas, y ajustar las pruebas que dependen del orden o de `v: 1` (trozo 8) | `npm run check:fast`, `npm run check:e2e`, `npm run check:a11y`, `npm run check:meta` y `npm run check:traceability` en verde; capturas y resultados en `verifications/` | T007 | AC1, AC2, AC4, AC4b, AC4c, AC5, AC6, AC8, AC10, AC11, AC12, AC13, AC14 | 1 |
| T009 (hecha) |  | Cierre (sin `developer`) | Filas anteriores hechas y `npm run check` en verde; panel de cierre pasado | T001-T008 | todos | — |

Dependencias: el orden en serie es más estricto que §6 a propósito, porque se comparte carpeta y diccionarios.

**T001 — Interfaces**
- Produces: `games.json` por juego `collections?: [{ id, name, logo?, logoEn?, expansions: [fichero] }]`; colección de la vista `{ id, gameId, name, logo, logoEn?, isOwn }`; `expansion.collectionId?`; `groupExpansions(juego) -> [{ collection | null, expansions }]`; `optionGroups(juego, textoOtras, prefijo?) -> [{ label, options }]` (label vacío = sin encabezado).

**T002 — Interfaces**
- Consumes: la vista y el tipo de colección de T001.
- Produces: `library.collections: [{ id, gameId, name, logo }]` (v2); `createCollection(library, catalog, gameId, { name, logo }) -> { library, id }`; `editCollection(library, catalog, gameId, id, { name, logo }) -> library`; `deleteCollection(library, catalog, gameId, id) -> library` (no propia: misma biblioteca); `createExpansion`/`editExpansion` con `collectionId?`; `seriesToCollections({ collections, expansions }) -> { collections, expansions }`; `mergeLibraries(saved, migrated)` conserva `collections` (regla en §4 «App antigua»). Coincidencia de nombres: §2.

**T003 — Interfaces**
- Consumes: `library.collections`, `collectionId`, `seriesToCollections`. Produces: archivo `version: 1` con `collections?` y `collectionId?`; reglas de combinación en §4 «Copias».

**T004 — Interfaces**
- Consumes: `groupExpansions`, `logo`/`logoEn`. Produces: `pack-sections` y `logosIn` (logos por idioma); detalle de marcado en §3 «Interfaz».

**T005 — Interfaces**
- Consumes: las tres funciones de `collection-edit`, `nameRules`, `imageRules`, `NAME_LIMIT`, `matchName`. Produces: `collection-fields` (nombre y logo con sus reglas), reutilizado por T006.

**T006 — Interfaces**
- Consumes: `collection-fields` (T005), `createCollection`, `collectionId`. Produces: `CatalogEditor.saveExpansion` guarda colección y expansión juntas o ninguna; cambiar de juego vacía la elección.

**T007 — Interfaces**
- Consumes: `optionGroups` (T001). Produces: `groups?: [{ label, options }]`; sin `groups`, como hoy; con `groups`, `options` lleva el mismo orden aplanado.

## Review Workload Forecast

| Dimensión | Previsión | Por qué |
| --- | --- | --- |
| Líneas cambiadas | 2.000 a 3.000 | Ocho trozos con sus tests |
| Ficheros y áreas | 45 a 60: catálogo, biblioteca, copias, migración, UI, diccionarios, e2e | §6 |
| Riesgo | Máximo tier 2; una tarea (T002) | Migración de datos guardados |
| Entrega | Una PR, revisada por trozo (400 líneas y 12 ficheros) | Supera el presupuesto; §6 ya la trocea |
