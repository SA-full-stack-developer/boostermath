---
type: plan
title: Plan — Catálogo y datos del usuario
description: Diseño técnico y tareas de data-layer.
tags: [sdd, plan]
timestamp: 2026-12-08T21:00:00Z
topic: sdd
slug: data-layer
status: approved
---

# Plan — Catálogo y datos del usuario

> Spec: [data-layer](../specs/data-layer.md) · Constitución: [constitution](../constitution.md) · Estado: aprobado en piloto automático
> Actualizado: 2026-12-08

## 0. Global Constraints

- **Lugar:** `src/app/core/data/`, `src/app/core/utils/`, `src/app/core/storage/` y `public/data/`. Sin textos visibles ni importaciones de `shared` o `features`.
- **Código:** TypeScript estricto, en inglés.
- **Arquitectura §9:** ficheros en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; booleanos con `is/has/can`; signals sin sufijo `Signal`.
- **Arquitectura §10:** `inject()` siempre; `DestroyRef` como campo y `takeUntilDestroyed(this._destroyRef)` fuera del constructor; no anotar tipos que TypeScript infiere; estado con `signal`/`computed`, sin `BehaviorSubject`; sin funciones que solo llamen a otra; sin comentarios; reutilizar antes de crear y extraer lo repetido; sin código muerto.
- **Arquitectura §12:** sin estado global mutable, `any`, textos fijos, tipos duplicados ni suscripciones manuales para cargar datos; catálogo y datos de usuario solo a través de repositorios.
- **Claves:** se escribe solo en `boostermath.v2.*`. `boostermath.v1.*` se lee, nunca se escribe ni borra.
- **Direcciones:** enlaces solo `http`/`https`; fotos subidas solo `data:image/`.
- **Leer nunca escribe.** Sin datos antiguos no se crea ninguna clave ni se descarga el catálogo.
- **`old/`:** no se edita; solo las pruebas leen la copia v17.
- **Dependencias:** ninguna nueva.
- **Git:** rama `feature/data-layer`; sin commit, subida ni PR.

## 1. Context & constraints

- Dan forma al diseño AC3 a AC5 (identidad y ediciones), AC7 y AC11 (todo o nada) y AC8 a AC10 (datos sin producto).
- Constitución: arts. 4.5, 4.6, 5 y 8.6. Arquitectura §5 nombra los dos repositorios.
- El catálogo actual no trae hallazgos iniciales, pero RF-098 los exige.

## 2. Architecture

```text
public/data (externo) -> [ CatalogRepository ] --> catálogo --+
                                                              v
v1 (externo) ---------> [ MigrationService ] --> [ convert-legacy ]
                                |
                                v
[ UserDataRepository ] -> [ StorageService ] -> almacenamiento (externo)
          |
          v
     datos ------> [ expansion-view ] <------ catálogo
```

- **CatalogRepository:** descarga y valida el catálogo; indica qué ficheros fallan.
- **UserDataRepository:** único propietario de las claves de datos del usuario.
- **expansion-view:** función pura que une el catálogo con lo editado.
- **convert-legacy:** función pura que convierte los datos antiguos.
- **MigrationService:** decide si toca migrar y guarda el resultado.

**Decisión principal:** una clave por expansión, no una sola para todo. Así dos pestañas en expansiones distintas no se pisan y marcar un producto no reescribe todas las fotos. A cambio, migrar exige guardar varias claves a la vez: `StorageService` añade un guardado conjunto que restaura lo anterior si falla una.

## 3. Interfaces & contracts

```text
CatalogRepository.load() -> { games, expansions, calendar, news, missing }
  - nunca falla: un fichero ausente o no válido va a missing

StorageService (nuevo)
  read(clave) -> texto | null ; keys(prefijo) -> claves
  saveAll(textos por clave) -> boolean     todas o ninguna; avisa a los datos ya abiertos

UserDataRepository
  library, calendar, news, preferences, expansion(id) -> lo que da StorageService.open

viewExpansion(expansión, datos) -> { expansión, products, findings, ideal, max, rates }
  - producto = catálogo + ediciones + marcas; los propios van al final
  - no devuelve hallazgos ni marcas de productos que no existen

convertLegacy(datos antiguos, catálogo, datos nuevos ya guardados) -> datos nuevos + recuento
  - determinista: repetirla da lo mismo
  - lo ya guardado en la app nueva prevalece

MigrationService.run() -> none | done | postponed
```

## 4. Data model & flow

**Identidad.** `productId = <expansión>/<nombre normalizado>`. En el catálogo, la parte final es una novena columna de `csv` que no cambia al renombrar. En los productos propios se genera una vez; si se repite, lleva un número.

**Claves nuevas.**

| Clave `boostermath.v2.` | Contenido |
| --- | --- |
| `expansion.<id>` | Umbrales y cambios editados, productos (ediciones, marcas, notas, foto), hallazgos, hallazgos iniciales ya incorporados |
| `library` | Juegos y expansiones propios, editados u ocultos; última visita |
| `calendar`, `news` | Propios y ocultos |
| `preferences` | Ayuda abierta y aviso inicial visto |
| `migration` | Hecha, con el recuento |

**Hallazgos iniciales.** `viewExpansion` añade los del catálogo si su revisión es mayor que la incorporada y no están ya. Solo se guardan cuando el usuario guarda.

**Migración.**

1. Sin claves v1, o ya hecha: termina.
2. Lee y valida v1. Si algo está dañado, se aplaza.
3. Descarga el catálogo. Si falta algo, se aplaza.
4. Convierte y guarda todo junto, con la marca `migration`. Si falla, se restaura y se aplaza.

## 5. Testing strategy

| Criterio | Nivel | Comprueba |
| --- | --- | --- |
| AC1, AC10 | Integración, con los ficheros reales | Recuentos de la spec |
| AC2 | Unitario | Red simulada con un fichero ausente y otro no válido |
| AC3 a AC5, AC13 | Unitario | `viewExpansion` con catálogos distintos |
| AC6, AC8, AC9 | Unitario | `convertLegacy` con todos los tipos de dato |
| AC7, AC11, AC12 | Unitario y E2E | Texto exacto de v1, restauración y dos pestañas |
| AC14 | Mutación manual | Cada protección desactivada rompe alguna prueba |
| AC15 | Comprobación | `npm run check` y dependencias sin cambios |

## 6. Sequencing & dependencies

| ID | [P] | Tarea | Hecho cuando | Depende de | Criterio | Riesgo |
| --- | --- | --- | --- | --- | --- | --- |
| T001 | | Catálogo con identificadores y `CatalogRepository`, con TDD | Pruebas en rojo y luego en verde: `npx ng test --watch=false` | — | AC1, AC2 | 1 |
| T002 | | Datos del usuario y `viewExpansion`, con TDD | Igual que T001 | T001 | AC3, AC4, AC5, AC13 | 1 |
| T003 | | Guardado conjunto en `StorageService`, con TDD | Igual que T001 | — | AC11 | 2 |
| T004 | | `convertLegacy`, con TDD | Igual que T001, y recuentos de v17 | T002 | AC6, AC8, AC9, AC10 | 2 |
| T005 | | `MigrationService` al arrancar, con TDD | Unitarios y `npm run check:e2e` en verde | T003, T004 | AC7, AC11, AC12 | 2 |
| T006 | | Verificar protecciones, proyecto y documentación | Cada mutación hace fallar una prueba y `npm run check` termina con 0 | T005 | AC14, AC15 | 0 |

## 7. Risks & open decisions

1. **Perder datos al convertir.** Los originales no se tocan y v17 comprueba los recuentos.
2. **Guardar a medias si el navegador se cierra.** La marca se escribe al final y la conversión es repetible: al abrir, se completa.
3. **El usuario guarda antes de una migración aplazada.** Lo nuevo prevalece y lo antiguo se añade.
4. **Falta de espacio permanente.** Aceptado por el usuario: no migra hasta liberarlo.

Para deshacerlo se retira el arranque de la migración; los datos antiguos siguen intactos.
