---
type: ftd
title: P6 - Telemetria de coste por tarea
tags: [ftd, harness]
branch: feature/harness-p6-coste
---

# P6 - Telemetría de coste por tarea

**Intención:** saber cuántos tokens, qué modelo real y cuánto coste estimado consume cada subagente/tarea, por rama, para que los datos cambien una decisión de enrutado de modelos.

**Fuera:** `.rsc/`, `npm run check`, dependencias nuevas, subir transcripciones (se leen en local; las fixtures son sintéticas) y el resto de paquetes.

- [x] `tools/cost-report.mjs`: localiza las transcripciones locales de Claude Code (`~/.claude/projects/<cwd-codificado>` o `--transcripts`), lee el `.jsonl` principal y los `subagents/agent-*.meta.json` + `.jsonl`, y calcula por tarea tipo de agente, descripción, modelo pedido, modelo observado en las respuestas (no el `pickedEffortModel` declarado), tokens de entrada/salida/caché, duración y coste estimado con tarifas por millón de tokens (`DEFAULT_RATES`); resume por tipo de agente y por modelo; marca modelos sin tarifa; ignora líneas corruptas y no falla si no hay transcripciones.
- [x] Salida humana con `--limit`, `--branch` y JSON con `--json` o `--out`.
- [x] `tools/cost-report/fixtures/`: sesión sintética con main, developer y architect (sin datos reales).
- [x] `tools/cost-report.test.mjs`: 7 pruebas (parseo, tarifas, informe por tarea, filtros y ausencia, salida humana/JSON/fichero, codificación de ruta, líneas corruptas).
- [x] `cost:report` en `package.json`, fuera de `npm run check`.
- [x] Workflow no bloqueante `Trial cost` (`continue-on-error: true`), sin `npm ci` ni secretos.
- [x] `AGENTS.md` y esta ficha.

**Evidencia:** `node --test tools/cost-report.test.mjs` → 7/7; `npm run check:unit` verde; ESLint y Prettier limpios. Ejecución real sobre las transcripciones locales (`--transcripts` de este repo, 11 sesiones): `11 sesiones, 316 tareas, 2.081.646.614 tokens, $1482.73`; por ejemplo la sesión `feature/visual-review-product`, tarea `architect | Plan delivery 4a: home with boosters` → `pedido: opus | observado: claude-opus-5-5 | 26.600.089 tokens | $76.84`, frente a `developer | Implement 5a session S-A` → `pedido: sonnet | observado: claude-sonnet-5-5 | 24.602.875 tokens | $10.64`. El dato muestra que el modelo real del dispatcher fue el esperado y que una sola tarea `architect` de plan puede costar más que 7 tareas `developer` (candidato a revisar enrutado o tamaño de contexto de `plan`). `--branch feature/visual-review-product --limit 2 --json` devuelve JSON válido.

Las cifras de esa evidencia eran erróneas; corregido en [harness-revision](harness-revision.md).

**Siguiente:** PR y observar 3 specs; si no convence o no cambia ninguna decisión de enrutado, revertir.
