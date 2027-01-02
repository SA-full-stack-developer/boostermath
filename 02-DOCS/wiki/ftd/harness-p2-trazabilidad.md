---
type: ftd
title: P2 - Trazabilidad AC-test
tags: [ftd, harness]
branch: feature/harness-p2-trazabilidad
---

# P2 - Trazabilidad AC-test

**Intención:** convertir el "covered" en prosa de los análisis en una comprobación ejecutable: cada criterio de aceptación de una spec debe estar citado en un test real y no se admiten tests `.skip`/`.only`.

**Fuera:** `.rsc/`, `npm run check`, dependencias nuevas y el resto de paquetes.

- [x] `tools/check-traceability.mjs`: parsea las specs y los tests, exige una referencia `AC<n>` por criterio y rechaza `skip`/`only`/`xit`/`fit`.
- [x] `tools/check-traceability.test.mjs`: pruebas de parseo, huecos, comentarios y tests desactivados.
- [x] Etiquetas `AC4b`, `AC4c` y `AC4d` en los tests que ya cubrían esos criterios de `import-export`.
- [x] `check:traceability` en `package.json` y job de CI no bloqueante (`continue-on-error: true`), fuera de `npm run check`.

**Evidencia:** `node tools/check-traceability.mjs` → `Traceability OK: 19 specs, 292 acceptance criteria, 191 test files.`; `node --test tools/check-traceability.test.mjs` 4/4; `npm run check:unit` en verde; ESLint y Prettier limpios.

**Siguiente:** abrir PR y observar 3 specs; si no convence, revertir.
