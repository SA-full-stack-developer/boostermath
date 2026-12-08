---
type: spec
title: Spec — Reglas de código
description: Que las reglas de código del proyecto se lean, se revisen y, en el caso de los tipos de retorno, se comprueben solas.
tags: [sdd, spec, harness]
timestamp: 2026-12-08T14:00:00Z
topic: sdd
slug: reglas-codigo
branch: feature/reglas-codigo
status: approved
approved: 2026-12-08
---

# Spec — Reglas de código

> Slug: `reglas-codigo` · Status: approved · Created: 2026-12-08 · Approved: 2026-12-08
> Inherits: [constitution](../constitution.md)

Escrita después del código: el cambio empezó por el [flujo corto](../../ftd/reglas-codigo.md) y RSC exige una spec para subirlo.

## Problem & why

En `price-rule` se anotaron tipos que TypeScript ya infiere, contra Arquitectura §10.3. No lo detectaron el agente, el plan, el revisor ni `npm run check`: lo vio el usuario.

## Cost of not building it

El usuario tendría que vigilar a mano las reglas en cada entrega.

## The cheapest alternative

Recordárselo al agente. No basta: la regla ya estaba escrita y se incumplió.

## Goals

- Que anotar un tipo de retorno que TypeScript infiere impida integrar el cambio.
- Que agentes y revisores tengan delante todas las reglas de código.

## Non-goals / out of scope

- Comprobar solas las demás reglas de Arquitectura §9, §10 y §12.
- Vigilar los tipos de variables y parámetros.
- El código de `price-rule`.
- Cambiar cómo calcula RSC el riesgo.
- Dependencias nuevas.

## Users & context

La persona propietaria del proyecto y los agentes que programan o revisan en él.

## What the user can do

Ejecutar `npm run check`, o abrir una PR, y confiar en que esa regla se cumple sin revisarla a mano.

## What result they get

| Código | Resultado |
| --- | --- |
| `const a = (): number => 1` | Error: TypeScript ya infiere el tipo |
| `const a = () => 1` | Correcto |
| Función recursiva con su tipo | Correcto: TypeScript no puede inferirlo |
| `const a = (): [number, string] => [1, 'a']` | Correcto: TypeScript inferiría otro tipo |

## What it must respect

- Arquitectura §10.3, precisada por el usuario: si el tipo no se puede inferir, se escribe.
- Arquitectura §10.7: sin comentarios, tampoco para desactivar la comprobación.
- La app se comporta igual que antes.

## How it proves it

Con pruebas automáticas de código que debe rechazarse y aceptarse, dentro de `npm run check`, y con tres revisores independientes.

## Behaviour

- **Comprobación:** falla si el tipo de retorno escrito equivale al que TypeScript infiere sin él. Lo admite si sin él hay un error o el tipo cambia.
- **Predicados y métodos abstractos:** se admiten siempre.
- **Agentes:** leen entera la arquitectura antes de programar o planificar. Si una regla no se puede cumplir, paran y preguntan.
- **Revisores:** reciben la lista de reglas. Incumplir una es, como mínimo, algo que corregir.

## Acceptance criteria

- AC1: dada una función, flecha, método o getter con un tipo de retorno inferible, al comprobar el estilo, falla.
- AC2: dada una función recursiva, un predicado, un método abstracto o un tipo distinto del inferido (tupla, literal, unión o más amplio), al comprobar el estilo, no falla por esta regla.
- AC3: todo el código de `src` y `e2e` cumple la regla sin comentarios que la desactiven.
- AC4: `AGENTS.md` exige leer entera la arquitectura, llevar sus reglas al plan y al revisor, y preguntar si alguna no se puede cumplir.
- AC5: `REVIEW.md` enumera las reglas de §10 y remite a §9 y §12.
- AC6: `npm run check` termina con 0 y no hay dependencias nuevas.

## Points to clarify

- **suposición tomada** — Incumplir una regla de código obliga a corregirla antes de integrar. Confirmada por el usuario el 2026-12-08. *Base:* «las reglas son las reglas». *Riesgo:* alarga las revisiones por detalles menores.
- **decisión diferida** — Automatizar otras reglas, como la de no poner comentarios.
