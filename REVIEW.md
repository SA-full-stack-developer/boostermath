# REVIEW — Guía del revisor y estado

## Qué debe comprobar el revisor

Lee `02-DOCS/wiki/product/arquitectura.md` §9, §10 y §12. Incumplir una de esas reglas es, como mínimo, un `should-fix`, aunque el código funcione y `npm run check` pase.

- [ ] Nombres según §9.
- [ ] §10.1 y §10.2: `inject()`, privados con `_` y `DestroyRef` como campo.
- [ ] §10.3: ningún tipo anotado que TypeScript ya infiera; si no puede inferirlo o infiere otro, tipo explícito. ESLint vigila los retornos; variables y tipos repetidos se revisan a mano.
- [ ] §10.4: signals y Signal Forms; ni `FormGroup` ni `BehaviorSubject` para estado.
- [ ] §10.5: `@let` para valores de plantilla; `ng-template` solo si se usa dos veces o más.
- [ ] §10.6: ninguna función que solo llame a otra.
- [ ] §10.7: sin comentarios, tampoco para desactivar ESLint.
- [ ] §10.8: se reutiliza lo que ya existe y lo repetido se extrae.
- [ ] §10.9: `hasValue()` antes de `value()`.
- [ ] §10.10: sin código muerto.
- [ ] §10.11 y §7.2: clases BEM del bloque del componente o de un bloque global; sin selectores por etiqueta en componentes; lo transversal en tokens, variables, mixins o bloques globales, no repetido; pruebas sin localizar por clase. `check:style` vigila nombres y etiquetas; la repetición se revisa a mano.
- [ ] §12: ningún antipatrón prohibido.
- [ ] Tests según la constitución, art. 7 (ADR-042): unitarios solo para lógica y datos, y un e2e por camino principal. No pedir tests de componente que el e2e ya cubre.

El resumen empieza con el número de hallazgos. No se revisan `old/` ni los ficheros generados.

## Estado de la documentación y de `bootstrap`

Fecha: 2026-12-08
Rama: `develop`
Alcance: documentación canónica, harness y cierre de `bootstrap`.

### Decisiones cerradas

- [x] Constitución aprobada (2026-12-07).
- [x] ADR-018: `productId` estable y migración por nombre legado.
- [x] ADR-020: `old/` solo código, fuera de build, lint, tests y publicación.
- [x] Harness oficial: RSC sobre Claude Code, target `claude`.
- [x] OpenCode queda como terminal auxiliar de documentación, revisión y git; no implementa ni ejecuta RSC (ADR-028).
- [x] Trabajo remoto fuera de la fase 1.
- [x] SEO técnico en fase 1; contenido editorial después de la paridad.
- [x] Bots de búsqueda de IA permitidos; entrenamiento se decide aparte.
- [x] Documentación canónica en `02-DOCS`; Obsidian es espejo.
- [x] ADR-024: `bootstrap` solo; preview y PWA pasan a `pwa-release`.
- [x] ADR-025: metadatos mínimos y bloqueo de integración desde `bootstrap`.
- [x] ADR-027: diseño técnico de `bootstrap`.
- [x] ADR-029: una sola URL para ambos idiomas.

### Documentos canónicos

- [x] `02-DOCS/wiki/index.md`
- [x] `02-DOCS/wiki/sdd/constitution.md`
- [x] `02-DOCS/wiki/sdd/decisions.md`
- [x] `02-DOCS/wiki/sdd/todo.md`
- [x] `02-DOCS/wiki/sdd/specs/bootstrap.md`
- [x] `02-DOCS/wiki/sdd/plans/bootstrap.md`
- [x] `02-DOCS/wiki/sdd/analysis/bootstrap.md`
- [x] `02-DOCS/wiki/sdd/progress/bootstrap.md`
- [x] `02-DOCS/wiki/product/documentacion.md`
- [x] `02-DOCS/wiki/product/arquitectura.md`
- [x] `02-DOCS/wiki/product/app-actual.md`
- [x] `02-DOCS/wiki/product/seo-geo.md`
- [x] `02-DOCS/wiki/product/rsc-harness.md`
- [x] `02-DOCS/wiki/harness/comandos.md`
- [x] `02-DOCS/wiki/harness/flujo-opencode-claude.md`
- [x] `02-DOCS/inbox/README.md`
- [x] `.opencode/command/documentar.md`
- [x] `AGENTS.md` y `CLAUDE.md`
- [x] `CONTRIBUTING.md`

### Comprobaciones de `bootstrap`

- [x] Proyecto Angular 22 con capas, estilos y comprobaciones.
- [x] `old/` conservada, fuera de build, lint, tests y publicación.
- [x] O1–O9 definidas y ejecutables con `npm run check`.
- [x] GitHub Actions con los nueve estados en verde en la PR #1.
- [x] Regla de protección de `develop` activa.
- [x] Secret scanning y push protection activos.
- [x] Pages publica desde `main`.
- [x] Revisión adversarial de las tareas tier 2 sin hallazgos abiertos.
- [x] T019: revisión manual de accesibilidad por el usuario.
- [x] T020: probar el bloqueo de `develop` con una propuesta rota y una subida directa.
- [x] T021: cierre formal con `verify` y las evidencias de CA-01 a CA-20.

### Riesgos abiertos

| Riesgo | Estado |
| --- | --- |
| El contenido editorial se pospone | Aceptado; base técnica primero |
| Política de bots de entrenamiento sin decidir | ADR-022 aprobada; queda aplicarla en `seo-geo-base` |
| Base de datos de fase 2 sin decidir | ADR-019 abierta |
| PrimeNG 22 es comercial | Descartado: componentes propios (ADR-034) |
| Sin agente Angular nativo en RSC | Crear `angular-reviewer` antes de la primera spec de UI |

### Próximo paso

`bootstrap`, `harness-skills` y `comandos` están integrados en `develop`. La siguiente tarea es `price-rule`, en espera de que el usuario la autorice.
