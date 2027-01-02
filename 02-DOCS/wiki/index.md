# BoosterMath — Documentación canónica

Migración de BoosterMath a Angular 22 con paridad funcional, mejor UX y base técnica de SEO/GEO, sin backend en fase 1, usando SDD con RSC Harness sobre Claude Code.

## Producto

| Documento | Contenido |
| --- | --- |
| [Documentación](product/documentacion.md) | Alcance, requisitos EARS, stack, flujo y roadmap |
| [Arquitectura](product/arquitectura.md) | Capas, schemas, motores, rutas, UI y SEO |
| [App actual](product/app-actual.md) | Funciones actuales, JSON, localStorage y gaps de SEO |
| [SEO y GEO](product/seo-geo.md) | Estrategia de descubrimiento, JSON-LD, bots y checklist |
| [RSC Harness](product/rsc-harness.md) | Harness, modelos, Claude Code, MCPs y comandos |

## Harness

| Documento | Contenido |
| --- | --- |
| [Perfil](harness/user-profile.md) | Nivel técnico, tipo de proyecto y objetivo |
| [Plan aceptado](harness/installation-plan.md) | Componentes instalados y decisiones del harness |
| [Decisiones del harness](harness/decisions.md) | Registro de cambios del harness |
| [Comandos y skills](harness/comandos.md) | Referencia de comandos instalados y qué hace cada uno |
| [Flujo OpenCode + Claude Code](harness/flujo-opencode-claude.md) | Reparto de terminales, handoff y comandos `/documentar` y `/esquema` |
| [Estado al 2026-12-08](harness/estado-2026-12-08.md) | Cierre de `bootstrap`: decisiones, documentos, comprobaciones, riesgos y siguiente tarea |

## Código

| Documento | Contenido |
| --- | --- |
| [[00 - Guia de codigo]] | Guía de código del vault: una nota por unidad de `src/app`, dependencias, flujos y canvas. Se genera con `/esquema`, solo a petición del usuario. |

## SDD

| Documento | Contenido |
| --- | --- |
| [Constitución](sdd/constitution.md) | Reglas no negociables (aprobada 2026-12-07) |
| [Decisiones](sdd/decisions.md) | ADR aprobadas, propuestas y abiertas |
| [TO-DO](sdd/todo.md) | Plan por fases con tareas y dependencias |
| [Spec: bootstrap](sdd/specs/bootstrap.md) | Base de la nueva app: portada es/en y comprobaciones (aprobada) |
| [Plan: bootstrap](sdd/plans/bootstrap.md) | Diseño técnico de `bootstrap` (aprobado) |
| [Análisis: bootstrap](sdd/analysis/bootstrap.md) | Contraste de spec, plan y tareas (GATE: PASS) |
| [Progreso: bootstrap](sdd/progress/bootstrap.md) | Tareas, revisiones y evidencias (integrado) |
| [Verificación: bootstrap](sdd/verifications/bootstrap-2026-12-07.md) | Cierre de CA-01 a CA-20 (PASS) |
| [Spec: regla de precios](sdd/specs/price-rule.md) | Precio por sobre y veredicto (aprobada) |
| [Plan: regla de precios](sdd/plans/price-rule.md) | Diseño técnico y tareas (aprobado en piloto automático) |
| [Análisis: regla de precios](sdd/analysis/price-rule.md) | Contraste de spec, plan y tareas (GATE: PASS) |
| [Verificación: regla de precios](sdd/verifications/price-rule-2026-12-08.md) | Cierre de AC1 a AC11 (PASS) |
| [Progreso: regla de precios](sdd/progress/price-rule.md) | Integrado en `develop` (PR #9) |
| [Spec: guardado local](sdd/specs/storage.md) | Guardar los datos del usuario sin pérdidas (aprobada) |
| [Plan: guardado local](sdd/plans/storage.md) | Diseño técnico y tareas (aprobado en piloto automático) |
| [Progreso: guardado local](sdd/progress/storage.md) | Tareas completas e integrado en `develop` (PR #11) |
| [Verificación: guardado local](sdd/verifications/storage-2026-12-08.md) | Cierre de AC1 a AC13 (PASS) |
| [Análisis: guardado local](sdd/analysis/storage.md) | Contraste de spec, plan y tareas (GATE: PASS) |
| [Spec: catálogo y datos del usuario](sdd/specs/data-layer.md) | Catálogo, `productId` y migración (aprobada) |
| [Plan: catálogo y datos del usuario](sdd/plans/data-layer.md) | Diseño técnico y tareas (aprobado en piloto automático) |
| [Análisis: catálogo y datos del usuario](sdd/analysis/data-layer.md) | Contraste de spec, plan y tareas (GATE: PASS) |
| [Progreso: catálogo y datos del usuario](sdd/progress/data-layer.md) | Tareas completas, integrada en `develop` (PR #14) |
| [Verificación: catálogo y datos del usuario](sdd/verifications/data-layer-2026-12-08.md) | Cierre de AC1 a AC15 (PASS) |
| [Spec: consultar el catálogo](sdd/specs/catalog.md) | Juegos, expansiones, productos y veredicto (aprobada) |
| [Plan: consultar el catálogo](sdd/plans/catalog.md) | Diseño técnico y tareas (aprobado en piloto automático) |
| [Análisis: consultar el catálogo](sdd/analysis/catalog.md) | Contraste de spec, plan y tareas (GATE: PASS) |
| [Progreso: consultar el catálogo](sdd/progress/catalog.md) | Integrado en `develop` (PR #15) |
| [Verificación: consultar el catálogo](sdd/verifications/catalog-2026-12-08.md) | Cierre de AC1 a AC15 (PASS) |
| [Verificación 2: consultar el catálogo](sdd/verifications/catalog-2026-12-08-r2.md) | Arreglo a 360 px (PASS) |
| [Spec: skills del harness](sdd/specs/harness-skills.md) | Cambio de skills de Angular, Vitest y NgRx Signals (integrada) |
| [Revisión: skills del harness](sdd/reviews/harness-skills.md) | Tres revisores, sin bloqueos |
| [Progreso: skills del harness](sdd/progress/harness-skills.md) | Integrado en `develop` (PR #3) |
| [Spec: comandos propios](sdd/specs/comandos.md) | `/estado` y `/nueva-tarea` (integrada) |
| [Revisión: comandos propios](sdd/reviews/comandos.md) | Dos rondas de tres revisores, sin bloqueos |
| [Progreso: comandos propios](sdd/progress/comandos.md) | Integrado en `develop` (PR #4 y #10) |
| [Spec: reglas de código](sdd/specs/reglas-codigo.md) | Qué se comprueba y qué no (aprobada) |
| [Verificación: reglas de código](sdd/verifications/reglas-codigo-2026-12-08.md) | AC1 a AC6 (PASS) |
| [Progreso: reglas de código](sdd/progress/reglas-codigo.md) | Integrado en `develop` (PR #8) |
| [Spec: clases CSS con BEM](sdd/specs/css-bem.md) | BEM obligatorio en regla, revisión y `npm run check`; estilos transversales compartidos (aprobada) |
| [Plan: clases CSS con BEM](sdd/plans/css-bem.md) | Tokens, mixins, bloques globales y dos comprobadores |
| [Spec: crear y editar juegos y expansiones](sdd/specs/catalog-edit.md) | Alta, edición, borrado u ocultación y restauración, con imágenes (aprobada en piloto automático) |
| [Plan: crear y editar juegos y expansiones](sdd/plans/catalog-edit.md) | Acciones puras sobre la biblioteca, formularios con Signal Forms y siete tareas |
| [Análisis: crear y editar juegos y expansiones](sdd/analysis/catalog-edit.md) | Contraste de spec, plan y tareas (GATE: PASS) |
| [Progreso: crear y editar juegos y expansiones](sdd/progress/catalog-edit.md) | Implementación, verificación y revisión de cierre hechas; integrado en `develop` (PR #19) |
| [Verificación: crear y editar juegos y expansiones](sdd/verifications/catalog-edit-2026-12-09.md) | PASS el 2026-12-09: control completo y AC1–AC15 con evidencia |
| [Verificación r2: crear y editar juegos y expansiones](sdd/verifications/catalog-edit-2026-12-09-r2.md) | PASS tras las correcciones del cierre |
| [Revisión de cierre: crear y editar juegos y expansiones](sdd/reviews/catalog-edit.md) | APPROVE WITH NITS; 1 should-fix y 4 nits corregidos, 4 preguntas en la cola |
| [Spec: crear, editar y borrar productos](sdd/specs/product-edit.md) | Productos propios, edición y restauración de los del catálogo, foto y observaciones (aprobada en piloto automático) |
| [Plan: crear, editar y borrar productos](sdd/plans/product-edit.md) | Acciones puras sobre los datos de la expansión, formulario con extras por idioma y seis tareas |
| [Análisis: crear, editar y borrar productos](sdd/analysis/product-edit.md) | Contraste de spec, plan y tareas (GATE: PASS) |
| [Progreso: crear, editar y borrar productos](sdd/progress/product-edit.md) | Integrado en `develop` (PR #21) |
| [Verificación: crear, editar y borrar productos](sdd/verifications/product-edit-2026-12-09.md) | AC1 a AC14 (PASS) |
| [Revisión de cierre: crear, editar y borrar productos](sdd/reviews/product-edit.md) | APPROVE en la ronda 2; 12 hallazgos de la ronda 1 cerrados |
| [Verificación r2: crear, editar y borrar productos](sdd/verifications/product-edit-2026-12-09-r2.md) | PASS tras las correcciones del cierre |
| [Spec: hallazgos e historial de precios](sdd/specs/findings.md) | Ver, añadir, editar, borrar y marcar hallazgos por producto, con historial (aprobada en piloto automático) |
| [Plan: hallazgos e historial de precios](sdd/plans/findings.md) | Acciones puras sobre la lista mezclada con el catálogo, lista y formulario en la tarjeta, seis tareas |
| [Análisis: hallazgos e historial de precios](sdd/analysis/findings.md) | Contraste de spec, plan y tareas (GATE: PASS en la segunda pasada) |
| [Progreso: hallazgos e historial de precios](sdd/progress/findings.md) | Integrado en `develop` (PR #23) |
| [Spec: favoritos, wishlist y obtenidos](sdd/specs/marks.md) | Marcar productos y verlos en tres vistas privadas (aprobada en piloto automático) |
| [Plan: favoritos, wishlist y obtenidos](sdd/plans/marks.md) | Lógica pura de marcas, `product-panel` compartido por ficha y vistas, vistas en `catalog` |
| [Análisis: favoritos, wishlist y obtenidos](sdd/analysis/marks.md) | Contraste de spec, plan y tareas (GATE: PASS; 4 MEDIUM corregidos) |
| [Progreso: favoritos, wishlist y obtenidos](sdd/progress/marks.md) | Integrado en `develop` (PR #24) |
| [Spec: búsqueda, filtros y orden](sdd/specs/search-filter-sort.md) | Buscar, filtrar y ordenar en la ficha y las vistas de marcas (aprobada en piloto automático) |
| [Plan: búsqueda, filtros y orden](sdd/plans/search-filter-sort.md) | Lógica pura de filtro y orden en `core`, `filter-panel` en `shared/ui`, consulta por lista en `catalog`, filtros guardados por lista (ADR-050) |
| [Análisis: búsqueda, filtros y orden](sdd/analysis/search-filter-sort.md) | Contraste de spec, plan y tareas (GATE: PASS; 1 MEDIUM corregido) |
| [Progreso: búsqueda, filtros y orden](sdd/progress/search-filter-sort.md) | Implementación, verificación y revisión de cierre hechas; integrado en `develop` (PR #26) |
| [Spec: herramientas](sdd/specs/tools.md) | Calculadora libre y conversor a euros en un panel transversal, con tipos de cambio únicos (aprobada) |
| [Plan: herramientas](sdd/plans/tools.md) | Tipos únicos calculados en `CatalogStore`, panel con `@defer` en el armazón, seis pasos, una PR por paso (aprobado en piloto automático) |
| [Análisis: herramientas](sdd/analysis/tools.md) | Cruce previo a implementar: pasa, con cinco hallazgos medios y la entrega por preguntar |
| [Progreso: herramientas](sdd/progress/tools.md) | Integrado en `develop` (PR #36 a #41) |
| [Spec: idioma y accesibilidad](sdd/specs/i18n-a11y.md) | Foco, anuncios, formato por idioma y auditoría que faltan (aprobada en piloto automático) |
| [Plan: idioma y accesibilidad](sdd/plans/i18n-a11y.md) | Foco al título al cambiar de página, región de anuncios propia, porcentaje por idioma, comprobación de idiomas sobre plantillas y auditoría por pantalla; tres partes, cuatro PR (aprobado en piloto automático; ADR-061) |
| [Análisis: idioma y accesibilidad](sdd/analysis/i18n-a11y.md) | Contraste previo a implementar (GATE: PASS en la segunda pasada; 1 LOW abierto) |
| [Revisión manual: idioma y accesibilidad](sdd/verifications/i18n-a11y-manual.md) | Lista por pantalla y diálogo que rellena una persona (AC11); pendiente |
| [Verificación: idioma y accesibilidad](sdd/verifications/i18n-a11y-2026-12-14.md) | Cierre del 2026-12-14: FAIL solo por la revisión manual pendiente (AC11) |
| [Progreso: idioma y accesibilidad](sdd/progress/i18n-a11y.md) | Integrado en `develop` (PR #44 a #47); revisión manual AC11 pendiente de una persona |
| [Spec: SEO y GEO base](sdd/specs/seo-geo-base.md) | Descubrimiento, datos estructurados, páginas de ayuda, calculadora y legales (aprobada en piloto automático) |
| [Plan: SEO y GEO base](sdd/plans/seo-geo-base.md) | Fecha en el catálogo, lista generada y contrastada con lo publicado, páginas de texto desde los diccionarios, `/calculadora` con el código del panel y JSON-LD en `SeoService`; doce PR en cuatro tandas (borrador; ADR-062) |
| [Spec: exportar e importar](sdd/specs/import-export.md) | Copia de los datos en un archivo, importación validada y restablecer (aprobada; ADR-060) |
| [Plan: exportar e importar](sdd/plans/import-export.md) | Snapshot en memoria, funciones puras y un solo `saveAll`; validador único para archivos nuevos y antiguos; ocho pasos (aprobado en piloto automático; P6: opción A) |
| [Análisis: exportar e importar](sdd/analysis/import-export.md) | Contraste de constitución, spec, plan y tareas (GATE: PASS en la segunda pasada; 1 MEDIUM abierto) |
| [Verificación: exportar e importar](sdd/verifications/import-export.md) | Cierre del 2026-12-13: panel y ronda 2; fallos previos de Windows y límites conocidos |
| [Spec: copiar y mover producto](sdd/specs/product-copy-move.md) | Llevar un producto con sus datos a otra expansión (aprobada) |
| [Plan: copiar y mover producto](sdd/plans/product-copy-move.md) | Acción pura, una escritura conjunta de origen, destino y biblioteca (ADR-059), cuatro tareas |
| [Progreso: copiar y mover producto](sdd/progress/product-copy-move.md) | Integrado en `develop` (PR #42) |
| [Spec: calendario y noticias](sdd/specs/calendar-news.md) | Calendario mensual de lanzamientos y webs de noticias, con lo propio y lo oculto (aprobada) |
| [Spec: tema oscuro](sdd/specs/dark-theme.md) | Oscuro por defecto con opción de claro (aprobada en piloto automático) |
| [Plan: tema oscuro](sdd/plans/dark-theme.md) | Tokens con `light-dark()`, `color-scheme` en `<html>` puesto antes de pintar por un script en línea y `ThemeService` en `core/theme`; tres tareas (borrador; ADR-063) |
| [Progreso: tema oscuro](sdd/progress/dark-theme.md) | Integrado en `develop` (PR #63) |
| [Verificación: tema oscuro](sdd/verifications/dark-theme-2026-12-16.md) | AC1 a AC11 en verde y 10 capturas; FAIL solo por `check:secrets` sin ejecutar y el fallo previo del calendario en Windows |
| [Spec: revisión visual](sdd/specs/visual-review.md) | Identidad del logo y rediseño en cinco trozos, con boceto de tres direcciones (aprobada; dirección A · Sobre) |
| [Spec: revisión visual, trozo 2](sdd/specs/visual-review-header.md) | Cabecera y pie: barra superior, pestañas inferiores en móvil, panel «Más», pie en tres bloques (aprobada 2026-12-17; boceto dirección 2) |
| [Plan: revisión visual, trozo 2](sdd/plans/visual-review-header.md) | Cabecera y pie: armazón en `src/app/shell`, pestañas con un `<dialog>` modal o no modal, pie con acordeón en móvil y logo ligero derivado del original (borrador; ADR-065 propuesta) |
| [Plan: revisión visual, trozo 3](sdd/plans/visual-review-product.md) | Producto y veredicto: carta con dos caras e `inert`, giro en CSS, sello-fantasma, rejilla de 2 a 4 columnas, modal de hallazgos con edición en el sitio y X en todos los modales (implementado; ADR-066 aceptada) |
| [Spec: revisión visual, trozo 3](sdd/specs/visual-review-product.md) | Producto y veredicto: carta con dos caras, modal de hallazgos y X en todos los modales (aprobada, 2026-12-18) |
| [Spec: revisión visual, trozo 4](sdd/specs/visual-review-home.md) | Portada con selector de juegos y expansiones como sobres que se abren, y pantallas vacías; entregas 4a y 4b (aprobada, 2026-12-21) |
| [Spec: revisión visual, trozo 5a](sdd/specs/visual-review-forms.md) | Formularios y herramientas: secciones con barra fija, vista previa de la carta en producto, herramientas en tarjetas (aprobada, 2026-12-22) |
| [Plan: revisión visual, trozo 5a](sdd/plans/visual-review-forms.md) | Formularios y herramientas: `FormSection` y barra fija en `FormActions`, ventana ajustada al teclado con `visualViewport`, vista previa con `ProductItem` en modo estático, `ToolsRates` plegado y tres defectos; cuatro sesiones (aprobado, 2026-12-22; ADR-071 aceptada; con tareas T001–T031) |
| [Spec: revisión visual, trozo 5b](sdd/specs/visual-review-lists.md) | Calendario y noticias: formularios en la ventana de 5a, insignias por día, listas plegadas, filas con inicial y ocultar de icono (aprobada, 2026-12-22) |
| [Plan: revisión visual, trozo 5b](sdd/plans/visual-review-lists.md) | Calendario y noticias: `OwnHeading` y `OwnRow`, formularios en `FormModal`, insignia con los puntos de color, `CalendarDay` plegado con `<details>`; tres sesiones (aprobado, 2026-12-22; ADR-072 aceptada) |
| [Spec: revisión visual, trozo 5c](sdd/specs/visual-review-text.md) | Datos y páginas de texto: copia de seguridad y zona delicada, ancho de línea limitado e índice en preguntas y glosario (aprobada, 2026-12-22) |
| [Plan: revisión visual, trozo 5c](sdd/plans/visual-review-text.md) | Datos y páginas de texto: dos zonas en datos, ancho de lectura de 60ch, `PageIndex` con anclas del router y foco en el encabezado; dos sesiones (aprobado, 2026-12-23; ADR-073 aprobada) |
| [Spec: paquete inicial](sdd/specs/initial-bundle.md) | Inglés y migración antigua solo cuando hacen falta; aviso del presupuesto en 500 kB (aprobada, 2026-12-23) |
| [Plan: paquete inicial](sdd/plans/initial-bundle.md) | Idioma y diccionario en una sola señal, arranque que espera al inglés guardado, `LegacyMigrator` con `injectAsync`; tres sesiones (aprobado, 2026-12-23; ADR-074 aprobada) |
| [Spec: comprobaciones del paquete](sdd/specs/bundle-checks.md) | Presupuesto con error en 500 kB, módulos prohibidos en el paquete inicial e hidratación en CI (aprobada, 2026-12-23) |
| [Spec: CI en trozos](sdd/specs/ci-shard-playwright.md) | O6 y O7 en cuatro trozos paralelos con jobs finales de mismo nombre y Chromium en caché (aprobada, 2026-12-23) |
| [Plan: CI en trozos](sdd/plans/ci-shard-playwright.md) | Jobs finales con `if: always()`, caché por versión de Playwright y pruebas de la puerta en la PR |
| [Plan: revisión visual, trozo 4a](sdd/plans/visual-review-home.md) | Portada y pantallas vacías: juego elegido en el estado del historial, sobres `BoosterPack` con logo al acercarse en la rejilla global `.booster-list`, `EmptyState` en `shared/ui` y sobre en WebP; cuatro sesiones, 28 tareas (aprobado 2026-12-21, corregido tras analyze; ADR-067 aceptada) |
| [Plan: revisión visual, trozo 4b](sdd/plans/visual-review-open.md) | Apertura del sobre: `<dialog>` con entrada propia en el historial, corte por deslizamiento, clic o Enter, reparto de cartas avisado en memoria y ajuste «Sin animaciones» (`boostermath.v2.motion`); cuatro sesiones con tareas (aprobado el 2026-12-21; corregido tras analyze: cierre con desplazamiento y foco comprobados en Chromium; Q4 del paquete inicial abierta; ADR-070 aceptada) |
| [Progreso: revisión visual, trozo 3](sdd/progress/visual-review-product.md) | Sesiones S-A a S-D2 hechas, medidas de rendimiento, `check` completo y aplazados (cierre en curso) |
| [Plan: revisión visual](sdd/plans/visual-review.md) | Trozo 1: paleta A en los tokens, Barlow Condensed autoalojada, `app-icon` con dibujos Lucide y veredicto como sello (aprobado; ADR-064 aprobada) |
| [Progreso: revisión visual](sdd/progress/visual-review.md) | Trozo 1 integrado en `develop` (PR #66) |
| [Verificación: revisión visual](sdd/verifications/visual-review-2026-12-17.md) | Cierre T007: NO APTO (`check:secrets` no ejecutado en Windows; 2 e2e rojos por texto del sello, luego ajustados) |
| [Verificación: revisión visual, ronda 2](sdd/verifications/visual-review-ronda2-2026-12-17.md) | Ronda 2 de cierre: hallazgos confirmados como arreglados; límite sin mutación real |
| [Plan: calendario y noticias](sdd/plans/calendar-news.md) | Lógica pura en `core`, `features/calendar` y `features/news`, tres tareas (ADR-053) |
| [Progreso: calendario y noticias](sdd/progress/calendar-news.md) | Implementación, verificación y revisión de cierre hechas; integrada en `develop` (PR #31) |
| [Verificación: clases CSS con BEM](sdd/verifications/css-bem-2026-12-09.md) | AC1 a AC11 (PASS) |
| [Verificación: favoritos, wishlist y obtenidos](sdd/verifications/marks-2026-12-10.md) | AC1 a AC21 (PASS) |
| [Verificación: búsqueda, filtros y orden](sdd/verifications/search-filter-sort-2026-12-10.md) | AC1 a AC23 (FAIL: falta una prueba de AC16b) |
| [Verificación: búsqueda, filtros y orden, segunda pasada](sdd/verifications/search-filter-sort-2026-12-10-r2.md) | AC1 a AC23 (PASS sobre `c231468`), capturas finales y CLS |
| [Verificación: búsqueda, filtros y orden, tercera pasada](sdd/verifications/search-filter-sort-2026-12-10-r3.md) | Puerta automática en verde; FAIL en AC15b (L132, L133), aceptado por el usuario para la PR |
| [Verificación: calendario y noticias](sdd/verifications/calendar-news-2026-12-10.md) | AC1 a AC20 (PASS sobre `aa8fe10`) |
| [Verificación: Angular al día](sdd/verifications/angular-22-2026-12-10.md) | PASS; sin mirar Firefox, Safari ni a ojo |
| [Verificación: calendario y noticias, merge de develop](sdd/verifications/calendar-news-2026-12-11.md) | PASS; sin pasada visual |
| [Verificación: herramientas](sdd/verifications/tools-2026-12-12.md) | Cierre en local; superada por la de CI |
| [Verificación: herramientas, CI](sdd/verifications/tools-2026-12-12-r2.md) | PASS; sin pasada visual |
| [Verificación: copiar y mover un producto](sdd/verifications/product-copy-move.md) | T004; en local falla un E2E anterior y falta `check:secrets` |
| [Revisión de cierre: búsqueda, filtros y orden](sdd/reviews/search-filter-sort.md) | Tres rondas, 12 hallazgos (L122 a L133); L132 y L133 abiertos y aparcados por el usuario |
| [Revisión de cierre: SEO y GEO base](sdd/reviews/seo-geo-base.md) | Sin bloqueos; siete correcciones y tres puntos aceptados |
| [Verificación: SEO y GEO base](sdd/verifications/seo-geo-base-2026-12-14.md) | AC1 a AC22 en verde; faltan los validadores públicos |
| [Verificación: SEO y GEO base, segunda pasada](sdd/verifications/seo-geo-base-2026-12-14-r2.md) | Validador público con 0 errores; feature cerrada |
| [Progreso: clases CSS con BEM](sdd/progress/css-bem.md) | Integrado en `develop` (PR #18) |
| [Sin sincronización de RSC](ftd/sin-knowledge-sync.md) | `/nueva-tarea` compara solo con `develop` |
| [Documentar antes de la PR](ftd/orden-documentar.md) | Una sola PR por tarea y riesgo frente a `develop` |
| [Ahorro de tokens en el flujo](ftd/token-savings.md) | Sesiones cortas, modelo por fase, skills y MCP mínimos |
| [Progreso: ahorro de tokens en el flujo](sdd/progress/token-savings.md) | Integrado en `develop` (PR #22) |
| [Progreso: orden-documentar](sdd/progress/orden-documentar.md) | Documentar antes de la PR (integrado en `develop`, PR #13) |
| [Límites del catálogo](ftd/catalog-limits.md) | Error al salir del campo, Ideal ≤ Máximo y expansión de juego desconocido |
| [Progreso: límites del catálogo](sdd/progress/catalog-limits.md) | Integrado en `develop` (PR #16) |
| [Reglas de código](ftd/reglas-codigo.md) | Comprobaciones para que se cumpla Arquitectura §10 |
| [RSC 4.2.4](ftd/rsc-4.2.4.md) | Actualización de RSC 4.2.3 a 4.2.4 y regla para actualizar |
| [Progreso: RSC 4.2.4](sdd/progress/rsc-4.2.4.md) | Integrado en `develop` (PR #17) |
| [Spec: RSC 5.1.0](sdd/specs/rsc-5.1.0.md) | Actualización de RSC 4.2.8 a 5.1.0 y retirada automática de `angular` |
| [Progreso: RSC 5.1.0](sdd/progress/rsc-5.1.0.md) | Integrado en `develop` (PR #77) |
| [Progreso: RSC 5.1.6](sdd/progress/rsc-5.1.6.md) | Actualización de RSC 5.1.0 a 5.1.6, integrada en `develop` (PR #89) |
| [Progreso: RSC 5.1.8](sdd/progress/rsc-5.1.8.md) | Actualización de RSC 5.1.6 a 5.1.8, lista para integrar |
| [Spec: revisión del arnés](sdd/specs/harness-revision.md) | Corrección de trazabilidad y coste, y reversión de #84-#86 (aprobada) |
| [Progreso: revisión del arnés](sdd/progress/harness-revision.md) | Integrado en `develop` (PR #88) |
| [Modelos y fases sin pasos manuales](ftd/auto-modelos.md) | Coordinador en Sonnet, subagente `architect` en Opus, piloto automático y compactación automática |
| [Progreso: modelos y fases sin pasos manuales](sdd/progress/auto-modelos.md) | Integrado en `develop` (PR #25) |
| [Progreso: coste fijo por petición y reglas de los agentes](sdd/progress/harness-tokens.md) | Integrado en `develop` (PR #27); medición y pendientes |
| [Progreso: Angular al día](sdd/progress/angular-22.md) | Integrado en `develop` (PR #29) |
| [Progreso: lista de tareas al día](sdd/progress/todo-al-dia.md) | Puesta al día de `todo.md`; solo documentos; integrada en `develop` (PR #32) |
| [Progreso: revisión de código](sdd/progress/revision-codigo.md) | Integrado en `develop` (PR #34) |
| [Cobertura: revisión de código](sdd/progress/revision-codigo-cobertura.md) | Cobertura medida de `src/app` (68,91 % de líneas) por fichero |
| [Duplicados: revisión de código](sdd/progress/revision-codigo-duplicados.md) | Auditoría de código repetido (24 hallazgos) y qué se descartó |
| [E2E del calendario en Windows](ftd/calendar-e2e-locale.md) | Idioma del navegador con `--lang` para el campo fecha |
| [Progreso — Comprobaciones versionadas del paquete inicial](sdd/progress/bundle-checks.md) | Medidas de T001 y estado de la sesión 1 de bundle-checks. |
| [Progreso — E2E del calendario en Windows](sdd/progress/calendar-e2e-locale.md) | Registro del arreglo del E2E del calendario para fijar el idioma del navegador en Windows. |
| [import-export — progreso](sdd/progress/import-export.md) | Integrado en `develop` (PR #43) |
| [Progreso — Adelgazar el paquete inicial](sdd/progress/initial-bundle.md) | Estado de la feature initial-bundle — sesión S-A (migración bajo demanda). |
| [Progreso — MCPs de fase 1 y skills](sdd/progress/mcps.md) | Progreso — MCPs de fase 1 y skills |
| [Análisis — Copiar y mover un producto](sdd/progress/product-copy-move-analyze.md) | Cruce de constitución, spec, plan, tareas y ADR-059/038/040 antes de implementar. |
| [Progreso — seo-geo-base](sdd/progress/seo-geo-base.md) | Estado de las tareas de SEO y GEO base. |
| [Verificación: revisión visual 2](sdd/verifications/visual-review-2-2026-12-30.md) | Cierre con reservas: un e2e de INP sensible a la carga y `check:perf` en `/tools` |
| [Progreso — Revisión visual 2](sdd/progress/visual-review-2.md) | Correcciones visuales pedidas una a una por el usuario en la rama visual-review-2. |
| [FTD: aviso al guardar extras y lentitud en favoritos](ftd/extras-y-favoritos.md) | Extras avisan si falla el guardado; causa de la lentitud de filtro y búsqueda en `/favorites` medida. |
| [Progreso: extras y favoritos](sdd/progress/extras-y-favoritos.md) | Aviso de guardado de extras hecho; la lentitud de `/favorites` se deja como está; integrado en `develop` (PR #91). |
| [Progreso — Revisión visual, trozo 5a (formularios y herramientas)](sdd/progress/visual-review-forms.md) | Estado de la feature visual-review-forms, entrega 5a — sesiones S-A (piezas compartidas), S-B (formularios y vista previa), S-C (herramientas) y S-D (cierre). |
| [Progreso — Revisión visual, trozo 2 (cabecera y pie)](sdd/progress/visual-review-header.md) | Estado de la feature visual-review-header — spec y plan aprobados, tareas escritas y corregidas tras analyze, sin código. |
| [Progreso — Revisión visual, trozo 4a (portada y pantallas vacías)](sdd/progress/visual-review-home.md) | Estado de la feature visual-review-home, entrega 4a — sesiones S-A a S-D hechas; pendiente la revisión de cierre. |
| [Progreso — Revisión visual, trozo 5b (calendario y noticias)](sdd/progress/visual-review-lists.md) | Estado de la feature visual-review-lists, entrega 5b — sesiones S-A (piezas y noticias), S-B (calendario) y S-C (cierre). |
| [Progreso — Revisión visual, trozo 4b (apertura del sobre)](sdd/progress/visual-review-open.md) | Estado de la feature visual-review-open, entrega 4b — sesiones S-A (base), S-B (apertura), S-C (reparto y e2e) y S-D (pruebas, capturas y cierre). |
| [Progreso — Revisión visual, trozo 5c (datos y páginas de texto)](sdd/progress/visual-review-text.md) | Estado de la feature visual-review-text, entrega 5c — sesión S-A (páginas de texto). |
| [Informe final: adelgazar el paquete inicial (2026-12-23)](sdd/verifications/initial-bundle-2026-12-23.md) | Informe final: adelgazar el paquete inicial (2026-12-23) |
| [Analyze (ronda 1) — initial-bundle](sdd/verifications/initial-bundle-analyze-2026-12-23.md) | Lectura cruzada de spec, plan y tareas de initial-bundle contra la constitución y el código real. Veredicto BLOCKED por cuatro hallazgos altos de done-checks y de... |
| [Medición del paquete inicial (2026-12-23)](sdd/verifications/initial-bundle-medicion-2026-12-23.md) | Medición del paquete inicial (2026-12-23) |
| [Analyze — Revisión visual, trozo 1 (identidad)](sdd/verifications/visual-review-analyze-2026-12-17.md) | Cruce de constitución, spec, plan, tareas, progreso y ADR-064 de visual-review antes de implementar; veredicto bloqueado por 1 crítico y 3 altos, todos corregibles en... |
| [Analyze del delta — visual-review, trozo 1](sdd/verifications/visual-review-analyze-delta-2026-12-17.md) | Segunda pasada de analyze sobre el plan reagrupado en tres sesiones de developer. Integridad del plan, cobertura de AC1-AC12, contradicciones, done-checks y tamaño de... |
| [Analyze — Revisión visual, trozo 5a (formularios y herramientas)](sdd/verifications/visual-review-forms-analyze-2026-12-22.md) | Cruce de constitución, spec (5a-1 a 5a-17), plan y tareas T001-T031 de visual-review-forms con el código real y pruebas en Chromium; ronda 1 BLOCKED (1 alto), ronda 2... |
| [Cierre T021 — visual-review-header (trozo 2) — 2026-12-17](sdd/verifications/visual-review-header-2026-12-17.md) | Cierre T021 — visual-review-header (trozo 2) — 2026-12-17 |
| [Analyze — Revisión visual, trozo 2 (cabecera y pie)](sdd/verifications/visual-review-header-analyze-2026-12-17.md) | Cruce de constitución, spec, plan, tareas, progreso y ADR-065 de visual-review-header antes de implementar; veredicto bloqueado por 5 altos, todos corregibles en... |
| [Revisión final, ronda 1 — visual-review-header (corrección, seguridad y pruebas)](sdd/verifications/visual-review-header-review-2026-12-17.md) | Un solo revisor con las tres lentes sobre el trozo 2 (cabecera y pie). Hallazgos con línea, escenario y gravedad. |
| [visual-review-header: ronda 2 del cierre (2026-12-17)](sdd/verifications/visual-review-header-ronda2-2026-12-17.md) | visual-review-header: ronda 2 del cierre (2026-12-17) |
| [Análisis previo — visual-review-home, entrega 4a](sdd/verifications/visual-review-home-analyze-2026-12-21.md) | Cruce de constitución, spec, plan, tareas y ADR-067 antes de implementar. GATE BLOCKED. |
| [Analyze — Revisión visual, trozo 5b (calendario y noticias)](sdd/verifications/visual-review-lists-analyze-2026-12-22.md) | Cruce de constitución, spec (5b-1 a 5b-15), plan y tareas T001-T025 de visual-review-lists con el código real, el prototipo del plan y pruebas en Chromium; BLOCKED... |
| [Analyze — visual-review-open (entrega 4b)](sdd/verifications/visual-review-open-analyze-2026-12-21.md) | Cruce de constitución, spec 4b, plan, tareas, ADR-070 y código de 4a, con las suposiciones de riesgo probadas en Chromium. |
| [Panel de cierre visual-review, trozo 1, ronda 1 - lente de corrección](sdd/verifications/visual-review-panel-correctness.md) | Hallazgos de la lente de corrección sobre el trozo 1 de visual-review (2026-12-17). |
| [visual-review trozo 1, panel ronda 1, lente seguridad y privacidad](sdd/verifications/visual-review-panel-security.md) | visual-review trozo 1, panel ronda 1, lente seguridad y privacidad |
| [Panel de cierre, ronda 1: pruebas como evidencia (visual-review, trozo 1)](sdd/verifications/visual-review-panel-tests.md) | Panel de cierre, ronda 1: pruebas como evidencia (visual-review, trozo 1) |
| [Analyze — Revisión visual, trozo 3 (producto y veredicto)](sdd/verifications/visual-review-product-analyze-2026-12-18.md) | Cruce de constitución, spec, plan y tareas T001-T040 de visual-review-product antes de implementar; veredicto apto tras las correcciones del mismo día (4 altos y 8... |
| [Analyze — visual-review-text (5c)](sdd/verifications/visual-review-text-analyze-2026-12-23.md) | Lectura cruzada de constitución, spec 5c-1..11, plan y tareas T001–T019 con ADR-073 y el código real; comprobaciones en Chromium sobre el prototipo del plan. |
| [Spec — Revisión de código de la migración](sdd/specs/revision-codigo.md) | Revisión pedida por la persona sobre el código ya hecho: estructura por temas, sin código repetido, tests donde hay lógica propia y arquitectura escrita como el código. |
| [Spec — PWA y entrega](sdd/specs/pwa-release.md) | Instalar, usar sin conexión, actualizar y publicar la nueva app |
| [Spec — colecciones de expansiones](sdd/specs/coleccion-expansiones.md) | Agrupar expansiones por colección con logo (aprobada) |
| [Spec: flujo a producción](sdd/specs/flujo-produccion.md) | Features a `develop`, publicación al integrar en `main` y primer corte (aprobada) |
| [Plan: flujo a producción](sdd/plans/flujo-produccion.md) | Un solo flujo `Publish`, dos PR y primer corte sin caída (ADR-094 aprobada) |
| [Progreso: flujo a producción](sdd/progress/flujo-produccion.md) | T001 y T002 con arreglos; verificación PASS con límites y revisión de cierre hecha; integrada (PR #103) |
| [Verificación: flujo a producción](sdd/verifications/flujo-produccion-2027-01-01.md) | PASS con límites: `check` y trazabilidad en 0; AC2 y AC6 parciales; no autoriza el corte |
| [Progreso: quitar etiqueta](sdd/progress/quitar-etiqueta.md) | Paso 4 del primer corte: `Publish` solo con push a `main`, sin disparador por etiqueta `v*`; lista para integrar, sin PR |
| [Spec: rendimiento en móvil](sdd/specs/perf-movil.md) | `check:perf` en verde: `/tools`, «Más», logo de la ficha y pruebas que miden (aprobada) |
| [Plan: rendimiento en móvil](sdd/plans/perf-movil.md) | `/tools` ya pintada, medida comprimida y logo incrustado (ADR-095); cuatro tareas |
| [Análisis: rendimiento en móvil](sdd/analysis/perf-movil.md) | Contraste de constitución, spec, plan, tareas y ADR (GATE bloqueado al principio por 1 HIGH; resuelto en las tareas del plan) |
| [Verificación: rendimiento en móvil](sdd/verifications/perf-movil-2027-01-02.md) | Cierre de AC1 a AC7, tres pasadas de `check:perf` (PASS) |
| [Paridad: lista de comprobación](product/paridad.md) | F1 a F25 frente a la app antigua; D1 y D3 añadidos, D2 (PayPal) renunciado; prueba de datos reales hecha; aprobada el 2027-01-02 |
| [Progreso: rendimiento en móvil](sdd/progress/perf-movil.md) | T001 a T004 hechas, verificación PASS y panel de cierre sin bloqueos; integrada (PR #104) |
| [Plan — colecciones de expansiones](sdd/plans/coleccion-expansiones.md) | Colecciones en `games.json` y en la biblioteca (versión 2), conversión de «serie», sobres en secciones y selectores agrupados; ocho trozos (aprobado en piloto automático; ADR-092 aceptada) |
| [Plan — PWA y entrega](sdd/plans/pwa-release.md) | Service worker oficial, datos frescos, botón Instalar y publicación manual, en cinco entregas (aprobado; ADR-088 y ADR-089 aprobadas) |
| [Análisis: PWA y entrega](sdd/analysis/pwa-release.md) | Contraste de constitución, spec, plan, tareas y ADR (GATE: PASS en la segunda pasada) |
| [Verificación: PWA y entrega](sdd/verifications/pwa-release-2026-12-30.md) | AC1 a AC15 en verde; FAIL solo por `check:perf`, pendiente de decisión |
| [Verificación: PWA y entrega, segunda pasada](sdd/verifications/pwa-release-2026-12-31.md) | El CLS de `/tools` era previo; FAIL por el INP con service worker |
| [Verificación: PWA y entrega, tercera pasada](sdd/verifications/pwa-release-2026-12-31-r2.md) | INP del producto nuevo: coste previo de la ventana, abierta ya tras pintar el clic |
| [Progreso: PWA y entrega](sdd/progress/pwa-release.md) | T001 a T005 hechas, T006 verificada (PASS con observación); lista para integrar en `develop` |
| [Plan — Comprobaciones versionadas del paquete inicial](sdd/plans/bundle-checks.md) | Pasar a O3, a un test unitario y a un job nuevo de CI las comprobaciones de peso, de módulos y de hidratación que hoy son scripts sueltos. |
| [P1 - Arreglos del arnes](ftd/harness-p1-fixes.md) | P1 - Arreglos del arnes |
| [P2 - Trazabilidad AC-test](ftd/harness-p2-trazabilidad.md) | P2 - Trazabilidad AC-test |
| [P6 - Telemetria de coste por tarea](ftd/harness-p6-coste.md) | P6 - Telemetria de coste por tarea |
| [Revisión de las mejoras de arnés P1-P6](ftd/harness-revision.md) | Revisión de las mejoras de arnés P1-P6 |
| [FTD: actualizar catálogo y calendario](ftd/actualizar-catalogo.md) | Revisión de todos los productos y del calendario hasta 2027; 6 identificadores y 2 campos nuevos (ADR-091, propuesta) |
| [Progreso: actualizar catálogo y calendario](sdd/progress/actualizar-catalogo.md) | Integrado en `develop` (PR #93): 253 productos, 274 entradas de calendario y `npm run check` en verde; ADR-091 pendiente de aprobar |
| [FTD: completar el catálogo](ftd/completar-catalogo.md) | Ficha para cada producto del calendario; 4 expansiones y 1 colección nuevas (ADR-093) |
| [Progreso: completar el catálogo](sdd/progress/completar-catalogo.md) | Integrada (PR #99): 278 productos, 14 expansiones y copia v17 convertida |
| [Verificación: completar el catálogo](sdd/verifications/completar-catalogo-2027-01-01.md) | PASS: `npm run check` en 0; importación de la copia v17 solo simulada |
| [FTD: fotos pendientes del catálogo](ftd/fotos-catalogo.md) | 7 fotos nuevas en cinco expansiones y retirada de sus marcas `noPhoto`; quedan 12 productos sin foto |
| [Progreso: fotos pendientes del catálogo](sdd/progress/fotos-catalogo.md) | Integrado en `develop` (PR #94): 7 fotos añadidas y 7 marcas `noPhoto` retiradas; duda abierta del pack de Costco |
| [FTD: foto de First Partners Serie 1](ftd/foto-first-partners.md) | La foto de la serie 1 muestra solo la caja de la serie 1; las series 2 y 3 ya mostraban solo la suya |
| [FTD: recorrido inestable de los 200 ms](ftd/inp-inestable.md) | La medida de filtrar y buscar con todo marcado pasa a `check:perf`, manual; la CI ya no la vigila |
| [Progreso: recorrido inestable de los 200 ms](sdd/progress/inp-inestable.md) | Lista para integrar: caso de INP movido a `e2e/list-filters.perf.spec.ts` (proyecto `perf`); la CI ya no lo ejecuta |
| [Progreso: foto de First Partners Serie 1](sdd/progress/foto-first-partners.md) | Lista para integrar: foto de la serie 1 sustituida; `npm run check` en verde según el FTD |
| [Progreso: colecciones de expansiones](sdd/progress/coleccion-expansiones.md) | Lista para integrar: T001–T009; panel de cierre sin bloqueantes y correcciones en `bf72185` |
| [FTD: logo del sobre de Productos especiales](ftd/logo-productos-especiales.md) | Emblema propio en español e inglés, lata apilable renombrada y Mega Sky Streak integrada en Megaevolución |
| [Progreso: logo del sobre de Productos especiales](sdd/progress/logo-productos-especiales.md) | Integrada (PR #101): logo en español e inglés, lata apilable renombrada y 13 expansiones |
| [Progreso: huecos de paridad](sdd/progress/huecos-paridad.md) | D1 y D3 hechos, con e2e; D2 renunciado; revisión y `npm run check` completos; integrada (PR #106) |

## Estado

- Constitución aprobada.
- ADR-018 y ADR-020 aprobadas; ADR-024 a ADR-087 registran el alcance y el diseño de las features de la fase 1, el papel de OpenCode, la URL única por página, los componentes propios de `catalog`, la pirámide de tests, BEM, la regla de trabajar con la última versión estable de Angular (ADR-051), la división de `core/data` por tema (ADR-055) y el control del código repetido con `jscpd` (ADR-056).
- Claude Code es el harness oficial; OpenCode se usa solo como terminal auxiliar de documentación, revisión y git, no para implementar.
- Estrategia SEO/GEO definida y base publicada en `develop` (PR #48 a #62).
- Revisión visual 1 (PR #66 a #74) integrada; revisión visual 2 y PWA y entrega (`pwa-release`) listas para integrar. `pwa-release` cerró con veredicto PASS con una observación; `check:perf` queda en verde con `perf-movil` (PR #104). Pendiente de la fase 1: aprobación de paridad y corte.
- FTD `actualizar-catalogo`: revisión de los productos de las diez expansiones y del calendario (253 productos, 274 entradas), con `npm run check` en verde; ADR-091 propuesta y pendiente de aprobar; integrado en `develop` (PR #93).
- FTD `fotos-catalogo`: 7 fotos nuevas en productos de cinco expansiones y sus marcas `noPhoto` retiradas; quedan 12 productos sin foto (9 de Flowing Fists, fuera del alcance, y 3 más); `npm run check` en verde según el FTD; integrado en `develop` (PR #94).
- FTD `foto-first-partners`: la foto de la serie 1 de First Partners sustituida por una que muestra solo la caja de la serie 1; las series 2 y 3 ya mostraban solo la suya; `npm run check` en verde según el FTD; integrado en `develop` (PR #95).
- FTD `inp-inestable`: el recorrido de INP de filtrar y buscar con todo marcado pasa a `e2e/list-filters.perf.spec.ts` (proyecto `perf`, manual con `npm run check:perf`); el proyecto `e2e` ya no lo ejecuta, así que la CI deja de vigilar el límite de 200 ms en esas vistas; comprobaciones en verde según el FTD; lista para integrar.
- `coleccion-expansiones`: expansiones agrupadas por colección, con colecciones propias (ADR-092); `npm run check` en verde y panel de cierre sin bloqueantes (correcciones en `bf72185`); lista para integrar.
- FTD `completar-catalogo`: 25 productos nuevos para el calendario, 4 expansiones (`productos-especiales`, `mega-sky-streak`, `mega-parade` y `ex-star`), la colección «ex★» y la copia v17 convertida; `npm run check` en verde según el FTD; ADR-093 aceptada; integrada (PR #99).
- FTD `logo-productos-especiales`: emblema propio del sobre de «Productos especiales» en español e inglés, lata apilable renombrada a «Latas apilables Mega Evolución» y `mega-sky-streak` integrada en «Megaevolución» (13 expansiones, 278 productos; ADR-093 enmendada); `npm run check` completo en 0; integrada (PR #101).
- `flujo-produccion`: `Publish` publica al integrar en `main` y por etiqueta `v*` solo hasta el paso 4 del primer corte; las PR a `main` pasan las mismas comprobaciones que las de `develop`; ADR-094 aprobada y constitución 1.7; verificación PASS con límites y revisión de cierre hecha, integrada (PR #103); no autoriza el primer corte.
- `huecos-paridad` (FTD): D1, control en la página de expansión para quitar o poner los extras de todos sus productos; D3, redirección de `/#<expansión>` y `/index.html#<expansión>` a la página de la expansión; D2 (PayPal) renunciado; `npm run check` completo en 0 (1892 unitarios, 1071 e2e, 722 a11y y 53 de hidratación) y revisión de nivel 1 sin fallos de comportamiento; lista para integrar en `develop`.
- `quitar-etiqueta`: paso 4 del primer corte; `Publish` solo se dispara con push a `main`, se retira el disparador por etiqueta `v*` y el paso `Require develop`; `CONTRIBUTING.md`, `todo.md` y las pruebas del flujo actualizados; lista para integrar en `develop`, sin PR; pendiente de confirmar la ejecución de `npm run check`.
- `perf-movil`: `check:perf` en verde en tres pasadas seguidas (15/15, sin reintentos ni tiempos agotados); `/tools` se sirve ya pintada (ADR-095) y sin indexar, el servidor de pruebas comprime como el alojamiento, el logo de cada expansión se incrusta tras compilar y «Más» no se cierra al cargar; `npm run check` en 0 y trazabilidad en 0; verificación PASS y panel de cierre sin bloqueos; integrada (PR #104).
- RSC Harness 5.1.8 instalado: 48 skills (43 de RSC y 5 externas), 7 agentes (los 6 instalados más el subagente `architect`) y hooks activos.
- Plan aceptado: software complejo, ramas + PR, emoji desactivado.
- `AGENTS.md` y `CLAUDE.md` creados en la raíz.
- Spec, plan y análisis de `bootstrap` aprobados.
- Integrado en `develop`: `bootstrap` (PR #1), `harness-skills` (PR #3), `comandos` (PR #4), `mcps` (PR #7), `reglas-codigo` (PR #8), `price-rule` (PR #9), `sin-knowledge-sync` (PR #10), `storage` (PR #11), `orden-documentar` (PR #13), `data-layer` (PR #14), `catalog` (PR #15) y las PR #16 a #32 (`catalog-limits`, `rsc-4.2.4`, `css-bem`, `catalog-edit`, `product-edit`, `token-savings`, `findings`, `marks`, `auto-modelos`, `search-filter-sort`, `harness-tokens`, `angular-22`, `calendar-news` y `todo-al-dia`); también las PR #36 (`tools`, T001, merge `853a3cf`), #37 (`tools`, T002, merge `29fa0ca`), #38 (`tools`, T003, merge `559890a`) y #39 (`tools`, T004, merge `04b1d5e`).
- `storage` implementada, verificada (AC1–AC13 PASS) e integrada.
- `data-layer` implementada y verificada (AC1–AC15 PASS) e integrada en `develop` (PR #14).
- `catalog` implementada y verificada (AC1–AC15 PASS) e integrada en `develop` (PR #15).
- FTD `orden-documentar`: documentar antes de la PR y riesgo frente a `origin/develop`; integrado en `develop` (PR #13).
- FTD `catalog-limits`: error de límite al salir del campo, Ideal ≤ Máximo y expansión de juego desconocido; integrado en `develop` (PR #16).
- FTD `rsc-4.2.4`: actualización de RSC 4.2.3 a 4.2.4, regla de actualización en `AGENTS.md` y `rsc-harness.md` §5.1, y tronco `origin/develop` versionado; integrado en `develop` (PR #17).
- `css-bem`: BEM aplicado a las clases de `src/`, lo transversal en tokens, `_variables.scss`, `_mixins.scss` y bloques globales; `stylelint` + `tools/check-bem.mjs` en `check:style`; verificación AC1–AC11 PASS; integrado en `develop` (PR #18).
- `catalog-edit`: crear, editar, borrar u ocultar juegos y expansiones con imágenes, restaurar expansiones del catálogo y cambiar de juego las propias; verificación AC1–AC15 PASS (r2), revisión de cierre APPROVE WITH NITS con correcciones; `@angular/forms` como única dependencia nueva (ADR-039); integrado en `develop` (PR #19).
- `product-edit`: productos propios, edición y restauración de los del catálogo, foto y observaciones; verificación AC1–AC14 PASS y revisión de cierre con correcciones; integrado en `develop` (PR #21).
- FTD `token-savings`: ahorro de tokens del flujo (sesiones cortas, modelo por fase, skills y MCP mínimos, avisos de `/clear` y RSC protegido con `/actualizar-rsc`); integrado en `develop` (PR #22).
- `findings`: hallazgos con historial de precios, añadir, editar, borrar y marcar; verificación y revisión de cierre registradas; integrado en `develop` (PR #23).
- `marks`: favoritos, wishlist y obtenidos en la tarjeta y en tres vistas privadas (`/favorites`, `/wishlist`, `/obtained`) dentro de `features/catalog`, con `product-panel` y `ProductRows` compartidos por ficha y vistas; verificación AC1–AC21 PASS y revisión de cierre aprobada con correcciones; integrado en `develop` (PR #24).
- FTD `auto-modelos`: coordinador siempre en Sonnet, subagente `architect` en Opus para `specify`/`clarify`/`plan`/`tasks`/`analyze`, piloto automático (rama, commit, push y PR contra `develop`; el merge lo hace la persona) y compactación automática en sustitución del hook `context-guard`; `npm run check` en verde; integrado en `develop` (PR #25). Queda validar `architect` y la compactación en una sesión nueva.
- `search-filter-sort`: búsqueda, filtros y orden en la ficha de expansión y en Favoritos, Wishlist y Obtenidos; 16 commits sobre `431380d`; puerta automática de `verify` r3 en verde, AC15b en FAIL por L132 y L133 aceptado por el usuario; integrado en `develop` (PR #26), con L132 y L133 aparcados en la revisión de cierre.
- `harness-tokens`: constitución 1.5 (lectura por artículo, una fase por subagente, una sesión por rama, el coordinador no ejecuta `npm`), `models.enabled: true`, `architect` en Sonnet salvo `plan`, `check:fast` con tipos y build, `REVIEW.md` de 484 tokens, 11 skills `anthropic-skills` apagadas y `context7` retirado; `npm run check:fast` en verde (646 tests); integrado en `develop` (PR #27, merge `5eb79d1`).
- `calendar-news`: calendario mensual de lanzamientos y webs de noticias, con lo propio y lo oculto; verificación AC1–AC20 PASS sobre `aa8fe10`, panel de tres refutadores sin hallazgos y segunda ronda con un verificador; `npm run check` en verde (720 unitarios, 234 recorridos y 57 de accesibilidad); con `develop` (`e5d6905`) ya traído; integrada en `develop` (PR #31).
- `angular-22`: regla de la última versión estable de Angular (ADR-051, arquitectura §10.12, `REVIEW.md`), `@Service()` en los servicios, `strictUnclaimedEventNames` y `strictUnknownElements` activadas, `injectAsync` medido y descartado, `@defer` con precarga en los formularios de edición y fundido entre páginas con `withViewTransitions`; verificación PASS (sin mirar Firefox, Safari ni a ojo). Integrado en `develop` (PR #29, merge `bd23215`).
- FTD `todo-al-dia`: puesta al día de `sdd/todo.md` contra specs, PR integradas y código; notas de lo que sigue abierto en 1.0, 1.2, 1.11, 1.13 y 1.14, y `product-copy-move` en el orden; solo documentos, sin ejecutar pruebas. Integrado en `develop` (PR #32).
- `revision-codigo`: rama local `feature/revision-codigo` sin push ni PR. Incluye la auditoría de cobertura y de duplicados, `core/data` por tema (ADR-055), la comprobación de ids del catálogo (O10), la de código repetido (O11, ADR-056), la regla de no perder datos al actualizar y el borrado de `.scss` vacíos, `shared/ui` por temas y la arquitectura alineada con el código. `npm run check` completo en verde (11 pasos, 829 tests); lista para integrar.
- `tools`: en curso, una PR por paso. T001 (núcleo de tipos en `core/data/rates`, `parsePrice(text, decimals)`, `formatRate`, `UserDataRepository.rates` y `PVP_CURRENCIES`) implementada, revisada y documentada; integrada en `develop` (PR #36, merge `853a3cf`). T002 (tipos únicos en toda la app: `viewExpansions`, `viewExpansion(…, rates)`, `CatalogStore.rates`/`ratesNote`/`view`) implementada, revisada y documentada; integrada en `develop` (PR #37, merge `29fa0ca`). T003 (etiqueta de veredicto común `shared/ui/status-tag` y claves `common.verdict.*`) implementada, revisada (un revisor, 0 hallazgos) y documentada; integrada en `develop` (PR #38, merge `559890a`). T004 (lógica pura de la calculadora y el conversor en `features/tools`: `tools.types.ts` y `tools-editor.ts`) implementada, revisada (un revisor, 1 fallo corregido y confirmado por un verificador) y documentada; integrada en `develop` (PR #39, merge `04b1d5e`). T005 (panel de calculadora y conversor en `features/tools/tools-panel`, botón «Herramientas» en la cabecera y `core/utils/kept-text`) implementada, revisada (un revisor, apto, sin blocker ni should-fix) y documentada en `feature/tools-5`, lista para integrar; con dos pendientes menores anotados para la PR 6. T006-T007 pendientes.

## Orden de lectura para el agente

1. El artículo del área que se va a tocar: alcance y stack (`sdd/constitution.md`), arquitectura y código (`product/arquitectura.md`, §9–§12 para el código), producto (`product/documentacion.md` y `product/app-actual.md`) o SEO (`product/seo-geo.md`).
2. De `sdd/decisions.md`, el índice y el ADR que aplique.
3. `sdd/specs/` y `sdd/plans/` de la feature en curso.

La lista completa se lee solo cuando el cambio afecta al alcance, a la arquitectura o a una decisión (constitución, art. 10.6).
