---
tags:
  - boostermath
  - constitucion
  - sdd
estado: aprobada
requiere_aprobacion: false
aprobada: 2026-12-07
actualizado: 2027-01-01
---

# Constitución del proyecto — BoosterMath

> [!success] Constitución aprobada
> Aprobada el 2026-12-07. Es la **ley del proyecto**: el agente SDD no debe implementar nada que la contradiga. Cualquier cambio requiere una decisión registrada en [Decisiones](decisions.md).
>
> La copia canónica vive en el repo: `02-DOCS/wiki/sdd/constitution.md`. Este documento es el espejo en el vault.

## Artículo 1 — Propósito

BoosterMath ayuda a decidir si un producto TCG está caro o barato calculando su **precio real por sobre** y mostrando hallazgos de tiendas. La app debe ser rápida, clara, instalable y usable sin conexión para los datos ya cargados.

## Artículo 2 — Alcance

- **Fase 1 (en curso):** paridad funcional de la app actual + mejoras de UX, sin backend. Catálogo en JSON y datos de usuario en el navegador.
- **Fase 2 (futura):** backend/base de datos, autenticación y sincronización. **La tecnología no está decidida.**
- La base de datos **no** se elige en fase 1.
- No se implementan funcionalidades que no estén en el inventario o en una spec aprobada.

## Artículo 3 — Stack

1. Angular 22 con standalone components, signals y Signal Forms.
2. TypeScript estricto. Prohibido `any`; usar `unknown` + narrowing.
3. Componentes propios sobre HTML nativo, con tema basado en tokens (ADR-034).
4. NgRx Signals (`signalStore`) para estado.
5. Vitest para unitarios y Playwright para e2e.
6. `@ngx-translate/core` con **español e inglés**.
7. SCSS por componente + tokens compartidos.
8. PWA con service worker de Angular o equivalente.
9. Prerender/SSG para las rutas públicas (ver Artículo 13).

## Artículo 4 — Arquitectura

1. Capas `core/`, `shared/`, `features/<feature>/`.
2. `core` no importa `features`; ninguna feature importa otra feature.
3. Los formularios y filtros se declaran con `FORM_SCHEMA` / `FILTER_SCHEMA` y sus tipos se derivan de ellos.
4. La lógica de precio vive en funciones puras de `core/domain/pricing`, no en componentes ni plantillas.
5. Las lecturas de datos pasan por repositorios y stores; los componentes no llaman a `HttpClient`.
6. Los repositorios separan catálogo (servidor/JSON) y datos de usuario (localStorage).
7. Los componentes reutilizables viven en `shared/ui`; una feature no duplica uno que ya exista. La repetición de código se comprueba automáticamente con `npm run check:dup` (ADR-056).
8. Rutas estáticas con lazy loading; sin menús dinámicos ni microfrontends.
9. El SEO y los datos estructurados viven en `core/seo/`; no se dispersan por componentes.

## Artículo 5 — Datos

1. El catálogo es de solo lectura para el usuario y se versiona con `rev`.
2. Los datos del usuario nunca se borran sin confirmación explícita.
3. La persistencia lleva versión y migraciones; se migra desde `boostermath.v1.*` sin pérdida.
4. Export/import valida el formato antes de reemplazar datos.
5. Cada producto tiene un `productId` estable; el nombre no es clave.
6. Las imágenes subidas se tratan como datos del usuario; las URLs solo `http`/`https`.
7. Un fallo de almacenamiento (cuota, bloqueo) se informa y no rompe la app.
8. Los datos personales del usuario no se publican ni se incluyen en el HTML prerenderizado.

## Artículo 6 — UX y accesibilidad

1. La interfaz está en español, con traducción completa a inglés.
2. Todo control es accesible por teclado y tiene nombre accesible.
3. Contraste y foco visibles; el color del veredicto nunca es la única señal (texto + color).
4. Responsive de móvil a escritorio.
5. Los estados de carga, vacío y error son explícitos.
6. Las acciones destructivas piden confirmación.
7. El veredicto y el precio por sobre son visibles sin abrir detalles.

## Artículo 7 — Testing

1. Toda función de precio tiene tests unitarios con casos límite.
2. Los tests unitarios cubren solo lógica pura y datos: precios, migración, almacenamiento, validaciones y stores. No se testea lo que ya garantiza Angular (enlaces de plantilla, que un componente se pinta, inyección), ni se repite la misma aserción en varios niveles (ADR-042).
3. Cada feature nueva tiene un recorrido e2e de su camino principal y su comprobación de accesibilidad. Las pantallas se cubren ahí. Un test de componente solo se escribe si el componente tiene lógica propia que el e2e no alcanza.
4. Los tests existentes no se borran en bloque. Se recortan cuando se toca su archivo.
5. Los flujos clave tienen e2e: calcular precio, añadir hallazgo, marcar favorito/wishlist/obtenido, exportar/importar.
6. `npm run lint`, `npm run build` y `npm test` deben pasar antes de un PR.
7. Un bug se corrige con un test que falla antes y pasa después.
8. Las rutas públicas tienen una comprobación de metadatos, canonical y JSON-LD.

## Artículo 8 — Seguridad

1. Prohibido `innerHTML` con datos del usuario.
2. Enlaces externos validados (`http`/`https`) y con `rel="noopener noreferrer"`.
3. Secretos fuera del repo; `.env` y claves en `.gitignore`.
4. `gitleaks` + secret scanning de GitHub en CI.
5. Dependencias revisadas; sin paquetes abandonados sin justificación.
6. Los datos personales no salen del navegador en fase 1.
7. El prerender no debe incluir datos locales ni contenido privado.

## Artículo 9 — Git y entrega

1. `develop` es la rama de integración y prueba; `main` es producción. Integrar en `main` publica la web. Hasta el primer corte, `main` conserva la web antigua.
2. La app antigua se conserva en `old/` dentro de `develop` como referencia. `old/` queda **fuera de la build**, no se publica y no se incluye en lint ni tests.
3. Commits pequeños con mensaje en el formato acordado.
4. Despliegue a GitHub Pages mediante Actions a `gh-pages`.
5. `main` solo cambia mediante una PR desde `develop`, que integra el usuario. La primera exige paridad verificada y aprobada.

## Artículo 10 — Documentación y SDD

1. La fuente principal es el repo, en `02-DOCS/`; el vault de Obsidian es espejo secundario.
2. Antes de implementar: `specify` → `clarify` → `plan` → `tasks` → `analyze`.
3. No se implementa sin spec aprobada y plan con criterios de aceptación.
4. Toda decisión relevante se registra en `02-DOCS/wiki/sdd/decisions.md` y en [Decisiones](decisions.md).
5. Los artefactos SDD viven en `02-DOCS/wiki/sdd/` con la estructura de RSC.
6. El agente lee el artículo de `02-DOCS/wiki/` que corresponde a su área antes de trabajar en ella. La lista completa de documentos se lee solo cuando el cambio afecta al alcance, a la arquitectura o a una decisión. De `decisions.md` se lee el índice y el ADR que aplique, no el archivo entero.

## Artículo 11 — Harness y modelos

1. Se usa **RSC Harness sobre Claude Code** (target `claude`) como única vía de implementación y de hooks.
2. OpenCode se usa solo como terminal auxiliar de documentación, revisión y git; no implementa ni ejecuta fases RSC (ADR-028).
3. La política de modelos vive en `02-DOCS/wiki/sdd/config.yaml` (`models.phases`), que es la única fuente: `plan` y `debug` en `heavy`; el resto en `balanced`; `ship`, `worktrees` y `sdd-init` en `light`. La revisión de cierre en tier 2 la hacen los tres refutadores en `balanced`, una sola vez.
4. `models.enabled` está activo. Cambiar la tabla exige una decisión registrada; la constitución no la duplica.
5. Claude de pago se usa con la suscripción Claude Pro/Max directamente en Claude Code, con `claude auth login` y Claude Code >= 2.1.248.
6. El trabajo remoto no es requisito de fase 1 y queda fuera de alcance.
7. Los MCPs permitidos se documentan en [RSC Harness](../product/rsc-harness.md).
8. Una sola sesión principal por rama. Si hay otra sesión en la carpeta, se trabaja en un worktree. Cada fase SDD va en su propio subagente, con contexto limpio: no se encadenan `specify`, `plan` y `analyze` en el mismo contexto.
9. El coordinador no ejecuta `npm`, `npx`, `ng` ni `playwright`: cada tarea se implementa y se verifica en un subagente. Dentro de la tarea se usa `npm run check:fast`; `npm run check` completo se ejecuta una vez, al cerrar la rama.

## Artículo 12 — SEO, GEO y descubrimiento

1. Las rutas públicas se sirven **prerenderizadas**; el contenido principal no depende de JavaScript.
2. Cada ruta pública tiene `title`, `description`, canonical y Open Graph.
3. Cada página tiene una sola URL para ambos idiomas, prerenderizada en español. El inglés se elige en el navegador y no se indexa (ADR-029).
4. Se genera `sitemap.xml` y se mantiene `robots.txt` intencional.
5. Los datos estructurados se limitan a tipos vivos y verificables: `WebApplication`, `WebSite`, `Organization`, `BreadcrumbList`, `ItemList` y `Dataset`. No se inventan `Product`, `Offer` ni valoraciones.
6. No se usa `FAQPage` para rich results; las preguntas frecuentes van como texto visible.
7. Las rutas privadas (favoritos, wishlist, obtenidos, ajustes, import/export) llevan `noindex`.
8. El contenido público responde a la intención de búsqueda en las primeras 40–200 palabras, cita fuentes y muestra fechas de actualización.
9. Se permite el acceso de los buscadores y de los bots de búsqueda de IA (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`). El entrenamiento se decide aparte.
10. `llms.txt` es opcional y no se considera un factor de posicionamiento.
11. Core Web Vitals en verde a p75: LCP <= 2,5 s, INP <= 200 ms, CLS <= 0,1.

## Artículo 13 — Cambios

1. Cualquier cambio de alcance, stack o arquitectura requiere ADR y aprobación.
2. La constitución se versiona; los cambios se anotan al final.
3. Ante conflicto entre documentos, prevalece este documento, luego [Documentación](../product/documentacion.md), luego [Arquitectura](../product/arquitectura.md).

## Aprobación

- [x] El usuario aprueba el propósito y el alcance.
- [x] El usuario aprueba el stack.
- [x] El usuario aprueba las reglas de arquitectura y datos.
- [x] El usuario aprueba el flujo SDD y la política de modelos.
- [x] El usuario aprueba SEO/GEO y el uso de Claude Code como harness; OpenCode queda como terminal auxiliar de documentación (ADR-028).
- [x] Fecha de aprobación: 2026-12-07.

## Historial

| Fecha | Versión | Cambio |
| --- | --- | --- |
| 2026-12-07 | 0.1 | Borrador inicial |
| 2026-12-07 | 1.0 | Aprobación; harness solo Claude Code; artículo SEO/GEO |
| 2026-12-07 | 1.1 | ADR-028: OpenCode como terminal auxiliar de documentación, sin implementar |
| 2026-12-07 | 1.2 | ADR-029: una sola URL para ambos idiomas (arts. 12.2 y 12.3) |
| 2026-12-08 | 1.3 | ADR-034: componentes propios en lugar de PrimeNG (arts. 3.3 y 4.7) |
| 2026-12-09 | 1.4 | ADR-042: pirámide de tests ligera (art. 7) |
| 2026-12-10 | 1.5 | Política de modelos en `config.yaml` (art. 11.3-11.4), lectura por artículo (art. 10.6) y reglas de sesión, fases y verificación (arts. 11.8-11.9) |
| 2026-12-11 | 1.6 | ADR-056: la repetición de código se comprueba con `check:dup` (art. 4.7) |
| 2027-01-01 | 1.7 | ADR-094: `develop` integra, `main` es producción y publica al integrar (arts. 9.1 y 9.5) |
