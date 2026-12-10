---
type: worklog
status: processed
---

# angular-22: puntos 6 y 7 y cierre (2026-12-10)

## What we did

- `httpResource` descartado para el catálogo: combina varias peticiones.
- Fundido entre páginas con `withViewTransitions`.
- Cierre: panel de tres revisores, dos rondas sobre el delta y documentación con OpenCode.

## Why

- Al borrar, la página que se iba perdía su entrada antes de llegar al destino. Saltar la transición no lo arreglaba.
- Conservar la entrada dejaba accionable algo ya borrado con red lenta. Por eso la página queda `inert`.

## Files touched

- `src/app/features/catalog/kept-while-navigating.ts`, `game-page`, `expansion-page`, `form-modal`.
- `e2e/page-transitions.spec.ts`, `e2e/catalog-edit.spec.ts`.

## Outcome

Verificación PASS. Sin mirar Firefox, Safari ni a ojo. Lista para integrar.

## Open questions

- El foco acaba en `body` tras crear o borrar desde un diálogo con teclado. Previo a la tarea.
- `opencode run --command documentar` falla con OpenCode 2.5.1 (`Unrecognized flag`). `AGENTS.md` sigue citando esa forma.

## Commands

- `opencode run "Sigue las instrucciones de .opencode/command/documentar.md ... angular-22" --auto`
