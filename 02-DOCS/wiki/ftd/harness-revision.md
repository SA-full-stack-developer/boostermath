---
type: ftd
title: Revisión de las mejoras de arnés P1-P6
tags: [ftd, harness]
author: SA-full-stack-developer
branch: fix/harness-revision
status: in-progress
---

# Revisión de las mejoras de arnés P1-P6

## Intent

Las PR #82 a #87 añadieron comprobaciones al arnés. Una auditoría encontró que varias no demuestran lo que dicen o dan cifras falsas. Se revierte lo que no aporta y se arregla lo que sí.

## Scope

Dentro: #82, #83, #87 (arreglos) y #84, #85, #86 (reversión). Fuera: `src/`, `.rsc/`, `npm run check`, dependencias nuevas.

## Checklist

- [x] Revertir #86 (evals: solo buscaban frases en ficheros y fijaban nombres de modelo). Prueba: ficheros fuera y `check:fast` verde.
- [x] Revertir #85 (evidencia: obligatoria pese a estar en observación, repetía `check`, en CI se verificaba a sí misma). Prueba: ídem.
- [x] Revertir #84 (revert check: un fichero fuente nuevo deja de compilar y cuenta como correcto). Prueba: ídem.
- [x] `architect.md`: recupera `model: sonnet` como valor por defecto. Prueba: línea presente.
- [x] Trazabilidad: la cobertura de un AC se atribuye a su spec con `[slug] ACn` en el título del test; las 33 specs existentes quedan en una lista de heredadas y se informan como no verificadas; una spec nueva sin criterios legibles falla. Prueba: tests del script y ejecución real.
- [x] Coste: una vez por `message.id`, tarifas oficiales (Opus y Sonnet 5.5/5.6, Haiku 5.5 por tramo), escritura de caché 5 min y 1 h. Prueba: tests del script; el informe anterior inflaba el coste varias veces.

## Evidence

- `npm run check:fast`: salida 0; herramientas 206/206; Angular 124 ficheros y 1679 tests en verde. Los ficheros de #84, #85 y #86 figuran borrados en `git status`.
- `.claude/agents/architect.md`: el diff añade `model: sonnet`.
- Trazabilidad, rojo antes del arreglo: 3 pasan, 4 fallan; después 7/7. Ejecución real: «Specs exigidas: 0, con 0 criterios verificados; 191 ficheros de test. SIN verificar: 33 specs heredadas y 292 criterios».
- Coste, rojo antes del arreglo: 4 pasan, 7 fallan; después 12/12. `npm run cost:report -- --limit 3` se ejecutó sobre las transcripciones reales.
- Fallo adicional arreglado con test en rojo: sin `--transcripts` no se encontraba la carpeta porque la raíz acababa en separador.
- Los `message.id` no se repiten entre ficheros de transcripción (comprobado sobre las reales), así que se deduplica por fichero.
- `npx @ericrisco/rsc risk`: tier 2 (harness y CI), 3 revisores y aprobación humana; pide una spec enlazada a la rama antes de push y PR.
- Trazabilidad también en `tools/*.test.mjs` (AC2): rojo antes del arreglo (22 pasan, 1 falla), después 23/23. Lee el código con el analizador de `typescript` (ya instalado), así las cadenas, comentarios y expresiones regulares no citan ni cuentan como test prohibido; por eso `trial-traceability.yml` ejecuta ahora `npm ci`.
- Tests etiquetados `[harness-revision]` AC1-AC9. Mutaciones sobre `cost-report.mjs` hacen fallar AC6, AC7, AC8 y AC9.
- Cierre: `npm run check:fast` salida 0 (herramientas 210/210). `npm run check:traceability` salida 0: 1 spec exigida, 9 criterios verificados, 205 ficheros de test; 33 heredadas y 292 criterios sin verificar.

## Next

Revisión de tier 2 y spec enlazada a la rama antes de push y PR. Sin commit todavía.
