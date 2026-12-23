---
type: ftd
title: P1 - Arreglos del arnes
tags: [ftd, harness]
branch: feature/harness-p1-fixes
---

# P1 - Arreglos del arnés

**Intención:** quitar la deriva de modelo y los rangos frágiles de `architect.md`, poner `check:audit` en observación y decidir `check:perf`.

**Fuera:** `.rsc/`, los checks que bloquean `npm run check`, dependencias nuevas y el resto de paquetes.

- [x] `architect.md`: sin `model` fijo; el coordinador lo pasa según `config.yaml`.
- [x] `architect.md`: lectura de `arquitectura.md` por encabezados (§1–§12 y §14), no por líneas.
- [x] `check:audit` (`npm audit --audit-level=high`) como script y job de CI no bloqueante (`continue-on-error: true`), fuera de `npm run check`.
- [x] `check:perf` documentado como manual (no va en CI ni en `check`).

**Evidencia:** `npm run check:audit` → `found 0 vulnerabilities`; `npx prettier --check AGENTS.md package.json .github/workflows/trial-audit.yml .claude/agents/architect.md` → OK; `package.json` parsea.

**Siguiente:** PR para observar 3 specs; si no convence, `git revert` del commit de integración.
