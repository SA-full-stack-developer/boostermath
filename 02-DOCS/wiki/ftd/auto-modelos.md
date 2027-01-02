---
type: ftd
title: Modelos y fases sin pasos manuales
tags: [ftd, harness]
branch: feature/auto-modelos
---

# Modelos y fases sin pasos manuales

**Intención:** que el usuario no cambie de modelo ni lance la fase siguiente a mano.

**Fuera:** código de la app, RSC y las skills propias `bm-*`.

- [x] Agente `architect` en Opus.
- [x] `AGENTS.md`: coordinador en Sonnet, modelo por trabajo y piloto automático.
- [x] `/nueva-tarea` arranca la cadena con `architect`.
- [x] `.claude/settings.json`: `model`, `autoCompactWindow` y fuera el hook de aviso.
- [x] Borrados `tools/context-guard.mjs` y su test.
- [x] `npm run check` en verde (2026-12-10).
- [ ] Probar `architect` y la compactación en la próxima spec (necesita sesión nueva).

**Siguiente:** usar `/nueva-tarea` con la próxima spec y comprobar los dos puntos anteriores.
