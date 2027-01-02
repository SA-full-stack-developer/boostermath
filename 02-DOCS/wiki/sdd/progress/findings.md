---
type: progress
title: Progreso — Hallazgos e historial de precios
description: Registro de la tarea findings (ASDD en piloto automático).
tags: [sdd, progress]
topic: sdd
slug: findings
---

# Progreso — Hallazgos e historial de precios

Rama `feature/findings`. [Spec](../specs/findings.md).

## Estado — 2026-12-09

- Rama creada desde `develop` (134acd0).
- Spec escrita y aprobada en piloto automático. Comprobación `rsc spec gate`: PASS (17 puntos con tipo).
- Revisión independiente: 6 observaciones; incorporadas 5 (AC5b, AC9, AC16a-d, repetidos, RF-036 adaptado). La del idioma de los extras ya era una suposición.
- `clarify` hecho en piloto automático: 4 suposiciones nuevas (AC5c), ninguna bloqueante.
- `plan` escrito: seis tareas, T001–T006. ADR-044 (identidad del hallazgo e interfaz en `catalog`).
- `tasks` hecho: T001–T007, todas de tier 1 según `rsc risk`.
- `analyze`: BLOCKED en la primera pasada (H1: posiciones sobre la lista filtrada; M1: veredicto en texto). Corregido en el plan; segunda pasada GATE PASS con 5 LOW aceptados.
- `implement` hecho, T001–T007, sin commit. `npm run check` termina con 0 (519 unitarios, 95 e2e, 19 a11y); `package.json` sin cambios.
- Ajuste visual tras ver las capturas: separación entre tienda e idioma en `finding-list.scss`.
- Cambios fuera del plan: `e2e/product-edit.spec.ts` y `product-edit.a11y.spec.ts` cierran el diálogo del primer hallazgo tras crear un producto.
- Capturas de referencia: en el scratchpad de la sesión (fuera del repo); se confirman al cerrar.
- Revisión de cierre hecha (3 refutadores Sonnet + revisor Opus): 8 puntos confirmados y corregidos (validación de idioma, tests de AC2, AC5, AC5c, AC6, AC7, AC13 y `check-meta` para AC14). `npm run check` en 0: 520 unitarios, 96 e2e, 19 a11y.
- Documentación: OpenCode no está operativo (2026-12-09). La PR va sin docs de `/documentar`; se documenta en una PR aparte cuando OpenCode vuelva (`opencode run --command documentar findings --auto`).
- Siguiente: commit y PR contra `develop`, a petición del usuario.

## Decidido

- Una sola spec; alta desde la tarjeta; RF-036 encadenado tras crear un producto propio; historial con tendencia y lista (ADR-043).
- Piloto automático para toda la cadena.
- Hallazgo identificado por posición y contenido; interfaz en `features/catalog` (ADR-044).

## Decision queue

- **review-after** — Referencia visual de la sección de hallazgos. No hay boceto aprobado: la spec fija una referencia comprobable en «What result they get». El usuario confirma las capturas finales al cerrar.
- **review-after** — Un enlace no válido da error y no se guarda (la app antigua lo borraba en silencio).
- **review-after** — Tienda de 80 caracteres como máximo; observaciones de 1000; precios solo en euros.
- **review-after** — Datos antiguos que no cumplen las reglas: se muestran y se corrigen al editar (AC5c).
- **review-after** — «Ver todos» no se recuerda al recargar.
- **review-after** — El formulario no muestra la disponibilidad (no hay checkbox en `shared/ui`); se cambia con el botón de la fila.
- **review-after** — AC5c solo lo cubren las reglas del schema, sin E2E.

## Cierre — 2026-12-10 (OpenCode)

- **Integrada en `develop`** (PR #23, merge `4382c67`). La entrada anterior describe el estado previo a la PR y se conserva.
- Documentación de cierre: `index.md` y vault actualizados. Sin cambios en spec, plan, análisis ni verificación.
- Los `review-after` de la cola siguen abiertos: los cierra la persona.
