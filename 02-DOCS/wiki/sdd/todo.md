---
tags:
  - boostermath
  - todo
  - plan
estado: activo
actualizado: 2026-12-07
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
- [ ] Mantener el vault como espejo, no como fuente

### 0.3 Repositorio y seguridad

- [ ] Crear `.gitignore` (`node_modules`, `dist`, `.angular`, `.env`, `*.local`, claves, `old/dist`)
- [ ] Verificar que `main` sigue intacta
- [ ] Crear rama `chore/fase-0` desde `develop`
- [ ] Añadir `gitleaks` (config + pre-commit o CI)
- [ ] Activar GitHub secret scanning y push protection
- [ ] Revisar permisos de Actions
- [ ] Documentar flujo de ramas en `CONTRIBUTING.md` `[CREAR]`

### 0.4 Harness RSC sobre Claude Code

- [ ] Autorizar instalación
- [ ] `npx @ericrisco/rsc@latest onboard` con target `claude` `[RSC]`
- [ ] Verificar `.claude/skills/`, `.claude/agents/`, `.claude/commands/` y `.claude/settings.json` `[RSC]`
- [ ] Confirmar que los hooks y guards están activos en Claude Code `[RSC]`
- [ ] Revisar el bloque de `AGENTS.md`/`CLAUDE.md` `[RSC]`
- [ ] Fusionar `AGENTS.md`/`CLAUDE.md` con la constitución y las reglas Angular `[ADAPTAR]`
- [ ] Crear `02-DOCS/wiki/sdd/config.yaml` `[RSC]`
- [ ] Configurar tiers de modelos sin fijar IDs en docs `[ADAPTAR]`
- [ ] Definir `models.enabled` (por defecto `false`) `[ADAPTAR]`
- [ ] Configurar MCPs de fase 1 en `.mcp.json` `[CREAR]`
- [ ] Probar `specify`/`plan` con una spec pequeña `[RSC]`
- [ ] Confirmar que `/ship` de Claude Code no colisiona con `/rsc-ship` `[RSC]`

### 0.5 Skills, agentes y comandos de dominio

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
- [ ] (Opcional) Alias `/change` y `/status` `[CREAR]`

## Fase 1 — Migración Angular

### 1.1 Bootstrap

- [ ] Crear proyecto Angular 22 en la raíz de `develop`
- [ ] TypeScript estricto; alias `@core`, `@shared`, `@features`, `@app`, `@environments`, `@styles`
- [ ] Instalar PrimeNG, NgRx Signals, `@ngx-translate/core`, Vitest, Playwright
- [ ] Configurar ESLint/Prettier
- [ ] Configurar Vitest y Playwright
- [ ] Crear `core/`, `shared/`, `features/`
- [ ] Crear `shared/styles` con tokens y preset de PrimeNG
- [ ] Mover la app antigua a `old/` y excluirla de lint/build `[ADAPTAR]`
- [ ] Configurar PWA
- [ ] Configurar GitHub Actions (lint, test, build)

### 1.2 Arquitectura y contratos

- [ ] Schemas base y helpers de tipos `[CREAR]`
- [ ] `injectFeatureList` adaptado `[ADAPTAR]`
- [ ] `injectFeatureForm` adaptado `[ADAPTAR]`
- [ ] Repositorios `CatalogRepository` y `UserDataRepository` `[CREAR]`
- [ ] `StorageService` con versión, cuota y errores `[CREAR]`
- [ ] Migración `boostermath.v1.*` → v2 `[CREAR]`
- [ ] `Clock` y utilidades de fecha `[CREAR]`
- [ ] Wrappers de `shared/ui` (campos, modal, filtros, estados) `[ADAPTAR]`
- [ ] Rutas estáticas por feature `[CREAR]`
- [ ] Guard/redirect de arranque `[CREAR]`

### 1.3 Dominio de precios

- [ ] `computeExtras` `[CREAR]`
- [ ] `pricePerPack` `[CREAR]`
- [ ] `verdict` (verde/ámbar/rojo) `[CREAR]`
- [ ] Regla de 0 sobres vs PVP `[CREAR]`
- [ ] Tests con casos límite (coma decimal, sin PVP, extras off) `[CREAR]`
- [ ] Spec `price-rule` aprobada `[RSC]`

### 1.4 Catálogo y productos

- [ ] Cargar `games.json`, `expansions.json` y expansiones `[CREAR]`
- [ ] Selector de juego y expansión `[CREAR]`
- [ ] Estado vacío de juego sin expansiones `[CREAR]`
- [ ] Persistir última expansión por juego `[CREAR]`
- [ ] Lista y tarjeta de producto `[CREAR]`
- [ ] Detalle de producto `[CREAR]`
- [ ] Ficha con veredicto, precio y extras `[CREAR]`
- [ ] Alta/edición de juego `[CREAR]`
- [ ] Alta/edición de expansión `[CREAR]`
- [ ] Restaurar expansión `[CREAR]`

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
- [ ] Fusión de datos semilla por `rev` `[CREAR]`
- [ ] Manejo de cuota/errores `[CREAR]`
- [ ] Tests de migración e import `[CREAR]`

### 1.12 Imágenes

- [ ] Prioridad subida > URL > asset > defecto `[CREAR]`
- [ ] Subida con validación de tipo/tamaño `[CREAR]`
- [ ] Cambiar/quitar imagen `[CREAR]`

### 1.13 i18n y accesibilidad

- [ ] `es.json` y `en.json` con paridad `[CREAR]`
- [ ] Cambio de idioma sin recargar `[CREAR]`
- [ ] Persistencia del idioma `[CREAR]`
- [ ] Revisión de teclado, foco, contraste y ARIA `[CREAR]`
- [ ] Anuncios de carga/error/confirmación `[CREAR]`
- [ ] Comando `/i18n-audit` en CI `[CREAR]`

### 1.14 SEO/GEO base

- [ ] Configurar prerender/SSG de rutas públicas `[CREAR]`
- [ ] `SeoService` con title, description, canonical, OG, Twitter, hreflang y noindex `[CREAR]`
- [ ] Rutas `/` y `/en/` con `hreflang` recíproco y `x-default` `[CREAR]`
- [ ] Rutas privadas con `noindex` y fuera del sitemap `[CREAR]`
- [ ] `sitemap.xml` generado desde rutas públicas `[CREAR]`
- [ ] `robots.txt` con `Sitemap:` y política de bots `[CREAR]`
- [ ] JSON-LD: `WebApplication`, `WebSite`, `Organization`, `BreadcrumbList`, `ItemList`, `Dataset` `[CREAR]`
- [ ] Sin `Product`, `Offer`, valoraciones inventadas ni `FAQPage` `[ADAPTAR]`
- [ ] Páginas de juego y expansión prerenderizadas desde el catálogo `[CREAR]`
- [ ] Presupuesto de Core Web Vitals y medición `[CREAR]`
- [ ] Comando `/seo-audit` en CI `[CREAR]`
- [ ] Verificar que el HTML inicial contiene H1 y contenido principal `[CREAR]`

### 1.15 PWA y entrega

- [ ] Manifest e iconos `[CREAR]`
- [ ] Service worker y estrategia de update `[CREAR]`
- [ ] Funcionamiento offline de datos cargados `[CREAR]`
- [ ] Botón instalar condicional `[CREAR]`
- [ ] Workflow de deploy a `gh-pages` `[CREAR]`
- [ ] Preview desde `develop` `[CREAR]`
- [ ] Verificación de paridad contra `old/` `[CREAR]`

### 1.16 Calidad y cierre

- [ ] Tests unitarios de dominio y stores `[CREAR]`
- [ ] E2E de flujos críticos `[CREAR]`
- [ ] Lint, build y tests en verde `[CREAR]`
- [ ] SEO técnico en verde (metadatos, canonical, JSON-LD, sitemap, robots, noindex) `[CREAR]`
- [ ] Revisión de seguridad `[RSC]`
- [ ] Revisión adversarial `[RSC]`
- [ ] Actualizar documentación y ADR `[ADAPTAR]`
- [ ] Aprobación de paridad `[CREAR]`
- [ ] Merge a `main` y corte `[CREAR]`

## Fase 2 — Backend y contenido (futuro)

- [ ] Decidir base de datos (ADR-019)
- [ ] Diseñar modelo y auth
- [ ] Implementar API
- [ ] Sustituir repositorios por API
- [ ] Sincronización y offline
- [ ] Migración de datos locales
- [ ] Tests y despliegue
- [ ] Contenido SEO editorial (guías, glosario, comparativas)
- [ ] Matriz de intención de búsqueda y enlaces internos
- [ ] Política de bots de entrenamiento (ADR-022)

## Transversal — Obsidian y documentación

- [ ] Mantener `02-DOCS` como fuente canónica
- [ ] Mantener este vault como espejo
- [ ] Sincronizar cambios desde `02-DOCS`
- [ ] Actualizar [Decisiones](decisions.md) por cada decisión
- [ ] Revisar `REVIEW.md` antes de cada entrega
- [ ] Revisar la constitución al cerrar cada fase
- [ ] Añadir lecciones aprendidas al final de cada fase

## No hacer todavía

- [ ] Instalar RSC o MCPs sin autorización.
- [ ] Instalar OpenCode o usar el proveedor `Claude Agent`.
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

1. `bootstrap` — proyecto, capas, estilos, CI.
2. `price-rule` — dominio de precios y tests.
3. `data-layer` — repositorios, storage, migración.
4. `catalog` — juegos, expansiones, productos.
5. `findings` — hallazgos e historial.
6. `marks` — favoritos, wishlist, obtenidos.
7. `search-filter-sort`.
8. `calendar-news`.
9. `tools`.
10. `import-export`.
11. `i18n-a11y`.
12. `seo-geo-base`.
13. `pwa-release`.
