---
type: plan
title: Plan — Búsqueda, filtros y orden
description: Diseño técnico y tareas de search-filter-sort.
tags: [sdd, plan]
timestamp: 2026-12-10T12:00:00Z
topic: sdd
slug: search-filter-sort
status: approved-autopilot
---

# Plan — Búsqueda, filtros y orden

> Spec: [search-filter-sort](../specs/search-filter-sort.md) · Constitución: [constitution](../constitution.md) · Estado: aprobado en piloto automático
> Actualizado: 2026-12-10

## 0. Global Constraints

- **Capas:** `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra. Las listas viven en `features/catalog` (ADR-046). `shared/ui` no tiene lógica de dominio (arquitectura §15).
- **Arquitectura §9:** ficheros y carpetas en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; selectores con prefijo `app-`; schemas `PRODUCT_FILTER_SCHEMA`; claves i18n `<feature>.<bloque>.<clave>` en camelCase; booleanos con `is/has/can`; signals sin sufijo `Signal`; clases CSS en BEM (`bloque`, `bloque__elemento`, `bloque--modificador`, `bloque__elemento--modificador`).
- **Arquitectura §10:**
  1. `inject()` siempre; privados con `_`.
  2. `DestroyRef` como campo fuera del constructor; `takeUntilDestroyed()` sin args en constructor, con `this._destroyRef` fuera.
  3. Tipos inferidos siempre que se pueda; no anotar lo que TypeScript infiere, tampoco en los retornos de privados. Si no puede inferir el tipo, o infiere otro distinto, tipo explícito.
  4. `signal`, `computed`, `linkedSignal`, `resource`/`rxResource`/`httpResource`, Signal Forms. Prohibido `FormGroup` y `BehaviorSubject` para estado.
  5. En HTML: `@let` para valores solo de plantilla; `ng-template` solo si se usa 2+ veces.
  6. Sin funciones que solo llamen a otra.
  7. Sin comentarios en el código.
  8. Reutilizar antes de crear: `shared/ui` → `shared/pipes` → `core/utils` → `core/validators` → `core/guards` → `shared/constants` → `shared/styles`. Si algo se repite 2 veces, extraer.
  9. `hasValue()` antes de `value()`.
  10. Código muerto fuera; reducir deuda en los ficheros que se tocan sin ampliar el alcance.
  11. CSS con BEM: el bloque es el componente y se llama como su fichero; solo clases de su bloque o de un bloque global de `src/styles.scss`; modificadores de una palabra; un estado accesible (`aria-*`) se estiliza por su atributo; excepción `routerLinkActive`, que lleva modificador BEM; sin selectores por etiqueta en componentes; clases literales o `[class.x]`, nunca `[class]`, `[ngClass]` ni interpolación; en SCSS sin `&--` ni `&__`; las pruebas no localizan por clase.
- **Arquitectura §12:** sin `innerHTML` con datos del usuario, estado global mutable fuera de un store, lógica de precio en plantillas, tipos duplicados del schema, colores o textos fijos, `any`, suscripciones manuales para cargar datos, `ng-template` de un solo uso ni comentarios; catálogo y datos del usuario solo por repositorios.
- **Tests (ADR-042):** unitarios solo para lógica pura; pantallas con un E2E del camino principal y su análisis de accesibilidad; test de componente solo si tiene lógica que el E2E no alcanza.
- **Dependencias:** ninguna nueva. `package.json` y `package-lock.json` no cambian.
- **Textos:** español e inglés con las mismas claves (`npm run check:i18n`); nada hardcodeado. Bloque nuevo `catalog.filter.*`.
- **Datos:** una sola clave nueva, `boostermath.v2.list-filters`, versión 1, abierta solo por `UserDataRepository` (ADR-050). `ProductData`, `ExpansionData`, las demás claves y `core/migration/` no cambian. El catálogo publicado no cambia.
- **Precio (art. 4.4):** el precio por sobre, el PVP en euros y el veredicto salen de `core/domain/pricing` (`evaluateWrittenPrice`, `pvpInEuros`); nada de cálculo de precio en componentes ni en plantillas.
- **Valores de la spec:**
  - Búsqueda: el nombre contiene el texto, sin mayúsculas ni acentos, sin los espacios del principio y del final; vacío no acota; no se guarda.
  - Estado (siempre ofrecidos): `favorite` Favoritos, `wished` Wishlist, `obtained` Obtenidos, `findings` Con hallazgos, `available` Disponible (al menos un hallazgo con `isAvailable`), `ideal` Dentro del ideal (veredicto `ok`, «Compra», del mejor precio).
  - Idioma, sobres y extras: solo las opciones que tiene algún producto de la lista abierta. Sobres 0 = «Sin sobres».
  - Extras: trece tipos, con las expresiones de `KS_TAGS` en `old/app.js` copiadas tal cual, sobre las descripciones de los extras y el nombre del producto: `coin` Moneda, `playmat` Tapete, `sleeves` Fundas, `dice` Dados / contadores, `promo` Promo, `jumbo` Carta jumbo, `figure` Figura, `poster` Póster, `stickers` Pegatinas, `album` Álbum, `box` Lata / caja / expositor, `energy` Energías, `deck` Mazo.
  - Combinar: idioma y sobres, cualquiera de las elegidas; estado y extras, todas; entre grupos y con la búsqueda, todo.
  - Mejor precio: el primer hallazgo de `sortFindings` (disponible más barato; si no, el más barato); sin hallazgos, el PVP en euros. El precio por sobre y el veredicto salen de `evaluateWrittenPrice` con ese precio, igual que si se escribiera en la tarjeta (spec §Behaviour).
  - Doce órdenes: `list` Orden de la lista (por defecto), `bestPerPack`, `worstPerPack`, `pvpPerPack`, `pvpLow`, `pvpHigh`, `fewerPacks`, `morePacks`, `name` (Intl.Collator del idioma activo), `oldest`, `newest`, `priority` (con prioridad de menor a mayor, después favoritos sin prioridad, después el resto). Sin valor (sin sobres, sin PVP, sin fecha, sin precio por sobre) al final en los dos sentidos; empates en el orden por defecto.
  - Orden por defecto: ficha, catálogo con obtenidos al final bajo «Obtenidos»; Favoritos, `sortFavorites`; Wishlist y Obtenidos, catálogo dentro de cada expansión (`marks`).
  - Ficha: búsqueda y filtros en los dos bloques, el orden dentro de cada bloque. Wishlist y Obtenidos: el orden dentro de cada expansión; grupos sin resultados ocultos.
  - Contador: «N productos» sin búsqueda ni filtros; «X de N productos» con ellos; N cuenta toda la lista abierta; se anuncia sin mover el foco.
  - «Quitar filtros»: quita filtros y búsqueda, no el orden, foco al buscador.
  - Tarjeta que sale de la lista con el foco: foco al contador; si la lista se queda vacía de origen, al `h1`.
  - Guardado: un juego para todas las fichas (`expansion`) y uno por vista (`favorite`, `wished`, `obtained`). Un filtro guardado cuya opción no ofrece la lista abierta no acota ni cuenta ahí, y sigue guardado.
- **Rutas y URL:** la búsqueda, los filtros y el orden no cambian la URL ni la canónica (ADR-029).
- **Publicado:** la ficha prerenderizada muestra todos los productos en el orden del catálogo, sin filtros, sin marcas y sin leer el almacenamiento.
- **Rendimiento (art. 12.11):** escribir en el buscador o pulsar un filtro responde en menos de 200 ms (INP) con la vista más grande.
- **`old/`:** no se edita.
- **Git:** rama `feature/search-filter-sort`; commit, subida y PR los hace la cadena en piloto automático según `AGENTS.md`.

## 1. Context & constraints

- Dan forma al diseño: AC9 (doce órdenes con vacíos y empates), AC10 a AC12 (orden por defecto, bloques y grupos), AC15 (foco al salir la tarjeta), AC16 y AC16b (lo guardado por lista y las opciones que faltan), AC17 (fallo al guardar), AC19 (publicado intacto).
- Constitución: arts. 4.3 (schema), 4.4 (precio en funciones puras), 5.7 (avisar si no se guarda), 5.8 y 8.7 (nada privado en el HTML publicado), 6.2 a 6.5 (accesibilidad), 12.1, 12.3 y 12.11.
- Lo que ya existe y se reutiliza:
  - `ProductRows.of(expansion)` da cada fila con `product`, `isObtained`, `isEdited`, `isOwn` y `findings` ya ordenados por `sortFindings`.
  - `CatalogStore.view(expansion)` da `ideal`, `max` y `rates` efectivos, que son los `PriceSettings`.
  - `splitObtained`, `groupMarked`, `sortFavorites` e `isMarked` de `core/data/marks.ts`.
  - `evaluateWrittenPrice` y `pvpInEuros` de `core/domain/pricing/product-price.ts`.
  - `StorageService.open()` y `StoredDefinition`; `LanguageService` guarda con `isConfirmed: true`, el mismo patrón para un dato de interfaz con un solo escritor.
  - `SaveOutcome` y `save-notice` en `shared/ui`; `app-text-field` y `app-select-field` (modelo `value`, usable con `[(value)]` sin formulario).
  - `app-product-count` (`catalog.count.one` y `.many`).
  - `nameKey` en `core/utils` ya pliega acentos y mayúsculas.
- Fuera de alcance que el diseño no debe tocar: búsqueda global, buscar en tiendas o notas, sugerencias, filtros en portada, juego o hallazgos, combinaciones con nombre, URL, recordar la búsqueda, «Extras contados (todos)» (spec §Non-goals).

## 2. Architecture

```text
 [ expansion-page ]                         [ marks-page (kind) ]
   | filas de ProductRows                      | filas de ProductRows por expansión
   | productFacts por fila                     | productFacts por fila
   v                                           v
 [ injectProductQuery(kind, facts) ] <---------+      (estado de una lista: búsqueda,
   |  search (signal, no se guarda)                     filtro efectivo, opciones, refine)
   |  filter <- [ ListFilters ] -> UserDataRepository.listFilters -> StorageService
   |  refine(rows) -> product-filter puro (core/data)
   v
 [ product-filter (catalog) ]  buscador, orden, [ filter-panel (shared/ui) ],
                               [ product-count ], «Quitar filtros», sin resultados
 [ appListFocus (catalog) ]    sobre la lista: foco al contador si la tarjeta sale

 core/data/product-filter.ts  -> core/domain/pricing (priceFacts) ; core/utils/fold-text
```

- **fold-text** (`core/utils`, nuevo, puro): pliega un texto (sin acentos, minúsculas, recortado). `nameKey` pasa a usarlo, sin cambiar su salida.
- **priceFacts** (`core/domain/pricing/product-price.ts`, añadido, puro): del producto, sus precios de hallazgo ya ordenados y los `PriceSettings`, da el precio por sobre del mejor precio, el precio por sobre del PVP, el PVP en euros y si el mejor precio da `ok`.
- **product-filter** (`core/data/product-filter.ts`, nuevo, puro): `PRODUCT_FILTER_SCHEMA` y sus tipos, la definición guardada `LIST_FILTERS`, los tipos de extra, `productFacts`, la búsqueda, las opciones, el filtro efectivo, el número de filtros activos y `refineRows` (filtrar y ordenar de forma estable).
- **UserDataRepository** (ampliado): abre `LIST_FILTERS` como `listFilters`.
- **ListFilters** (`features/catalog/list-filters.ts`, nuevo, `providedIn: 'root'`): lee el filtro guardado de una lista y lo guarda con `isConfirmed`; devuelve el resultado de guardar.
- **injectProductQuery** (`features/catalog/product-query.ts`, nuevo): estado de una lista abierta. Junta la búsqueda (signal local), el filtro guardado, las opciones de la lista y el idioma activo; ofrece `refine` para las páginas y las acciones para el componente.
- **filter-panel** (`shared/ui/filter-panel`, nuevo, sin dominio): botón plegable con su texto («Filtros (2)») y grupos de botones con `aria-pressed`; emite qué opción se pulsa.
- **text-field** (ampliado): tipo `search`. **select-field** (ampliado): entrada opcional `labels` con el texto de cada opción.
- **product-filter** (`features/catalog/product-filter/`, nuevo componente `app-product-filter`): buscador con botón de vaciar, selector de orden, `filter-panel`, contador, «Quitar filtros» y mensaje sin resultados. Guarda por la consulta y avisa con el `SaveOutcome` de la página.
- **product-count** (ampliado): `shown` opcional; `role="status"`; enfocable con `tabindex="-1"` para recibir el foco.
- **appListFocus** (`features/catalog/list-focus.ts`, nueva directiva): recuerda qué tarjeta tuvo el foco dentro de la lista; si tras un render el foco se ha perdido y esa tarjeta ya no se muestra, lleva el foco al contador o, sin contador, al `h1`.
- **product-panel** (ajustado): al cambiar una marca devuelve el foco al botón si sigue en pantalla; ya no salta al `h1` (lo hace `appListFocus`). Expone el id del producto en su host (`data-product-id`) para la directiva.
- **expansion-page** y **marks-page** (ampliadas): calculan los hechos de cada fila, crean su consulta, refinan bloques o grupos y pintan `app-product-filter` si la lista tiene productos de origen.

**La decisión que más pesa:** la lógica de filtrar y ordenar es pura y vive en `core/data`, y cada página solo le pasa filas y hechos. Las dos páginas tienen formas distintas (dos bloques en la ficha, lista única en Favoritos, grupos en Wishlist y Obtenidos); con `refineRows` genérico sobre «filas + función de hechos», cada página refina sus bloques o grupos sin duplicar reglas, y las reglas se prueban con unitarios (ADR-042). La alternativa, un componente de lista que pinte todo, obligaría a mover a él la forma de cada página y los diálogos de `product-panel`. El schema y la definición guardada van en `core` porque `UserDataRepository` (core) los necesita (ADR-050).

## 3. Interfaces & contracts

```text
foldText(text: string) -> string
  - NFKD, sin marcas diacríticas, minúsculas, sin espacios al principio ni al final

PRODUCT_FILTER_SCHEMA = {
  sorts:    ['list','bestPerPack','worstPerPack','pvpPerPack','pvpLow','pvpHigh',
             'fewerPacks','morePacks','name','oldest','newest','priority'],
  statuses: ['favorite','wished','obtained','findings','available','ideal'],
  extras:   ['coin','playmat','sleeves','dice','promo','jumbo','figure','poster',
             'stickers','album','box','energy','deck'],
  lists:    ['expansion','favorite','wished','obtained'],
} as const satisfies { sorts; statuses; extras; lists: readonly string[] }
  tipos derivados: ProductSort, ProductStatus, ExtraKind, ListKind
  ProductFilter = { sort: ProductSort; statuses: ProductStatus[]; languages: string[];
                    packs: number[]; extras: ExtraKind[] }
  DEFAULT_FILTER = { sort: 'list', statuses: [], languages: [], packs: [], extras: [] }

LIST_FILTERS: StoredDefinition<Record<ListKind, ProductFilter>>
  key 'boostermath.v2.list-filters', version 1, initial: DEFAULT_FILTER en las cuatro listas
  isValid: valores del schema; packs enteros >= 0; languages texto; sin duplicados no exigido

extraKindsOf({ name, extras }) -> ExtraKind[]
  - prueba cada expresión de KS_TAGS sobre las descripciones unidas con ' | ' y el nombre

priceFacts(product: PricedProduct, prices: readonly number[], settings: PriceSettings)
  -> { perPack: number | null; pvpPerPack: number | null; pvp: number | null; isIdeal: boolean }
  - pvp = pvpInEuros(product, settings)
  - best = prices[0] ?? pvp; si best es null: perPack null, isIdeal false
  - perPack: evaluateWrittenPrice(product, settings, best), su pricePerPack si es 'per-pack'; si no, null
  - pvpPerPack: evaluateWrittenPrice(product, settings, pvp), su pricePerPack si es 'per-pack'; si no, null
  - isIdeal = el resultado de best tiene verdict 'ok' (también 'reference' con 0 sobres)

productFacts(product, findings: readonly Finding[], settings) -> ProductFacts
  ProductFacts = { name; foldedName; language; packs; date; priority; isFavorite; isWished;
                   isObtained; hasFindings; isAvailable; extras: ExtraKind[];
                   perPack; pvpPerPack; pvp; isIdeal }
  - findings en el orden de sortFindings

matchesSearch(facts, text) -> boolean          (foldText(text) vacío -> true)

filterOptions(facts: readonly ProductFacts[])
  -> { languages: string[]; packs: number[]; extras: ExtraKind[] }
  - languages en el orden de PRODUCT_LANGUAGES y después los demás; packs de menor a mayor;
    extras en el orden del schema

effectiveFilter(filter, options) -> ProductFilter
  - quita de languages, packs y extras lo que options no tiene; statuses y sort igual (AC16b)

activeCount(filter) -> number                  (statuses + languages + packs + extras)

refineRows<T>(rows: readonly T[], factsOf: (row: T) => ProductFacts,
              query: { text: string; filter: ProductFilter; language: string }) -> T[]
  - filtra (búsqueda AND grupos; idioma y sobres OR; estado y extras AND)
  - ordena estable; 'list' conserva el orden recibido; vacíos al final en los dos sentidos

UserDataRepository.listFilters = StorageService.open(LIST_FILTERS)

ListFilters.of(kind: ListKind) -> ProductFilter          (lee el valor actual)
ListFilters.save(kind, filter) -> 'saved' | 'failed' | 'blocked'
  - guarda con { isConfirmed: true }; en 'failed' el valor en memoria ya es el nuevo

injectProductQuery(kind: () => ListKind, facts: () => readonly ProductFacts[])
  -> { search: WritableSignal<string>; options; filter (efectivo); activeCount;
       isActive (búsqueda o filtros); refine<T>(rows, factsOf) -> T[];
       setSort(sort) -> SaveResult; toggle(group, value) -> SaveResult;
       clear() -> SaveResult }   (clear vacía search y deja sort)

filter-panel (shared/ui)
  in:  label: string; groups: { id: string; label: string;
         options: { value: string; label: string; isPressed: boolean }[] }[]
  out: toggled: { group: string; value: string }
  - un botón con aria-expanded y aria-controls abre la región; cada opción es un button
    con aria-pressed; el estado pulsado se ve sin depender del color

text-field: type admite 'search'
select-field: labels: Readonly<Record<string, string>> = {}; la opción muestra labels[v] ?? v

app-product-filter (catalog)
  in:  query (de injectProductQuery); total: number; shown: number; outcome: SaveOutcome
  - buscador (app-text-field type search, nombre «Buscar producto») y botón de vaciar
  - selector «Ordenar» (app-select-field con labels traducidos)
  - filter-panel con los cuatro grupos; texto «Filtros» o «Filtros (n)»
  - app-product-count [count]=total [shown]=shown [isNarrowed]=query.isActive()
  - «Quitar filtros» si query.isActive(); al pulsarlo, clear() y foco al buscador
  - con shown = 0 y total > 0: «Ningún producto coincide con la búsqueda o los filtros»
    y «Quitar filtros»
  - cada guardado pasa por outcome.settle(result)

product-count
  in:  count: number; shown: number | null = null; isNarrowed: boolean = false
  - sin isNarrowed: «N productos» / «1 producto»
  - con isNarrowed (búsqueda o filtros activos): «X de N productos» / «X de 1 producto»,
    también cuando X = N
  - host role="status", tabindex="-1", id 'product-count'

appListFocus (directiva sobre el contenedor de las listas)
  in:  appListFocus: readonly string[]   (ids de producto que se muestran)
  - focusin dentro del contenedor: recuerda el data-product-id de la tarjeta
  - tras render con ids nuevos: si document.activeElement es body o null y el id recordado
    no está en ids, foco a #product-count; si no existe, al h1
```

## 4. Data model & flow

- Dato nuevo: `boostermath.v2.list-filters` = `{ v: 1, data: { expansion, favorite, wished, obtained } }`, cada uno un `ProductFilter`. Sin migración: la app antigua no guardaba filtros (spec, suposición). Se documenta en arquitectura §5.2.
- Abrir una lista: la página toma sus filas (`ProductRows.of`), calcula `productFacts` por fila con los `PriceSettings` de su expansión y crea `injectProductQuery(kind, facts)`. `filterOptions(facts)` da las opciones; `effectiveFilter` quita lo guardado que no se ofrece.
- Escribir en el buscador: `search` cambia; los `computed` de la página rehacen `refine` por bloque o grupo; el contador recibe el total de origen y el número que se muestra.
- Pulsar un filtro o elegir un orden: `toggle` o `setSort` construyen el nuevo `ProductFilter` a partir del **guardado** (no del efectivo, para no borrar lo que la lista no ofrece) y llaman a `ListFilters.save`; el valor en memoria cambia aunque falle el guardado (AC17) y `save-notice` avisa.
- Cambiar una tarjeta: el editor guarda la expansión; `ProductRows.of`, los hechos y `refine` se recalculan solos; `appListFocus` coloca el foco si la tarjeta sale.
- Cambiar el idioma: `LanguageService.language` entra en `refine` (orden por nombre) y en los textos.
- Publicado: en el servidor no hay almacenamiento; `StorageService.open` devuelve `initial` (sin filtros, orden `list`), así que la ficha sale en el orden del catálogo. En el navegador se aplica lo guardado cuando la página carga los datos del usuario, como hoy los obtenidos.

## 5. Testing strategy

| Criterio | Nivel | Comprueba |
| --- | --- | --- |
| AC1, AC2 | Unitario y E2E | `foldText` y `matchesSearch` («ÉLITE», espacios, vacío); buscar y vaciar con el botón y borrando; contador «1 de 2» y «2 productos» |
| AC3, AC4 | Unitario y E2E | `filterOptions` e idioma y sobres en OR; opciones ofrecidas en la ficha |
| AC5, AC6, AC7 | Unitario y E2E | estado en AND; `priceFacts` (disponible, no disponible, sin hallazgos, 0 sobres, sin PVP); cambiar umbrales rehace la lista |
| AC8 | Unitario y E2E | `refineRows` con texto, filtro y orden a la vez |
| AC9 | Unitario | cada uno de los doce órdenes con valores distintos, un vacío al final en los dos sentidos y un empate en el orden por defecto; nombre con collator `es` y `en`. E2E: el selector ofrece doce opciones |
| AC10, AC11, AC12 | E2E | orden por defecto de cada lista; obtenidos al final con orden elegido; grupos vacíos ocultos en Wishlist y Obtenidos |
| AC13 | E2E | «Filtros (n)»; «Quitar filtros» quita filtros y búsqueda, conserva el orden, foco al buscador |
| AC14 | E2E | mensaje sin resultados con «Quitar filtros»; vista de marcas vacía de origen con su estado vacío y sin controles |
| AC15 | E2E | con Favoritos activo, desmarcar saca la tarjeta, baja el contador y el foco va al contador |
| AC16 | Unitario y E2E | `LIST_FILTERS.isValid`; recargar y abrir otra expansión mantiene orden y filtro con búsqueda vacía; Favoritos no cambia Wishlist, Obtenidos ni fichas |
| AC16b | Unitario y E2E | `effectiveFilter` y `activeCount`; japonés guardado no acota ni cuenta donde no hay japoneses y vuelve donde sí |
| AC16c | Unitario y E2E | `extraKindsOf` (tapete, moneda, nombre del producto, inglés); dos tipos en AND |
| AC17 | E2E | almacenamiento lleno: aviso de guardado y la lista sigue acotada y ordenada |
| AC18 | E2E | cambio a inglés: textos, opciones, contador y estado vacío cambian; búsqueda y filtros se conservan |
| AC19 | `check:meta` y E2E | HTML publicado: nombres en el orden del JSON, «N productos», sin `aria-pressed="true"`; la canónica no cambia al buscar, filtrar u ordenar |
| AC20 | E2E (a11y) | solo teclado; `aria-pressed` y nombre de cada filtro; contador `role="status"` |
| AC21 | E2E (a11y) | axe WCAG 2.1 AA con el panel abierto en una ficha y las tres vistas, a 360 px y escritorio |
| AC22 | E2E | `catalog`, `findings` y `marks` siguen en verde; en `marks` AC9 el foco va al contador mientras quedan tarjetas y al título cuando la vista queda vacía |
| Rendimiento | E2E | la vista con todos los productos marcados: pulsar un filtro y escribir una letra pintan el cambio en menos de 200 ms (medido en el navegador del E2E) |

Nada se finge en E2E salvo el almacenamiento lleno. Los E2E siembran marcas, hallazgos y filtros en el almacenamiento antes de cargar la página. Los unitarios usan productos hechos a mano, sin catálogo real.

## 6. Sequencing & dependencies

El orden, las dependencias y los criterios de cada tarea están en [Tasks](#tasks). Primero la lógica pura (precio, después filtros y orden) y, en paralelo, las piezas genéricas de `shared/ui`; después la ficha de expansión, que lleva el camino principal; luego el foco y las vistas de marcas; al final idioma, publicado, accesibilidad y documentación.

## 7. Risks & open decisions

1. **Hidratación con lo guardado (medio).** La ficha publicada sale sin filtros y en el navegador se aplican los guardados; si el primer render del cliente difiere del HTML, Angular puede avisar de un desajuste de hidratación o mover la lista (CLS). *Disparador:* error `NG05xx` en consola o salto visible. *Mitigación:* seguir el mismo camino que ya usan los obtenidos (datos del usuario tras cargar); el E2E con filtro guardado comprueba que no hay errores en consola.
2. **Foco al salir la tarjeta (medio).** Quitar el nodo enfocado deja el foco en `body`; los diálogos cerrados también. *Mitigación:* `appListFocus` actúa solo si el foco se perdió y la tarjeta recordada ya no está; E2E para marcar, cambiar disponibilidad y editar el nombre con búsqueda activa. Cambia una aserción del E2E de `marks` AC9 (título por contador mientras quedan tarjetas), que era del plan de `marks`, no de su spec.
3. **Rendimiento al escribir (bajo).** Los hechos se calculan una vez por cambio de datos (`computed`), no por tecla; la búsqueda es una comparación por fila. *Mitigación:* E2E de tiempo con todas las expansiones; si se pasa, retrasar la búsqueda una animación de cuadro.
4. **«Dentro del ideal» sin hallazgos y 0 sobres (bajo).** La spec evalúa el PVP «igual que si se escribiera en la tarjeta». Con 0 sobres eso da la comparación con el PVP (0 % por encima), así que un producto sin sobres ni hallazgos cuenta como dentro del ideal. Se sigue la spec al pie de la letra; queda en la cola como `review-after` por si el usuario prefiere excluirlos.
5. **Tipos de extra por palabras (bajo).** Las expresiones de la app antigua pueden marcar de más (`deck` en el nombre). *Mitigación:* copiarlas tal cual (paridad) y probar los trece tipos.
6. **Clave nueva (bajo).** Un contrato de datos más (ADR-050). *Mitigación:* versión 1 con validación; un valor dañado se ignora (se usa `initial`) y se reescribe al guardar con `isConfirmed`.

Decisiones tomadas al planificar: ADR-050 (clave propia, lógica pura en `core`, panel genérico en `shared/ui`).

Aislamiento: el trabajo ya está en la rama `feature/search-filter-sort`, creada desde `develop`; no hace falta otro worktree salvo que haya otra sesión en el mismo directorio.

## Tasks

<!-- generated by tasks on 2026-12-10; IDs are stable, do not renumber -->

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T001 | [P] | Add `foldText` and `priceFacts` (TDD) | `npx vitest run src/app/core/utils src/app/core/domain/pricing` green with new cases red first: acentos, mayúsculas, espacios; mejor precio disponible, no disponible, sin hallazgos (PVP), 0 sobres sin hallazgos (veredicto de referencia), sin PVP ni hallazgos (no ideal); `nameKey` sigue igual | — | AC1, AC6, AC7 | 1 |
| T002 |  | Add `product-filter` (schema, `LIST_FILTERS`, tipos de extra, hechos, opciones, filtro efectivo, `refineRows`) and `UserDataRepository.listFilters` (TDD) | `npx vitest run src/app/core/data` green; casos de AC2 a AC5, AC8, AC9 (doce órdenes, vacíos al final en los dos sentidos, empates, collator `es` y `en`), AC16 (`isValid`), AC16b y AC16c (trece tipos con las expresiones de `KS_TAGS`) | T001 | AC2, AC3, AC4, AC5, AC8, AC9, AC16, AC16b, AC16c | 1 |
| T003 | [P] | Add `app-filter-panel` and extend `text-field` (`search`) and `select-field` (`labels`) | `npm run lint` and `npm run build` green; `npm run check:e2e` sin regresiones en `product-edit` y `findings` (usan los dos campos) | — | AC13, AC20 | 1 |
| T004 |  | Wire search, filters and sort into the expansion page: `ListFilters`, `injectProductQuery`, `app-product-filter`, `product-count` with `shown`, texts `catalog.filter.*` | `npx playwright test e2e/search-filter-sort.spec.ts --project=e2e` green (ficha: AC1 a AC11, AC13, AC14 sin resultados, AC16, AC16b, AC16c, AC17); `npm run check:i18n` green; `e2e/catalog.spec.ts` y `e2e/findings.spec.ts` green | T002, T003 | AC1, AC2, AC3, AC4, AC5, AC6, AC7, AC8, AC9, AC10, AC11, AC13, AC14, AC16, AC16b, AC16c, AC17 | 1 |
| T005 |  | Add `appListFocus`, move the product-panel focus fallback, and wire the three marks views | `npx playwright test e2e/search-filter-sort.spec.ts e2e/marks.spec.ts --project=e2e` green: AC10, AC12, AC14 (vista vacía de origen sin controles), AC15 (foco al contador; al `h1` si queda vacía), AC16 por vista; `marks` AC9 cambiado a contador mientras quedan tarjetas | T004 | AC10, AC12, AC14, AC15, AC16, AC22 | 1 |
| T006 |  | Cover language, published page, accessibility and performance; update docs | `npx playwright test e2e/search-filter-sort.spec.ts e2e/search-filter-sort.a11y.spec.ts` green (AC18, AC20, AC21 a 360 px y escritorio, menos de 200 ms); `npm run check:meta` green con orden del JSON, «N productos», sin `aria-pressed="true"` (AC19); arquitectura §5.2 lista la clave; ADR-050 aprobada | T005 | AC18, AC19, AC20, AC21 | 1 |
| T007 |  | All done-checks pass + `npm run check` green | every row above checked; `npm run check` exits 0; `git diff develop -- package.json package-lock.json` vacío | all | AC22, all ACs | 1 |

**T001 — Interfaces**

- Consumes: `evaluateWrittenPrice(product, settings, price: number)` y `pvpInEuros(product, settings)` de `core/domain/pricing/product-price.ts`; `PricedProduct`, `PriceSettings`.
- Produces: `foldText(text: string) -> string` en `core/utils/fold-text.ts`; `nameKey` lo usa sin cambiar su salida. `priceFacts(product: PricedProduct, prices: readonly number[], settings: PriceSettings) -> { perPack: number | null; pvpPerPack: number | null; pvp: number | null; isIdeal: boolean }` en `product-price.ts`, con las reglas de §3.

**T002 — Interfaces**

- Consumes: `foldText` y `priceFacts` (T001); `Finding` con `price` e `isAvailable`, ya en el orden de `sortFindings`; `ProductData` (name, packs, extras, language, date, priority, isFavorite, isWished, isObtained); `PRODUCT_LANGUAGES` como orden de idiomas: se mueve de `features/catalog/product-edit.types.ts` a `core/data/product.ts` y se cambian sus cuatro importaciones (`core` no importa `features` y no se duplica); `StoredDefinition`, type guards de `core/utils/type-guards`.
- Produces: `PRODUCT_FILTER_SCHEMA`, `ProductSort`, `ProductStatus`, `ExtraKind`, `ListKind`, `ProductFilter`, `DEFAULT_FILTER`, `LIST_FILTERS` (clave `boostermath.v2.list-filters`, versión 1), `extraKindsOf`, `ProductFacts`, `productFacts`, `matchesSearch`, `filterOptions`, `effectiveFilter`, `activeCount`, `refineRows<T>(rows, factsOf, { text, filter, language }) -> T[]`, todos con las firmas de §3; `UserDataRepository.listFilters`.

**T003 — Interfaces**

- Produces: `app-filter-panel` con `label: string`, `groups: { id: string; label: string; options: { value: string; label: string; isPressed: boolean }[] }[]` y salida `toggled: { group: string; value: string }`; botón con `aria-expanded` y `aria-controls`; opciones `button` con `aria-pressed`. `app-text-field` acepta `type="search"`. `app-select-field` acepta `labels: Readonly<Record<string, string>>` (por defecto `{}`) y muestra `labels[v] ?? v`.

**T004 — Interfaces**

- Consumes: todo lo que produce T002 y T003; `ProductRows.of(expansion)`; `CatalogStore.view(expansion)` para `ideal`, `max` y `rates`; `LanguageService.language`; `SaveOutcome.settle(result)`.
- Produces: `ListFilters.of(kind) -> ProductFilter` y `ListFilters.save(kind, filter) -> 'saved' | 'failed' | 'blocked'` (guarda con `isConfirmed: true`); `injectProductQuery(kind, facts)` con `search`, `options`, `filter`, `activeCount`, `isActive`, `refine`, `setSort`, `toggle` y `clear` de §3 (los cambios parten del filtro guardado, no del efectivo); `app-product-filter` con `query`, `total`, `shown` y `outcome`; `app-product-count` con `count`, `shown` opcional, `role="status"`, `tabindex="-1"` e `id="product-count"`; claves `catalog.filter.*` y `catalog.count.*` en `es.json` y `en.json`.

**T005 — Interfaces**

- Consumes: `injectProductQuery`, `app-product-filter`, `#product-count` (T004); `sortFavorites`, `groupMarked`, `splitObtained`.
- Produces: directiva `appListFocus` con entrada `appListFocus: readonly string[]` (ids que se muestran); `app-product-panel` con `data-product-id` en el host y sin salto al `h1` al cambiar una marca.

## Review Workload Forecast

| Dimension | Forecast | Why |
| --- | --- | --- |
| Estimated changed lines | 1.400 a 1.900 | siete tareas; dos módulos puros con muchos unitarios, un componente nuevo de `shared/ui`, uno de `catalog`, dos páginas, textos en dos idiomas y dos E2E |
| Files / areas | unos 35 ficheros: `core/utils`, `core/domain/pricing`, `core/data`, `shared/ui`, `features/catalog`, `public/i18n`, `e2e`, `tools/check-meta.mjs`, docs | capas de dominio, interfaz y pruebas |
| Risk | máximo tier 1; ninguna tarea tier 2 | `rsc risk` da tier 1 en todas; un revisor por tarea |
| Suggested delivery | ask-on-risk (por defecto del proyecto), una sola PR | pasa de 400 líneas, pero las tareas van en orden y cada una se revisa sola; partir la PR dejaría la ficha a medias. Mismo criterio que `marks` |
