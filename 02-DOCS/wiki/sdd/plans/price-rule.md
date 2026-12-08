---
type: plan
title: Plan — Regla de precios
description: Diseño técnico y tareas de price-rule.
tags: [sdd, plan]
timestamp: 2026-12-08T12:30:00Z
topic: sdd
slug: price-rule
status: approved
---

# Plan — Regla de precios

> Spec: [price-rule](../specs/price-rule.md) · Constitución: [constitution](../constitution.md) · Estado: aprobado en piloto automático
> Actualizado: 2026-12-08

## 0. Global Constraints

- **Lugar:** `src/app/core/domain/pricing/`. Funciones puras, sin Angular, DOM, almacenamiento ni textos visibles.
- **Código:** TypeScript estricto, sin `any`, en inglés, ficheros en `kebab-case` y sin comentarios.
- **Reglas de código:** Arquitectura §9, §10 y §12; tipos inferidos (§10.3) y booleanos con `is/has/can` (§9).
- **Importes:** números en euros, sin redondear.
- **Límites incluidos:** punto medio `(ideal + max) / 2`, Máximo, +10 % y +30 %. El precio por sobre no baja de 0.
- **Cobertura:** al menos 90 % en líneas, ramas, funciones e instrucciones, por fichero.
- **Dependencias:** solo `@vitest/coverage-v8` 5.1.2, de desarrollo.
- **Git:** rama `feature/price-rule`; sin commit, subida ni PR.

## 1. Context & constraints

- Dan forma al diseño AC1 y AC3 (límites exactos), AC4 (extras por idioma), AC5 a AC7 (formato único) y AC11 (cobertura).
- Constitución: arts. 3.2, 4.2, 4.4 y 7.1.
- Fuera: pantallas, persistencia, lectura del catálogo y divisas.

## 2. Architecture

```text
texto -> [ price-format ] -> euros -> [ price-rule ] -> resultado
                                          ^
                       sobres, extras, PVP, umbrales
```

- **price-format** (interno): convierte entre texto y euros.
- **price-rule** (interno): calcula y clasifica.

**Decisión principal:** números decimales normales, con una tolerancia mínima (`1e-9`) al comparar. En binario, 11/10 da algo más de +10 % y fallaría AC1. Pasar todo a céntimos se descarta: un PVP convertido de otra divisa no tiene céntimos exactos.

## 3. Interfaces & contracts

```text
parsePrice(text) -> euros | null
  - null si el texto no es válido; nunca devuelve 0, negativos ni infinito
formatAmount(euros) -> texto
  - punto de miles, coma y dos decimales, sin símbolo de euro

computeExtras(extras, language, hasExtras) -> euros
  - extra: lista ordenada de valores, cada uno con idioma o sin él
  - orden de elección: idioma del producto, ES, primero válido
pricePerPack(price, extras, packs) -> euros | null
  - null si packs no es un entero positivo o el precio no es válido
verdict(pricePerPack, ideal, max) -> ok | wa | ko | null
  - null si un umbral no es válido
evaluatePrice(input) -> con sobres | referencia | sin PVP | null
  - con sobres: precio por sobre y veredicto (o null)
  - referencia: diferencia en % y veredicto
  - null: precio o sobres no válidos
```

`ok`, `wa` y `ko` son los nombres de Arquitectura §5.4.

## 4. Data model & flow

Sin datos guardados ni migración. `evaluatePrice` valida, suma los extras, elige entre precio por sobre y PVP, y clasifica.

## 5. Testing strategy

| Criterio | Nivel | Comprueba |
| --- | --- | --- |
| AC1, AC2, AC3, AC8 | Unitario | Resultado completo de `evaluatePrice` |
| AC4 | Unitario | Valor de cada extra por idioma |
| AC5, AC6, AC7 | Unitario | Textos válidos, erróneos y mostrados |
| AC9 | Mutación manual | Cada límite alterado rompe alguna prueba |
| AC10, AC11 | Comprobación | `npm run check`, y que falla sin las pruebas |

Nada se simula. Sin E2E, porque no hay pantallas.

## 6. Sequencing & dependencies

| ID | [P] | Tarea | Hecho cuando | Depende de | Criterio | Riesgo |
| --- | --- | --- | --- | --- | --- | --- |
| T001 | [P] | Implementar `price-format` con TDD | Sus pruebas fallan antes y pasan después: `npx ng test --watch=false` | — | AC5, AC6, AC7 | 1 |
| T002 | [P] | Implementar `price-rule` con TDD | Igual que T001 | — | AC1, AC2, AC3, AC4, AC8 | 1 |
| T003 | | Exigir la cobertura | `npm test` pasa con todas las pruebas y falla al retirar las de un fichero | T001, T002 | AC11 | 1 |
| T004 | | Verificar los límites y todo el proyecto | Cada mutación hace fallar una prueba y `npm run check` termina con 0 | T003 | AC9, AC10 | 0 |

## 7. Risks & open decisions

1. **La cobertura no mide nada y pasa.** Si la ruta no coincide, el 90 % sería falso. T003 comprueba que puede fallar.
2. **Paquete nuevo.** Versión fija y `npm audit` al instalar.
3. **Decimales en los límites.** Tolerancia y pruebas justo en el límite y un céntimo por encima.

Para deshacerlo basta con retirar la carpeta, la configuración de cobertura y el paquete: nada los usa todavía.
