# REVIEW — Estado de la documentación

Fecha: 2026-12-07
Rama: `develop`
Alcance: documentación. No se ha instalado el harness ni se ha modificado la app.

## Decisiones cerradas

- [x] Constitución aprobada (2026-12-07).
- [x] ADR-018: `productId` estable y migración por nombre legado.
- [x] ADR-020: `old/` solo código, fuera de build, lint, tests y publicación.
- [x] Harness oficial: RSC sobre Claude Code, target `claude`.
- [x] OpenCode y el proveedor `Claude Agent` fuera del stack.
- [x] Trabajo remoto fuera de la fase 1.
- [x] SEO técnico en fase 1; contenido editorial después de la paridad.
- [x] Bots de búsqueda de IA permitidos; entrenamiento se decide aparte.
- [x] Documentación canónica en `02-DOCS`; Obsidian es espejo.

## Documentos canónicos

- [x] `02-DOCS/wiki/index.md`
- [x] `02-DOCS/wiki/sdd/constitution.md`
- [x] `02-DOCS/wiki/sdd/decisions.md`
- [x] `02-DOCS/wiki/sdd/todo.md`
- [x] `02-DOCS/wiki/product/documentacion.md`
- [x] `02-DOCS/wiki/product/arquitectura.md`
- [x] `02-DOCS/wiki/product/app-actual.md`
- [x] `02-DOCS/wiki/product/seo-geo.md`
- [x] `02-DOCS/wiki/product/rsc-harness.md`

## Comprobaciones

- [x] Sin referencias oficiales a OpenCode ni a `Claude Agent`.
- [x] Sin remoto en la fase 1.
- [x] Requisitos SEO/GEO en la documentación de producto.
- [x] Arquitectura con rutas públicas/privadas, prerender y JSON-LD.
- [x] Plan con fase 0 de documentación canónica y 1.14 SEO/GEO.
- [x] Enlaces internos relativos en `02-DOCS`.
- [x] `old/` excluido de build, lint, tests y publicación.
- [ ] Instalar RSC (requiere autorización).
- [ ] Validar el harness y los hooks.
- [ ] Crear la primera spec.

## Riesgos abiertos

| Riesgo | Estado |
| --- | --- |
| El contenido editorial se pospone | Aceptado; base técnica primero |
| Política de bots de entrenamiento sin decidir | ADR-022 pendiente |
| Base de datos de fase 2 sin decidir | ADR-019 pendiente |
| Sin agente Angular nativo en RSC | Crear `angular-reviewer` |

## Próximo paso

Autorizar la fase 0: instalar RSC con target `claude`, revisar hooks y escribir la spec `bootstrap`.
