---
type: analysis
title: Análisis — Bootstrap
description: Contraste entre constitución, spec, plan y tareas de bootstrap.
tags: [sdd, analysis]
timestamp: 2026-12-07T15:38:18Z
topic: sdd
slug: bootstrap
---

# Análisis — Bootstrap

**GATE: BLOCKED** — 3 CRITICAL · 2 HIGH · 4 MEDIUM · 1 LOW

[Constitución](../constitution.md) · [Spec](../specs/bootstrap.md) · [Plan y tareas](../plans/bootstrap.md)

## Mapa de cobertura

| Requisito | Qué pide | Plan | Tareas | Estado |
| --- | --- | --- | --- | --- |
| CA-01 | Arranque desde un clon limpio | §5 | T002, T015 | covered |
| CA-02 | Git ignora lo local | §5 | T002 | covered |
| CA-03, CA-04 | Portadas es/en | §2, §3 | T006, T009, T011 | covered |
| CA-05, CA-06 | Cambio con y sin JavaScript | §3, §4 | T003, T008, T011 | covered |
| CA-07 | Teclado | §5 | T009, T011 | covered |
| CA-08 | Cero incidencias de axe | §5 | T012 | covered |
| CA-09, CA-10 | Anchuras, consola, 404 | §3, §5 | T009, T011 | covered |
| CA-11, CA-12 | Nueve comprobaciones | §2, §3 | T004–T007, T010, T012–T014, T016, T017 | covered |
| CA-13, CA-14 | Web antigua idéntica e inerte | §4, §5 | T001, T013, T016 | covered |
| CA-15 | `main` intacta | §5 | T014, T017, T018 | AMBIGUOUS (A8) |
| CA-16 | Sin PWA | §0 | T002, T011 | covered |
| CA-17 | Metadatos iniciales | §3 | T008, T010 | covered |
| CA-18 | Revisión manual | §5 | T019 | covered |
| CA-19, CA-20 | Bloqueo en `develop` | §3, §6 | T015, T018, T020 | covered |
| Art. 7.4 | `lint`, `build` y `test` | — | — | GAP (A1) |
| Art. 8.4 | Detección de secretos de GitHub | — | — | GAP (A2) |
| Art. 12.8 | Contenido público con respuesta, fuentes y fecha | — | — | GAP (A3) |

Sin trabajo fuera de la spec (DRIFT): ninguno.

## Hallazgos

| # | Severidad | Tipo | Artefacto A | Artefacto B | Conflicto | Resolver en |
| --- | --- | --- | --- | --- | --- | --- |
| A1 | CRITICAL | Constitución | Art. 7.4: `npm run lint`, `npm run build` y `npm test` | Plan §3 y T002: solo `check:*` | Faltan los comandos que exige la constitución | `plan` |
| A2 | CRITICAL | Constitución | Art. 8.4 y ADR-016: gitleaks **y** secret scanning de GitHub | Spec O9 y T018: solo detección propia | Nadie activa la detección de GitHub | `tasks` (T018) |
| A3 | CRITICAL | Constitución | Art. 12.8: respuesta en 40–200 palabras, fuentes y fecha | Spec, portada de una frase | ADR-025 aplaza otros puntos del art. 12, no este | `clarify` |
| A4 | HIGH | Contradicción | `AGENTS.md`: lo que revisa el usuario queda sin commit | T013 `[P]`, junto a tareas con commit; T015 y T016 usan clones | T013 sin commit se mezclaría con otras tareas y no estaría en los clones | `tasks` |
| A5 | HIGH | Contradicción | `AGENTS.md`: lo que revisa el usuario queda sin commit | `knowledge-sync`: la wiki se sube sola al acabar el turno, y a veces se commitea en la rama | El usuario no siempre vería specs y planes en el diff | Usuario |
| A6 | MEDIUM | Ambigüedad | Art. 4.8 (lazy loading) y art. 8.4 (gitleaks) | Plan §0 | No figuran; quien implemente aislado podría elegir otra cosa. Tampoco se dice si O9 revisa historial o ficheros | `plan` |
| A7 | MEDIUM | Ambigüedad | T003 y T006: prueban rutas y 404 | T009: crea las páginas | Se prueban antes de existir; falta decir que usan páginas provisionales | `tasks` |
| A8 | MEDIUM | Ambigüedad | CA-15 | T017: `git log --grep` y `git merge-base` | El comando no es literal ni ejecutable | `tasks` |
| A9 | MEDIUM | Contradicción | Arquitectura §8: diccionarios por HTTP | ADR-027: incluidos en la compilación | El documento que leen los agentes quedó antiguo | `plan` |
| A10 | LOW | Contradicción | Art. 11: OpenCode fuera; TO-DO 1.1 instala PrimeNG y PWA | `AGENTS.md` da tareas a OpenCode; la spec aplaza PrimeNG y PWA | Textos antiguos, ajenos a la construcción | `constitution` / `tasks` |

## Por qué importan los graves

- **A1:** ninguna PR podría cumplir la constitución al pie de la letra.
- **A2:** si el CI no detecta una clave, no hay segunda barrera antes de que quede en GitHub.
- **A3:** `verify` tendría que suspender la portada aprobada, o ignorar la constitución.
- **A4:** el usuario revisaría un diff mezclado, y las pruebas en clones fallarían por ficheros ausentes.
- **A5:** la regla de revisión no se cumpliría en la wiki.

## Encaminamiento recomendado

- **`clarify`:** A3 — ampliar ADR-025: el art. 12.8 se exige antes de publicar, en `seo-geo-base`. Alternativa: ampliar ya el texto de la portada.
- **`plan`:** A1 — añadir `lint` y `test` junto a `build`. A6 — completar §0. A9 — actualizar Arquitectura §8.
- **`tasks`:** A2 — añadir la activación a T018. A4 — quitar `[P]` a T013, hacerla justo antes de T014 y revisarlas juntas; T015 espera al visto bueno. A7 y A8 — precisar.
- **Usuario:** A5 — apagar `knowledge-sync` o aceptar la excepción para la wiki.
- **Aparte:** A10 — no bloquea.
