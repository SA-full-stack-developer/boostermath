---
type: analysis
title: Analyze del delta — visual-review, trozo 1
description: Segunda pasada de analyze sobre el plan reagrupado en tres sesiones de developer. Integridad del plan, cobertura de AC1-AC12, contradicciones, done-checks y tamaño de la sesión S-B.
tags: [sdd, analyze, visual-review]
timestamp: 2026-12-17T00:00:00Z
topic: sdd
slug: visual-review
---

# Analyze del delta — visual-review, trozo 1

Entradas leídas: [plan](../plans/visual-review.md) (303 líneas), [spec](../specs/visual-review.md), [progress](../progress/visual-review.md), ADR-064 en [decisions](../decisions.md), artículo 7 de la constitución. Ficheros comprobados con Grep/ls. Nada editado salvo este informe.

**GATE: PASS** (0 CRITICAL, 0 HIGH, 6 MEDIUM, 7 LOW). Listo para `implement`; se recomienda corregir M1 a M3 antes (son una línea cada una).

## 1. Integridad del plan (el script lo truncó y se rehízo a mano)

- Front matter válido (`type`, `title`, `description`, `tags`, `timestamp`, `topic`, `slug`, `status`).
- Secciones `## 0` a `## 7`, `## Tasks` y `## Review Workload Forecast`, continuas y sin duplicados; subsecciones 2.1 a 2.6 completas. Termina en un párrafo completo (no cortado).
- Todas las tablas cierran bien (paleta, §5, §6 dos tablas, §Tasks de 10 filas, reglas por tarea, forecast). Las filas tienen las 7 columnas.
- Referencias internas válidas: §0 a §7, T001 a T011 (T008 declarado inexistente), P1 a P6, riesgo 7, «nota Cierre». Enlaces a spec, boceto y constitución existen.
- Contradicciones de integridad: ninguna. Restos sin limpiar en LOW (L1 a L4).
- Coherencia entre plan, `progress` y ADR-064: grosores 600/800, icono ≈, sin logo ni llama, icono en todos los activos, 3 sesiones: todo igual. Cuenta de subagentes: 14 firmes (8 de diseño con este `analyze` + 3 `developer` + 3 refutadores), hasta 18; coincide en §6, Forecast y progress.

## 2. Mapa de cobertura (spec AC1-AC12)

| AC | Criterio | Tareas | Estado |
| --- | --- | --- | --- |
| AC1 | Paleta, sin azul | T001, T005 | covered |
| AC2 | Contraste 4,5:1 texto y 3:1 bordes/foco | T001 (axe), T005 | covered |
| AC3 | Veredicto con palabra, icono y forma | T002, T005 | covered |
| AC4 | Tres veredictos en gris | T009, T006 | covered (juicio del usuario) |
| AC5 | «Compra» frente a botón principal en gris | T009, T006 | covered (juicio del usuario) |
| AC6 | Marcas con icono y estado sin color | T003, T004, T011, T005 | covered |
| AC7 | Nombre accesible, dibujo no anunciado | T002, T003, T004, T010, T011, T005 | covered, AMBIGUOUS (M6) |
| AC8 | Sin otro dominio | T005 | covered |
| AC9 | 360 px sin desplazamiento | T005 | covered, riesgo M5 |
| AC10 | 44 px | T005 | covered, riesgo M5 |
| AC11 | La llama no señala el veredicto | T002, T007 | covered |
| AC12 | Sin dependencias | T001, T009, T007 | covered |

Drift: ninguno. `app-icon` con 12 dibujos, `capture` y T006 sirven a AC3-AC7 y AC4-AC5.

## 3. Hallazgos

### MEDIUM

| # | Tipo | Dónde | Conflicto | Resolver en |
| --- | --- | --- | --- | --- |
| M1 | Done-check no ejecutable | Plan T003 | El done-check es «los e2e de la sesión verdes» y remite a la nota de sesiones, sin comando. Es el único de las seis tareas de S-B sin él. Propuesta: `ng build && npx playwright test --project=e2e e2e/marks.spec.ts e2e/catalog.spec.ts` | tasks |
| M2 | Hueco de verificación | Plan T003, T004, T010, T011 vs ficheros `e2e/*.a11y.spec.ts` | S-B pone iconos y texto `--color-on-brand` sobre `--color-brand` en filtros, calendario, marcas y diálogos, pero solo corre `product-edit.a11y.spec.ts` (T010). Existen `marks.a11y.spec.ts`, `search-filter-sort.a11y.spec.ts`, `calendar.a11y.spec.ts`, `catalog-edit.a11y.spec.ts`; ninguno está en un done-check. T005 solo mide `theme.a11y` y `control-contrast`. Un fallo de contraste en la pantalla activa se vería en el cierre, no en la sesión | tasks |
| M3 | Cuenta incompleta | Plan §6 «Subagentes», Forecast, progress | Los hallazgos confirmados del panel hay que corregirlos y no hay `developer` contado para eso (0 a 4 verificadores sí). Un fallo temprano, que el propio plan reconoce que se ve tarde, implica al menos una sesión de arreglo. Con 14 firmes y 18 máximo, el techo real es 19 o 20 | plan (una línea) y aviso al usuario por la regla de presupuesto |
| M4 | Presupuesto de revisión | Plan §6, trozo R5 | R5 se estima en ~450 líneas (> 400) y el plan dice «si se confirma, 6 trozos». Es ya predecible: `visual-identity.spec.ts` y `control-contrast.a11y.spec.ts` son casi todo. Mejor fijar 6 trozos desde ahora (R5: `visual-identity.spec.ts`, `search-filter-sort.spec.ts`, `playwright.config.ts`, `capture.spec.ts`, `es.json`, `en.json`; R6: `control-contrast.a11y.spec.ts`) y contar 6 pases por refutador. Además las líneas de R1 a R5 suman ~1.400, no los ~1.270 de las sesiones | plan |
| M5 | Responsable sin definir | Plan T005 (g), (f) | AC9 y AC10 (360 px, 44 px) se miden recién en S-C, que solo tiene 4 ficheros de prueba. Si algún control mide menos de 44 px o hay desbordamiento, hay que tocar CSS de componentes ya cerrados, y el plan solo dice «se escribe la excepción y se enseña al revisor». No dice quién arregla ni que S-C puede tocar estilos | plan: permitir a S-C editar `.scss` por fallos de AC9/AC10, anotarlos y contarlos para el presupuesto |
| M6 | Ambigüedad | Plan §5 fila «Icono sin anuncio propio» vs spec AC7 | AC7 dice «el dibujo no se anuncia aparte»; el plan lo prueba solo por nombre accesible del control (un `svg aria-hidden` no cambia ese nombre, pero tampoco lo asegura si el `app-icon` perdiera `aria-hidden`). Aceptable por art. 7.2, pero una aserción barata cierra el hueco: en T005 (d) comprobar `svg[aria-hidden="true"]` dentro de cada control con icono (es por atributo, no por clase) | tasks o aceptar |

### LOW

| # | Dónde | Conflicto |
| --- | --- | --- |
| L1 | Plan §0 primera línea | «este plan necesita su aprobación (§7, P1–P4) antes de `tasks`» está caducada (plan aprobado, P1–P6) |
| L2 | Plan §6 R1 | «5 componentes por el renombrado»: son 6 (`app`, `calendar-page`, `finding-list`, `game-page`, `icon-picker`, `product-item`; verificado con Grep: 7 ficheros con `--color-link` además de `_tokens.scss`). 3 + 6 + 2 = 11, que sí cuadra con «11» |
| L3 | Plan §6 R4 | El título dice «y capturas» pero R4 no contiene capturas (están en R5) |
| L4 | Plan §2.5 y notas | «supuesto S1» se cita pero no está definido en el plan (vive en la spec antigua/progress); P1-P6 aparecen en orden P1,P2,P3,P5,P6,P4 |
| L5 | Plan §6 S-B y Forecast | «~33 ficheros»: contados por nombre salen 31 (28 de componente + `es.json`, `en.json`, `search-filter-sort.spec.ts`) |
| L6 | Plan §2.2 | «el grosor que se pinta en la primera pantalla» no dice cuál (600 o 800); el developer lo decidirá y ADR-064 debería anotarlo. Además T001 no lista `decisions.md` entre sus ficheros aunque ADR-064 pide anotar origen y fecha de la descarga |
| L7 | Plan T004 | `grep -rn "'✓"` es frágil por la comilla; basta `grep -rn "✓" src/ e2e/` (hoy solo aparece en `styles.scss:91` y `search-filter-sort.spec.ts:491,493`) |

Revisadas y sin hallazgo: alternancia `-e` de `grep` en T001; `ng build &&` delante de cada e2e; `--project=e2e|a11y|perf|capture` (los tres primeros existen en `playwright.config.ts`; `capture` lo crea T009 y `a11y`/`perf` ya filtran por `testMatch`, sin colisión con `visual-review.capture.spec.ts`). Ficheros nombrados existentes: `own-actions`, `own-page`, `form-actions`, `form-modal`, `confirm-dialog` (en `shared/ui/own`, `shared/ui/form`, `shared/ui/dialog`), `filter-panel`, `status-tag`, `product-filter`, `expansion-page`, `game-page`, `calendar-page`, y los e2e `theme`, `home`, `search-filter-sort`, `catalog-edit`, `marks`, `calendar`, `product-edit` (+ `a11y`), `performance.perf`. `shared/ui/icon/` y `public/fonts/` no existen todavía (los crea T001/T002). Los 4 sitios con `aria-pressed` (`app.html`, `calendar-page.html`, `product-item.html`, `filter-panel.html`) coinciden con lo que T003/T004/T011 tocan. Existen specs unitarios de componentes a editar (`expansion-page`, `game-page`, `confirm-dialog`, `form-modal`, `form-actions`, `own-page`): buscan por `textContent` y un `svg` sin texto no los rompe, pero `check:fast` los ejecuta y el developer debe vigilarlos.

## 4. Sesión S-B (~31 ficheros, ~420 líneas)

**Recomendación: una sola sesión basta; no partir**, con dos condiciones:

- Es trabajo repetitivo (añadir `app-icon` delante de texto, ~13 líneas por fichero) y los ficheros son pequeños: cabe en un contexto. Partirla costaría un subagente más (15 firmes) sin ganar independencia, porque T003, T004, T011 y T010 comparten `es.json`, `en.json` y `styles.scss`.
- El riesgo no es el tamaño sino que los done-checks solo corran al final: un rojo se localiza entre cuatro tareas. Pedir un **punto de control tras T004** (`npm run check:fast`, `grep "✓" src e2e` y los e2e de filtros/marcas), que es la tarea que borra la regla global `::before` y reescribe un e2e. El resto de la sesión (T011, T010) es aditivo.
- Si el developer informa de más de ~3 rojos o de compactación de contexto en T004, que pare y devuelva: ahí se parte en S-B1 (T003+T004) y S-B2 (T011+T010).

## 5. Veredicto

**Listo para `implement`**. Sin CRITICAL ni HIGH. Antes de lanzar S-A conviene (minutos, sin `plan` completo): M1 (comando en T003), M2 (a11y specs de S-B en los done-checks), M3 (contar una sesión de arreglo y avisar al usuario del posible techo de 19-20), M4 (fijar 6 trozos) y M5 (permitir a S-C tocar estilos si AC9/AC10 fallan). L1 a L7 son de limpieza y pueden quedar para el cierre.

Rutas de corrección: M1, M2, M6, L7 a `tasks`; M3, M4, M5, L1-L6 a `plan`. Nada de la spec ni de la constitución cambia.

```json result-envelope
{
  "status": "complete",
  "executive_summary": "Plan reagrupado íntegro y coherente con spec, ADR-064 y progress; AC1-AC12 cubiertos; 0 CRITICAL/HIGH, 6 MEDIUM, 7 LOW; S-B cabe en una sesión con punto de control tras T004.",
  "artifact": "02-DOCS/wiki/sdd/verifications/visual-review-analyze-delta-2026-12-17.md",
  "next_recommended": "implement",
  "risk": "medium"
}
```
