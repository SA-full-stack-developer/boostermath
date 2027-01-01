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
- T001, T002 y T003 hechas. Siguiente: revisión de T003 y T004.

## Tareas

- [x] T001 Catálogo
- [x] T002 Biblioteca
- [x] T003 Copias
- [ ] T004 Secciones
- [ ] T005 Gestión
- [ ] T006 Formulario de expansión
- [ ] T007 Selectores
- [ ] T008 Recorridos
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
