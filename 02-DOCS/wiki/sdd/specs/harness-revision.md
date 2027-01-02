---
type: spec
title: Spec — Revisión de las mejoras de arnés P1-P6
description: WHAT y WHY de la corrección y reversión de las comprobaciones de arnés añadidas en las PR #82 a #87.
tags: [sdd, spec, harness]
timestamp: 2026-12-23T18:00:00Z
topic: sdd
slug: harness-revision
branch: fix/harness-revision
status: approved
approved: 2026-12-23
---

# Spec — Revisión de las mejoras de arnés P1-P6

> Slug: `harness-revision` · Status: approved · Created: 2026-12-23 · Approved: 2026-12-23
> Inherits: [constitution](../constitution.md)

## Problem & why
Las PR #82 a #87 añadieron comprobaciones al arnés. Una auditoría encontró que varias no demuestran lo que dicen o dan cifras falsas.
## Cost of not building it
Se daría por cubierto un criterio sin test y el enrutado de modelos se decidiría con un coste inflado (el informe inflaba el coste varias veces).
## The cheapest alternative
Revertir las seis PR. No basta: la trazabilidad y el informe de coste aportan valor una vez corregidos.
## Goals
- Que la trazabilidad solo dé por verificado lo que un test cita para su spec.
- Que el informe de coste dé cifras correctas.
- Que no quede ninguna comprobación que aparente probar lo que no prueba.
## Non-goals / out of scope
- Cambios en `src/`, `.rsc/`, `npm run check` o dependencias nuevas.
- Etiquetar los tests de las specs heredadas.
- Se revierten #84 (revert check), #85 (evidencia) y #86 (evals), sin sustituto.
- `architect` recupera `model: sonnet` como valor por defecto.
## Users & context
El responsable del proyecto y los agentes que leen el resultado de las comprobaciones y del informe.
## What the user can do
Cualquiera con el repositorio puede comprobar la trazabilidad y pedir el informe de coste en local.
## What result they get
Un resultado que separa lo verificado de lo no verificado, y un coste estimado por sesión, tipo de agente y modelo.
## What it must respect
Las dos comprobaciones siguen fuera de `npm run check`. No se añaden dependencias.
## How it proves it
Tests unitarios de las dos herramientas, con el identificador del criterio en el título, y una ejecución real de cada una.
## Behaviour
- Trazabilidad: la cobertura de un criterio se atribuye a la spec que nombra el test; las specs anteriores se informan como no verificadas.
- Coste: estima a precio de API; lo que no tiene tarifa se señala y no se inventa.

## Acceptance criteria
- AC1 Un test que cita `[slug] ACn` cubre ese criterio solo en la spec `slug`; sin etiqueta, con la de otra spec o fuera de un título, no cuenta.
- AC2 El comprobador de trazabilidad lee las citas de los tests de la app, de los recorridos de navegador y de `tools/*.test.mjs`.
- AC3 Las specs heredadas no fallan por falta de citas y se informan como sin verificar, con su número de specs y de criterios.
- AC4 Una spec no heredada sin criterios legibles hace fallar la comprobación.
- AC5 El informe de coste cuenta cada respuesta una sola vez por `message.id`, con su último consumo.
- AC6 El coste usa la tarifa del modelo de cada respuesta y distingue la escritura de caché de 5 minutos de la de 1 hora.
- AC7 En Haiku, el tramo de precio se elige por cada petición y no sobre el total acumulado.
- AC8 Un modelo sin tarifa aparece señalado como tal y no suma coste.
- AC9 Sin indicar carpeta, el informe encuentra las transcripciones del proyecto, también si la ruta acaba en separador.

## Points to clarify
- **suposición tomada** — las specs heredadas son las 33 que existían antes de esta. *Base:* alcance aprobado. *Riesgo:* esta spec se exige entera, así que la comprobación falla hasta que sus AC1-AC9 tengan test etiquetado.
- **suposición tomada** — las tarifas son las oficiales vigentes a 2026-12-23. *Riesgo:* un cambio de precios obliga a actualizarlas.
- **decisión diferida** — etiquetar las specs heredadas para sacarlas de la lista.
