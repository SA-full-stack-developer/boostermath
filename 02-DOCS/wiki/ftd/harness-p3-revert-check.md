---
type: ftd
title: P3 - Prueba de fallo de tests nuevos
tags: [ftd, harness]
branch: feature/harness-p3-revert-check
---

# P3 - Prueba de fallo de tests nuevos

**Intención:** comprobar que un test nuevo o cambiado falla contra el código anterior. Si ya pasa contra el código base, no prueba el cambio.

**Fuera:** `.rsc/`, `npm run check`, dependencias nuevas, e2e (caro de recompilar y cubierto por `check:e2e`) y el resto de paquetes.

- [x] `tools/check-revert.mjs`: compara contra la rama base (`origin/develop` por defecto), revierte temporalmente los fuentes cambiados de `src/` (fuera de specs), ejecuta solo los specs unitarios cambiados con `ng test --coverage=false --include=...` y restaura el árbol siempre.
- [x] `tools/check-revert.test.mjs`: parseo del diff, plan de specs/fuentes, ejecución con fuentes base, restauración, test que pasa contra base y spec que no arranca.
- [x] `check:revert` en `package.json` y job de CI no bloqueante (`continue-on-error: true`), fuera de `npm run check`.
- [x] Documentado en `AGENTS.md`.

**Evidencia:** `node --test tools/check-revert.test.mjs` → 5/5; `npm run check:unit` → verde; ESLint y Prettier limpios. Ensayo real en worktree con `ng test --include`: un cambio cosmético de fuente más un test que afirma comportamiento ya existente → `Revert check: src/app/core/domain/pricing/revert-live.spec.ts: pasa contra el código base; el test no prueba el cambio` (salida 1); una función nueva con su test → `Revert check OK: 1 test(s) fallan contra el código base.` (salida 0) y el árbol queda restaurado.

**Siguiente:** PR y observar 3 specs; si no convence, revertir.
