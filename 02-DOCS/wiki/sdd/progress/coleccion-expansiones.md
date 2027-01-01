---
type: progress
title: Progreso — Colecciones de expansiones
description: Estado de coleccion-expansiones, tarea a tarea.
tags: [sdd, progress]
topic: sdd
slug: coleccion-expansiones
---

# Progreso — Colecciones de expansiones

Rama `feature/coleccion-expansiones`. [Spec](../specs/coleccion-expansiones.md), [plan y tareas](../plans/coleccion-expansiones.md), [ADR-092](../decisions.md).

## Estado — 2027-01-01

- Spec aprobada, plan aprobado en piloto automático, ADR-092 aceptada, tareas y `analyze` hechos con sus ajustes aplicados.
- T001 a T007 hechas. Revisión de T005 aprobada y sus cuatro hallazgos corregidos; revisiones de T006 y T007 hechas y aprobadas. T008 hecha. Siguiente: T009 (cierre).

## Tareas

- [x] T001 Catálogo
- [x] T002 Biblioteca
- [x] T003 Copias
- [x] T004 Secciones
- [x] T005 Gestión
- [x] T006 Formulario de expansión
- [x] T007 Selectores
- [x] T008 Recorridos
- [ ] T009 Cierre

## T001

- Controles: `check:fast` en verde (1767 unitarios, paquete inicial 494,19 kB) y `check:ids` en verde (265 ids). `check:audit`: 2 moderadas, ninguna alta; sin dependencias nuevas. Trazabilidad: AC2 y AC2b citados; el resto, pendiente. `rsc risk`: tier 1.
- `readGames` rechaza `games.json` entero si una colección repite id, o un fichero figura dos veces o no es del juego.
- `catalog.collections` es una lista aparte; los objetos de juego del catálogo no cambian. `CatalogStore.source()` aún no la lleva: la necesita `createCollection` (T002).
- `groupExpansions` trata un `collectionId` desconocido como «sin colección»; la vista no lo borra. Con las colecciones propias (T002) hay que normalizarlo en `viewGames`.

## T002

- Controles: `check:fast` en verde (1798 unitarios), `ng build` con 495,29 kB de paquete inicial (quedan 4,7 kB). Trazabilidad: AC6, AC7 y AC9 citados.
- Pendiente de T003, obligatorio antes de publicar: `readBackup` descarta `collections` y `collectionId`, así que un archivo de la app antigua importado pierde hoy la «serie», que `convertLegacy` ya ha pasado a colección. `exportAll` y `exportExpansion` tampoco las llevan.
- Una «serie» de más de 120 caracteres da una colección con el nombre recortado y la expansión conserva la «serie» entera.
- `mergeLibraries` casa solo por nombre (`matchName`) dentro del juego; un id ocupado por otro nombre recibe uno libre.
- `viewGames` muestra la del catálogo en lugar de una propia con el mismo nombre o id, y deja sin colección la expansión de un juego que ya no existe. No reescribe datos.
- `createCollection` no usa ids de colecciones del catálogo. Editar o borrar un id del catálogo devuelve la misma biblioteca.
- `editExpansion`: `collectionId` ausente conserva, vacío quita; al cambiar de juego solo queda el que traiga el formulario, si es del juego nuevo.
- `uniqueId` pasa a `core/utils/name-key.ts`. Las acciones de `CatalogEditor` para colecciones son de T005.
- Seguridad: sin dependencias nuevas; `npm audit --audit-level=high` termina con código 0. Los logos importados de colecciones propias son texto validado; T006 y siguientes deben pintarlos como los demás logos.

## T003

- Controles: tests, `check:fast` en verde (1827 unitarios); build, paquete inicial 495,55 kB (quedan 4,45 kB); seguridad, colecciones importadas validadas, sin dependencias nuevas y `check:audit` con 2 moderadas, ninguna alta; trazabilidad, AC9 y AC10 citados. `rsc risk --base HEAD`: tier 2 por `merge-data.ts`, no el 1 previsto.
- `BackupFile.collections` es opcional. Exportar siempre la escribe, también vacía; si falta, la «serie» del archivo se convierte contra las colecciones locales (reutiliza por nombre y nunca pisa por id).
- Un logo vacío del archivo no borra el local con el mismo juego e id (como la imagen de los productos).
- Revisión de T003: un archivo de la app antigua se importa como uno anterior sin colecciones (`asOldFile` en `backup-read.ts` devuelve la «serie» y quita `collections` y `collectionId`), así que casa solo por nombre y no mueve asignaciones locales.
- La expansión del archivo sin colección conserva la local del mismo juego antes de convertir la «serie», así que un archivo anterior no la mueve.
- `core/data/library/collection-match.ts` reúne el emparejado por `matchName` y la reasignación; lo usan copias, migración y conversión.
- `backupOf` de `backup.service.spec.ts` representa ya un archivo anterior, sin `collections`.

## T004

- Controles: `check:fast` (1832 unitarios) y `check:i18n` en verde; `npm run build` con 495,63 kB de paquete inicial (quedan 4,37 kB). `rsc risk --base HEAD`: tier 1. AC1, AC2, AC3, AC8 y AC12 citados.
- `pack-sections` calcula fecha, recuento y última visitada; `game-detail` conserva el `h2`, las acciones, las ventanas y el estado vacío.
- `picture.scss` admite `--picture-position` para alinear a la izquierda un logo de otra proporción; sin la variable sigue centrado.
- `logosIn` está en `core/data/catalog/catalog.ts` y lo usan `pack-art` y `pack-sections`.
- El nombre de la colección en la página de la expansión se comprueba en `e2e/collections.spec.ts`, que T008 amplía.
- Capturas en `verifications/coleccion-expansiones/`: el logo se lee en los dos temas (R5).
- Más de 12 ficheros de código: 17 con tests; unas 300 líneas.
- Recorridos `e2e` y `a11y` completos en verde (1741). Se ajustaron los que suponían una sola lista, sobres centrados o «30.º Aniversario» en primer lugar (`home-packs`, `control-contrast`, `pwa`).
- Seguridad: sin dependencias nuevas; `check:audit` con 2 moderadas, ninguna alta.

## T005

- Controles: `check:fast` (1846 unitarios), `check:i18n` y `npm run build` en verde; paquete inicial de 496,19 kB (quedan 3,81 kB). `rsc risk`: tier 1. AC4c, AC5, AC6 y AC7 citados.
- Seguridad: sin dependencias nuevas; `check:audit` sin avisos altos.
- `collections-dialog` va en `@defer` (7,5 kB aparte). Lista, formulario y confirmación se sustituyen dentro de una sola ventana; el borrado se confirma en ella, sin `confirm-dialog` apilado.
- `collection-fields` recibe un `FieldTree` y `collectionRules` (en `catalog-edit.types.ts`) da sus reglas; T006 reutiliza las dos.
- La clave del título se elige en la plantilla: `check:i18n` exige claves literales en el `translate`.
- Dos commits por presupuesto de revisión: edición, formulario y aviso al borrar el juego; después la ventana y su botón (unas 370 líneas, más de la mitad pruebas).
- `e2e` no se ha ejecutado en esta tarea; queda para T008.
- Revisión de T005: `confirm-content` (en `shared/ui/dialog`) es la pieza común de `confirm-dialog` y del borrado de colecciones; describe el botón Cancelar con el mensaje en todas las confirmaciones.
- Escape en el formulario o en la confirmación vuelve a la lista (`keydown`, sin tocar `form-modal`); comprobado en Chromium. El gesto «atrás» del móvil sigue cerrando la ventana.
- Tras las correcciones: `check:fast` (1850 unitarios), `check:i18n` y `npm run build` en verde, 496,19 kB.

## T006

- Controles: tests, `check:fast` en verde (1868 unitarios); build, paquete inicial 496,21 kB (quedan 3,79 kB) y `check:i18n` en verde; seguridad, sin dependencias nuevas y `check:audit` con 2 moderadas, ninguna alta; trazabilidad, AC4 y AC4b citados. `rsc risk --base HEAD`: tier 1. Recorridos `catalog-edit`, `catalog`, `collections` y `focus` en verde (67).
- La colección nueva no usa un método `saveExpansion`: `createExpansion` y `editExpansion` de `CatalogEditor` aceptan la colección como tercer argumento y guardan una sola vez.
- El formulario solo envía `collectionId` si cambia la elección o el juego: guardar sin tocar nada conserva el dato almacenado, también uno que la vista muestra como otra colección.
- `ExpansionFields` ya no admite `series`; el dato guardado se conserva.
- Los campos de «Nueva colección» van en un grupo con ese título para distinguir sus dos «Nombre».
- Dos commits por presupuesto de revisión: escritura única y formulario.


## T007

- Controles: `check:fast` (1873 unitarios), `check:i18n` y `npm run build` en verde; paquete inicial de 496,21 kB, sin cambios. AC11 citado. `playwright test` completo en verde (2167); axe del selector abierto de la calculadora sin fallos (comprobación puntual, el recorrido es de T008).
- `shared/ui/form/option-sections.ts` reparte las opciones en grupos; lo que no está en ningún grupo queda suelto al final (`+new`, destino desaparecido).
- La calculadora pone el juego delante del título del grupo y conserva «Juego · Expansión» en cada opción. Un juego sin colecciones lleva como título su nombre (`optionGroups` usa el prefijo), porque sin él se veía dentro del grupo anterior; el selector de copiar o mover muestra un solo juego y sigue sin título.
- `destinations` de `ProductTransferEditor` lleva ahora `collections` y `collectionId`.
- La lista completa de `playwright test` regenera capturas de `verifications/visual-review-forms`; se han descartado.
- Incluye el arreglo de la revisión de T006 (`applyWhen` recibe `isNewCollection`).
- Seguridad: sin dependencias nuevas; `check:audit` con 2 moderadas, ninguna alta.

## T008

- Controles: `check:fast`, `check:traceability` (todos los AC citados), `check:i18n`, `build`, `check:a11y` (722), `check:meta` y `check:e2e` (1059) en verde; `check:audit` sin altas. Paquete inicial de 496,21 kB.
- La primera pasada de `check:e2e` falló en 3 de `text-pages.spec.ts` (la página no llegó a cargar); el fichero solo (121) y la segunda pasada completa quedaron en verde. No se ha buscado la causa.
- `e2e/collections.spec.ts` corre en móvil (360) y escritorio; el HTML publicado se comprueba sin JavaScript. `collections.a11y.spec.ts` pasa axe en ambos temas y anchos.
- Los datos sembrados llevan `v: 2` en la biblioteca: con `v: 1` la conversión de «serie» descarta `collections`. No hubo que ajustar pruebas anteriores.
- Los recorridos cubren código ya hecho: como RED se rompieron el orden de los grupos y el borrado (9 fallos) y antes la lista de ocho sobres.
- Capturas en `verifications/coleccion-expansiones/` (`collections.capture.spec.ts`).

## Panel de cierre (sobre e90b5c8)

- Resultado: sin bloqueantes. Corregidos los cinco puntos que trajo.
- Fallos corregidos (rojo y verde): al unir por nombre, la colección local sin logo toma el del archivo; cambiar de juego y volver al original recupera la colección de la expansión, así que no se envía cambio.
- Pruebas que fijan lo que ya había, probadas con mutante: colección propia o ninguna en la página de expansión, mover de A a B al importar, `collections` mal formado, serie de más de 120 y juego en archivos de la app antigua, y reinicio del aviso en la ventana de colecciones.
- Decisión del usuario (2027-01-01): una colección del archivo con el mismo id pisa nombre y logo («gana el archivo»), igual que expansiones y productos. No se cambia.
- Controles: check:fast (1884 unitarios), check:i18n, build (inicial 496,21 kB) y check:e2e (1059) en verde. check:audit y check:traceability, no ejecutados en esta ronda.

## Cierre (T009), 2027-01-01

Estado: lista para integrar.

- `npm run check` completo en verde sobre `e90b5c8` (e2e 1059, a11y 722, hydration 45, inicial 496,21 kB).
- Panel de cierre: seguridad y corrección sin bloqueantes; pruebas pidió dos tests. Corregido en `bf72185`.
- Ronda 2, un verificador sobre el delta: sin fallos.
- Sobre `bf72185`: check:fast, check:i18n, build y check:e2e en verde. a11y, meta, hydration y traceability no se repitieron en local; los cubre la CI de la PR.
- Observado una vez: 3 recorridos de `text-pages.spec.ts` fallaron en una pasada (página sin cargar) y no se repitió. Causa sin investigar.
