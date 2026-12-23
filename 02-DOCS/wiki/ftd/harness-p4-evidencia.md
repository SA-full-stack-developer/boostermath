---
type: ftd
title: P4 - Evidencia de verificacion en JSON
tags: [ftd, harness]
branch: feature/harness-p4-evidencia
---

# P4 - Evidencia de verificación en JSON

**Intención:** que el cierre deje una prueba legible por máquina, atada al commit verificado, con código de salida y salida de cada comando. El `ship` la comprueba antes de llamar lista la rama.

**Fuera:** `.rsc/`, `npm run check`, dependencias nuevas y el resto de paquetes.

- [x] `tools/evidence.mjs`: `record` ejecuta los comandos del portón (`npm run check` y `npm audit --audit-level=high` por defecto, o `--command` repetible), guarda `.evidence/verify.json` (ignorado por git) con commit, rama, árbol sucio o limpio, fechas, versión de Node y por comando código de salida, duración, salida truncada a 100 000 caracteres si hace falta y bytes totales; `verify` rechaza evidencia ausente, de otro commit, grabada con cambios, con árbol actual sucio, sin comandos o con algún comando distinto de 0.
- [x] `tools/evidence.test.mjs`: 4 pruebas con repositorio temporal y ejecutor falso.
- [x] `.gitignore`: añade `.evidence/`.
- [x] `evidence:record` y `check:evidence` en `package.json`, fuera de `npm run check`.
- [x] Workflow no bloqueante `Trial evidence` (`continue-on-error: true`): graba con `check:fast`, verifica y sube el JSON como artefacto.
- [x] `AGENTS.md` (flujo de trabajo) y esta ficha.

**Evidencia:** `node --test tools/evidence.test.mjs` → 4/4; ESLint y Prettier limpios. En la rama limpia: `node tools/evidence.mjs record --command "npm run check:fast"` → `Evidencia escrita en .evidence/verify.json (afabf3d, OK).` con código 0 (51 s); `node tools/evidence.mjs verify` → `Evidencia OK para afabf3da...: 1 comandos en verde.` El JSON guarda commit completo, rama, `dirty: false`, fechas, versión de Node, código de salida, duración, 42 377 bytes de salida y el texto completo.

**Siguiente:** PR y observar 3 specs; si no convence, revertir.
