---
tags:
  - boostermath
  - documentacion
  - sdd
  - angular
estado: activo
version: 1.3
actualizado: 2027-01-01
autor: preparado para el agente SDD
---

# BoosterMath — Documentación del proyecto

> [!abstract] En una frase
> Migrar BoosterMath de una web estática en JavaScript a **Angular 22** con paridad funcional, mejor UX y base técnica de SEO/GEO, sin backend en la fase 1, usando un flujo **SDD** con RSC Harness sobre **Claude Code**.

## 0. Cómo usar este documento

### 0.1 Si eres una persona

Este es el documento de entrada. Orden recomendado de lectura:

1. Esta página.
2. [Constitución](../sdd/constitution.md) — reglas no negociables (aprobada).
3. [App actual](app-actual.md) — qué hay que conservar y cómo están los datos.
4. [Arquitectura](arquitectura.md) — cómo se construye.
5. [SEO y GEO](seo-geo.md) — estrategia de descubrimiento.
6. [RSC Harness](rsc-harness.md) — cómo trabaja el agente.
7. [Decisiones](../sdd/decisions.md) — por qué se decidió cada cosa.
8. [TO-DO](../sdd/todo.md) — plan de ejecución.

### 0.2 Si eres un agente SDD

Antes de escribir código:

1. Lee el artículo que corresponda al área: alcance y stack (`sdd/constitution.md`), arquitectura y código (`product/arquitectura.md`, §9–§12 para el código), producto (`product/documentacion.md` y `product/app-actual.md`) o SEO (`product/seo-geo.md`). De `sdd/decisions.md`, el índice y el ADR que aplique. La lista completa se lee solo si el cambio afecta al alcance, a la arquitectura o a una decisión.
2. Comprueba el estado de las decisiones en [Decisiones](../sdd/decisions.md).
3. No implementes nada sin una **spec aprobada** y un **plan** con criterios de aceptación.
4. Si detectas una contradicción, para y pregunta; no la resuelvas por tu cuenta.
5. Sigue el flujo de §12 y registra el avance en `02-DOCS/wiki/sdd/`.
6. No integres ni empujes a `main` (§14). No introduzcas secretos. No borres datos del usuario sin confirmación.
7. El agente oficial es **Claude Code** con RSC; OpenCode se usa solo como terminal auxiliar de documentación, revisión y git (ADR-028).

## 1. Resumen ejecutivo

### 1.1 Situación

BoosterMath calcula el **precio real por sobre** de productos TCG y guarda hallazgos de tiendas, favoritos, wishlist y productos obtenidos. Hoy es una PWA estática (HTML/CSS/JS, sin build) con catálogo en `data/*.json` y datos de usuario en `localStorage`. Funciona, pero el código está en un único `app.js` monolítico, sin tipos ni tests, y el estado es global y mutable.

### 1.2 Objetivo

Reescribir la app en **Angular 22** con:

- **Paridad funcional** con la app actual.
- **Mejoras de UX** y accesibilidad.
- **Arquitectura mantenible** (`core`/`shared`/`features`).
- **Tests** de la lógica crítica.
- **i18n** español/inglés.
- **Base técnica de SEO/GEO**: rutas prerenderizadas, metadatos, datos estructurados y acceso de bots.
- **Flujo SDD** asistido por agentes en Claude Code.

### 1.3 Restricciones clave

- Fase 1 **sin backend**: catálogo JSON y datos en `localStorage`, detrás de repositorios.
- `develop` es la rama de integración y prueba; `main` es producción e integrar en `main` publica (ADR-094). Hasta el primer corte, `main` conserva la web antigua.
- La app antigua se conserva en `old/` como referencia, **fuera de la build** y sin publicar.
- La base de datos de la fase 2 **no está decidida**.
- El harness oficial es **Claude Code**; OpenCode queda como terminal auxiliar de documentación y git, y el remoto también queda fuera.
- La fase 0 está completada y la fase 1 está casi cerrada: la app Angular está integrada en `develop`; quedan el cierre de la revisión visual 2, la PWA y el despliegue.
- La documentación canónica vive en `02-DOCS`; el vault es espejo.

### 1.4 Entregable de esta fase

Documentación completa y un TO-DO por fases para que un agente SDD pueda empezar sin ambigüedades: alcance, requisitos, arquitectura, reglas, datos, harness, modelos, MCPs, seguridad, flujo y criterios de aceptación. La fase 0 está completada; `bootstrap` está integrado en `develop`.

## 2. Decisiones aprobadas

| Área | Decisión |
| --- | --- |
| Framework | Angular 22, standalone, signals |
| Alcance fase 1 | Paridad + mejoras UX, sin backend |
| Datos fase 1 | JSON + `localStorage` con repositorios |
| Datos fase 2 | Abierta |
| Ramas | `develop` integración; `main` producción |
| App antigua | `old/` en `develop` |
| Idioma | Código en inglés, UI en español e inglés |
| i18n | Español + inglés |
| UI | Componentes propios (ADR-034) |
| Estado | Signals y servicios; NgRx Signals aplazado (ADR-027) |
| Tests | Vitest + Playwright + Chrome DevTools |
| Agente | RSC Harness sobre **Claude Code** (target `claude`) |
| Claude | Suscripción Pro/Max directamente con Claude Code |
| Modelos | Tiers heavy/balanced/light |
| MCPs | Chrome DevTools, Context7, Angular CLI, Playwright; Supabase/Postgres en fase 2 |
| SEO | Prerender/SSG, metadatos, JSON-LD, sitemap y robots |
| Bots IA | Búsqueda permitida; entrenamiento se decide aparte |
| Despliegue | GitHub Pages con Actions a `gh-pages` |
| Documentación | Repo/`02-DOCS` fuente principal; Obsidian espejo |
| Seguridad | `gitleaks` + secret scanning + `.gitignore` |
| Remoto | Fuera de fase 1 |

Detalle y consecuencias: [Decisiones](../sdd/decisions.md).

## 3. Contexto actual

### 3.1 Qué hace la app

- Calcula `(precio − extras) / sobres` y clasifica el resultado con umbrales Ideal/Máximo.
- Con 0 sobres compara el PVP.
- Gestiona productos, expansiones y juegos.
- Guarda hallazgos por tienda con idioma, precio, enlace, disponibilidad, observaciones e historial.
- Marca favoritos, wishlist y obtenidos en vistas globales.
- Filtra, ordena y busca.
- Calendario de lanzamientos y noticias.
- Conversor de divisas y calculadora libre.
- Exporta/importa datos por expansión o completos.
- Gestiona imágenes (URL, subida, assets).
- Es instalable (PWA).

Inventario detallado y modelo de datos: [App actual](app-actual.md).

### 3.2 Limitaciones actuales

- `app.js` monolítico (~90 KB) y estado global mutable.
- Sin tipos, sin tests, sin build.
- Render con `innerHTML` y `document.createElement`.
- Cruce de datos por **nombre de producto**.
- `localStorage` sin versión ni migraciones.
- Textos hardcodeados en español.
- Accesibilidad no sistemática.
- SEO mínimo: solo `title` y `description`; sin rutas indexables, canonical, sitemap, robots, JSON-LD ni prerender.
- Una sola URL para todas las vistas; los agentes de IA que no ejecutan JavaScript no ven el contenido.

### 3.3 Estado del repositorio

- Repo: `https://github.com/SA-full-stack-developer/boostermath.git`.
- Rama de integración: `develop`. Hasta el primer corte, la web pública sale de `main`.
- Con `.gitignore`, CI en GitHub Actions y comprobaciones propias (`npm run check`).
- Sin backend.

## 4. Objetivo, alcance y fases

### 4.1 Fase 0 — Preparación

Completar documentación, decisiones y constitución; crear la documentación canónica en `02-DOCS` y preparar ramas, `.gitignore`, CI de seguridad, harness y configuración de modelos/MCPs. **No se instala nada hasta que el usuario lo autorice.**

### 4.2 Fase 1 — Migración Angular (foco actual)

Paridad funcional + mejor UX, sin backend. Incluye:

- Estructura Angular y arquitectura por capas.
- Catálogo, productos, precios, extras, hallazgos, marcas, vistas.
- Búsqueda, filtros, orden.
- Calendario, noticias, herramientas.
- Export/import, reset, migración de `localStorage`.
- Imágenes, PWA, i18n, accesibilidad.
- **Base técnica SEO/GEO**: rutas prerenderizadas, metadatos, canonical, sitemap, robots, JSON-LD y `noindex` en rutas privadas.
- Tests unitarios y e2e.
- Despliegue de preview.
- El contenido SEO editorial se pospone a después de la paridad.

### 4.3 Fase 2 — Backend y sincronización

Fuera del alcance actual. Incluirá base de datos, autenticación, sincronización y posiblemente multiusuario. La tecnología se decide al final de la fase 1 (ADR-019).

### 4.4 Fuera de alcance

- Microfrontends, menús dinámicos o multi-tenant.
- Pagos o suscripciones.
- Funciones sociales o comentarios.
- Base de datos en fase 1.
- Integrar en `main` antes del paso 6 del primer corte.
- OpenCode como harness, el proveedor `Claude Agent` y el trabajo remoto. OpenCode solo se usa como terminal auxiliar de documentación y git.
- Contenido SEO editorial extenso (guías, artículos); solo se prepara la base técnica.

## 5. Requisitos funcionales (EARS)

> [!note] Convención
> Cada requisito tiene ID para trazabilidad en specs y tests. "El sistema" es la app Angular. Los requisitos son de **fase 1** salvo que se indique.

### 5.1 Catálogo y navegación

- **RF-001** El sistema deberá mostrar los juegos disponibles a partir del catálogo.
- **RF-002** Cuando el usuario seleccione un juego, el sistema deberá mostrar sus expansiones.
- **RF-003** Cuando el usuario seleccione una expansión, el sistema deberá mostrar sus productos y su información de salida.
- **RF-004** Si un juego no tiene expansiones, el sistema deberá mostrar un estado vacío con la acción de crear una.
- **RF-005** El sistema deberá conservar la última expansión visitada por juego.
- **RF-006** Cuando el usuario recargue la app, el sistema deberá restaurar la vista y los filtros previos.

### 5.2 Productos y precios

- **RF-010** El sistema deberá mostrar por producto: imagen, nombre, sobres, idioma, fecha, PVP, extras y precio.
- **RF-011** Cuando el usuario introduzca un precio válido, el sistema deberá calcular el precio por sobre como `(precio − extras) / sobres`.
- **RF-012** Si el producto tiene 0 sobres, el sistema deberá comparar el precio con el PVP y no calcular precio por sobre.
- **RF-013** El sistema deberá clasificar el resultado en verde, ámbar o rojo según los umbrales Ideal y Máximo.
- **RF-014** El sistema deberá mostrar el veredicto con texto además de color.
- **RF-015** Cuando el usuario cambie los umbrales, el sistema deberá recalcular todos los veredictos.
- **RF-016** Si el precio no es válido, el sistema deberá mostrar un error y no calcular.
- **RF-017** El sistema deberá aceptar el punto como separador de miles y la coma como separador decimal, en ambos idiomas (ADR-031).
- **RF-018** El sistema deberá mostrar el detalle del producto: qué incluye, foto y observaciones. El origen del PVP ya no se pide ni se muestra en el formulario.

### 5.3 Extras

- **RF-020** El sistema deberá listar los extras de cada producto con su valor.
- **RF-021** Cuando el usuario desactive los extras de un producto, el sistema deberá calcular el precio por sobre sin restarlos.
- **RF-022** El sistema deberá reflejar el estado de extras en el cálculo y en la interfaz.
- **RF-023** Cuando el usuario restablezca un producto, el sistema deberá volver a contar sus extras.

### 5.4 Hallazgos

- **RF-030** El sistema deberá listar los hallazgos de un producto ordenados por precio en su ventana; en el reverso de la carta, los disponibles primero (ADR-083).
- **RF-031** Cuando el usuario añada un hallazgo, el sistema deberá guardar tienda, precio, idioma, enlace, disponibilidad y observaciones.
- **RF-032** El sistema deberá permitir editar y eliminar hallazgos.
- **RF-033** Si el enlace no es `http` o `https`, el sistema deberá rechazarlo.
- **RF-034** Cuando cambie el precio de un hallazgo, el sistema deberá guardar el precio anterior en el historial (máximo 10).
- **RF-035** El sistema deberá mostrar el historial de precios de un hallazgo.
- **RF-036** El sistema deberá permitir crear un producto nuevo al añadir un hallazgo.
- **RF-037** El sistema deberá permitir marcar un hallazgo como disponible o no disponible.

### 5.5 Marcas y vistas globales

- **RF-040** Cuando el usuario marque un producto como favorito, el sistema deberá mostrarlo en la vista de favoritos.
- **RF-041** Cuando el usuario marque un producto en wishlist, el sistema deberá mostrarlo en la vista de wishlist.
- **RF-042** Cuando el usuario marque un producto como obtenido, el sistema deberá mostrarlo en la vista de obtenidos.
- **RF-043** El sistema deberá permitir desmarcar cada estado desde cualquier vista.
- **RF-044** El sistema deberá agrupar los obtenidos por colección.
- **RF-045** El sistema deberá mantener las marcas al cambiar de expansión o de juego.

### 5.6 Búsqueda, filtros y orden

- **RF-050** Cuando el usuario escriba en el buscador, el sistema deberá filtrar por nombre de producto.
- **RF-051** El sistema deberá permitir filtrar por estado, idioma, extras y disponibilidad.
- **RF-052** El sistema deberá permitir ordenar por precio, precio por sobre, nombre, fecha y prioridad.
- **RF-053** El sistema deberá combinar búsqueda, filtros y orden.
- **RF-054** El sistema deberá mostrar el número de resultados y permitir limpiar filtros.
- **RF-055** Si no hay resultados, el sistema deberá mostrar un estado vacío.

### 5.7 Calendario

- **RF-060** El sistema deberá mostrar un calendario mensual con las entradas del catálogo y las del usuario.
- **RF-061** Cuando el usuario seleccione un día, el sistema deberá mostrar sus entradas.
- **RF-062** El sistema deberá permitir añadir y ocultar entradas locales.
- **RF-063** El sistema deberá distinguir las entradas del catálogo de las del usuario.

### 5.8 Noticias

- **RF-070** El sistema deberá mostrar la lista de webs de noticias del catálogo.
- **RF-071** El sistema deberá permitir añadir y ocultar webs de noticias.
- **RF-072** Cuando el usuario abra una noticia, el sistema deberá abrirla en una pestaña nueva de forma segura.

### 5.9 Herramientas

- **RF-080** El sistema deberá ofrecer una calculadora libre de precio por sobre, en la página de herramientas (sin ruta indexable propia, ADR-076).
- **RF-081** El sistema deberá ofrecer un conversor de CNY, JPY, KRW, TWD y HKD a EUR.
- **RF-082** Cuando el usuario cambie un tipo de cambio, el sistema deberá recalcular las conversiones.
- **RF-083** El sistema deberá conservar los tipos de cambio introducidos.

### 5.10 Datos y persistencia

- **RF-090** El sistema deberá guardar los datos del usuario en el navegador.
- **RF-091** Cuando el usuario exporte una expansión, el sistema deberá generar un JSON válido y descargable.
- **RF-092** Cuando el usuario exporte todo, el sistema deberá incluir todas las expansiones y sus datos.
- **RF-093** Cuando el usuario importe un JSON válido, el sistema deberá mostrar un resumen, pedir confirmación y combinarlo con los datos guardados, reemplazando los ajustes y ediciones de las expansiones del archivo (ADR-060).
- **RF-094** Si el JSON no es válido, el sistema deberá rechazarlo sin modificar los datos.
- **RF-095** Cuando el usuario restablezca una expansión, el sistema deberá pedir confirmación y restaurar los datos originales.
- **RF-096** El sistema deberá migrar los datos de `boostermath.v1.*` al formato nuevo sin pérdida.
- **RF-097** Si el almacenamiento falla o está lleno, el sistema deberá informar y no corromper datos.
- **RF-098** El sistema deberá fusionar los datos semilla nuevos cuando la revisión del catálogo sea mayor, sin borrar datos del usuario.

### 5.11 Imágenes

- **RF-100** El sistema deberá mostrar una imagen por producto con prioridad: subida, URL, asset local, imagen por defecto.
- **RF-101** Cuando el usuario suba una imagen, el sistema deberá validar tipo y tamaño y guardarla localmente.
- **RF-102** El sistema deberá permitir cambiar o quitar la imagen de un producto.

### 5.12 Juegos y expansiones

- **RF-110** El sistema deberá permitir crear, editar y eliminar juegos.
- **RF-111** El sistema deberá permitir crear, editar y eliminar expansiones personalizadas.
- **RF-112** Las expansiones que vienen con el catálogo no se pueden editar; solo las creadas por el usuario (ADR-086).
- **RF-113** El sistema deberá permitir restaurar una expansión del catálogo que tenga ediciones guardadas de versiones anteriores (ADR-086).

### 5.13 PWA e instalación

- **RF-120** El sistema deberá ser instalable como PWA.
- **RF-121** El sistema deberá funcionar sin conexión para los datos ya cargados.
- **RF-122** Cuando haya una versión nueva, el sistema deberá actualizar sin dejar la app inservible.
- **RF-123** El sistema deberá mostrar la acción de instalar solo si es posible.

### 5.14 i18n y accesibilidad

- **RF-130** El sistema deberá mostrar toda la interfaz en español o inglés.
- **RF-131** Cuando el usuario cambie el idioma, el sistema deberá actualizar la interfaz sin recargar.
- **RF-132** El sistema deberá conservar el idioma elegido.
- **RF-133** El sistema deberá permitir usar todos los controles con teclado.
- **RF-134** El sistema deberá tener nombres accesibles, foco visible y contraste suficiente.
- **RF-135** El sistema deberá anunciar los estados de carga, error y confirmación.

### 5.15 SEO, GEO y rutas públicas

- **RF-140** El sistema deberá prerenderizar las rutas públicas con contenido principal, metadatos y datos estructurados.
- **RF-141** El sistema deberá usar una sola URL por página para ambos idiomas, prerenderizada en español (ADR-029).
- **RF-142** Cada ruta pública deberá tener `title` único (<= 60 caracteres), `description` (<= 160), canonical, Open Graph y Twitter Cards.
- **RF-143** El sistema deberá generar un `sitemap.xml` con las rutas públicas y referenciarlo desde `robots.txt`.
- **RF-144** El sistema deberá incluir JSON-LD válido con tipos vivos: `WebApplication`, `WebSite`, `Organization`, `BreadcrumbList`, `ItemList` y `Dataset`.
- **RF-145** El sistema no deberá emitir `Product`, `Offer`, valoraciones inventadas ni `FAQPage` para rich results.
- **RF-146** Las rutas privadas deberán llevar `noindex` y no aparecer en el sitemap.
- **RF-147** El contenido público deberá responder a la intención principal en las primeras 40–200 palabras. La fecha de actualización se muestra en la portada y en las páginas de texto, no en las de expansión (ADR-085).
- **RF-148** El sistema deberá permitir el acceso de los bots de búsqueda de IA y mantener una política explícita para los de entrenamiento.
- **RF-149** El sistema deberá medir y mantener Core Web Vitals en verde a p75 (LCP <= 2,5 s, INP <= 200 ms, CLS <= 0,1).
- **RF-150** El sistema deberá exponer el catálogo público como datos enlazables (`Dataset` + JSON) sin incluir datos del usuario.

## 6. Requisitos no funcionales

| ID      | Requisito      | Criterio                                                                         |
| ------- | -------------- | -------------------------------------------------------------------------------- |
| RNF-001 | Rendimiento    | Primera carga útil < 3 s en 4G; interacción < 100 ms                             |
| RNF-002 | Tamaño         | Bundle inicial razonable; lazy loading por feature                               |
| RNF-003 | Compatibilidad | Últimas 2 versiones de Chrome, Edge, Firefox y Safari; móvil y escritorio        |
| RNF-004 | Fiabilidad     | Sin errores de consola en flujos principales                                     |
| RNF-005 | Offline        | Datos ya cargados disponibles sin red                                            |
| RNF-006 | Mantenibilidad | TypeScript estricto; sin `any`; lint en verde                                    |
| RNF-007 | Testabilidad   | Lógica de precio y stores con tests; flujos críticos con e2e                     |
| RNF-008 | Accesibilidad  | WCAG 2.1 AA en flujos principales                                                |
| RNF-009 | Seguridad      | Sin `innerHTML` con datos de usuario; enlaces validados; secretos fuera del repo |
| RNF-010 | Privacidad     | Datos del usuario solo en el navegador en fase 1                                 |
| RNF-011 | i18n           | Claves es/en con paridad total                                                   |
| RNF-012 | Observabilidad | Errores de datos y almacenamiento informados al usuario                          |
| RNF-013 | Portabilidad   | Despliegue reproducible en GitHub Pages                                          |
| RNF-014 | Usabilidad     | El veredicto se entiende sin abrir detalles                                      |
| RNF-015 | SEO            | Rutas públicas prerenderizadas, indexables y con metadatos únicos                |
| RNF-016 | GEO            | Contenido answer-first, con fuentes, fechas y entidades consistentes             |
| RNF-017 | Core Web Vitals | LCP <= 2,5 s, INP <= 200 ms, CLS <= 0,1 a p75                                   |
| RNF-018 | Datos estructurados | JSON-LD válido, sin tipos deprecados ni datos inventados                    |

## 7. Stack y versiones

| Pieza | Elección |
| --- | --- |
| Framework | Angular 22 |
| Lenguaje | TypeScript estricto |
| UI | Componentes propios + tokens (ADR-034) |
| Estado | Signals y servicios; NgRx Signals aplazado (ADR-027) |
| Formularios | Signal Forms |
| i18n | `@ngx-translate/core` |
| Estilos | SCSS + tokens |
| Unitarios | Vitest |
| E2E | Playwright |
| Depuración | Chrome DevTools MCP |
| PWA | Service worker de Angular o equivalente |
| Render público | Prerender/SSG de Angular |
| CI/CD | GitHub Actions → `gh-pages` |
| Harness | RSC Harness + Claude Code (target `claude`) |
| MCPs | Chrome DevTools, Context7, Angular CLI, Playwright |

> [!note] Versiones concretas
> Se fijan al crear el proyecto (`package.json`). No se documentan versiones menores que cambian rápido; la spec de bootstrap las registrará.

## 8. Arquitectura

Resumen:

```text
core/      lógica transversal, schemas, motores, dominio, repositorios
shared/    UI reutilizable, pipes, estilos, tipos, constantes
features/  calendar, catalog, data, news, site, tools
```

Reglas clave:

- `core` no importa `features`; ninguna feature importa otra.
- Formularios y filtros con schema; tipos derivados.
- Lógica de precio en funciones puras.
- Lecturas por repositorios y servicios con signals; nada de `HttpClient` en componentes.
- Catálogo y datos de usuario separados en repositorios.
- Componentes propios en `shared/ui`.

Detalle completo, diagramas y mapeo desde el kit de referencia: [Arquitectura](arquitectura.md).

## 9. Convenciones

- Código e identificadores en inglés; UI en español e inglés.
- `kebab-case` en ficheros; `PascalCase` en clases; `camelCase` en miembros; privados con `_`.
- Selectores con prefijo `app-`.
- Sin comentarios en el código.
- `inject()` y `DestroyRef` como campo.
- Signals para estado; `computed`/`linkedSignal` para derivados.
- Sin funciones que solo llamen a otra.
- Reutilizar antes de crear; si se repite dos veces, extraer.
- HTML con `@let` para valores de plantilla; `ng-template` solo si se reutiliza.

Detalle: [Arquitectura](arquitectura.md) §9–§10.

## 10. Testing

### 10.1 Unitarios (Vitest)

- `computeExtras`, `pricePerPack`, `verdict` con casos límite.
- Stores: carga, mutaciones, errores.
- Migración de datos y validación de import.
- Formateo de precios y fechas.

### 10.2 E2E (Playwright)

- Calcular precio y ver veredicto.
- Añadir hallazgo y verlo en la lista.
- Marcar favorito, wishlist y obtenido.
- Exportar e importar.
- Cambiar idioma.
- Navegar en móvil.

### 10.3 Calidad

- `npm run lint`, `npm run build`, `npm test` antes de cada PR.
- Un bug se corrige con un test que falla antes y pasa después.
- Cobertura mínima acordada para `core/domain/pricing` y stores críticos.

## 11. Seguridad y privacidad

- Sin `innerHTML` con datos del usuario.
- Enlaces externos validados y con `rel="noopener noreferrer"`.
- Imágenes subidas validadas por tipo y tamaño.
- `.gitignore` para `.env`, claves y artefactos.
- `gitleaks` en local y CI; secret scanning de GitHub activo.
- Tokens de MCP con permisos mínimos y por variables de entorno.
- Datos del usuario solo en el navegador en fase 1.
- Export/import validado antes de reemplazar datos.
- Acciones destructivas con confirmación.

## 12. Flujo SDD

### 12.1 Fases

```text
specify → clarify → plan → tasks → analyze → implement → verify → review → ship
```

### 12.2 Artefactos

```text
02-DOCS/wiki/sdd/
  config.yaml
  constitution.md
  decisions.md
  specs/<slug>.md
  plans/<slug>.md
  progress/
  reviews/
```

### 12.3 Reglas del flujo

1. No se implementa sin spec aprobada.
2. La spec usa EARS y tiene criterios de aceptación verificables.
3. El plan incluye decisiones técnicas, riesgos y pruebas.
4. `analyze` comprueba consistencia antes de implementar.
5. `verify` adjunta evidencia (tests, capturas, comandos).
6. `review` es adversarial: busca fallos, no confirma.
7. `ship` solo con CI en verde y aprobación.

### 12.4 Definition of Done

- [ ] Requisitos de la spec cumplidos.
- [ ] Tests unitarios y e2e añadidos.
- [ ] Lint, build y tests en verde.
- [ ] i18n es/en completo.
- [ ] Accesibilidad revisada.
- [ ] Metadatos, canonical, JSON-LD y sitemap revisados.
- [ ] Rutas privadas con `noindex`.
- [ ] Sin secretos ni datos personales.
- [ ] Documentación y ADR actualizados.
- [ ] Revisión aprobada.

## 13. Harness, agentes, modelos y MCPs

- Harness: **RSC** sobre **Claude Code** (target `claude`); extender con dominio propio.
- Claude de pago: suscripción Pro/Max directamente con Claude Code (`claude auth login`, Claude Code >= 2.1.248).
- Modelos: tiers `heavy`/`balanced`/`light`; config en `02-DOCS/wiki/sdd/config.yaml`.
- MCPs fase 1: Chrome DevTools, Context7, Angular CLI, Playwright (ADR-030).
- MCPs fase 2: Supabase/Postgres (si se elige), monitorización y seguridad opcionales.
- Remoto: fuera de fase 1.
- OpenCode no forma parte del stack; se usa solo como terminal auxiliar de documentación y git (ADR-028). El proveedor `Claude Agent` queda fuera.
- Seguridad: permisos mínimos, tokens por entorno y guards de Claude Code.

Detalle: [RSC Harness](rsc-harness.md).

## 14. Git, ramas y entrega

| Rama | Uso |
| --- | --- |
| `main` | Producción; hasta el primer corte, la web antigua |
| `develop` | Nueva app Angular; integración y prueba |
| `feat/*`, `fix/*`, `chore/*` | Trabajo por tarea |
| `gh-pages` | Salida de despliegue |

- Commits pequeños y atómicos.
- PR hacia `develop` con CI en verde.
- A `main` solo va una PR desde `develop`, que integra el usuario; la primera exige paridad verificada y aprobada.
- Integrar en `main` publica con Actions a `gh-pages`; los pasos están en `CONTRIBUTING.md`, «Publicar».
- La app antigua en `old/` queda fuera de build, lint, tests y publicación.

## 15. Documentación y Obsidian

- Fuente principal: repo, `02-DOCS/`.
- Espejo: este vault.
- Este documento es la entrada; los demás son apoyo.
- Las decisiones se registran en [Decisiones](../sdd/decisions.md).
- La constitución está aprobada; cualquier cambio requiere nueva versión y aprobación.

## 16. Roadmap

| Fase | Entregable | Estado |
| --- | --- | --- |
| 0 | Documentación, decisiones, constitución | Completado |
| 0 | Documentación canónica en repo, REVIEW | Completado |
| 0 | Harness, CI de seguridad, ramas | Completado |
| 1 | Bootstrap Angular y arquitectura | Hecho |
| 1 | Dominio de precios y tests | Hecho |
| 1 | Catálogo, productos, extras | Hecho |
| 1 | Hallazgos y marcas | Hecho |
| 1 | Búsqueda, filtros, orden | Hecho |
| 1 | Calendario, noticias, herramientas | Hecho |
| 1 | Datos, export/import, migración | Hecho |
| 1 | i18n, accesibilidad, PWA | i18n y accesibilidad hechas; PWA pendiente |
| 1 | Base técnica SEO/GEO (prerender, metadatos, JSON-LD, sitemap, robots) | Hecho |
| 1 | Revisión visual (dos rondas), E2E y despliegue de preview | Revisión visual 2 en cierre; preview pendiente |
| 2 | Contenido SEO editorial y enlaces | Futuro |
| 2 | Backend, auth, sincronización | Futuro |

Detalle ejecutable: [TO-DO](../sdd/todo.md).

## 17. Riesgos

| Riesgo                      | Probabilidad | Impacto | Mitigación                        |
| --------------------------- | ------------ | ------- | --------------------------------- |
| Deriva de alcance           | Media        | Alto    | Spec aprobada + ADR               |
| Pérdida de datos al migrar  | Media        | Alto    | Migración probada + export previo |
| Complejidad de Signal Forms | Media        | Medio   | Validar con spike + fallback      |
| Regresiones sin tests       | Alta         | Alto    | Tests desde el inicio             |
| Modelo caro para todo       | Media        | Medio   | Tiers                             |
| Secretos en el repo         | Media        | Alto    | gitleaks + scanning               |
| PWA con caché obsoleta      | Media        | Medio   | Estrategia de update              |
| Accesibilidad incompleta    | Media        | Medio   | Revisión con checklist            |
| SEO/GEO olvidado            | Media        | Alto    | Requisitos y checks en cada PR    |
| Contenido thin o duplicado  | Media        | Medio   | Matriz de páginas y revisión      |
| Bots de IA bloqueados por error | Baja     | Medio   | `robots.txt` explícito y test     |
| Base de datos mal elegida   | Baja         | Alto    | Decidir al final de fase 1        |

## 18. Decisiones abiertas

1. **Base de datos de fase 2** (ADR-019).
2. **Alcance exacto de las mejoras UX** (se concretará en specs).
3. **Cobertura mínima de tests en stores críticos**; en `core/domain/pricing` es del 90 % (ADR-031).
4. **Política de entrenamiento de bots**: decidida en ADR-022 (bloqueados; la búsqueda de IA, permitida).
5. **Contenido SEO editorial**: se define después de la paridad.
6. **Remoto**: fuera de fase 1; si se retoma, nueva ADR.

## 19. Prompt de arranque para el agente

```text
Eres el agente SDD de BoosterMath. Antes de actuar, lee:
1. 02-DOCS/wiki/sdd/constitution.md
2. 02-DOCS/wiki/product/documentacion.md
3. 02-DOCS/wiki/product/arquitectura.md
4. 02-DOCS/wiki/product/app-actual.md
5. 02-DOCS/wiki/product/seo-geo.md
6. 02-DOCS/wiki/sdd/decisions.md
7. 02-DOCS/wiki/sdd/specs/ y plans/ si existen

Reglas:
- No implementes sin spec aprobada y plan con criterios de aceptación.
- Paridad funcional primero; mejoras UX solo si están en la spec.
- Código en inglés, UI en español e inglés.
- Angular 22, signals, componentes propios (ADR-034), signals y servicios (NgRx aplazado, ADR-027), Vitest, Playwright.
- SEO/GEO: prerender, metadatos, JSON-LD, sitemap y robots.
- No integres ni empujes a main. No introduzcas secretos. No borres datos del usuario sin confirmación.
- Si hay ambigüedad o contradicción, para y pregunta.

Empieza proponiendo la primera spec de la fase 1 y su plan, sin escribir código.
```

## 20. Anexos

- [App actual](app-actual.md) — inventario, JSON y localStorage.
- [Arquitectura](arquitectura.md) — capas, schemas, motores, rutas, UI y SEO.
- [Constitución](../sdd/constitution.md) — reglas no negociables (aprobada).
- [SEO y GEO](seo-geo.md) — estrategia de descubrimiento y checklist.
- [RSC Harness](rsc-harness.md) — harness, modelos, MCPs y Claude Code.
- [Decisiones](../sdd/decisions.md) — registro de decisiones.
- [TO-DO](../sdd/todo.md) — plan por fases.
- [Índice](../index.md) — mapa del vault.

## Historial

| Fecha | Versión | Cambio |
| --- | --- | --- |
| 2026-12-07 | 1.0 | Reescritura completa para entrega al agente SDD |
| 2026-12-07 | 1.1 | Constitución aprobada; Claude Code; requisitos SEO/GEO; docs canónicas en repo |
| 2026-12-30 | 1.3 | Puesta al día con lo integrado y con la revisión visual 2: estado, requisitos RF-018, 030, 112, 113 y 147, arquitectura y roadmap |
