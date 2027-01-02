---
tags:
  - boostermath
  - todo
  - plan
estado: activo
actualizado: 2027-01-01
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

> Revisado el 2026-12-11: no han hecho falta hasta ahora; son opcionales.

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
- [x] Accesibilidad, previo: el foco acaba en `body` tras crear o borrar un juego o una expansión desde un diálogo — resuelto en `i18n-a11y` (PR #44); `e2e/focus.spec.ts` AC1 y AC2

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
- [x] Configurar GitHub Actions (nueve comprobaciones O1–O9; hoy doce, O1–O12, con O6 y O7 en cuatro trozos: PR #78 y #80)

### 1.2 Arquitectura y contratos

- [ ] Schemas base y helpers de tipos `[CREAR]` — hay esquemas sueltos (por ejemplo `PRODUCT_FILTER_SCHEMA`), sin base común; pendiente de decidir
- [ ] `injectFeatureList` adaptado `[ADAPTAR]` — no existe; las pantallas se hicieron sin él; pendiente de decidir si se descarta
- [ ] `injectFeatureForm` adaptado `[ADAPTAR]` — no existe; los formularios se hicieron sin él; pendiente de decidir si se descarta
- [x] Repositorios `CatalogRepository` y `UserDataRepository` `[CREAR]`
- [x] `StorageService` con versión, cuota y errores `[CREAR]`
- [x] Migración `boostermath.v1.*` → v2 `[CREAR]`
- [ ] `Clock` y utilidades de fecha `[CREAR]` — utilidades hechas (`core/utils/day.ts`, `month.ts`); `Clock` no existe
- [x] Wrappers de `shared/ui` (campos, modal, filtros, estados) `[ADAPTAR]`
- [x] Rutas estáticas por feature `[CREAR]` — `app.routes.ts` y `app.routes.server.ts`
- [ ] Guard/redirect de arranque `[CREAR]` — `catalogGuard` espera al arranque; no hay redirección; pendiente de decidir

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
- [x] Detalle de producto `[CREAR]` — desplegable en la tarjeta (`catalog`); foto y observaciones en `product-edit` (PR #21)
- [x] Ficha con veredicto, precio y extras `[CREAR]` — `catalog`, AC3–AC8
- [x] Alta/edición de juego `[CREAR]` — `catalog-edit` (PR #19)
- [x] Alta/edición de expansión `[CREAR]` — `catalog-edit` (PR #19)
- [x] Restaurar expansión `[CREAR]` — `catalog-edit` (PR #19)
- [x] Alta, edición y borrado de producto `[CREAR]` — `product-edit` (PR #21); borrar solo los propios (ADR-038, ADR-040)
- [x] Copiar y mover producto a otra expansión `[CREAR]` — `product-copy-move` (PR #42; ADR-038)

### 1.5 Extras

> Hecho en `catalog` (PR #15).

- [x] Listar extras `[CREAR]`
- [x] Activar/desactivar cómputo por producto `[CREAR]`
- [x] Reflejar en cálculo e interfaz `[CREAR]`

### 1.6 Hallazgos

> Hecho en `findings` (PR #23).

- [x] Lista ordenada por disponibilidad y precio `[CREAR]`
- [x] Alta de hallazgo (producto existente/nuevo) `[CREAR]`
- [x] Edición y borrado `[CREAR]`
- [x] Validación de enlace `[CREAR]`
- [x] Historial de precios (máx. 10) `[CREAR]`
- [x] Marcar disponible/no disponible `[CREAR]`
- [x] Observaciones `[CREAR]`

### 1.7 Marcas y vistas globales

> Hecho en `marks` (PR #24).

- [x] Favoritos `[CREAR]`
- [x] Wishlist `[CREAR]`
- [x] Obtenidos agrupados por colección `[CREAR]`
- [x] Desmarcar desde cualquier vista `[CREAR]`
- [x] Cruce entre expansiones `[CREAR]`

### 1.8 Búsqueda, filtros y orden

> Hecho en `search-filter-sort` (PR #26).

- [x] Buscador `[CREAR]`
- [x] Filtros por estado, idioma, extras y disponibilidad `[CREAR]`
- [x] Orden por precio, €/sobre, nombre, fecha y prioridad `[CREAR]`
- [x] Combinación y contador `[CREAR]`
- [x] Limpiar filtros y estado vacío `[CREAR]`
- [x] Persistir filtros/vista `[CREAR]`

### 1.9 Calendario y noticias

> Hecho en `calendar-news` (PR #31). Falta mirar a ojo las dos páginas con el fundido entre pantallas.

- [x] Calendario mensual `[CREAR]`
- [x] Entradas del catálogo y del usuario `[CREAR]`
- [x] Añadir/ocultar entradas `[CREAR]`
- [x] Noticias del catálogo `[CREAR]`
- [x] Añadir/ocultar noticias `[CREAR]`
- [x] Apertura segura en pestaña nueva `[CREAR]`

### 1.9 bis Revisión de código (`revision-codigo`)

> Pedida el 2026-12-11. Va antes de `tools`. La persona revisa el código y pide arreglos o explicaciones; el alcance se va fijando con sus peticiones.

- [x] Color `purple` en el agente `architect` (cambio ya hecho, sin commit)
- [x] Arreglos y explicaciones que pidió la persona tras su revisión (commits y `progress/revision-codigo.md`)
- [x] Revisión de cierre (refutadores); lista para integrar en `develop`

### 1.10 Herramientas

> Integrada en `develop`, una PR por paso (T001 a T007, PR #36 a #41); `/calculadora` se publicó después, en `seo-geo-base` (ADR-058). Detalle en [progreso](progress/tools.md).

- [x] Calculadora libre `[CREAR]` — `tools` (PR #39 y #40); página `/calculadora` en `seo-geo-base`
- [x] Conversor CNY/JPY/KRW/TWD/HKD → EUR `[CREAR]` — `tools` (PR #39 y #40)
- [x] Persistencia de tipos de cambio `[CREAR]` — `core/data/rates` (PR #36) y panel (PR #41)

### 1.11 Datos

- [x] Exportar expansión `[CREAR]` — `import-export`
- [x] Exportar todo `[CREAR]` — `import-export`
- [x] Importar con validación y confirmación `[CREAR]` — `import-export`; combina en vez de reemplazar (ADR-060)
- [x] Reset de expansión `[CREAR]` — `import-export`; también restablecer todas
- [x] Fusión de datos semilla por `rev` `[CREAR]`
- [x] Manejo de cuota/errores `[CREAR]` — errores al guardar controlados y avisados
- [x] Tests de migración e import `[CREAR]` — importar y sus recorridos E2E en `import-export`

### 1.12 Imágenes

- [x] Prioridad subida > URL > asset > defecto `[CREAR]`
- [x] Subida con validación de tipo/tamaño `[CREAR]` — `catalog-edit` (PR #19) y `product-edit` (PR #21)
- [x] Cambiar/quitar imagen `[CREAR]`

### 1.13 i18n y accesibilidad

> `bootstrap` cubre el mínimo: diccionarios es/en, cambio de idioma con persistencia y comprobaciones automáticas. Los anuncios y la auditoría completa se hicieron en `i18n-a11y` (PR #44 a #47).

- [x] `es.json` y `en.json` con paridad
- [x] Cambio de idioma sin recargar
- [x] Persistencia del idioma
- [x] Revisión de teclado, foco, contraste y ARIA — automática y manual (T019)
- [x] Anuncios de carga/error/confirmación — `i18n-a11y` (PR #46); `e2e/announce.spec.ts`
- [ ] Comando `/i18n-audit` en CI — el comando no existe; la comprobación de idiomas corre en CI como `check:i18n` (O5)

### 1.14 SEO/GEO base

> `bootstrap` entrega los metadatos mínimos de `/`. JSON-LD, sitemap, robots, rutas de catálogo y CWV se hicieron en `seo-geo-base` (ADR-025; PR #48 a #62).

- [x] Configurar prerender/SSG de rutas públicas — portada, juegos y expansiones; marcas, calendario y noticias se pintan en el navegador
- [x] `SeoService` con title, description, canonical, OG, Twitter y noindex — `core/seo/seo.service.ts` (`seo-geo-base`)
- [x] Una sola URL para ambos idiomas, sin `hreflang` (ADR-029)
- [x] Rutas privadas con `noindex` y fuera del sitemap — `tools/check-site.mjs` lo comprueba en `check:meta` (PR #49)
- [x] `sitemap.xml` generado desde rutas públicas — `tools/write-sitemap.mjs` (PR #49)
- [x] `robots.txt` con `Sitemap:` y política de bots — `public/robots.txt` (PR #49; ADR-022)
- [x] JSON-LD: `WebApplication`, `WebSite`, `Organization`, `BreadcrumbList`, `ItemList`, `Dataset` — `core/seo/structured-data.ts` (PR #59)
- [x] Sin `Product`, `Offer`, valoraciones inventadas ni `FAQPage` `[ADAPTAR]` — lo vigila `tools/check-site.mjs` (PR #59)
- [x] Páginas de juego y expansión prerenderizadas desde el catálogo
- [x] Presupuesto de Core Web Vitals y medición — `e2e/performance.perf.spec.ts` (`check:perf`, límites de LCP, CLS e INP; PR #60); no corre en CI
- [ ] Comando `/seo-audit` en CI — el comando no existe; las comprobaciones de SEO corren en CI como `check:meta` (O8)
- [x] Verificar que el HTML inicial contiene H1 y contenido principal
- [x] Comprobaciones versionadas del paquete inicial (`tools/check-bundle.mjs`, presupuesto con error a 500 kB, hidratación O12) `[CREAR]` — `bundle-checks` (PR #76)

### 1.14 bis Aspecto visual

> Para más adelante, a petición del usuario (2026-12-08).

- [x] Tema oscuro por defecto `[CREAR]`
- [x] Revisar los estilos finales en conjunto y sacar de ahí una o varias tareas de mejora visual `[CREAR]` — `visual-review`, trozos 1 a 5 (PR #66 a #74)
- [ ] Pendiente del usuario: conseguir el logo y la llama en vectorial o más grandes que 395 × 512 (`visual-review` avanza con el actual)

### 1.14 ter Agrupar `catalog` por tema

> Pedida el 2026-12-21. Se hace cuando la PR de `visual-review-product` esté integrada en `develop`, en `refactor/catalog-folders`. Sin cambios de comportamiento.

- [x] Agrupar `features/catalog` en `games/`, `expansions/`, `products/`, `findings/`, `marks/` y `shared/`; comprobar antes quién importa cada fichero; `npm run check` y actualizar arquitectura §2 `[ADAPTAR]`
- [x] Desde entonces, todo lo nuevo se agrupa por tema (arquitectura §2) `[ADAPTAR]`

### 1.14 quater Optimizar peso antes de la versión final

> Pedida el 2026-12-21, al subir el aviso del paquete inicial de 500 a 505 kB en la entrega 4b. Va antes de dar la app por terminada.

- [x] Medir el paquete inicial y recortar código para volver a 500 kB o menos `[ADAPTAR]`: de 504,56 a 467,72 kB sin comprimir (inglés y migración antigua bajo demanda, ADR-074); aviso de `angular.json` bajado de 505 a 500 kB. Informe en `verifications/initial-bundle-2026-12-23.md` (PR #75). Imágenes a WebP: queda aparte.

### 1.14 quinquies Revisión visual 2 (`visual-review-2`)

> Pedida el 2026-12-23. Va antes de `pwa-release`, en `feature/visual-review-2`. Correcciones pequeñas, sobre todo de estilos, una a una en pair programming; la revisión del harness se hace una sola vez al final.

- [x] Aplicar las correcciones que vaya pidiendo el usuario `[ADAPTAR]` — detalle en [progreso](progress/visual-review-2.md); ADR-076 a ADR-087
- [x] Fotos de producto 4:3 y logos de expansión en dos idiomas `[CREAR]` — ADR-079
- [x] Cierre: revisores, `npm run check`, documentación y PR contra `develop` `[RSC]`
- [ ] Pendiente del usuario: PVP que faltan (las cartas sin PVP se ven en gris) `[CREAR]`
- [ ] Pendiente de confirmar: códigos europeos de Flowing Fists y 30 aniversario `[ADAPTAR]`
- [ ] Pendiente del usuario: decidir si «Sin animaciones» vuelve a detener los anillos (ADR-077) `[ADAPTAR]`
- [ ] Pendiente del usuario: decidir si la calculadora vuelve a tener una página pública indexable (ADR-076) `[ADAPTAR]`

### 1.15 PWA y entrega

- [ ] Manifest e iconos `[CREAR]`
- [ ] Service worker y estrategia de update `[CREAR]`
- [ ] Funcionamiento offline de datos cargados `[CREAR]`
- [ ] Botón instalar condicional `[CREAR]`
- [ ] Workflow de deploy a `gh-pages` `[CREAR]`
- Preview desde `develop`: fuera de alcance ([spec](specs/flujo-produccion.md))
- [ ] Verificación de paridad contra `old/` `[CREAR]`

### 1.16 Calidad y cierre

> Estado de `bootstrap`: lint, build, unitarios, E2E, a11y automática, metadatos y secretos en verde; revisión adversarial hecha. Cierre T021 verificado e integrado en `develop` (PR #1).

- [x] Tests unitarios de dominio y stores
- [x] E2E de flujos críticos — catálogo, hallazgos, marcas, filtros, calendario y noticias
- [x] Lint, build y tests en verde
- [x] SEO técnico en verde (metadatos, canonical, JSON-LD, sitemap, robots, noindex) — `seo-geo-base` (PR #48 a #62); `check:meta` en CI (O8)
- [x] Revisión de seguridad `[RSC]`
- [x] CI en cuatro trozos para O6 y O7, con resumen y caché de Chromium `[ADAPTAR]` — PR #78
- [x] La prueba de hidratación (O12) no depende de webs de terceros `[ADAPTAR]` — PR #80
- [x] Revisión adversarial `[RSC]`
- [x] Actualizar documentación y ADR `[ADAPTAR]`
- [x] Poner en verde `check:perf` (móvil), que ya fallaba antes de `pwa-release` (5 de 12): LCP de una expansión y de `/tools`, CLS de `/tools` (0,524; con service worker a veces 0,908), toque en un producto y logos en móvil pequeño ([verificación](verifications/pwa-release-2026-12-30.md)) `[ADAPTAR]`. Integrada en `develop` (PR #104) ([verificación](verifications/perf-movil-2027-01-02.md)). Requisito previo del primer corte; va en la feature `perf-movil` ([spec](specs/flujo-produccion.md))
- [x] Aprobación de paridad (2027-01-02) — la paridad funcional empieza en las specs de producto. Requisito previo del primer corte, junto con `check:perf` en verde. Lista de comprobación: [paridad](../product/paridad.md)
- [ ] Primer corte, con los pasos de [CONTRIBUTING.md](../../../CONTRIBUTING.md#primer-corte) (ADR-094). Pasos 1 a 3 hechos: `gh-pages` creada, Pages la sirve y web comprobada por el usuario (2027-01-02). Paso 4, retirada del disparador por etiqueta, en `feature/quitar-etiqueta`. Faltan los pasos 5 y 6

### 1.17 Completar el catálogo (`completar-catalogo`)

> Pedida el 2027-01-01. Integrada en `develop` (PR #99). Detalle en [progreso](progress/completar-catalogo.md); ADR-093.

- [x] Ficha para cada producto del calendario: 25 productos nuevos, 4 expansiones y la colección «ex★» `[CREAR]`
- [x] Copia v17 de la app antigua convertida al formato de importación nuevo, en `resources/nav_backups/` `[CREAR]`
- [ ] Probar en el navegador la importación de `boostermath-kz-v17-nueva-app.json` `[ADAPTAR]`
- [ ] Fotos que faltan en 15 fichas `[CREAR]`
- [ ] Confirmar fechas y precios de 2027 `[ADAPTAR]`
- [x] Logo del sobre de «Productos especiales»: emblema propio en español e inglés (`logo-productos-especiales`) `[CREAR]`
- [x] Mega Sky Streak (China) integrada en «Megaevolución»: quedan 13 expansiones (`logo-productos-especiales`)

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
- [x] Política de bots de entrenamiento (ADR-022) — `public/robots.txt` bloquea `GPTBot`, `ClaudeBot`, `CCBot` y `Google-Extended`

## Transversal — Obsidian y documentación

- [x] Mantener `02-DOCS` como fuente canónica
- [x] Mantener este vault como espejo
- [x] Sincronizar cambios desde `02-DOCS`
- [x] Actualizar [Decisiones](decisions.md) por cada decisión
- [x] Actualizar RSC a 5.1.0 y retirar `angular` de forma automática `[RSC]` — PR #77
- [ ] Revisar `REVIEW.md` antes de cada entrega
- [ ] Revisar la constitución al cerrar cada fase
- [ ] Añadir lecciones aprendidas al final de cada fase

## No hacer todavía

- [ ] Instalar RSC o MCPs sin autorización.
- [ ] Usar OpenCode como harness, para implementar o para ejecutar comandos RSC.
- [ ] Activar trabajo remoto.
- [ ] Integrar en `main` antes del paso 6 del primer corte.
- [ ] Elegir base de datos.
- [ ] Implementar funciones fuera del inventario o de una spec aprobada.
- [ ] Añadir dependencias sin justificar.
- [ ] Publicar `old/`.
- [ ] Escribir contenido SEO editorial antes de la paridad.
- [ ] Revisión de deuda técnica constante.
- [ ] Revisión de código muerto.

## Orden recomendado de las primeras specs

> `angular-22` (§1.0) está integrada. Del 1 al 17 están integradas en `develop`; `visual-review-2` está lista para integrar y la siguiente es `pwa-release`.

1. `bootstrap` — proyecto, capas, estilos, CI.
2. `price-rule` — dominio de precios y tests.
3. `data-layer` — repositorios y migración; `storage` se hizo aparte (ADR-032).
4. `catalog` — consultar juegos, expansiones y productos, y calcular; después, `catalog-edit` para juegos y expansiones y `product-edit` para productos, fotos y observaciones (ADR-034, ADR-038).
5. `css-bem` — nombrar las clases de todo el proyecto con BEM (`bloque__elemento--modificador`) y añadirlo a las reglas de código. Fuente: <https://en.bem.info/methodology/naming-convention/>.
6. `findings` — hallazgos e historial.
7. `marks` — favoritos, wishlist, obtenidos.
8. `search-filter-sort`.
9. `calendar-news`.
10. `revision-codigo` — la persona revisa el código hecho hasta ahora; se arreglan o explican las cosas que pida, sin alcance fijo de antemano.
11. `tools`.
12. `product-copy-move` — copiar y mover un producto a otra expansión (ADR-038).
13. `import-export`.
14. `i18n-a11y`.
15. `seo-geo-base`.
16. `dark-theme` — tema oscuro por defecto.
17. `visual-review` — revisión visual final y sus tareas de mejora.
18. `visual-review-2` — correcciones pequeñas de estilo antes de publicar.
19. `pwa-release`.
