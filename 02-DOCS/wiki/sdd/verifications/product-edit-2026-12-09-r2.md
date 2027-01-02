---
type: verification
title: Verificación — Crear, editar y borrar productos
description: Evidencias de AC1 a AC14 de product-edit.
tags: [sdd, verification]
timestamp: 2026-12-09T18:40:00Z
topic: sdd
slug: product-edit
source_state: 25ae0b5 (dirty; toda la tarea sin commit en feature/product-edit, tras la revisión de cierre)
---

# Verificación r2 — Crear, editar y borrar productos

Repite la verificación tras las correcciones de la [revisión de cierre](../reviews/product-edit.md).

**PASS** — [Spec](../specs/product-edit.md) · [Plan](../plans/product-edit.md) · [Progreso](../progress/product-edit.md)

La rama parte de `origin/develop` (25ae0b5) y `develop` no ha avanzado: no hace falta integrarlo antes de comprobar.

## Comprobación completa

- `npm run check` termina con 0: estilo, capas, build, 485 pruebas unitarias en 41 archivos, i18n (153 claves iguales en es y en), 81 recorridos en navegador, 12 de accesibilidad, metadatos de 12 páginas y secretos (ninguno).
- `npm audit`: 0 vulnerabilidades.
- `package.json` y `package-lock.json` sin cambios.

## Tareas

| Tarea | Comprobación de hecho | Evidencia |
| --- | --- | --- |
| T001 | Acciones puras sobre los datos | `core/data/product-edit.spec.ts` (28) |
| T002 | `select-field` y `text-field` de varias líneas | sus spec (9) |
| T003 | Conversión y reglas del formulario | `product-edit.types.spec.ts` (9) |
| T004 | Unitarias de `ProductEditor` y del formulario; E2E de AC1, AC1b, AC2, AC3, AC3b y AC9 | `product-editor.spec.ts`, `product-edit-form.spec.ts`, `extras-field.spec.ts`, `e2e/product-edit.spec.ts` |
| T005 | E2E de AC6, AC7 y AC8 | `e2e/product-edit.spec.ts`, `product-photo.spec.ts`, `product-notes.spec.ts` |
| T006 | `npm run check` termina con 0 | esta ejecución |

## Criterios

| Criterio | Evidencia | Resultado |
| --- | --- | --- |
| AC1, AC1b | E2E «AC1 AC1b creates a product in an empty expansion and keeps it»: precio por sobre recalculado y producto tras recargar | PASS |
| AC2 | E2E «AC2»: el recuento sube en uno y el producto queda el último | PASS |
| AC3 | E2E «AC3»: solo se guardan los campos cambiados, hallazgos y observaciones intactos, catálogo sin cambios, restaurar devuelve el original | PASS |
| AC3b | E2E «AC3b»: PVP vacío tras recargar y restaurable | PASS |
| AC4 | Unitaria `product-edit.types.spec.ts` «AC4»: valor JP 4 € resta 4; en EN resta el valor ES | PASS |
| AC5 | Unitarias de reglas (origen hasta 300, `0,00`) (`product-edit.types.spec.ts`, `extras-field.spec.ts`, `product-photo.spec.ts`) y E2E «AC5» (también contra un producto propio): error junto al campo y nada guardado | PASS |
| AC6 | E2E «AC6»: confirmación con el nombre, cancelar no cambia nada, borrar quita producto y hallazgo, recuento baja en uno, catálogo sin «Borrar» | PASS |
| AC7 | E2E «AC7»: SVG y más de 5 MB rechazados, foto subida tras recargar, «Quitar» vuelve a la imagen del catálogo | PASS |
| AC8 | E2E «AC8» y unitarias de `product-notes`: guardar, recargar, vaciar; límite de 1000 | PASS |
| AC9 | E2E «AC9» con almacenamiento lleno y unitarias de fallo de cada diálogo | PASS |
| AC10 | `check:meta`: las 12 páginas publicadas salen del catálogo en el build; los datos del usuario solo viven en el navegador | PASS |
| AC11 | A11y «AC11»: formulario, errores y avisos en inglés sin recargar; nombre y observaciones escritos intactos | PASS |
| AC12 | E2E «AC12 names each button after its own product» y a11y «AC12»: análisis WCAG 2.1 AA a 360 px del formulario, el detalle, la foto, las observaciones y la confirmación; producto con extra creado llegando a cada control con Tab; foco de vuelta | PASS |
| AC13 | `e2e/catalog*.spec.ts` y `catalog-edit.a11y.spec.ts` pasan sin cambios | PASS |
| AC14 | `npm run check` con 0 y sin dependencias nuevas | PASS |

Capturas: [carpeta de capturas](../specs/product-edit-capturas/) (detalle, formulario, observaciones y foto, en escritorio y móvil).

## Plan de vuelta atrás

- `git revert <sha del merge>`. No hay migración de formato: los datos nuevos usan las claves que ya existían (`own`, `edits`, `photo`, `notes`).
- Tras revertir, un producto propio creado con esta versión queda guardado y no se muestra hasta volver a aplicarla. No se pierde.

## Capas no ejecutadas

- **SUSTITUIDA** — cobertura: el umbral solo mide `core/domain/pricing`, que esta tarea no toca. En su lugar, mutantes a mano por tarea (ver progreso). No detecta líneas nuevas sin probar fuera de esos mutantes.
- **SUSTITUIDA** — rojo antes que verde: las pruebas de los componentes de T004–T006 se escribieron con el código hecho. Se comprobaron con mutantes que deben fallar. No prueba que fallen por todas las razones posibles.

## Pendiente de una persona

- **blocking** — T001 cambió `core/migration/convert-legacy.ts` (usa `changedFields` de `product.ts`, sin cambio de comportamiento). Es tier 2: necesita tu aprobación antes de integrar.

## Hallazgos descartados

- L88 (el foco no salta al primer error) — `game-form` y `expansion-form` hacen lo mismo y los errores se anuncian con `role=status`.
- L89 (el formulario se reinicia si otra pestaña cambia la expansión) — mismo patrón `linkedSignal` que `expansion-form.ts`.
- L91 (tras borrar, el foco va al título) — `form-modal.ts:34` vuelve al `h1` cuando el botón que abrió el diálogo ya no existe.

## Veredicto: PASS
