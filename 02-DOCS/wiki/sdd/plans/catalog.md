---
type: plan
title: Plan — Consultar el catálogo y calcular precios
description: Diseño técnico y tareas de catalog.
tags: [sdd, plan]
timestamp: 2026-12-08T22:00:00Z
topic: sdd
slug: catalog
status: approved
---

# Plan — Consultar el catálogo y calcular precios

> Spec: [catalog](../specs/catalog.md) · Constitución: [constitution](../constitution.md) · Estado: aprobado en piloto automático
> Actualizado: 2026-12-08

## 0. Global Constraints

- **Capas:** `core` no importa `shared` ni `features`; `shared` no importa `features`; ninguna feature importa otra.
- **Arquitectura §9:** ficheros en `kebab-case`; clases en `PascalCase`; miembros en `camelCase`, privados con `_`; selectores `app-`; claves i18n `<feature>.<bloque>.<clave>`; booleanos con `is/has/can`; signals sin sufijo `Signal`.
- **Arquitectura §10:** `inject()` siempre; no anotar tipos que TypeScript infiere; estado con `signal`/`computed`/`linkedSignal` y lecturas con `resource`/`rxResource`; `hasValue()` antes de `value()`; `@let` para valores de plantilla; `ng-template` solo si se usa dos veces; sin funciones que solo llamen a otra; sin comentarios; reutilizar antes de crear y extraer lo repetido; sin código muerto.
- **Arquitectura §12:** sin `innerHTML`, estado global mutable, lógica de precio en plantillas, tipos duplicados, colores o textos fijos, `any` ni suscripciones manuales para cargar datos; catálogo y datos de usuario solo por repositorios.
- **Textos:** español e inglés con las mismas claves. Los importes usan coma decimal en ambos (ADR-031).
- **Publicado:** español, sin datos del usuario, sin escribir en el almacenamiento.
- **Migración:** `core/migration/` no cambia.
- **Dependencias:** ninguna nueva.
- **`old/`:** no se edita; sus imágenes se copian.
- **Git:** rama `feature/catalog`; sin commit, subida ni PR.

## 1. Context & constraints

- Dan forma al diseño AC9 (datos del usuario), AC10 (fallos) y AC11 (páginas publicadas).
- Constitución: arts. 4, 5.7, 6, 8 y 12. El catálogo entero ocupa 24 kB comprimido.

## 2. Architecture

```text
[ CatalogRepository ] --+
                        v
[ UserDataRepository ]->[ CatalogStore ] -> [ library-view, expansion-view ]
                        |        |
                  [ guard ]   [ App: cabecera y avisos ]
                        v
        [ home ]  [ game-page ]  [ expansion-page ] -> [ product-item ] -> [ product-price ]
```

- **CatalogStore** (`core/data`): carga el catálogo una vez y lo une a los datos del usuario.
- **library-view** (`core/data`): función pura con los juegos y expansiones visibles, ordenados.
- **product-price** (`core/domain/pricing`): función pura con el resultado de un producto.
- **catalog-guard** (`core/guards`): espera al catálogo y a la migración; lo inexistente cae en «Página no encontrada».
- **StartupService** (`core/startup`): lanza la migración e informa de su estado.
- **App:** cabecera y avisos comunes a todas las páginas.
- **features/catalog:** página de juego, de expansión y sus piezas.
- **Picture** (`shared/ui`): imagen con alternativas y hueco final.

**Decisión principal:** la página espera al catálogo antes de abrirse, y cada HTML publicado lo lleva incluido. Así los componentes nunca pintan a medias y al abrir no se descarga otra vez. Cuesta unos 24 kB por página. La alternativa, descargar por expansión, complica la cabecera, el recuento y la migración, que necesitan el catálogo completo.

`CatalogStore` no guarda estado propio: deriva del recurso y de los repositorios. Por eso no hace falta NgRx Signals todavía (ADR-027). Los campos son controles sueltos que calculan al escribir, no formularios, y usan signals.

## 3. Interfaces & contracts

```text
CatalogRepository.load() -> lo actual + hasGames + hasAllExpansions
  - calendario y noticias ausentes no cuentan como fallo del catálogo

viewGames(catálogo, biblioteca) -> juegos con sus expansiones, cada uno con isOwn
  - sin los ocultos; lo propio tras lo del catálogo; expansiones por fecha, de nueva a antigua

CatalogStore
  games, isLoading, hasFailed, isPartial ; view(expansión) ; reload()

evaluateProduct(producto, límites, tipos de cambio, texto) ->
  per-pack (precio, veredicto, origen) | reference (porcentaje, veredicto)
  | only-pvp | ask | no-comparison | invalid
priceLimits(producto, límites) -> hasta cuánto es compra y máximo, en euros | null sin sobres

SeoService
  describe({ title, description, path }, idioma) ; hide(title, idioma)
```

Rutas: `juegos/:game` y `juegos/:game/:expansion`, publicadas desde el catálogo. La compilación falla si falta un fichero. Las páginas propias del usuario se abren en el navegador, con `noindex`.

## 4. Data model & flow

- Extras y límites se guardan en `expansion.<id>`; la última visita, en `library`. Sin claves ni formatos nuevos.
- El precio escrito vive en el producto mostrado.
- Imagen del producto: foto subida, enlace, imagen publicada, hueco. La publicada es un dato aparte, `asset`: si fuera el campo `image`, la migración creería que el usuario la borró.
- PVP en euros: importe dividido por el tipo de cambio; sin tipo, desconocido.

## 5. Testing strategy

| Criterio | Nivel | Comprueba |
| --- | --- | --- |
| AC1, AC2, AC12 | E2E | Recorrido, última visita e idioma con el catálogo real |
| AC3 a AC6 | E2E | Cifras exactas de la spec, antes y después de recargar |
| AC7, AC8 | Unitario | Cada fila de la tabla y monedas |
| AC9 | Unitario y E2E | `viewGames` y datos guardados de muestra |
| AC10 | E2E y unitario | Red cortada, almacenamiento lleno, migración aplazada, vacíos, 404 |
| AC11 | `check:meta` | Los 12 HTML publicados; E2E sin JavaScript |
| AC13 | E2E | Axe, teclado, anuncio y 360 px |
| AC14 | Capturas | Comparadas con el boceto; el usuario confirma |
| AC15 | Comprobación | `npm run check` y dependencias sin cambios |

## 6. Sequencing & dependencies

| ID | [P] | Tarea | Hecho cuando | Depende de | Criterio | Riesgo |
| --- | --- | --- | --- | --- | --- | --- |
| T001 | | Resultado y límites de un producto, con TDD | Pruebas en rojo y luego en verde: `npx ng test --watch=false` | — | AC7, AC8 | 1 |
| T002 | | `viewGames`, `CatalogStore`, imágenes y arranque, con TDD | Igual que T001 | — | AC9, AC10 | 1 |
| T003 | | Cabecera, avisos, SEO, guard y rutas publicadas | Unitarios en verde y `npm run check:meta` con 12 páginas | T002 | AC10, AC11 | 1 |
| T004 | | Páginas de juego y expansión y portada | `npm run check:e2e` en verde | T001, T003 | AC1 a AC6, AC10, AC12 | 1 |
| T005 | | Accesibilidad, capturas, revisión y documentación | `npm run check` termina con 0 | T004 | AC13, AC14, AC15 | 1 |

## 7. Risks & open decisions

1. **La página publicada y la del navegador difieren** (idioma, datos propios). E2E sin errores de consola en cada pantalla.
2. **Publicar datos del usuario.** El HTML se genera sin almacenamiento; `check:meta` lo revisa.
3. **Guardar mal al cambiar un extra y perder marcas.** Prueba que guarda sobre datos existentes.
4. **Imágenes ajenas caídas.** El hueco ocupa lo mismo.

Para deshacerlo se revierte la rama: no cambia ningún formato guardado.
