---
type: spec
title: Spec — Regla de precios
description: Cómo se calcula el precio por sobre y se decide si un producto es Compra, Aceptable o Caro.
tags: [sdd, spec]
timestamp: 2026-12-08T12:00:00Z
topic: sdd
slug: price-rule
branch: feature/price-rule
status: approved
approved: 2026-12-08
---

# Spec — Regla de precios

> Slug: `price-rule` · Status: approved · Created: 2026-12-08 · Approved: 2026-12-08
> Inherits: [constitution](../constitution.md)

## Problem & why

Decidir si un producto está caro es el propósito de BoosterMath, y la app nueva aún no sabe hacerlo. La regla de la app antigua no tiene pruebas y falla en algunos casos: lee `1.234,56` como 1,23 € y puede aprobar un sobre que supera el máximo.

## Cost of not building it

Catálogo, hallazgos y herramientas no tendrían regla común. Cada uno podría dar un veredicto distinto para el mismo precio.

## The cheapest alternative

Copiar la regla antigua al crear la primera pantalla. No basta: copiaría sus fallos y seguiría sin pruebas (art. 7.1).

## Goals

- Una sola regla de precio y veredicto para toda la app.
- Los mismos resultados que la app antigua, salvo los cambios acordados aquí.
- Cada límite queda protegido por una prueba.

## Non-goals / out of scope

- Pantallas, textos visibles y campos de precio.
- Guardar umbrales o la elección de contar extras.
- Leer el catálogo y convertir divisas: la regla recibe los importes en euros.
- Calculadora libre y conversor (`tools`).
- Indicar el precio máximo al que conviene comprar (`catalog`).
- Ordenar o filtrar por precio.
- La skill `price-rule-change` y el comando `/price-rule`.
- Dependencias nuevas, salvo la necesaria para medir la cobertura, con aprobación del usuario.

## Users & context

Quien compra cartas, ve un precio en una tienda y quiere saber si le conviene. Lo notará cuando las siguientes tareas muestren la regla en pantalla.

## What the user can do

En esta entrega, nada nuevo en pantalla. Las siguientes tareas podrán evaluar un precio escrito por cualquier visitante, sin cuenta, con los sobres, extras, PVP y umbrales del producto.

## What result they get

Referencia, con Ideal 6 € y Máximo 7,50 €:

| Precio | Sobres | Extras | PVP | Resultado |
| --- | --- | --- | --- | --- |
| 60 € | 9 | 6 € | — | 6,00 €/sobre, Compra |
| 67,50 € | 10 | 0 € | — | 6,75 €/sobre, Compra |
| 75 € | 10 | 0 € | — | 7,50 €/sobre, Aceptable |
| 75,01 € | 10 | 0 € | — | Caro |
| 20 € | 5 | 25 € | — | 0,00 €/sobre, Compra |
| 11 € | 0 | — | 10 € | +10 % sobre PVP, Compra |
| 13 € | 0 | — | 10 € | +30 % sobre PVP, Aceptable |
| 13,01 € | 0 | — | 10 € | Caro |
| 11 € | 0 | — | sin PVP | Sin veredicto |

## What it must respect

- RF-011 a RF-017, RF-021 y [App actual](../../product/app-actual.md) §6.1 y §6.2.
- Art. 4.4: la regla no depende de ninguna pantalla. Art. 7.1: pruebas con casos límite.
- **Cambia RF-017**, por decisión del usuario (2026-12-08): el punto separa miles y la coma, decimales. RF-017 ya recoge el cambio.

## How it proves it

Una prueba automática por cada criterio y por cada fila de la tabla. Para comprobar que las pruebas sirven, se altera cada límite y alguna debe fallar. `npm run check` termina bien, y el resultado queda en el archivo de verificación.

## Behaviour

**Precio por sobre.** `(precio − extras) / sobres`. Si los extras superan el precio, es 0. Con los extras desactivados no se resta nada.

**Extras por idioma.** Un extra puede valer distinto según el idioma del producto. Si falta ese idioma, vale el español; si tampoco está, el primero indicado. Un extra sin valor válido no cuenta.

**Veredicto con sobres.**
- Compra: hasta el punto medio entre Ideal y Máximo, incluido.
- Aceptable: hasta el Máximo, incluido.
- Caro: por encima del Máximo.
- Si Ideal supera al Máximo, manda el Máximo: Compra hasta él, incluido, y Caro por encima.

**Veredicto sin sobres.** Se compara el precio con el PVP, sin extras: Compra hasta +10 %, Aceptable hasta +30 %, ambos incluidos, y Caro por encima. Sin PVP no hay veredicto.

**Precisión.** El veredicto usa el importe sin redondear. Los límites son exactos: un +10 % justo siempre es Compra.

**Precio escrito.** Los miles con punto son opcionales. La coma separa hasta dos decimales. Se ignoran los espacios de los extremos. Cualquier otra forma, el cero y los negativos son errores.

**Precio mostrado.** Siempre con punto de miles y dos decimales, también en inglés.

**Datos no válidos.** Sin precio válido no hay cálculo. Con sobres negativos o no enteros, tampoco. Con umbrales que no sean mayores que cero, hay precio por sobre pero no veredicto.

## Acceptance criteria

- AC1: dada cada fila de la tabla de referencia, al evaluarla, se obtiene su resultado.
- AC2: dado un producto de 60 €, 9 sobres y 6 € de extras desactivados, al evaluarlo, el precio por sobre es 60/9 € (6,67 € al mostrarlo).
- AC3: dados Ideal 10 € y Máximo 6 €, al evaluar 6 € por sobre sale Compra y al evaluar 7 € sale Caro.
- AC4: dado un extra `ES=3, EN=2`, vale 2 € en un producto EN, 3 € en uno ES y 3 € en uno JP. Dado `EN=2, KO=1`, vale 2 € en uno JP. Un extra sin valor válido suma 0 €.
- AC5: al leer `17,99`, `17,9`, `1234`, `1.234`, `1.234,56` y ` 17,99 `, se obtienen 17,99, 17,9, 1234, 1234, 1234,56 y 17,99 €.
- AC6: al leer un texto vacío, `0`, `-5`, `17.99`, `1,234.56`, `1.23,4`, `12.34.567`, `17,999`, `17,99abc` o `17,99 €`, se obtiene un error y ningún cálculo.
- AC7: al mostrar 17,9, 1234,5 y 1234567 se obtiene `17,90`, `1.234,50` y `1.234.567,00`, con la app en español o en inglés.
- AC8: dados −1 o 1,5 sobres, no hay cálculo. Dado un umbral de 0 o negativo, hay precio por sobre y no hay veredicto.
- AC9: al alterar cualquiera de los límites (punto medio, Máximo, +10 %, +30 % y mínimo 0), falla al menos una prueba.
- AC10: `npm run check` termina con 0. Solo se añade la dependencia de cobertura aprobada.
- AC11: las pruebas cubren al menos el 90 % de la regla de precios en líneas, ramas, funciones e instrucciones. Por debajo, `npm run check` falla.

## Points to clarify

- **suposición tomada** — El formato de precios es igual en español e inglés. *Base:* el usuario pidió usar solo ese. *Riesgo:* quien escriba `17.99` en inglés verá un error; además, una [revisión anterior](../reviews/harness-skills.md) preveía un formato por idioma.
- **suposición tomada** — «Automático» significa que la app pone los puntos de miles al mostrar el precio. *Base:* esta tarea no tiene pantallas. *Riesgo:* si deben aparecer mientras se escribe, lo resuelve la tarea que cree el campo.
- **decisión diferida** — Cómo se muestran los errores y la falta de veredicto; va con las pantallas.

## Revisions

- 2026-12-08: el usuario eligió el formato de miles y decimales, que mande el Máximo, que el precio por sobre no baje de 0 y piloto automático para las fases posteriores a la spec.
- 2026-12-08: el usuario confirmó las suposiciones sobre el inglés y los miles automáticos, y rechazó omitir la cobertura: exige al menos un 90 % (AC11).
- 2026-12-08: el usuario aprobó la spec y `@vitest/coverage-v8` 5.1.2.
