---
tags:
  - boostermath
  - todo
  - plan
estado: activo
actualizado: 2026-12-10
---

# TO-DO — BoosterMath Angular 22

> [!info] Cómo leerlo
> Las tareas están ordenadas por dependencia. `[RSC]` = RSC ya lo aporta; `[ADAPTAR]` = existe pero hay que especializarlo; `[CREAR]` = no existe y hay que construirlo.
>
> No se empieza una fase sin cerrar la anterior. La fase 0 no se ejecuta hasta que el usuario autorice instalar el harness.
>
> Contexto: [Documentación](../product/documentacion.md) · Reglas: [Constitución](constitution.md) · Arquitectura: [Arquitectura](../product/arquitectura.md).

## Fase 0 — Preparación (documentación y decisiones)

### 0.1 Documentación

- [x] Inventario funcional y modelo de datos → [App actual](../product/app-actual.md)
- [x] Arquitectura objetivo → [Arquitectura](../product/arquitectura.md)
- [x] Constitución aprobada → [Constitución](constitution.md)
- [x] Análisis de RSC, modelos, Claude Code, MCPs y remoto → [RSC Harness](../product/rsc-harness.md)
- [x] Estrategia SEO/GEO → [SEO y GEO](../product/seo-geo.md)
- [x] Registro de decisiones → [Decisiones](decisions.md)
- [x] Documentación principal → [Documentación](../product/documentacion.md)
- [x] TO-DO por fases → este documento
- [x] Resolver ADR-018 (`productId`)
- [x] Resolver ADR-020 (app antigua en `old/`)
- [x] Crear documentación canónica en `02-DOCS/wiki/`
- [x] Crear tutorial de RSC con Claude Code
- [x] Crear masterclass de RSC en el vault de IA

### 0.2 Documentación canónica en el repo

- [x] `02-DOCS/wiki/sdd/constitution.md`
- [x] `02-DOCS/wiki/sdd/decisions.md`
- [x] `02-DOCS/wiki/product/documentacion.md`
- [x] `02-DOCS/wiki/product/arquitectura.md`
- [x] `02-DOCS/wiki/product/app-actual.md`
- [x] `02-DOCS/wiki/product/seo-geo.md`
- [x] `02-DOCS/wiki/sdd/config.yaml`
- [x] `REVIEW.md` con el estado de la documentación
- [x] Mantener el vault como espejo, no como fuente (sincronizado el 2026-12-07)

### 0.3 Repositorio y seguridad

- [x] Crear `.gitignore` (`node_modules`, `dist`, `.angular`, `.env`, `*.local`, claves, `old/dist`)
- [x] Verificar que `main` sigue intacta
- [x] Crear rama de trabajo desde `develop` (hecho como `feature/bootstrap`; ADR-024)
- [x] Añadir `gitleaks` (config + pre-commit o CI)
- [x] Activar GitHub secret scanning y push protection
- [x] Revisar permisos de Actions
- [x] Documentar flujo de ramas en `CONTRIBUTING.md` `[CREAR]`

### 0.4 Harness RSC sobre Claude Code

- [x] Autorizar instalación
- [x] `npx @ericrisco/rsc@latest onboard` con target `claude` `[RSC]`
- [x] Verificar `.claude/skills/`, `.claude/agents/`, `.claude/commands/` y `.claude/settings.json` `[RSC]`
- [x] Confirmar que los hooks y guards están activos en Claude Code `[RSC]`
- [x] Revisar el bloque de `AGENTS.md`/`CLAUDE.md` `[RSC]`
- [x] Fusionar `AGENTS.md`/`CLAUDE.md` con la constitución y las reglas Angular `[ADAPTAR]`
- [x] Crear `02-DOCS/wiki/sdd/config.yaml` `[RSC]`
- [x] Configurar tiers de modelos sin fijar IDs en docs `[ADAPTAR]`
- [x] Definir `models.enabled` (activo desde el 2026-12-10; antes, por defecto `false`) `[ADAPTAR]`
- [x] Configurar MCPs de fase 1 en `.mcp.json` `[CREAR]` (ADR-030)
- [x] Probar `specify`/`plan` con una spec pequeña `[RSC]`
- [x] Confirmar que `/ship` de Claude Code no colisiona con `/rsc-ship` `[RSC]`

### 0.5 Skills, agentes y comandos de dominio

> Planificados en este TO-DO. No bloquean `bootstrap`; se crean al empezar el dominio que los necesita. Las skills y agentes base de RSC sí están instalados.

- [ ] Skill `add-product-feature` `[CREAR]`
- [ ] Skill `add-finding` `[CREAR]`
- [ ] Skill `price-rule-change` `[CREAR]`
- [ ] Skill `data-migration` `[CREAR]`
- [ ] Skill `add-json-catalog` `[CREAR]`
- [ ] Skill `i18n-audit` `[CREAR]`
- [ ] Skill `seo-audit` `[CREAR]`
- [ ] Skill `reuse-audit` `[ADAPTAR]`
- [ ] Skill `pwa-release` `[CREAR]`
- [ ] Agente `angular-reviewer` `[CREAR]`
- [ ] Agente `angular-builder` `[CREAR]`
- [ ] Agente `seo-geo-reviewer` `[CREAR]`
- [ ] Agente `rules-reviewer` `[ADAPTAR]`
- [ ] Agente `reuse-auditor` `[ADAPTAR]`
- [ ] Agente `data-migration-reviewer` `[CREAR]`
- [ ] Agente `a11y-reviewer` `[CREAR]`
- [ ] Comando `/new-feature` `[CREAR]`
- [ ] Comando `/new-shared` `[CREAR]`
- [ ] Comando `/review` `[ADAPTAR]`
- [ ] Comando `/reuse-audit` `[ADAPTAR]`
- [ ] Comando `/i18n-audit` `[CREAR]`
- [ ] Comando `/seo-audit` `[CREAR]`
- [ ] Comando `/data-migrate` `[CREAR]`
- [ ] Comando `/price-rule` `[CREAR]`
- [x] Comandos `/estado` y `/nueva-tarea` `[CREAR]`
- [ ] (Opcional) Alias `/change` `[CREAR]` — `/status` lo cubre `/estado`

## Fase 1 — Migración Angular

### 1.0 Angular al día (`angular-22`) — integrada en `develop` (PR #29)

> Pedida el 2026-12-10. Se aplica de una en una; detalle en [progreso](progress/angular-22.md). Regla: arquitectura §10.12 (ADR-051). Verificación PASS el 2026-12-10 sobre `feature/angular-22` (commit del cierre `e83fb18`), sin mirar Firefox, Safari ni a ojo.

- [x] Regla escrita: trabajar siempre con lo último estable de Angular
- [x] `@Service()` en los servicios
- [x] Comprobaciones nuevas del compilador
- [x] `injectAsync` para los editores: medido y descartado
- [x] `@defer` con precarga en los formularios
- [x] `httpResource`: evaluado y descartado para el catálogo
- [x] Router: fundido entre páginas; `focusReset` y `scroll` no se aplican
- [ ] Accesibilidad, previo: el foco acaba en `body` tras crear o borrar un juego o una expansión desde un diálogo

### 1.1 Bootstrap

- [x] Crear proyecto Angular 22 en la raíz de `develop`
- [x] TypeScript estricto; alias `@core`, `@shared`, `@features` (los demás alias se añadirán con sus capas)
- [ ] Instalar NgRx Signals, `@ngx-translate/core`, Vitest, Playwright — falta NgRx, aplazado (ADR-027); PrimeNG descartado (ADR-034)
- [x] Configurar ESLint/Prettier
- [x] Configurar Vitest y Playwright
- [x] Crear `core/`, `shared/`, `features/`
- [x] Crear `shared/styles` con tokens (sin preset de PrimeNG)
- [x] Mover la app antigua a `old/` y excluirla de lint/build `[ADAPTAR]`
- [ ] Configurar PWA — aplazado a `pwa-release` (ADR-024)
- [x] Configurar GitHub Actions (nueve comprobaciones O1–O9)

### 1.2 Arquitectura y contratos

- [ ] Schemas base y helpers de tipos `[CREAR]`
- [ ] `injectFeatureList` adaptado `[ADAPTAR]`
- [ ] `injectFeatureForm` adaptado `[ADAPTAR]`
- [x] Repositorios `CatalogRepository` y `UserDataRepository` `[CREAR]`
- [x] `StorageService` con versión, cuota y errores `[CREAR]`
- [x] Migración `boostermath.v1.*` → v2 `[CREAR]`
- [ ] `Clock` y utilidades de fecha `[CREAR]`
- [ ] Wrappers de `shared/ui` (campos, modal, filtros, estados) `[ADAPTAR]`
- [ ] Rutas estáticas por feature `[CREAR]`
- [ ] Guard/redirect de arranque `[CREAR]`

### 1.3 Dominio de precios

- [x] `computeExtras` `[CREAR]`
- [x] `pricePerPack` `[CREAR]`
- [x] `verdict` (verde/ámbar/rojo) `[CREAR]`
- [x] Regla de 0 sobres vs PVP `[CREAR]`
- [x] Tests con casos límite (coma decimal, sin PVP, extras off) `[CREAR]`
- [x] Spec `price-rule` aprobada `[RSC]`

### 1.4 Catálogo y productos

- [x] Cargar `games.json` y sus expansiones `[CREAR]`
- [x] Selector de juego y expansión `[CREAR]` — `catalog`, AC1
- [x] Estado vacío de juego sin expansiones `[CREAR]` — `catalog`, AC10
- [x] Persistir última expansión por juego `[CREAR]` — `catalog`, AC2
- [x] Lista y tarjeta de producto `[CREAR]` — `catalog`, AC1 y AC3
- [ ] Detalle de producto `[CREAR]` — desplegable en la tarjeta (`catalog`); foto y observaciones en `product-edit`, AC7 y AC8, lista para integrar (ADR-038)
- [x] Ficha con veredicto, precio y extras `[CREAR]` — `catalog`, AC3–AC8
- [ ] Alta/edición de juego `[CREAR]` — pendiente de `catalog-edit`
- [ ] Alta/edición de expansión `[CREAR]` — pendiente de `catalog-edit`
- [ ] Restaurar expansión `[CREAR]` — pendiente de `catalog-edit`
- [ ] Alta, edición y borrado de producto `[CREAR]` — `product-edit`, AC1–AC6, lista para integrar; borrar solo los propios (ADR-038, ADR-040)
- [ ] Copiar y mover producto a otra expansión `[CREAR]` — tarea aparte (ADR-038)

### 1.5 Extras

- [ ] Listar extras `[CREAR]`
- [ ] Activar/desactivar cómputo por producto `[CREAR]`
- [ ] Reflejar en cálculo e interfaz `[CREAR]`

### 1.6 Hallazgos

- [ ] Lista ordenada por disponibilidad y precio `[CREAR]`
- [ ] Alta de hallazgo (producto existente/nuevo) `[CREAR]`
- [ ] Edición y borrado `[CREAR]`
- [ ] Validación de enlace `[CREAR]`
- [ ] Historial de precios (máx. 10) `[CREAR]`
- [ ] Marcar disponible/no disponible `[CREAR]`
- [ ] Observaciones `[CREAR]`

### 1.7 Marcas y vistas globales

- [ ] Favoritos `[CREAR]`
- [ ] Wishlist `[CREAR]`
- [ ] Obtenidos agrupados por colección `[CREAR]`
- [ ] Desmarcar desde cualquier vista `[CREAR]`
- [ ] Cruce entre expansiones `[CREAR]`

### 1.8 Búsqueda, filtros y orden

- [ ] Buscador `[CREAR]`
- [ ] Filtros por estado, idioma, extras y disponibilidad `[CREAR]`
- [ ] Orden por precio, €/sobre, nombre, fecha y prioridad `[CREAR]`
- [ ] Combinación y contador `[CREAR]`
- [ ] Limpiar filtros y estado vacío `[CREAR]`
- [ ] Persistir filtros/vista `[CREAR]`

### 1.9 Calendario y noticias

- [ ] Calendario mensual `[CREAR]`
- [ ] Entradas del catálogo y del usuario `[CREAR]`
- [ ] Añadir/ocultar entradas `[CREAR]`
- [ ] Noticias del catálogo `[CREAR]`
- [ ] Añadir/ocultar noticias `[CREAR]`
- [ ] Apertura segura en pestaña nueva `[CREAR]`

### 1.10 Herramientas

- [ ] Calculadora libre `[CREAR]`
- [ ] Conversor CNY/JPY/KRW/TWD/HKD → EUR `[CREAR]`
- [ ] Persistencia de tipos de cambio `[CREAR]`

### 1.11 Datos

- [ ] Exportar expansión `[CREAR]`
- [ ] Exportar todo `[CREAR]`
- [ ] Importar con validación y confirmación `[CREAR]`
- [ ] Reset de expansión `[CREAR]`
- [x] Fusión de datos semilla por `rev` `[CREAR]`
- [ ] Manejo de cuota/errores `[CREAR]`
- [ ] Tests de migración e import `[CREAR]`

### 1.12 Imágenes

- [ ] Prioridad subida > URL > asset > defecto `[CREAR]`
- [ ] Subida con validación de tipo/tamaño `[CREAR]` — juegos y expansiones en `catalog-edit`; productos en `product-edit`, AC7, lista para integrar (ADR-038, ADR-041)
- [ ] Cambiar/quitar imagen `[CREAR]`

### 1.13 i18n y accesibilidad

> `bootstrap` cubre el mínimo: diccionarios es/en, cambio de idioma con persistencia y comprobaciones automáticas. Los anuncios y la auditoría completa van en `i18n-a11y`.

- [x] `es.json` y `en.json` con paridad
- [x] Cambio de idioma sin recargar
- [x] Persistencia del idioma
- [x] Revisión de teclado, foco, contraste y ARIA — automática y manual (T019)
- [ ] Anuncios de carga/error/confirmación
- [ ] Comando `/i18n-audit` en CI

### 1.14 SEO/GEO base

> `bootstrap` entrega los metadatos mínimos de `/`. JSON-LD, sitemap, robots, rutas de catálogo y CWV van en `seo-geo-base` (ADR-025).

- [ ] Configurar prerender/SSG de rutas públicas — hecho para `/`; el resto va en `seo-geo-base`
- [ ] `SeoService` con title, description, canonical, OG, Twitter y noindex — title, description, canonical, OG y noindex del 404 sí; Twitter queda fuera de `bootstrap`
- [x] Una sola URL para ambos idiomas, sin `hreflang` (ADR-029)
- [ ] Rutas privadas con `noindex` y fuera del sitemap
- [ ] `sitemap.xml` generado desde rutas públicas
- [ ] `robots.txt` con `Sitemap:` y política de bots
- [ ] JSON-LD: `WebApplication`, `WebSite`, `Organization`, `BreadcrumbList`, `ItemList`, `Dataset`
- [ ] Sin `Product`, `Offer`, valoraciones inventadas ni `FAQPage` `[ADAPTAR]`
- [ ] Páginas de juego y expansión prerenderizadas desde el catálogo
- [ ] Presupuesto de Core Web Vitals y medición
- [ ] Comando `/seo-audit` en CI
- [x] Verificar que el HTML inicial contiene H1 y contenido principal

### 1.14 bis Aspecto visual

> Para más adelante, a petición del usuario (2026-12-08).

- [ ] Tema oscuro por defecto `[CREAR]`
- [ ] Revisar los estilos finales en conjunto y sacar de ahí una o varias tareas de mejora visual `[CREAR]`

### 1.15 PWA y entrega

- [ ] Manifest e iconos `[CREAR]`
- [ ] Service worker y estrategia de update `[CREAR]`
- [ ] Funcionamiento offline de datos cargados `[CREAR]`
- [ ] Botón instalar condicional `[CREAR]`
- [ ] Workflow de deploy a `gh-pages` `[CREAR]`
- [ ] Preview desde `develop` `[CREAR]`
- [ ] Verificación de paridad contra `old/` `[CREAR]`

### 1.16 Calidad y cierre

> Estado de `bootstrap`: lint, build, unitarios, E2E, a11y automática, metadatos y secretos en verde; revisión adversarial hecha. Cierre T021 verificado e integrado en `develop` (PR #1).

- [ ] Tests unitarios de dominio y stores — todavía no hay dominio de producto
- [x] E2E de flujos críticos — portada y 404 de `bootstrap`
- [x] Lint, build y tests en verde
- [ ] SEO técnico en verde (metadatos, canonical, JSON-LD, sitemap, robots, noindex) — metadatos y canonical sí; el resto va en `seo-geo-base`
- [x] Revisión de seguridad `[RSC]`
- [x] Revisión adversarial `[RSC]`
- [x] Actualizar documentación y ADR `[ADAPTAR]`
- [ ] Aprobación de paridad — la paridad funcional empieza en las specs de producto
- [ ] Merge a `main` y corte

## Fase 2 — Backend y contenido (futuro)

- [ ] Decidir base de datos (ADR-019)
- [ ] Al elegir base de datos: valorar el MCP de Supabase o Postgres
- [ ] Diseñar modelo y auth
- [ ] Implementar API
- [ ] Sustituir repositorios por API
- [ ] Sincronización y offline
- [ ] Migración de datos locales
- [ ] Tests y despliegue
- [ ] Al preparar el despliegue: valorar los MCP de Sentry y Semgrep
- [ ] Contenido SEO editorial (guías, glosario, comparativas)
- [ ] Matriz de intención de búsqueda y enlaces internos
- [ ] Política de bots de entrenamiento (ADR-022)

## Transversal — Obsidian y documentación

- [x] Mantener `02-DOCS` como fuente canónica
- [x] Mantener este vault como espejo
- [x] Sincronizar cambios desde `02-DOCS`
- [x] Actualizar [Decisiones](decisions.md) por cada decisión
- [ ] Revisar `REVIEW.md` antes de cada entrega
- [ ] Revisar la constitución al cerrar cada fase
- [ ] Añadir lecciones aprendidas al final de cada fase

## No hacer todavía

- [ ] Instalar RSC o MCPs sin autorización.
- [ ] Usar OpenCode como harness, para implementar o para ejecutar comandos RSC.
- [ ] Activar trabajo remoto.
- [ ] Tocar `main`.
- [ ] Elegir base de datos.
- [ ] Implementar funciones fuera del inventario o de una spec aprobada.
- [ ] Añadir dependencias sin justificar.
- [ ] Publicar `old/`.
- [ ] Escribir contenido SEO editorial antes de la paridad.
- [ ] Revisión de deuda técnica constante.
- [ ] Revisión de código muerto.

## Orden recomendado de las primeras specs

> `angular-22` (§1.0) está integrada. `calendar-news` está hecha en `feature/calendar-news` y falta integrarla.

1. `bootstrap` — proyecto, capas, estilos, CI.
2. `price-rule` — dominio de precios y tests.
3. `data-layer` — repositorios y migración; `storage` se hizo aparte (ADR-032).
4. `catalog` — consultar juegos, expansiones y productos, y calcular; después, `catalog-edit` para juegos y expansiones y `product-edit` para productos, fotos y observaciones (ADR-034, ADR-038).
5. `css-bem` — nombrar las clases de todo el proyecto con BEM (`bloque__elemento--modificador`) y añadirlo a las reglas de código. Fuente: <https://en.bem.info/methodology/naming-convention/>.
6. `findings` — hallazgos e historial.
7. `marks` — favoritos, wishlist, obtenidos.
8. `search-filter-sort`.
9. `calendar-news`.
10. `tools`.
11. `import-export`.
12. `i18n-a11y`.
13. `seo-geo-base`.
14. `dark-theme` — tema oscuro por defecto.
15. `visual-review` — revisión visual final y sus tareas de mejora.
16. `pwa-release`.
