---
type: analysis
title: Análisis — Copiar y mover un producto
description: Cruce de constitución, spec, plan, tareas y ADR-059/038/040 antes de implementar.
tags: [sdd, analyze]
timestamp: 2026-12-12T15:00:00Z
topic: sdd
slug: product-copy-move
---

# Análisis — Copiar y mover un producto

[Spec](../specs/product-copy-move.md) · [Plan](../plans/product-copy-move.md)

`GATE: BLOCKED` — CRITICAL 0 · HIGH 4 · MEDIUM 5 · LOW 4.

## Cobertura

| Criterio | Tareas | Estado |
| --- | --- | --- |
| AC1–AC4 | T001, T003 | cubierto |
| AC5 | T002, T003 | cubierto |
| AC6, AC7, AC14 | T001, T003 | cubierto |
| AC8 | T001–T003 | parcial (M1) |
| AC9 | T002, T003 | en riesgo (H3, H4) |
| AC10–AC13 | T004 | cubierto (M2) |
| AC15 | T002, T003 | en riesgo (H2, H3) |

Sin desvío de alcance. ADR-059, ADR-038 y ADR-040 concuerdan con la spec y el plan. Ninguna violación de la constitución.

## HIGH (arreglo exacto)

**H1 — `commitAll` no puede llamar a `saveTogether`** (plan §3 y T001). `saveTogether` es método de `StorageService` y `commit.ts` son funciones puras sin instancia; `commitAll(...stages)` no es implementable. Arreglo: `commitAll(storage: StorageService, ...stages)` en §3, en T001 y en T002 (el editor inyecta `StorageService`).

**H2 — `newExpansion(gameId, name)` pierde el logo** (plan §3, T002). `CatalogEditor.createExpansion(gameId, fields: Pick<ExpansionFields, 'name' | 'logo'>)` guarda el logo que manda `expansion-form`; «`createExpansion` = `newExpansion` + `saveAtomic`, mismo comportamiento» es imposible. Arreglo: `newExpansion(gameId, fields: Pick<ExpansionFields, 'name' | 'logo'>) -> { library, id } | null`; el editor de transferencia pasa `{ name: newName.trim(), logo: '' }`; `createExpansion` devuelve `{ result: 'blocked', id: '' }` si es `null`.

**H3 — `transfer` no devuelve la expansión de destino** (plan §3, T002, T003). Devuelve `{ result, id, name, expansionName }`; en `transferProduct`, `id` es el del producto. Con «Nueva expansión» el formulario no conoce el id para el enlace `['/juegos', gameId, expansionId]`. Arreglo: devolver `{ result, expansionId, name, expansionName }` (el id del producto no lo consume nadie).

**H4 — El aviso de éxito queda fuera de la vista y sin estilo propio** (plan §2 y §3, T002, T003; spec «What result they get», AC9). `app-save-notice` está en la cabecera de la ficha y de las vistas de marcas: al copiar una tarjeta de más abajo, sobre todo en móvil, no se ve. Además, su único elemento es `<p class="form-error" role="status">` (rojo, texto pequeño). Arreglo recomendado: en `SaveNotice`, el éxito va en una región `role="status"` persistente y distinta de `.form-error`, con el bloque global `.notice` y posición fija al pie de la ventana; el E2E de AC9 comprueba `toBeInViewport()`. Desplazar la página hasta el aviso contradice «se queda en la página donde estaba».

## MEDIUM

**M1 — Destino «cambiado» en otra pestaña** (spec «Fallos», AC8 frente a §3 y T002). El plan solo bloquea si el destino deja de ser visible en el juego; si otra pestaña lo renombra o le añade productos, escribe sobre lo último sin avisar. Recomendado: «cambiado» = borrado, oculto o llevado a otro juego; lo demás se respeta y se numera. Anotarlo como suposición en la spec. Alternativa: comparar también una foto del destino al elegirlo.

**M2 — Done-check de T003 y T004 con un fallo previo** (T003, T004, AC13). T003 admite que `e2e/calendar.spec.ts:140` falla en este Windows, pero exige `check:e2e` y `npm run check` en 0; la cadena `&&` deja sin ejecutar `check:a11y`, `check:meta`, `check:secrets`, `check:ids` y `check:dup`. Arreglo en T003 y T004: «0, o único fallo `e2e/calendar.spec.ts:140`, anotado; en ese caso los pasos posteriores se ejecutan uno a uno y la CI de la PR confirma el `check` completo».

**M3 — Contrato de `stage` incompleto** (§3, T001). `settle` no incluye `hasRead = true`, que `save` sí pone; sin él un almacén puede quedar `'blocked'` después. Tampoco dice qué devuelve `stage` si `getItem` lanza. Arreglo: `settle` hace también `hasRead = true`; si la lectura lanza, `'invalid'` (acaba en `'failed'`).

**M4 — «`withProduct` quita lo vacío» es falso** (§3 línea de `ProductData`). Solo quita `undefined`; `priority: null` no pasa `isNumber` y la escritura daría `'failed'`. Arreglo: «`transferProduct` omite `false`, `null` y `''`».

**M5 — Datos del destino sin origen declarado** (T002). Añadir: `catalogIds` y `names` salen de la `CatalogExpansion` de destino y de su `view(...)` (nombres ya editados); expansión nueva: `catalogIds = []`, `names = []`; `newName` se recorta antes de `newExpansion`.

## LOW

- §6 marca T001 con `P`; la tabla de tareas dice que ninguna es paralela.
- La fila T001 de §6 no cita AC4; la de la tabla de tareas sí.
- `form-actions` rotula «Guardar», no «Copiar» ni «Mover»; la spec solo pide un botón principal.
- El enlace del aviso, desde una ficha a otra expansión, reutiliza la página y el aviso sigue visible en el destino.
