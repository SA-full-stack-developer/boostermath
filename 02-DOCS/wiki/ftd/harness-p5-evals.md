---
type: ftd
title: P5 - Evals de arnes, modelo y skills
tags: [ftd, harness]
branch: feature/harness-p5-evals
---

# P5 - Evals de arnés, modelo y skills

**Intención:** detectar regresiones en cambios de modelo, skill o arnés con fixtures pequeñas y un ejecutor determinista, sin gastar tokens ni depender de una credencial en CI.

**Fuera:** `.rsc/`, `npm run check`, dependencias nuevas, juicios con LLM (las skills de RSC conservan sus `evals/cases.yaml` para revisión humana) y el resto de paquetes.

- [x] `tools/run-evals.mjs`: carga `tools/evals/fixtures/*.json`, evalúa reglas de texto (contiene, no contiene, regex) y de JSON (`jsonPath`), valida ids/estructura, falla cerrado ante fixture inválido o patrón roto y admite `--fixture` y `--root`.
- [x] 5 fixtures: `model-policy` (config.yaml, architect y política de dispatch), `skill-triggers` (cinco skills versionadas), `verify-gate` (config, `scripts.check` y `scripts.check:fast`), `review-contract` (presupuesto y REVIEW.md), `harness-guardrails` (reglas no negociables, `.gitignore` y hooks).
- [x] `tools/run-evals.test.mjs`: 5 pruebas (motor, JSON, carga y filtro, fallo cerrado y fixtures reales).
- [x] `eval:harness` en `package.json`, fuera de `npm run check`.
- [x] Workflow no bloqueante `Trial evals` (`continue-on-error: true`), sin `npm ci` porque el ejecutor solo usa Node.
- [x] `AGENTS.md` y esta ficha.

**Evidencia:** `node --test tools/run-evals.test.mjs` → 5/5; `npm run eval:harness` → `Evals: 5/5 fixtures en verde.` (0 tokens; no usa LLM). Mutaciones: cambiar `balanced` a haiku en `config.yaml` → `FAIL model-policy` (salida 1); acortar la descripción de `vitest/SKILL.md` → `FAIL skill-triggers` (salida 1); restaurar con `git checkout` → 5/5 (salida 0). ESLint y Prettier limpios.

**Siguiente:** PR y observar 3 specs; si no convence, revertir.
