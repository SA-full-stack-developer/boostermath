---
type: analysis
title: Análisis — Herramientas
description: Cruce de constitución, spec, plan, tareas y ADR-057/058 de tools antes de implementar.
tags: [sdd, analysis]
timestamp: 2026-12-12T18:00:00Z
topic: sdd
slug: tools
---

# Análisis — Herramientas

[Constitución](../constitution.md) · [Spec](../specs/tools.md) · [Plan y tareas](../plans/tools.md) · [ADR-057 y ADR-058](../decisions.md)

**GATE: PASS** — 0 críticos, 0 altos, 5 medios, 5 bajos. Antes de la PR hay que preguntar la entrega (ver abajo).

## Cobertura

| Requisito | Plan | Tareas | Estado |
| --- | --- | --- | --- |
| AC1, AC2 panel único | §2, §3 `app` | T005, T006 | cubierto; ver M3 |
| AC3–AC5 calculadora | §3 `ToolsEditor` | T004, T006 | cubierto |
| AC6, AC7 conversor y monedas | §0, §3 | T001, T004, T005 | cubierto |
| AC8–AC10 tipos aplicados y guardados | §4 | T002, T004, T006 | cubierto |
| AC11 tipo no válido | §3 `parseRate` | T001, T004, T006 | cubierto |
| AC12 unión de tipos | §4 | T001, T002 | cubierto; ver M2 |
| AC13 fallo al guardar | §3 `saveRate` | T004, T005 | cubierto |
| AC14 idioma, AC15 teclado y foco | §5 | T005, T006 | cubierto |
| AC16 HTML inicial | §0 Rutas | T005, T006 | cubierto |
| Avisos de carga y catálogo incompleto dentro del panel | — | — | ver M4 |
| Deriva: `shared/ui/status-tag` | §2, §6.3 | T003 | justificada por §10.8, sin requisito propio |

No hay tareas sin requisito ni dependencias nuevas. Ninguna decisión del plan rompe la constitución.

## Hallazgos

| # | Gravedad | Tipo | Dónde | Conflicto | Se resuelve en |
| --- | --- | --- | --- | --- | --- |
| M1 | Medio | Contradicción | Plan (frontmatter y cabecera «borrador», índice) / ADR-057 y ADR-058 «aprobada con el plan» | No consta si la persona aprobó el plan (constitución art. 10.3). | Coordinador: confirmar y marcar el estado |
| M2 | Medio | Ambigüedad | Spec AC12 y P6 «editado» / plan §0 Datos, `convert-legacy.ts` (`toExpansionData`), `old/app.js:100` | La app antigua guarda por expansión una copia completa de los tipos. La migración toma por editado todo lo que difiere del catálogo actual. Si la referencia cambió desde esa copia, un valor viejo pasa a mandar en toda la app y tapa la referencia nueva. Hoy solo afectaba a su expansión. | Aceptar o `plan` |
| M3 | Medio | Contradicción | Spec AC2 «conserva la expansión elegida» / spec, suposición «preelegida la de la ficha»; plan §3 `expansionId` | Al ir a otra ficha manda la URL y la elegida cambia. Lectura coherente: se conserva fuera de una ficha. El e2e de T006 debe fijar esa. | `tasks` (done-check de T004 y T006) |
| M4 | Medio | Hueco | Spec «What it must respect», avisos / plan §3 `tools-panel`, T005 | El panel es modal: los avisos de carga y catálogo incompleto con reintento quedan detrás y sin uso. T005 solo pide el aviso de fallo y el de catálogo fallido. Además `canEditRates` es cierto mientras carga. | Aceptar (los avisos de la app siguen) o `plan` |
| M5 | Medio | Duplicación | Plan §3 «patrón de `LimitField`» / §0 capas y §10.8 | `tools` no puede importar `LimitField` (`features/catalog`) y copiar su `linkedSignal` puede hacer fallar `check:dup`. No hay tarea ni fichero para extraerlo a `core` o `shared`. | `developer` en T005, o `plan` |
| L1 | Bajo | Contradicción | Spec Error paths «tipos por defecto» / plan §7 | Con catálogo fallido el plan suma heredados de las propias y `edits`. Es coherente con no perder datos. | — |
| L2 | Bajo | Deriva documental | `product/arquitectura.md` (tabla de rutas), `product/seo-geo.md` §3.1 / ADR-058 | Siguen listando `/calculadora`. | Documentar antes de la PR |
| L3 | Bajo | Interfaz inexacta | Plan §3 `conversion` / `PricedProduct` | `pvpInEuros({ pvp }, …)` no compila: el tipo exige `packs`, `extras`, `language` y `hasExtras`. | `developer` en T004 |
| L4 | Bajo | Ambigüedad | Plan §7, expansión de la URL | El editor nace al abrir el panel: necesita la ruta actual como valor inicial, no solo el siguiente `NavigationEnd`. | `developer` en T004 |
| L5 | Bajo | Riesgo sin calcular | Plan, nota de Tasks | `rsc risk` no se ejecutó; `implement` lo calcula sobre el diff. | `implement` |

## Entrega y `review_budget`

- `config.yaml`: 400 líneas, 12 ficheros, `delivery_strategy: ask-on-risk`.
- Cada tarea cabe (150–350 líneas, hasta 9 ficheros). T004 y T005 van justas: unas 350 líneas.
- La PR entera (1400–1800 líneas, unos 35 ficheros) **no cumple**: es de 3,5 a 4,5 veces el presupuesto. Que cada tarea quepa no hace que la PR quepa.
- Con `ask-on-risk`, superar el presupuesto es el riesgo que obliga a preguntar. El plan escribe «una PR» sin respuesta de la persona. `search-filter-sort`, `findings` y `calendar-news` hicieron lo mismo; es precedente, no una respuesta para esta feature.
- **Preguntar antes de abrir la PR** (no bloquea `implement`):
  - (a) Recomendada: una sola PR, revisión por tarea y panel de cierre troceado en tandas. Partir deja tipos únicos sin pantalla para corregirlos.
  - (b) Dos PR encadenadas: T001–T003 y T004–T007. Cada una sigue por encima de 400 líneas.
  - (c) Una PR por paso: cumple el presupuesto, con cinco o seis integraciones.

## Siguiente

`implement`, empezando por T001 y T003. Confirmar M1 antes.
