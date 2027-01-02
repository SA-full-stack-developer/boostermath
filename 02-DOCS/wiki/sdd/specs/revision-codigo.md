---
type: spec
title: Spec — Revisión de código de la migración
description: Revisión pedida por la persona sobre el código ya hecho: estructura por temas, sin código repetido, tests donde hay lógica propia y arquitectura escrita como el código.
tags: [sdd, spec]
timestamp: 2026-12-11T21:00:00Z
topic: sdd
slug: revision-codigo
branch: feature/revision-codigo
status: approved
---

# Spec — Revisión de código de la migración

> Slug: `revision-codigo` · Status: aprobada por el usuario (2026-12-11), que fue pidiendo cada arreglo en la rama · Created: 2026-12-11 · Decisiones: [ADR-055 y ADR-056](../decisions.md)
> Inherits: [constitution](../constitution.md) · Informes: [cobertura](../progress/revision-codigo-cobertura.md) y [duplicados](../progress/revision-codigo-duplicados.md)

## Problem & why

La persona revisó el código hecho hasta ahora y encontró estructura difícil de seguir (`core/data` y `shared/ui` planos), código repetido, componentes con lógica propia sin test y documentación de arquitectura que describía un diseño que el código no tiene. Se pidió corregirlo y poner una validación automática para que la repetición no vuelva.

## Cost of not building it

Cada feature nueva copiaría los mismos atajos y la repetición crecería. Quien lea `arquitectura.md` buscaría motores (`injectFeatureList`) que no existen. Los datos del catálogo podrían perder ids sin que nada avisara.

## The cheapest alternative

Anotar los problemas en un documento y dejar el código como está. No evita que reaparezcan, y la persona pidió el arreglo y la validación.

## Goals

- Carpetas por tema en `core/data` y `shared/ui`.
- Código repetido extraído, y una comprobación automática (`check:dup`) que lo impide.
- Una comprobación (`check:ids`) de que los ids estables del catálogo no desaparecen.
- Tests unitarios donde hay lógica propia que el e2e no alcanza.
- `arquitectura.md` fiel al código.

## Non-goals / out of scope

- Cambiar el comportamiento visible de la app o sus textos.
- Nuevas features, páginas o rutas.
- Cambiar el formato de los datos del usuario o las claves de `localStorage`.
- Editar `old/`.
- Tests unitarios de componentes que el e2e ya cubre.
- Dependencias nuevas salvo `jscpd`, aprobada por la persona.
- El formato de porcentaje por idioma (`i18n-a11y`).

## Users & context

Quien mantiene el repo y quien lo revise: necesita ver qué existe antes de crear algo nuevo y fiarse de la documentación.

## What the user can do

Quien desarrolla encuentra cada pieza en la carpeta de su tema, lee en `arquitectura.md` lo que de verdad hay y recibe un fallo de `check:dup` o `check:ids` antes de integrar una repetición o una pérdida de ids.

## What result they get

La app se comporta igual. El repo queda con `core/data` y `shared/ui` por temas, 829 tests unitarios, once comprobaciones en `npm run check` y en CI (O1 a O11), y la documentación al día.

## What it must respect

- La constitución (arts. 2, 3, 5 a 9 y 12) y `arquitectura.md` §9, §10 y §12.
- Una actualización nunca pierde datos del usuario: claves `boostermath.v2.*` con `{v, data}`.
- Sin texto visible nuevo sin es y en; sin secretos en el repo.
- El merge es de la persona; la PR va contra `develop`.

## How it proves it

`npm run check` completo en verde, el panel de cierre (seguridad, correcciones y tests) sin bloqueantes, y las pruebas de mutación de los tests nuevos.

## Behaviour

- `check:dup` falla con un clon de 5 líneas o 50 tokens en `src/app` y `styles.scss` (no cuenta imports, specs ni `testing/`).
- `check:ids` falla si falta un id de la referencia, o si falta la referencia, y `--update` nunca quita ids ni reescribe una referencia corrupta.
- `@testing/*` solo se importa desde specs y `testing/`.

## Acceptance criteria

1. `core/data` tiene `catalog/`, `user/`, `product/`, `finding/`, `library/` y `lists/`, sin barriles.
2. `shared/ui` tiene `form/`, `dialog/` y `own/`, y `picture`, `game-mark` y `filter-panel` sueltos.
3. `npm run check:dup` termina con 0 clones y el test de `tools/check-dup.test.mjs` demuestra que puede fallar y pasar.
4. `npm run check:ids` falla si desaparece un id, si falta la referencia y con `--update` sobre una referencia corrupta.
5. `priority-field`, `expansion-form`, `product-panel`, `list-focus`, `kept-while-navigating`, `product-query`, `catalog.guard` y `own-page` tienen spec.
6. `arquitectura.md` §2, §3, §4, §5.1 y §11 describen lo que hay, sin `injectFeatureList`, `injectFeatureForm` ni `signalStore`.
7. `npm run check` completo termina con salida 0 en las once comprobaciones.
8. No hay cambios en `old/`, ni en las claves de `localStorage`, ni secretos nuevos.

## Points to clarify

Ninguno abierto. El alcance y los criterios quedaron cerrados en la revisión y en el panel de cierre.
