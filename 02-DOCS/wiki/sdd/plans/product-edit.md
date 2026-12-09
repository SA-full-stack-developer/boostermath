---
type: plan
title: Plan — Crear, editar y borrar productos
description: Diseño técnico y tareas de product-edit.
tags: [sdd, plan]
timestamp: 2026-12-09T17:00:00Z
topic: sdd
slug: product-edit
status: approved-autopilot
---

# Plan — Crear, editar y borrar productos

> Spec: [product-edit](../specs/product-edit.md) · Constitución: [constitution](../constitution.md) · Estado: aprobado en piloto automático
> Actualizado: 2026-12-09

## 0. Global Constraints

- **Capas:** `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra.
- **Arquitectura §9:** ficheros y carpetas en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; selectores con prefijo `app-`; schemas `PRODUCT_FORM_SCHEMA`; tipos derivados `ProductForm`; claves i18n `<feature>.<bloque>.<clave>` en camelCase; booleanos con `is/has/can`; signals sin sufijo `Signal`; clases CSS en BEM.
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
- **Dependencias:** ninguna nueva.
- **Textos:** español e inglés con las mismas claves; nada hardcodeado.
- **Datos:** sin claves ni versiones de almacenamiento nuevas; `ExpansionData` y `ProductData` no cambian; `core/migration/` no cambia; el catálogo publicado no cambia; `price-rule` no cambia.
- **Valores de la spec:** nombres recortados, no vacíos, 120 caracteres como máximo, únicos en la expansión sin distinguir mayúsculas; sobres enteros ≥ 0; PVP > 0 en EUR, CNY, JPY, KRW, TWD o HKD; idiomas ES, EN, JP, KO y ZH; origen ≤ 300 (revisión de cierre); observaciones ≤ 1000; fotos PNG, JPEG, WebP o GIF, 5 MB como máximo, con el lado mayor en 240 px; enlaces solo `http`/`https`; producto nuevo en ES con extras contados.
- **Publicado:** español, sin datos del usuario, sin escribir en el almacenamiento.
- **`old/`:** no se edita.
- **Git:** rama `feature/product-edit`; sin commit, subida ni PR salvo petición del usuario.

## 1. Context & constraints

- Dan forma al diseño AC3/AC3b (ediciones como diferencia y «Restaurar»), AC6 (borrar sin restos), AC9 (fallo al guardar) y AC12 (formulario con lista de extras accesible).
- Constitución: arts. 5.1, 5.2, 5.6, 5.7, 5.8, 6.6, 8.1, 8.2, 8.7 y 12.
- Lo que ya existe y se reutiliza:
  - `ExpansionData.products[id]` guarda `own`, `edits`, `notes` y `photo`; `viewExpansion` ya mezcla catálogo, propios y ediciones, y pone los propios al final.
  - `isProductEdits` admite `pvp: null`, y `applyData` lo aplica encima del catálogo: vaciar el PVP ya se representa.
  - `StorageService.open(...).save(valor, { isAtomic: true })` no aplica nada si falla (de `catalog-edit`).
  - `shared/ui`: `form-modal`, `confirm-dialog`, `text-field`, `image-field`, `field-error`, `save-notice` y `SaveOutcome`.
  - `core/utils`: `shrinkImage`, `nameKey`, `isWebLink`, `isUploadedImage`; `core/domain/pricing`: `parsePrice` (RF-017).
  - `catalog-edit.types.ts`: `NAME_LIMIT`, `nameRules`, `imageRules`.
- Fuera de alcance que el diseño no debe tocar: borrar productos del catálogo, copiar/mover, activar extras (ya existe y no cambia), marcas, hallazgos, CSV (spec §Non-goals).

## 2. Architecture

```text
[ expansion-page ] --abre--> [ product-form | product-photo | confirm-dialog ]
[ product-item (detalle) ] --emite acciones--> [ expansion-page ]
        |                                              |
        v                                              v
   [ ProductEditor ] -------------------------> [ product-edit (puro) ]
        |
        v
[ UserDataRepository.expansion(id) ] -> [ StorageService ] ; [ CatalogStore.view ] se recalcula solo
```

- **product-edit** (`core/data`, interno): funciones puras `ExpansionData -> ExpansionData` para cada acción. Calculan el id nuevo, la diferencia con el producto del catálogo y la limpieza de hallazgos.
- **ProductEditor** (`features/catalog`, interno): aplica una acción a la expansión abierta, guarda con `isAtomic` y devuelve `'saved' | 'failed' | 'blocked'`.
- **product-form** (`features/catalog`): formulario de producto, con `extras-field` (lista de extras y de valores por idioma) dentro.
- **product-photo** (`features/catalog`): diálogo con `image-field` para la foto.
- **product-item**: el detalle gana «Editar», «Restaurar» (solo si hay ediciones), «Borrar» (solo propios), «Foto» y el campo de observaciones con «Guardar». Emite eventos; no guarda.
- **shared/ui:** `select-field` nuevo (`FormValueControl`), usado por idioma, moneda e idioma de cada valor; `text-field` admite varias líneas para las observaciones.

**Decisión principal:** las acciones son funciones puras sobre `ExpansionData` y cada una se guarda con una sola escritura atómica de la clave de su expansión. Igual que `library-edit`: cada acción se prueba sin navegador, la diferencia con el catálogo (art. 5.1) vive en un solo sitio y un fallo al guardar no deja nada a medias (AC9). La alternativa, que la tarjeta escriba sus datos como hoy hace con los extras, repartiría la limpieza de hallazgos y la diferencia con el catálogo por varios componentes.

**Foto y enlace (ADR-041).** Se respeta lo que ya hace la migración: una foto subida va a `photo`, y un enlace es el campo `image` del producto (edición si es del catálogo). El diálogo de foto muestra `photo || image`. Al guardar: un archivo subido → `photo`; un enlace → se quita `photo` y `image` pasa a ser el enlace; vacío («Quitar») → si hay `photo` se quita solo esa; si no, `image` pasa a vacío. Así «Quitar» siempre baja un escalón de RF-100. El enlace no se repite en el formulario de producto.

## 3. Interfaces & contracts

```text
product-edit (puro; original = producto del catálogo o undefined)
  createProduct(data, expansionId, catalogIds, campos) -> { data, id }
    - id = `${expansionId}/own-${nameKey(name) || 'product'}`, con -2, -3… si choca con catálogo o products
    - products[id] = { own: campos }   (hasExtras no se guarda: por defecto contado)
  editProduct(data, id, original, campos) -> data
    - propio: own = campos
    - del catálogo: edits = solo los campos distintos del original; pvp vacío → null; texto vacío → ''
    - sin diferencias → edits se borra
  restoreProduct(data, id) -> data          (borra edits; no toca notes, photo, marcas, hasExtras)
  deleteProduct(data, id) -> data           (solo propio: borra products[id] y los findings con ese productId)
  setPhoto(data, id, original, valor) -> data      (regla de la foto de §2)
  setNotes(data, id, original, texto) -> data      (recortado vacío → borra notes)
  - setNotes(data, id, original, texto): bloqueada si el producto no es propio ni del catálogo
  - toda función devuelve el mismo objeto si la acción no es válida ('blocked' arriba); una acción válida sin cambios devuelve un objeto nuevo y se guarda igual

ProductEditor.<acción>(expansion: CatalogExpansion, …) -> 'saved' | 'failed' | 'blocked'
  - 'blocked': el producto no existe, no es propio para borrar, o la clave está bloqueada
  - 'failed'/'blocked': nada cambia en memoria ni en disco; el formulario se queda abierto

PRODUCT_FORM_SCHEMA = { name: '', packs: '', pvpAmount: '', pvpCurrency: 'EUR', origin: '',
                        language: 'ES', date: '', extras: [] }
  extras[i] = { description: '', values: [{ language: '', euros: '' }] }
  - toProductFields(form) y toProductForm(campos) en el mismo fichero de tipos
  - toProductFields conserva el orden de claves del catálogo (pvp {amount, currency}; extra {description, values}; valor {language?, euros}), para que un producto sin cambios no deje ediciones
  - rules: nameRules + únicos en la expansión; packs entero ≥ 0; pvpAmount vacío o > 0 con parsePrice;
    origin ≤ 120; date vacía o día real; extra con descripción y ≥ 1 valor; euros ≥ 0;
    idioma no repetido dentro del extra
NOTES_LIMIT = 1000
```

## 4. Data model & flow

- Sin formatos nuevos. Se escriben `products[id].own`, `.edits`, `.photo`, `.notes` y `findings` de `boostermath.v2.expansion.<id>`.
- Un producto del catálogo cuyo idioma no está en la lista lo conserva: el selector lo muestra como opción mientras sea el valor actual.
- Flujo: formulario válido → `ProductEditor` → función pura → `expansion(id).save(…, { isAtomic: true })` → `CatalogStore.view` se recalcula → la tarjeta se actualiza. El precio escrito en la tarjeta se conserva porque la tarjeta se sigue por `id`.

## 5. Testing strategy

| Criterio | Nivel | Comprueba |
| --- | --- | --- |
| AC1, AC1b, AC2 | Unitario y E2E | `createProduct` (id, sin choque); recorrido con recarga y recuento |
| AC3, AC3b | Unitario y E2E | Diferencia con el catálogo, `pvp: null`, `restoreProduct`; hallazgos y foto intactos |
| AC4 | Unitario | Ida y vuelta formulario ↔ campos con valores por idioma; precio con `computeExtras` |
| AC5 | Unitario | Cada regla del schema; sin escritura |
| AC6 | Unitario y E2E | `deleteProduct` limpia solo ese producto y sus hallazgos; confirmación y cancelar |
| AC7 | Unitario y E2E | `setPhoto` en sus tres casos; subida real en navegador |
| AC8 | Unitario y E2E | `setNotes`; detalle con y sin observaciones tras recargar |
| AC9 | Unitario y E2E | Almacenamiento lleno: nada cambia y el formulario sigue abierto |
| AC10 | `check:meta` | HTML publicado sin datos del usuario |
| AC11 | E2E | Cambio de idioma con el formulario abierto |
| AC12 | E2E | Axe, teclado (añadir y quitar extras), foco de vuelta, errores anunciados, 360 px |
| AC13 | E2E | Suites de `catalog` y `catalog-edit` sin cambios |
| AC14 | Comprobación | `npm run check`; `package.json` sin cambios |

Nada se finge en E2E salvo el almacenamiento lleno. En unitarios se finge el decodificador de imágenes, como en `catalog-edit`.

## 6. Sequencing & dependencies

| ID | [P] | Tarea | Hecho cuando | Depende de | Criterio | Riesgo |
| --- | --- | --- | --- | --- | --- | --- |
| T001 | P | `product-edit` puro, con TDD | Pruebas en rojo y luego en verde: `npx ng test --watch=false` | — | AC1–AC4, AC6–AC8 | 2 |
| T002 | P | `select-field` y `text-field` de varias líneas en `shared/ui` | Unitarios de valor, foco y errores en verde | — | AC5, AC12 | 1 |
| T003 | | `PRODUCT_FORM_SCHEMA`, reglas y conversiones, con TDD | Unitarios de AC4 y AC5 en verde | T001 | AC4, AC5 | 1 |
| T004 | | `ProductEditor`, `product-form` con `extras-field`, «Añadir producto» y «Editar»/«Restaurar» | Unitarios de `ProductEditor` y `product-form` en verde y E2E de AC1, AC1b, AC2, AC3, AC3b, AC9 | T001–T003 | AC1–AC3b, AC9 | 2 |
| T005 | | «Borrar», `product-photo` y observaciones en el detalle | E2E de AC6, AC7, AC8 | T004 | AC6–AC8 | 2 |
| T006 | | Idioma, accesibilidad, publicado, capturas y documentación | `npm run check` termina con 0 | T005 | AC10–AC14 | 1 |

T004 puede superar 12 archivos; se revisa por separado de T005.

## 7. Risks & open decisions

1. **Borrar de más.** Un fallo en `deleteProduct` borra hallazgos de otro producto. Mitigación: las pruebas comprueban que los demás productos y hallazgos siguen idénticos.
2. **Ediciones que no se distinguen de «sin edición».** Un `undefined` desaparece al guardar y el producto vuelve al valor del catálogo. Mitigación: PVP vacío se guarda como `null`, texto vacío como `''`; prueba de ida y vuelta por `JSON` (AC3b).
3. **El formulario de extras es el más complejo del proyecto.** Lista dentro de lista, con teclado y errores por fila. Mitigación: `extras-field` aparte, con prueba de teclado propia en T004.
4. **Choque de ids con el catálogo futuro.** El prefijo `own-` lo hace improbable, no imposible. Queda en el área no formulable de la spec.
5. **Idiomas del catálogo fuera de la lista.** Mitigación: el selector conserva el valor actual (§4).

Para deshacerlo se revierte la rama: no cambia ningún formato guardado ni ninguna dependencia.
