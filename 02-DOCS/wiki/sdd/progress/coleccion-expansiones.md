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
- T001 hecha. Siguiente: revisión de T001 (tier 1) y T002.

## Tareas

- [x] T001 Catálogo
- [ ] T002 Biblioteca
- [ ] T003 Copias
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
