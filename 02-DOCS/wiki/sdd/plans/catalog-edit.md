---
type: plan
title: Plan — Crear y editar juegos y expansiones
description: Diseño técnico y tareas de catalog-edit.
tags: [sdd, plan]
timestamp: 2026-12-09T13:00:00Z
topic: sdd
slug: catalog-edit
status: approved-autopilot
---

# Plan — Crear y editar juegos y expansiones

> Spec: [catalog-edit](../specs/catalog-edit.md) · Constitución: [constitution](../constitution.md) · Estado: aprobado en piloto automático
> Actualizado: 2026-12-09

## 0. Global Constraints

- **Capas:** `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra.
- **Arquitectura §9:** ficheros y carpetas en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; selectores con prefijo `app-`; schemas `GAME_FORM_SCHEMA`, `EXPANSION_FORM_SCHEMA`; tipos derivados `GameForm`, `ExpansionForm`; claves i18n `<feature>.<bloque>.<clave>` en camelCase; booleanos con `is/has/can`; signals sin sufijo `Signal`; clases CSS en BEM.
- **Arquitectura §10:**
  1. `inject()` siempre; privados con `_`.
  2. `DestroyRef` como campo fuera del constructor; `takeUntilDestroyed()` sin args en constructor, con `this._destroyRef` fuera.
  3. Tipos inferidos siempre que se pueda; tipo explícito solo si TypeScript no infiere o infiere otro.
  4. `signal`, `computed`, `linkedSignal`, `resource`/`rxResource`, Signal Forms. Prohibido `FormGroup` y `BehaviorSubject` para estado.
  5. En HTML: `@let` para valores solo de plantilla; `ng-template` solo si se usa 2+ veces.
  6. Sin funciones que solo llamen a otra.
  7. Sin comentarios en el código.
  8. Reutilizar antes de crear: `shared/ui` → `shared/pipes` → `core/utils` → `core/validators` → `core/guards` → `shared/constants` → `shared/styles`. Si algo se repite 2 veces, extraer.
  9. `hasValue()` antes de `value()`.
  10. Código muerto fuera; reducir deuda en los ficheros que se tocan sin ampliar el alcance.
  11. CSS con BEM: el bloque es el componente; solo clases de su bloque o de un bloque global; modificadores de una palabra; sin selectores por etiqueta en componentes; clases literales o `[class.x]`; en SCSS sin `&--` ni `&__`; las pruebas no localizan por clase.
- **Arquitectura §12:** sin `innerHTML` con datos del usuario, estado global mutable fuera de un store, lógica de precio en plantillas, tipos duplicados del schema, colores o textos fijos, `any`, suscripciones manuales para cargar datos, `ng-template` de un solo uso ni comentarios; catálogo y datos del usuario solo por repositorios.
- **Formularios:** Signal Forms de `@angular/forms/signals` (`form`, `FormField`, validadores en `rules`); cada formulario se declara con un `FORM_SCHEMA` `as const satisfies`; los campos propios implementan `FormValueControl`.
- **Dependencias:** solo `@angular/forms` `~22.3.0`, misma versión que el resto de Angular (ADR-039). Ninguna más.
- **Textos:** español e inglés con las mismas claves; nada hardcodeado.
- **Datos:** sin claves ni versiones de almacenamiento nuevas; `core/migration/` no cambia; el catálogo publicado no cambia.
- **Valores de la spec:** nombres recortados, no vacíos, 120 caracteres como máximo; imágenes PNG, JPEG, WebP o GIF, 5 MB como máximo, guardadas con el lado mayor en 240 px; enlaces solo `http`/`https`; límites por defecto Ideal 6 y Máximo 7,5.
- **Publicado:** español, sin datos del usuario, sin escribir en el almacenamiento.
- **`old/`:** no se edita.
- **Git:** rama `feature/catalog-edit`; sin commit, subida ni PR salvo petición del usuario.

## 1. Context & constraints

- Dan forma al diseño AC6–AC8 (borrar sin dejar restos), AC9 (cambiar de juego), AC10 (fallo al guardar) y AC13 (formularios accesibles).
- Constitución: arts. 5.1, 5.2, 5.6, 5.7, 6.2, 6.6, 8.1, 8.7 y 12.
- Lo que ya existe y se reutiliza: `Library` guarda `games`, `gameEdits`, `hiddenGames`, `expansions` y `expansionEdits`; `viewGames` ya aplica ediciones y ocultos; el guard ya da «Página no encontrada» para un juego oculto; la portada ya no ofrece expansiones de juegos ocultos; `describeEntry` ya pone `noindex` en lo propio.
- Fuera de alcance que el diseño no debe tocar: productos, fotos de producto, observaciones, CSV, copiar/mover, restablecer datos (spec §Non-goals).

## 2. Architecture

```text
[ game-page / expansion-page / home ] --abre--> [ game-form | expansion-form | confirm-dialog ]
          |                                              |
          v                                              v
     [ CatalogEditor ] ---------------------------> [ library-edit (puro) ]
          |                                              
          v                                              
[ UserDataRepository ] -> [ StorageService ]  ;  [ CatalogStore ] lee lo guardado y se actualiza solo
```

- **library-edit** (`core/data`, interno): funciones puras `Library -> Library` para cada acción. Calculan ids, diferencias con el catálogo y limpieza de referencias.
- **CatalogEditor** (`features/catalog`, interno): aplica una acción, guarda y devuelve el resultado; borra las claves de expansión de lo eliminado.
- **StorageService.remove** (`core/storage`, interno): borra una clave y avisa a las pestañas.
- **shrinkImage** (`core/utils`, interno): valida un archivo y lo reduce a una imagen pequeña.
- **shared/ui:** `form-modal` (diálogo nativo con foco y Escape), `confirm-dialog`, `text-field` e `image-field` (enlace, subida y quitar), todos `FormValueControl` donde aplica.
- **features/catalog:** `game-form`, `expansion-form` (con `release-field` para las fechas y selector de juego solo en lo propio), `icon-picker` y las acciones en las páginas.
- **App:** la cabecera muestra el icono o la imagen de cada juego.

**Decisión principal:** las acciones son funciones puras sobre `Library`, y una sola escritura guarda cada una. Así cada acción se prueba sin navegador, la diferencia con el catálogo (art. 5.1, RF-112) vive en un único sitio y un fallo al guardar no deja nada a medias (AC10). La alternativa, que cada formulario modifique los datos por su cuenta, repite la limpieza de referencias en tres sitios.

Las claves `expansion.<id>` de lo borrado se eliminan **después** de guardar `Library`. Si eso falla, quedan datos sin expansión que nadie ve, y los ids nuevos evitan reutilizar esas claves.

## 3. Interfaces & contracts

```text
library-edit (puro; catálogo = juegos y expansiones originales)
  createGame(lib, catálogo, { name, icon, image }) -> { library, id }
    - id = nameKey(name), con sufijo -2, -3… si choca con un juego o una clave existente
  editGame(lib, catálogo, id, campos) -> lib
    - propio: cambia games[]; del catálogo: gameEdits[id] con los tres campos si alguno difiere del original (el formato los exige todos), o sin edición si todos coinciden
  canRemoveGame(lib, catálogo) -> boolean   (falso si quedaría cero juegos visibles)
  deleteGame(lib, catálogo, id) -> { library, removed: id[] }     (solo propio)
    - quita el juego, sus expansiones propias, lastExpansions[id] y recentExpansions/expansion/game que apunten a ellos
  hideGame(lib, catálogo, id) -> lib ; showHiddenGames(lib) -> lib
    - nunca deja cero juegos visibles
  createExpansion(lib, catálogo, gameId, { name, logo }, storedIds) -> { library, id }
    - id único entre catálogo, propias y claves guardadas; Ideal 6, Máximo 7,5; tipos de cambio por defecto
  editExpansion(lib, catálogo, id, { name, series, releases, logo, gameId? }) -> lib
    - propia: cambia expansions[] y, si cambia gameId, limpia lastExpansions del anterior
    - del catálogo: expansionEdits[id] solo con lo distinto; gameId no se acepta
  restoreExpansion(lib, id) -> lib    (borra expansionEdits[id])
  deleteExpansion(lib, catálogo, id) -> lib     (solo propia; limpia referencias)

CatalogEditor.<acción>(…) -> 'saved' | 'failed' | 'blocked'
  - 'failed'/'blocked': nada cambia en memoria ni en disco; el formulario se queda abierto

StorageService.remove(key) -> boolean
StorageService.open(def).save(valor, { isAtomic: true }) -> si falla, el valor en memoria no cambia

shrinkImage(file) -> { image: data URL } | { error: 'type' | 'size' | 'unreadable' }
  - acepta image/png, image/jpeg, image/webp, image/gif, ≤ 5 MB; salida WebP, lado mayor ≤ 240 px

GAME_FORM_SCHEMA = { name: '', icon: <primero de la lista>, image: '' }
EXPANSION_FORM_SCHEMA = { name: '', series: '', releases: [], logo: '', gameId: '' }
  - rules: required + maxLength 120 en name; nombre de juego único; enlace http/https; fecha AAAA-MM-DD real y región no vacía
```

`StorageService.save` ya devuelve `'failed'`, pero hoy deja el valor nuevo en memoria (así `catalog` sigue funcionando sin poder guardar). Para AC10, `save` gana una opción que, si falla, no aplica el valor. `CatalogEditor` la usa; `catalog` sigue igual.

## 4. Data model & flow

- Sin formatos nuevos. Se escriben `games`, `gameEdits`, `hiddenGames`, `expansions`, `expansionEdits`, `lastExpansions`, `recentExpansions`, `game` y `expansion` de `library`, y se borran claves `boostermath.v2.expansion.<id>`.
- Imágenes subidas: data URL WebP en el campo `image` del juego o `logo` de la expansión. `safeImage` ya las acepta.
- Flujo: formulario válido → `CatalogEditor` → función pura → `library.save` → `CatalogStore.games` se recalcula → la página se actualiza → navegación si el elemento desapareció.
- Iconos: lista fija de la app antigua, cada uno con nombre accesible traducido.

## 5. Testing strategy

| Criterio | Nivel | Comprueba |
| --- | --- | --- |
| AC1, AC2 | Unitario y E2E | `createGame`/`createExpansion`; recorrido con recarga |
| AC3 | Unitario y E2E | Diferencias con el catálogo y `restoreExpansion`; límites intactos |
| AC4 | Unitario | Reglas de cada schema; sin escritura |
| AC5 | Unitario y E2E | `shrinkImage` con decodificador falso; subida real en navegador |
| AC6, AC8 | Unitario y E2E | Limpieza de referencias y de claves; confirmación y cancelar |
| AC7, AC7b | Unitario y E2E | Ocultar, mostrar, último juego visible, 404 |
| AC8b, AC9 | Unitario y E2E | Dirección estable al renombrar; cambio de juego |
| AC10 | Unitario y E2E | Almacenamiento lleno: nada cambia y el formulario sigue abierto |
| AC11 | `check:meta` | HTML publicado sin datos del usuario |
| AC12 | E2E | Cambio de idioma con formulario abierto |
| AC13 | E2E | Axe, teclado, foco de vuelta, errores anunciados, 360 px |
| AC14 | E2E | Suite de `catalog` sin cambios |
| AC15 | Comprobación | `npm run check`; solo `@angular/forms` nuevo |

Nada se finge en E2E salvo el almacenamiento lleno. En unitarios se finge el decodificador de imágenes, que jsdom no tiene.

## 6. Sequencing & dependencies

| ID | [P] | Tarea | Hecho cuando | Depende de | Criterio | Riesgo |
| --- | --- | --- | --- | --- | --- | --- |
| T001 | | Instalar `@angular/forms ~22.3.0`; ADR-039 | `npm ci` y `npm run build` en verde; `package.json` solo con ese cambio | — | AC15 | 1 |
| T002 | P | `library-edit` y `StorageService.remove`, con TDD | Pruebas en rojo y luego en verde: `npx ng test --watch=false` | — | AC1–AC3, AC6–AC9 | 2 |
| T003 | P | `shrinkImage`, con TDD | Igual que T002 | — | AC5 | 1 |
| T004 | | `shared/ui`: `form-modal`, `confirm-dialog`, `text-field`, `image-field` | Unitarios de foco, Escape, errores y valor | T001, T003 | AC4, AC5, AC13 | 1 |
| T005 | | `CatalogEditor`, schemas, `game-form`, `icon-picker` y acciones de juego en portada y página | Unitarios en verde y E2E de AC1, AC6, AC7, AC7b | T002, T004 | AC1, AC4, AC6, AC7, AC10 | 2 |
| T006 | | `expansion-form`, `release-field` y acciones de expansión | E2E de AC2, AC3, AC8, AC8b, AC9 | T005 | AC2, AC3, AC8, AC9 | 2 |
| T007 | | Idioma, accesibilidad, publicado, capturas y documentación | `npm run check` termina con 0 | T006 | AC10–AC15 | 1 |

## 7. Risks & open decisions

1. **Borrar de más.** Un fallo en la limpieza borra datos de otra expansión. Mitigación: las funciones puras devuelven qué claves borrar y las pruebas comprueban que las demás siguen idénticas.
2. **Fallo al guardar con estado a medias.** `save` deja hoy el valor nuevo en memoria. Mitigación: opción de `save` que no aplica el valor si falla; prueba con almacenamiento lleno (AC10).
3. **Imágenes que llenan el almacenamiento.** Mitigación: reducción a 240 px (unos 10–20 kB); al llenarse se aplica AC10.
4. **Ids que reutilizan datos huérfanos.** Mitigación: el id nuevo evita también las claves guardadas.
5. **Signal Forms es nuevo en el proyecto.** Mitigación: T004 lo valida con los campos compartidos antes de los formularios grandes.

Para deshacerlo se revierte la rama y se quita `@angular/forms`: no cambia ningún formato guardado.
