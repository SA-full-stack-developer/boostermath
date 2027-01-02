---
tags:
  - boostermath
  - adr
  - decisiones
estado: vivo
actualizado: 2027-01-02
---

# Decisiones de arquitectura (ADR)

> [!info] Cómo se usa
> Toda decisión que afecte alcance, stack, datos, seguridad, SEO o entrega se registra aquí. Estados: **aprobada**, **propuesta**, **abierta**, **rechazada**, **sustituida**.
>
> La constitución manda: [Constitución](constitution.md). Contexto: [Documentación](../product/documentacion.md). Estrategia SEO: [SEO y GEO](../product/seo-geo.md).

## Índice

| ID | Título | Estado |
| --- | --- | --- |
| ADR-001 | Angular 22 en la raíz de `develop` | aprobada |
| ADR-002 | Fase 1 sin backend (JSON + localStorage) | aprobada |
| ADR-003 | `develop` nueva app; `main` intacta hasta el corte | aprobada |
| ADR-004 | Conservar la app antigua en `old/` | aprobada |
| ADR-005 | Código en inglés, UI en español | aprobada |
| ADR-006 | i18n español + inglés | aprobada |
| ADR-007 | PrimeNG con tema propio | sustituida por ADR-034 |
| ADR-008 | NgRx Signals para estado | aprobada |
| ADR-009 | Vitest + Playwright + Chrome DevTools | aprobada |
| ADR-010 | RSC Harness sobre Claude Code | aprobada |
| ADR-011 | Claude Pro/Max directamente con Claude Code | aprobada |
| ADR-012 | Política de modelos por tiers y temperatura | aprobada |
| ADR-013 | MCPs de fase 1 y fase 2 | aprobada; fase 1 concretada en ADR-030 |
| ADR-014 | Despliegue a GitHub Pages con Actions | aprobada |
| ADR-015 | Vault Obsidian como espejo secundario | aprobada |
| ADR-016 | Seguridad con gitleaks y secret scanning | aprobada |
| ADR-017 | Trabajo remoto fuera de fase 1 | aprobada |
| ADR-018 | `productId` estable en lugar de nombre como clave | aprobada |
| ADR-019 | Base de datos de fase 2 | abierta |
| ADR-020 | App antigua solo en `old/`, fuera de la build | aprobada |
| ADR-021 | Prerender/SSG para rutas públicas | aprobada; `/calculadora` publicada en `seo-geo-base` (ADR-058) |
| ADR-022 | Política de bots de IA | aprobada |
| ADR-023 | Documentación canónica en `02-DOCS` | aprobada |
| ADR-024 | Alcance de `bootstrap` | aprobada |
| ADR-025 | Metadatos y bloqueo de integración en `bootstrap` | aprobada |
| ADR-026 | Licencia de PrimeNG 22 | cerrada por ADR-034 |
| ADR-027 | Diseño técnico de `bootstrap` | aprobada |
| ADR-028 | OpenCode como terminal auxiliar de documentación | aprobada |
| ADR-029 | Una sola URL para ambos idiomas | aprobada |
| ADR-030 | MCPs instalados en fase 1 | aprobada |
| ADR-031 | Reglas de `price-rule` que cambian la app antigua | aprobada |
| ADR-032 | Alcance de `storage` | aprobada |
| ADR-033 | Alcance de `data-layer` y limpieza al migrar | aprobada |
| ADR-034 | Componentes propios y alcance de `catalog` | aprobada |
| ADR-035 | Orden de los límites y momento del error | aprobada |
| ADR-036 | Expansión de un juego desconocido | aprobada |
| ADR-037 | Alcance de `css-bem` | aprobada |
| ADR-038 | Alcance de `catalog-edit` y `product-edit` | aprobada |
| ADR-039 | `@angular/forms` para Signal Forms | aprobada |
| ADR-040 | Alcance de `product-edit` | aprobada |
| ADR-041 | Foto, enlace e id de los productos de `product-edit` | aprobada |
| ADR-042 | Pirámide de tests ligera | aprobada |
| ADR-043 | Alcance de `findings` | aprobada |
| ADR-044 | Identidad de un hallazgo y dónde vive su interfaz | aprobada |
| ADR-045 | Alcance de `marks` | aprobada |
| ADR-046 | Las vistas de marcas viven en `catalog`, con `product-panel` | aprobada |
| ADR-047 | Dónde van las marcas en la tarjeta | aprobada |
| ADR-048 | Guardar la prioridad sin mover la tarjeta bajo el puntero | aprobada |
| ADR-049 | Alcance de `search-filter-sort` | aprobada |
| ADR-050 | Filtros guardados en una clave propia y lógica pura en `core` | aprobada |
| ADR-051 | Trabajar siempre con lo último estable de Angular | aprobada |
| ADR-052 | Alcance de `calendar-news` | aprobada |
| ADR-053 | Calendario y noticias como dos features, con la lógica pura en `core` | aprobada |
| ADR-054 | Piezas y textos comunes de las listas propias | aprobada |
| ADR-055 | `core/data` por tema, no por tipo de fichero | aprobada |
| ADR-056 | `jscpd` comprueba el código repetido (`check:dup`) | aprobada |
| ADR-057 | Tipos de cambio únicos y unión de los ya editados | aprobada |
| ADR-058 | Herramientas en un panel transversal; `/calculadora` publicada después | sustituida por ADR-076 |
| ADR-059 | Copiar y mover un producto en una sola escritura de varias claves | aprobada |
| ADR-060 | Importar combina en vez de reemplazar | aprobada |
| ADR-061 | Foco al cambiar de página y anuncios propios, sin CDK | aprobada |
| ADR-062 | Lista de páginas generada, `/calculadora` con el código del panel y JSON-LD en `SeoService` | aprobada |
| ADR-063 | Tema por `color-scheme` y `light-dark()`, con script en línea antes de pintar | aprobada |
| ADR-064 | Identidad visual A · Sobre: paleta verde, letra de títulos autoalojada e iconos Lucide en plantilla | aprobada |
| ADR-065 | Armazón en `src/app/shell/` y paneles de navegación con un `<dialog>` modal o no modal según el ancho | aprobada |
| ADR-066 | Carta de producto con dos caras en el DOM e `inert`, modal de hallazgos con edición en el sitio y X de cierre en `FormModal` | aceptada |
| ADR-067 | Portada con juego elegido en el estado del historial, sobres `BoosterPack` y bloque `EmptyState` | aceptada |
| ADR-068 | Logos del catálogo dentro de la app y `formerLogo` para las ediciones que repetían el antiguo | aceptada |
| ADR-069 | Nombre corto opcional del catálogo (`shortName`) para los sobres de la portada | aprobada |
| ADR-070 | Apertura del sobre en un `<dialog>` con entrada propia en el historial, reparto avisado en memoria y ajuste «Sin animaciones» en `boostermath.v2.motion` | aceptada |
| ADR-071 | Barra de acciones fija y secciones compartidas en los formularios, ventana ajustada a `visualViewport` y carta en modo estático para la vista previa | aceptada |
| ADR-072 | Listas propias: formulario en la ventana de 5a, cabecera y fila compartidas y plegado con `<details>` | aceptada |
| ADR-073 | Índice de página con las anclas del router, id del título en español y foco en el encabezado | aprobada |
| ADR-074 | Inglés y migración antigua fuera del paquete inicial, cargados solo cuando hacen falta | aprobada |
| ADR-075 | La portada sustituye a la página de juego y a la pestaña «Juegos» | aprobada |
| ADR-076 | Herramientas es la página `/tools`; se retiran el panel y `/calculadora` | aprobada |
| ADR-077 | Las animaciones están siempre activas; «Sin animaciones» solo afecta al sobre y al reparto | aprobada |
| ADR-078 | Anillos vectoriales `app-rings` como recurso de la identidad y página 404 | aprobada |
| ADR-079 | Imágenes propias de producto y logos de expansión servidos desde el proyecto | aprobada |
| ADR-080 | La carta de producto gira desde una esquina doblada y la propia carta es el formulario de alta y edición | aprobada |
| ADR-081 | Las ventanas se cierran al pulsar fuera y bloquean el desplazamiento del fondo | aprobada |
| ADR-082 | Filtros en un panel lateral con botón flotante | aprobada |
| ADR-083 | Los hallazgos se ordenan por precio en la ventana y por disponibilidad en la carta | aprobada |
| ADR-084 | Formularios con etiqueta flotante, obligatorios con asterisco y campos numéricos cerrados | aprobada |
| ADR-085 | Las páginas de expansión no muestran enlace de vuelta, fecha de actualización ni fecha del cambio | aprobada |
| ADR-086 | Las expansiones del catálogo no se editan y las fechas de salida son opcionales | aprobada |
| ADR-087 | Los controles compactos piden 24 px de objetivo táctil, no 44 | aprobada |
| ADR-088 | Service worker oficial, con red primero para páginas y datos | aprobada |
| ADR-089 | Publicar con una etiqueta `v*` a `gh-pages` | sustituida por ADR-094 |
| ADR-090 | Pasos de instalación con carga diferida y sin aviso de error | aprobada |
| ADR-091 | Bajas y movimientos de identificadores del catálogo | propuesta |
| ADR-092 | Colecciones como entidad propia y conversión de «serie» | aceptada |
| ADR-093 | Ficha para todo producto del calendario | aceptada |
| ADR-094 | Publicar al integrar en `main`; `develop` integra | aprobada |
| ADR-095 | `/tools` se sirve ya pintada; medir comprimido e incrustar el logo | aprobada |

---

## ADR-001 — Angular 22 en la raíz de `develop`

**Contexto:** la app actual es HTML/CSS/JS sin build. Se quiere una migración real a Angular 22.

**Decisión:** la nueva app vive en la raíz de `develop`, con Angular CLI, TypeScript estricto y las convenciones del kit Sanitas.

**Consecuencias:** se necesita Node y build; se gana tipado, tests y estructura. La app antigua deja de ser el código principal de `develop`.

---

## ADR-002 — Fase 1 sin backend (JSON + localStorage)

**Contexto:** hoy no hay backend y el usuario no quiere bloquear la migración por la base de datos.

**Decisión:** fase 1 con catálogo JSON y datos de usuario en `localStorage`, detrás de repositorios. La app debe funcionar sin red para datos ya cargados.

**Consecuencias:** los datos no se sincronizan entre dispositivos; la fase 2 sustituye los repositorios sin reescribir la UI.

---

## ADR-003 — `develop` nueva app; `main` intacta hasta el corte

**Contexto:** `main` publica la web actual; no se puede romper.

**Decisión:** todo el trabajo va en `develop`. `main` solo cambia cuando la fase 1 esté verificada y aprobada.

**Consecuencias:** dos líneas de código temporales; despliegue de preview desde `develop` si se necesita.

---

## ADR-004 — Conservar la app antigua en `old/`

**Contexto:** la app actual sirve de referencia y de aprendizaje.

**Decisión:** copiar la app antigua a `old/` en `develop`, sin publicarla.

**Consecuencias:** se conserva el comportamiento para comparar; hay que excluirla del build y del lint.

---

## ADR-005 — Código en inglés, UI en español

**Contexto:** mezclar idiomas en identificadores genera inconsistencia.

**Decisión:** código, nombres de ficheros, tipos y claves técnicas en inglés; textos de interfaz en español (y su traducción).

**Consecuencias:** las claves i18n son la frontera; el dominio puede tener nombres en inglés (`product`, `finding`, `expansion`).

---

## ADR-006 — i18n español + inglés

**Contexto:** se quiere alcance internacional sin sobrecoste.

**Decisión:** `@ngx-translate/core`, ficheros `es.json` y `en.json` con claves idénticas, sin textos hardcodeados.

**Consecuencias:** hay que mantener paridad de claves; se añade una revisión automática. Ambos idiomas comparten URL (ADR-029).

---

## ADR-007 — PrimeNG con tema propio

**Estado:** sustituida por ADR-034.

**Contexto:** se necesita una base de componentes accesible y consistente.

**Decisión:** PrimeNG envuelto en `shared/ui`, con preset y tokens propios.

**Consecuencias:** las features no usan PrimeNG directamente; el tema se cambia en un solo sitio.

---

## ADR-008 — NgRx Signals para estado

**Contexto:** el estado global mutable actual es difícil de seguir.

**Decisión:** `signalStore` por feature, `computed`/`linkedSignal` para derivados, `rxResource` para lecturas.

**Consecuencias:** menos efectos secundarios; hay que respetar el ciclo de vida de los resources.

---

## ADR-009 — Vitest + Playwright + Chrome DevTools

**Contexto:** hoy no hay tests.

**Decisión:** Vitest para unitarios, Playwright para e2e, Chrome DevTools MCP para depuración.

**Consecuencias:** la lógica de precio y los flujos críticos quedan cubiertos; se añade tiempo de CI.

---

## ADR-010 — RSC Harness sobre Claude Code

**Contexto:** se quiere un flujo SDD con agentes, skills, comandos y guards reales.

**Decisión:** usar `ericrisco/rsc-harness` con target **`claude`** y extenderlo con dominio propio. OpenCode no forma parte del harness ni del stack de la app; se usa solo como terminal auxiliar de documentación, revisión y git (ADR-028).

**Consecuencias:** se obtienen hooks/guards (lane, `main` cerrado, comandos destructivos), agentes, comandos y memoria completa. Se pierde el remoto de OpenCode; queda fuera de fase 1 (ADR-017). Ver [RSC Harness](../product/rsc-harness.md).

---

## ADR-011 — Claude Pro/Max directamente con Claude Code

**Contexto:** se dispone de Claude Pro/Max y se quiere usar sin pagar API aparte.

**Decisión:** usar Claude Code directamente, con `claude auth login` y Claude Code >= 2.1.248.

**Consecuencias:** no se usa el proveedor `Claude Agent` de OpenCode. El control de temperatura no aplica; si se necesita, se usa la API de Anthropic con clave.

---

## ADR-012 — Política de modelos por tiers y temperatura

**Contexto:** no todos los pasos necesitan el modelo más caro.

**Decisión:** tiers `heavy`/`balanced`/`light` en `config.yaml`; temperaturas por tipo de tarea.

**Consecuencias:** se elige el ID al configurar; no se fijan nombres en la documentación.

---

## ADR-013 — MCPs de fase 1 y fase 2

**Contexto:** el agente necesita contexto y herramientas.

**Decisión:** fase 1: Chrome DevTools, Context7, GitHub, Angular CLI y Playwright MCP. Fase 2: Supabase/Postgres (si se elige) y monitorización/seguridad opcional.

**Consecuencias:** tokens mínimos, MCPs no usados desactivados. Máximo recomendado en fase 1: 5–6 MCPs.

---

## ADR-014 — Despliegue a GitHub Pages con Actions

**Contexto:** la app actual ya se publica en Pages.

**Decisión:** workflow de Actions que construye y publica en `gh-pages`.

**Consecuencias:** el despliegue depende de la rama; se necesita `base-href` correcto y servir el HTML prerenderizado.

---

## ADR-015 — Vault Obsidian como espejo secundario

**Contexto:** hay documentación en el vault y en el repo.

**Decisión:** la fuente principal es `02-DOCS` del repo; el vault es espejo de lectura.

**Consecuencias:** hay que sincronizar a mano o con un script; no se edita solo en el vault.

---

## ADR-016 — Seguridad con gitleaks y secret scanning

**Contexto:** se manejarán tokens de MCP y despliegue.

**Decisión:** `.gitignore` para secretos, `gitleaks` en local/CI y secret scanning de GitHub.

**Consecuencias:** un secreto detectado se rota; el CI falla si aparece.

---

## ADR-017 — Trabajo remoto fuera de fase 1

**Contexto:** el remoto se cubría con `opencode pair --remote`; al elegir solo Claude Code, esa vía desaparece.

**Decisión:** el trabajo remoto queda **fuera de la fase 1**. No se configura remoto. OpenCode no se instala como harness; se usa solo como terminal auxiliar de documentación y git (ADR-028).

**Consecuencias:** no hay requisito de acceso remoto en la fase 1. Si se retoma, se decidirá con una ADR nueva (SSH/tmux u otra opción).

---

## ADR-018 — `productId` estable en lugar de nombre como clave

**Estado:** aprobada.

**Contexto:** hoy el cruce de hallazgos, marcas, fotos y observaciones usa el nombre del producto; renombrar rompe los datos.

**Decisión:** añadir `productId` y migrar las claves actuales usando el nombre como `legacyName`.

**Consecuencias:** migración de datos y compatibilidad con exports antiguos.

---

## ADR-019 — Base de datos de fase 2

**Estado:** abierta.

**Contexto:** no se ha decidido backend ni base de datos.

**Opciones:** Supabase, Firebase, backend propio (Node/Nest + Postgres), PocketBase, etc.

**Decisión:** se decide al final de la fase 1 con criterios de coste, auth, offline y esfuerzo.

**Consecuencias:** la fase 1 no debe acoplarse a ninguna.

---

## ADR-020 — App antigua solo en `old/`, fuera de la build

**Estado:** aprobada. Opción a.

**Contexto:** conservar la app antigua ayuda a comparar, pero puede confundir y añadir peso.

**Decisión:** la app antigua se conserva en `old/` solo como código de referencia. Queda fuera de la build, del lint, de los tests y de la publicación.

**Consecuencias:** sirve para comparar paridad; no se publica. Se puede eliminar tras la paridad si deja de aportar.

---

## ADR-021 — Prerender/SSG para rutas públicas

**Estado:** aprobada. ADR-058 difirió la ruta `/calculadora` a `seo-geo-base`, que la publica.

**Contexto:** la app actual es una sola URL y depende de JavaScript; los buscadores y muchos agentes de IA no ven el contenido.

**Decisión:** prerenderizar las rutas públicas con Angular en la build. La app sigue siendo SPA para los datos del usuario, pero el HTML inicial contiene el contenido principal, metadatos y JSON-LD.

**Consecuencias:**
- Rutas públicas: `/`, `/calculadora`, `/juegos/<game>`, `/juegos/<game>/<expansion>`, `/glosario`, `/faq`, `/metodologia`, `/sobre`.
- Rutas privadas con `noindex`: favoritos, wishlist, obtenidos, ajustes, import/export.
- El catálogo se lee en build para generar las páginas; los datos de usuario no se prerenderizan.
- El despliegue sirve HTML estático por ruta, no solo `index.html`.

---

## ADR-022 — Política de bots de IA

**Estado:** aprobada.

**Contexto:** se quiere aparecer en respuestas de IA sin regalar necesariamente el corpus de entrenamiento.

**Decisión:**
- Permitir bots de búsqueda: `Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`.
- Decidir el entrenamiento aparte: `GPTBot`, `ClaudeBot`, `CCBot`, `Google-Extended`.
- `Google-Extended` no controla AI Overviews; esas usan Googlebot.
- `llms.txt` es opcional y no se considera factor de ranking.

**Consecuencias:** `robots.txt` explícito y revisable; la decisión de entrenamiento se puede cambiar sin afectar a la búsqueda.

---

## ADR-023 — Documentación canónica en `02-DOCS`

**Estado:** aprobada.

**Contexto:** la constitución y el resto de documentos estaban solo en el vault.

**Decisión:** la fuente canónica vive en `02-DOCS/wiki/` del repo. El vault mantiene espejos de lectura.

**Consecuencias:** el agente lee rutas del repo; el vault se sincroniza a mano o con script. La constitución canónica es `02-DOCS/wiki/sdd/constitution.md`.

---

## ADR-024 — Alcance de `bootstrap`

**Estado:** aprobada (2026-12-07). Aprueba el alcance, no la spec.

**Contexto:** el TO-DO listaba la PWA en 1.1 y en 1.15, y la detección de secretos seguía pendiente de la fase 0.

**Decisión:** primera spec, `bootstrap` sola. Incluye portada mínima es/en y detección de secretos en el CI. La preview y la PWA pasan a `pwa-release`.

**Consecuencias:** la web pública no corre riesgo; `bootstrap` no entrega funciones al usuario final. Ver [spec](specs/bootstrap.md).

**Alternativas:** unir `bootstrap` con la calculadora libre; descartada por el usuario.

---

## ADR-025 — Metadatos y bloqueo de integración en `bootstrap`

**Estado:** aprobada (2026-12-07). ADR-029 sustituye lo relativo a `/en/` y `hreflang`.

**Contexto:** el borrador aplazaba los metadatos de la portada, contra el art. 12.2, y no impedía integrar un cambio fallido.

**Decisión:** `/` y `/en/` nacen con idioma declarado, título, descripción, canonical y `hreflang` recíproco. JSON-LD, sitemap y robots esperan a `seo-geo-base`. También espera el contenido del art. 12.8 (respuesta amplia, fuentes y fecha): es obligatorio antes de publicar. Un fallo en una comprobación obligatoria bloquea la integración en `develop`.

**Consecuencias:** la parte de JSON-LD del art. 7.6 y el art. 12.4 se cumplen en `seo-geo-base`, antes de publicar. El usuario activa la regla en GitHub. Detalle en la [spec](specs/bootstrap.md).

---

## ADR-026 — Licencia de PrimeNG 22

**Estado:** cerrada por ADR-034 (2026-12-08).

**Contexto:** `primeng@22.1.6` es comercial y exige clave. La licencia gratuita admite particulares y organizaciones pequeñas, y pide renovarla cada año. Sin clave válida puede mostrar un aviso.

**Opciones:** aceptar la licencia gratuita; usar otra biblioteca; crear los componentes necesarios.

**Decisión:** crear los componentes necesarios (ADR-034). `bootstrap` no instala PrimeNG porque no lo usa.

**Consecuencias:** debe cerrarse antes de la primera spec con componentes. Cambiar de biblioteca exige enmendar la constitución.

---

## ADR-027 — Diseño técnico de `bootstrap`

**Estado:** aprobada (2026-12-07), con el [plan](plans/bootstrap.md). ADR-029 sustituye lo relativo al idioma por dirección y ADR-074 sustituye que ambos diccionarios vayan incluidos en el paquete.

**Decisión:** la dirección determina el idioma y ambas portadas se prerenderizan. Los diccionarios se incluyen en la compilación, no se descargan (cambia Arquitectura §8). El CI usa nueve trabajos independientes. NgRx Signals se instala cuando haya estado que gestionar.

**Consecuencias:** cambiar un texto exige recompilar; el CI repite trabajo a cambio de que ningún fallo quede oculto.

---

## ADR-028 — OpenCode como terminal auxiliar de documentación

**Estado:** aprobada (2026-12-07). Enmienda el art. 11.2 de la constitución.

**Contexto:** Claude Code ejecuta el harness y las fases RSC. El usuario quiere usar OpenCode para documentar, revisar y llevar git sin gastar tokens de Claude.

**Decisión:** OpenCode se usa solo como terminal auxiliar de documentación, revisión y git. No implementa código, no ejecuta fases RSC y no sustituye a Claude Code como harness. `/documentar` vive en OpenCode y sincroniza `02-DOCS` con el vault.

**Consecuencias:** Claude Code sigue siendo la única vía de implementación y de hooks. El handoff entre terminales se hace con `02-DOCS/wiki/sdd/progress/<slug>.md` y git. No se editan los mismos archivos desde ambas terminales a la vez.

**Alternativas:** mantener OpenCode fuera del flujo; instalar RSC también en OpenCode. Descartadas por coste y por duplicar hooks.

---

## ADR-029 — Una sola URL para ambos idiomas

**Estado:** aprobada (2026-12-07). Enmienda los arts. 12.2 y 12.3 de la constitución.

**Contexto:** las rutas se repetían por idioma y el usuario no necesita `/en/` en la URL.

**Decisión:** cada página tiene una URL, prerenderizada en español. El idioma se cambia con botones y se guarda en `boostermath.v2.language`. La primera visita es en español.

**Consecuencias:** los buscadores solo ven el español; no hay enlaces directos en inglés ni `hreflang`; sin JavaScript se lee solo en español. Quien eligió inglés puede ver un instante el español al recargar.

**Alternativas:** mantener `/en/` con una lista de páginas compartida. Descartada por el usuario, que acepta que el inglés no salga en Google.

---

## ADR-030 — MCPs instalados en fase 1

**Estado:** aprobada (2026-12-08). Concreta la fase 1 de ADR-013.

**Contexto:** ADR-013 preveía cinco MCPs sin instalar. El paquete npm de GitHub que figuraba en la documentación está abandonado.

**Decisión:** instalar `angular-cli`, `playwright`, `chrome-devtools` y `context7`. GitHub no se instala: `gh` ya cubre esa función. Las versiones se fijan con un `package-lock.json` en `01-TOOLS/MCP`, fuera de las dependencias de la app.

**Auditoría (2026-12-08):** los 108 paquetes tienen firma de npm válida, sin vulnerabilidades conocidas ni scripts de instalación. Playwright y Chrome DevTools acreditan que se compilan en sus repositorios oficiales. Se buscó código ofuscado, ejecución de procesos, acceso a credenciales y destinos de red en los paquetes principales, sin indicios maliciosos; no se leyó línea a línea. `chrome-devtools` busca la pantalla (`DISPLAY`) en el entorno de otros procesos; solo toma ese valor.

**Consecuencias:** cambiar una versión exige repetir la auditoría. Context7 no acredita su compilación y recibe las consultas, por lo que no deben llevar datos privados; se eligió una versión con más de una semana.

**Alternativas:** `npx` con `@latest`, que ejecuta código nuevo sin revisar; Context7 alojado, cuyas instrucciones pueden cambiar a distancia. Descartadas.

---

## ADR-031 — Reglas de `price-rule` que cambian la app antigua

**Estado:** aprobada (2026-12-08), con la [spec](specs/price-rule.md). Cambia RF-017.

**Contexto:** la app antigua lee mal los precios con miles, da veredictos contradictorios si Ideal supera al Máximo y muestra precios por sobre negativos.

**Decisión:** el punto separa miles y la coma, decimales. Si Ideal supera al Máximo, manda el Máximo. El precio por sobre no baja de 0. La regla de precios exige al menos un 90 % de cobertura, medida con `@vitest/coverage-v8` 5.1.2.

**Consecuencias:** `17.99` deja de ser un precio válido. Los productos cuyos extras superan el precio empatan a 0.

**Alternativas:** copiar la app antigua; aceptar coma o punto como decimal. Descartadas por el usuario.

---

## ADR-032 — Alcance de `storage`

**Estado:** aprobada (2026-12-08), con la [spec](specs/storage.md).

**Contexto:** el TO-DO une guardado, migración y repositorios en `data-layer`. La migración depende del `productId`, que aún no existe. La app antigua puede sobrescribir datos ilegibles y pisar lo guardado en otra pestaña.

**Decisión:** `storage` entrega solo el guardado. Un dato dañado o más nuevo se conserva y no se sobrescribe sin confirmación. Las pestañas se sincronizan.

**Consecuencias:** migración y repositorios siguen pendientes en `data-layer`.

**Alternativas:** hacer todo `data-layer`; apartar una copia del dato dañado; que gane la última pestaña. Descartadas por el usuario.

---

## ADR-033 — Alcance de `data-layer` y limpieza al migrar

**Estado:** aprobada (2026-12-08), con la [spec](specs/data-layer.md).

**Contexto:** la app antigua guarda una copia entera del catálogo y conserva hallazgos y marcas de productos que ya no existen.

**Decisión:** `data-layer` incluye catálogo, `productId`, datos del usuario y migración. De un producto del catálogo se guarda solo lo editado. Los datos sin producto se unen a uno coincidente o no se migran.

**Consecuencias:** es una excepción a «sin pérdida» (RF-096), elegida por el usuario. Los datos antiguos no se borran.

**Alternativas:** dejar la migración para otra tarea; conservar sin mostrar los datos sin producto. Descartadas por el usuario.

---

## ADR-034 — Componentes propios y alcance de `catalog`

**Estado:** aprobada (2026-12-08). Aprueba el alcance, no la spec. Sustituye a ADR-007, cierra ADR-026 y enmienda los arts. 3.3 y 4.7 de la constitución.

**Contexto:** PrimeNG 22 exige una clave que se renueva cada año. El TO-DO une consultar y editar el catálogo, y no asigna los extras ni los umbrales a ninguna spec.

**Decisión:** componentes propios sobre HTML nativo, sin PrimeNG. `catalog` incluye consultar y calcular, con extras y umbrales; crear y editar pasa a `catalog-edit`.

**Consecuencias:** sin licencia y con menos peso. La accesibilidad de los componentes corre de nuestra cuenta. Ya no procede el MCP de PrimeNG.

**Alternativas:** licencia gratuita de PrimeNG; aplazar la decisión; hacer todo el catálogo junto. Descartadas por el usuario.

---

## ADR-035 — Orden de los límites y momento del error

**Estado:** aprobada (2026-12-09). Resuelve dos puntos de la cola de decisiones de `catalog`.

**Contexto:** el veredicto marca «Compra» hasta el punto medio entre Ideal y Máximo. Con un Ideal mayor que el Máximo, ese punto queda por encima del Máximo y desaparece «Aceptable». Además, el error de un límite salía mientras se escribía, como en `6,`.

**Decisión:** un Ideal mayor que el Máximo es un límite no válido: no se guarda y se ve un error propio. Ideal igual a Máximo es válido. Como hasta ahora, cada valor válido se guarda al escribirlo, así que queda el último válido: al teclear `7,5` con Máximo 7, queda guardado 7. El error de un límite se ve al salir del campo y se oculta mientras se escribe.

**Consecuencias:** al cambiar un límite, el otro campo vuelve a mostrar su valor guardado. Los límites ya guardados con Ideal > Máximo no se corrigen solos.

**Alternativas:** aceptar cualquier orden; intercambiar los valores en silencio; mostrar el error tras una pausa al escribir. Descartadas.

---

## ADR-036 — Expansión de un juego desconocido

**Estado:** aprobada (2026-12-09). Resuelve el tercer punto de la cola de decisiones de `catalog`.

**Contexto:** una expansión puede apuntar a un juego que no está en el catálogo ni entre los del usuario, por ejemplo tras migrar datos antiguos. La spec de `catalog` no lo detalla.

**Decisión:** se mantiene la paridad con la app antigua (`gameOf` en `old/app.js`): la expansión se muestra en el primer juego visible. No se oculta ni se borra.

**Consecuencias:** el usuario no pierde de vista sus expansiones migradas. Puede verse una expansión en un juego que no es el suyo hasta que `catalog-edit` permita cambiarla de juego.

**Alternativas:** ocultarla de la lista. Descartada: escondería datos del usuario.

---

## ADR-037 — Alcance de `css-bem`

**Estado:** aprobada (2026-12-09), en piloto automático.

**Contexto:** las clases CSS no siguen ninguna convención y Arquitectura §9 no las nombra. Una regla solo escrita no se cumplió en `reglas-codigo`.

**Decisión:** aplicar BEM (`bloque__elemento--modificador`) a todas las clases existentes y hacerlo obligatorio en tres capas: regla en Arquitectura §9/§10, punto en `REVIEW.md` y comprobación automática dentro de `npm run check`. Las pruebas E2E no localizan por clase. Sin cambios visibles.

**Consecuencias:** las tareas siguientes copian §10.11 en su plan y `npm run check` falla con una clase no BEM, de otro bloque o con un selector por etiqueta en un componente. Se añaden `stylelint` y `postcss-scss` como dependencias de desarrollo (aprobadas por el usuario) y un comprobador propio para las plantillas. Lo transversal pasa a tokens, `_variables.scss`, `_mixins.scss` y bloques globales (`back-link`, `notice`). La tarjeta de la última expansión visitada recupera su resaltado, que un fallo de especificidad ocultaba (confirmado por el usuario el 2026-12-09).

**Alternativas:** solo escribir la regla. Descartada: el código actual seguiría siendo el ejemplo que se copia.

---

## ADR-038 — Alcance de `catalog-edit` y `product-edit`

**Estado:** aprobada (2026-12-09), en piloto automático, con la [spec](specs/catalog-edit.md).

**Contexto:** el TO-DO asigna a `catalog-edit` crear y editar juegos, expansiones y productos, restaurar expansiones y cambiar fotos y observaciones. En la app antigua son cuatro diálogos, más un editor del CSV en bruto y copiar/mover productos. Todo junto supera el presupuesto de revisión (400 líneas, 12 archivos).

**Decisión:** se divide en dos specs. `catalog-edit`: crear, editar, borrar u ocultar juegos y expansiones, restaurar expansiones del catálogo y cambiar de juego las propias. `product-edit`: crear, editar y borrar productos, foto y observaciones. Las imágenes se ponen por enlace o subiendo un archivo desde `catalog-edit` (adelanta RF-101 y RF-102 para juegos y expansiones). El editor del CSV en bruto no se migra: lo sustituyen los formularios. Copiar y mover productos queda como tarea aparte.

**Consecuencias:** una expansión propia nueva empieza vacía hasta que llegue `product-edit`. §1.12 del TO-DO conserva solo la foto de producto. Se pierde paridad con el CSV en bruto.

**Alternativas:** una sola spec; tres specs; solo enlaces para las imágenes; incluir copiar/mover o el CSV. Descartadas por el usuario.

---

## ADR-039 — `@angular/forms` para Signal Forms

**Estado:** aprobada por el usuario (2026-12-09), con el [plan](plans/catalog-edit.md) de `catalog-edit`.

**Contexto:** Arquitectura §3.2, §7.1 y §10.4 piden Signal Forms para los formularios. Ese API vive en `@angular/forms/signals`, y el paquete no estaba instalado porque hasta `catalog-edit` no había formularios.

**Decisión:** instalar `@angular/forms` `~22.3.0`, la misma versión que el resto de Angular.

**Consecuencias:** los formularios siguen la arquitectura tal cual. Paquete oficial de Angular, sin licencia ni servicio externo. AC15 de `catalog-edit` lo admite como única dependencia nueva. Trae dos dependencias transitivas: `@standard-schema/spec` (nueva, solo tipos) y `zod`, que ya estaba en el lockfile y pasa de desarrollo a producción.

**Alternativas:** campos nativos con signals y validación propia, enmendando la arquitectura. Descartada por el usuario.

---

## 2026-12-09 — Edición de un juego del catálogo guarda sus tres campos  (feature: catalog-edit, task: T002)

**Contexto:** la spec dice que de lo del catálogo solo se guarda lo que cambia. El formato de `gameEdits` (de `data-layer`) exige nombre, icono e imagen a la vez, y la tarea no puede cambiar formatos.

**Opciones:** guardar los tres campos cuando alguno cambia; cambiar el formato con una versión nueva.

**Decisión:** guardar los tres campos si alguno difiere del original y quitar la edición si todos coinciden.

**Por qué:** no cambia el formato guardado. Lo que se pierde es poco: si el catálogo cambia después un campo del juego que el usuario no tocó, en ese navegador se sigue viendo el valor antiguo. Las expansiones sí guardan solo lo que cambia.

---

## 2026-12-09 — La portada pasa a la feature `catalog`  (feature: catalog-edit, task: T005)

**Contexto:** la spec pone «crear juego» y «mostrar juegos ocultos» en la portada. La portada vivía en `features/home`, y la regla de capas (Arquitectura §1, `check:layers`) prohíbe que una feature importe otra. El formulario de juego es de `catalog`.

**Opciones:** mover la portada a `features/catalog/home-page`; subir el formulario y el editor a `shared`; poner esas acciones en otra página.

**Decisión:** mover la portada a `features/catalog/home-page`. Las claves i18n `home.*` no cambian.

**Por qué:** la portada ya es la entrada al catálogo: lista los juegos y ofrece la última expansión. `shared` no puede tener lógica de dominio, y otra página cambiaría la spec.

---

## 2026-12-09 — Dónde se ve el icono o la imagen de un juego  (feature: catalog-edit, task: T005)

**Contexto:** la spec dice que la imagen de un juego se muestra en lugar de su icono, pero no dice dónde. Hasta ahora no se mostraba ninguno de los dos.

**Opciones:** cabecera, portada y título de la página del juego; solo portada y título.

**Decisión:** portada y título de la página del juego, con el componente compartido `game-mark`. La cabecera no cambia.

**Por qué:** la cabecera es la zona más estrecha en móvil, y sus capturas se aprobaron en `catalog`. Los iconos se eligen con botones de opción nativos; el lector de pantalla lee el nombre del propio emoji, así que no se traducen 40 nombres.

---

## 2026-12-09 — Los errores de los campos se traducen con el diccionario  (feature: catalog-edit, task: T005)

**Contexto:** `check:i18n` exige claves literales en el pipe `translate`, y los errores de Signal Forms llegan como claves en una variable.

**Opciones:** traducir con `TranslateService.instant`; leer el diccionario incluido en la compilación según el idioma activo.

**Decisión:** `translateKey(idioma, clave)` en `core/i18n` lee el diccionario. `field-error` lo usa de forma reactiva al idioma. Las claves de error siguen escritas como literales en las reglas, así que `check:i18n` las comprueba.

**Por qué:** `instant` depende del orden en que se aplica el cambio de idioma y podría mostrar el texto anterior.

---

## 2026-12-09 — Resultado «bloqueado» y aviso común al guardar  (feature: catalog-edit, task: T005)

**Contexto:** la revisión de T005 vio que ocultar el último juego visible, o editar algo borrado en otra pestaña, no cambiaba nada y aun así la pantalla actuaba como si hubiera guardado. Además, el aviso de fallo se repetía en cada pantalla.

**Opciones:** comprobar antes de abrir el diálogo; devolver `'blocked'` cuando la acción no cambia nada; ignorarlo.

**Decisión:** `CatalogEditor` devuelve `'saved' | 'failed' | 'blocked'`, como pedía el plan §3. Con `'blocked'` no guarda, no cierra ni navega, y el componente compartido `save-notice` lo anuncia. Las claves `saveFailed` y `blocked` pasan a `common.form`.

**Por qué:** la otra pestaña puede cambiar los datos con el diálogo abierto (ADR-032). Solo la comprobación al confirmar es fiable.

---

## 2026-12-09 — Qué imagen acepta un formulario  (feature: catalog-edit, task: T005)

**Contexto:** las imágenes del catálogo son rutas `assets/…`, que no son enlaces `http`. Al editar una expansión del catálogo sin tocar su logo, el formulario lo rechazaba.

**Opciones:** aceptar cualquier ruta `assets/`; aceptar solo la imagen que ya tenía.

**Decisión:** se aceptan un enlace `http`/`https`, una subida (`data:image/` PNG, JPEG, WebP o GIF en base64) o la imagen que ya tenía. Las comprobaciones viven en `core/utils/safe-url`.

**Por qué:** cumple la spec (solo enlaces `http`/`https`, nunca SVG) sin obligar a cambiar el logo para editar otro campo.

---

## 2026-12-09 — Las fechas de salida van dentro del formulario de expansión  (feature: catalog-edit, task: T006)

**Contexto:** el plan nombraba un componente `release-field`.

**Opciones:** un componente para cada fila; filas dentro de `expansion-form` que reutilizan `text-field`.

**Decisión:** las filas viven en `expansion-form`, con `text-field` de texto y de fecha, y las reglas en `releaseRules`.

**Por qué:** solo se usan en un sitio. Un componente más solo reenviaría dos campos.

---

## 2026-12-09 — «Restaurar» pide confirmación  (feature: catalog-edit, task: T006)

**Contexto:** la revisión de T006 preguntó si «Restaurar» debe confirmarse. La tabla de la spec solo lista borrar y ocultar, pero la constitución dice que nada se borra sin confirmación, y restaurar borra las ediciones del usuario.

**Opciones:** restaurar con un clic; pedir confirmación.

**Decisión:** pide confirmación. El mensaje nombra la expansión, dice qué vuelve al catálogo y aclara que los límites y los datos de productos no cambian.

**Por qué:** se cumple la constitución y no hay forma de deshacer. Es un paso más, pero solo en una acción poco frecuente.

---

## ADR-040 — Alcance de `product-edit`

**Estado:** aprobada por el usuario (2026-12-09), en piloto automático, con la [spec](specs/product-edit.md).

**Contexto:** la app antigua borraba cualquier producto, también los del catálogo, quitando su línea del CSV. Los datos guardados de `data-layer` tienen sitio para productos propios, ediciones, foto y notas, pero no para marcar como borrado un producto del catálogo. Los extras del catálogo pueden tener un valor por idioma.

**Decisión:** `product-edit` crea productos propios en cualquier expansión, edita cualquier producto (también extras con su valor por idioma), restaura los del catálogo, borra solo los propios y cambia foto y observaciones. Los productos del catálogo no se borran ni se ocultan. Va en una sola spec; si el plan supera el presupuesto de revisión, se parte en tareas.

**Consecuencias:** el contrato de datos no cambia. Se pierde paridad: un producto del catálogo que sobra no se puede quitar de la vista.

**Alternativas:** borrar también los del catálogo, con un campo nuevo en los datos; extras con un solo valor o fuera de esta tarea; partir en dos specs. Descartadas por el usuario.

---

## ADR-041 — Foto, enlace e id de los productos de `product-edit`

**Estado:** aprobada en piloto automático (2026-12-09), con el [plan](plans/product-edit.md).

**Contexto:** cada producto tiene dos sitios para su imagen: `photo` (dato del usuario) y el campo `image` (enlace, del catálogo o editado). La migración ya pone las fotos subidas en `photo` y los enlaces del usuario en `edits.image`. Los productos propios necesitan un id que no dependa del nombre.

**Decisión:** una foto subida va a `photo`; un enlace va al campo `image`. «Quitar» quita `photo` si existe y, si no, vacía `image`: baja un escalón de RF-100. El enlace se edita solo en el diálogo de foto. Un producto propio nuevo recibe el id `<expansión>/own-<nombre normalizado>`, con sufijo si choca, y no cambia al renombrarlo.

**Consecuencias:** sin formatos nuevos; lo migrado y lo nuevo se leen igual. «Restaurar» devuelve el enlace del catálogo, pero no quita la foto.

**Alternativas:** guardar también los enlaces en `photo`; id aleatorio. Descartadas: la primera rompe lo que ya escribe la migración; la segunda da direcciones ilegibles y no aporta nada en fase 1.

---

## ADR-042 — Pirámide de tests ligera

**Estado:** aprobada por el usuario (2026-12-09).

**Contexto:** a 2026-12-09 hay 4.719 líneas de tests unitarios y 1.822 de e2e, frente a 3.831 líneas de código de la app: 1,7 líneas de test por línea de código. Escribir y releer esos tests es buena parte de los tokens de cada spec.

**Decisión:** los tests unitarios se limitan a la lógica pura y a los datos (precios, migración, almacenamiento, validaciones y stores). Las pantallas se cubren con un recorrido e2e del camino principal de cada feature, más su comprobación de accesibilidad. Solo se escribe un test de componente si el componente tiene lógica propia que el e2e no alcanza. No se testea lo que ya garantiza Angular, ni se repite la misma aserción en varios niveles. Los tests existentes se recortan cuando se toca su archivo, no en bloque. Constitución 1.4, art. 7.

**Consecuencias:** menos tests nuevos y revisiones más cortas. Un fallo de pantalla se localiza por el e2e, que es más lento de depurar. Los revisores (`refuter-tests` y `REVIEW.md`) no piden tests de componente que el e2e ya cubre.

**Alternativas:** mantener la regla anterior; usar solo e2e para la interfaz y borrar los tests de componente actuales. La segunda se descartó porque borra evidencia que ya funciona.

---

## 2026-12-09 — Datos antiguos que las reglas del formulario rechazan  (feature: product-edit, task: T003)

**Contexto:** un producto migrado puede traer un PVP 0, importes con más de dos decimales o sobres con decimales. La spec exige sobres enteros y PVP mayor que 0.

**Opciones:** normalizar en silencio al abrir el formulario; aceptar el valor guardado aunque no cumpla; mostrarlo tal cual y pedir que se corrija al guardar.

**Decisión:** se muestra tal cual. El formulario no guarda hasta que el usuario lo corrige, con el error junto al campo (AC5). Un idioma o una moneda fuera de la lista se conservan en el selector (plan §4).

**Por qué:** no cambia datos que el usuario no ha tocado y cumple las reglas de la spec. El catálogo actual no trae ninguno de esos casos.

---

## 2026-12-09 — Nombre del formulario de producto  (feature: product-edit, task: T004)

**Contexto:** el plan llama `product-form` al formulario. El tipo derivado del esquema ya se llama `ProductForm` en `product-edit.types.ts`.

**Opciones:** renombrar el tipo; llamar `ProductEditForm` al componente.

**Decisión:** el componente es `ProductEditForm`, en `features/catalog/product-edit-form/`, con selector `app-product-edit-form`.

**Por qué:** el tipo sigue el patrón de `catalog-edit.types.ts`, y un componente y un tipo con el mismo nombre no pueden importarse juntos.

---

## 2026-12-09 — Foto y observaciones sin cambios  (feature: product-edit, task: T005)

**Contexto:** si el usuario guarda el diálogo de foto u observaciones sin cambiar nada, `ProductEditor` responde `blocked` (no hay cambio). `blocked` también es la respuesta cuando el almacenamiento está bloqueado.

**Decisión:** el diálogo compara con el valor que mostraba al abrirse. Si es igual, se cierra sin llamar al editor. Si no, guarda y muestra el resultado real.

**Por qué:** así «no hay cambio» no se confunde con un aviso de almacenamiento bloqueado.

---

## 2026-12-09 — Observaciones en un diálogo  (feature: product-edit, task: T005)

**Contexto:** el plan (§2, `product-item`) ponía el campo de observaciones con «Guardar» dentro del detalle. La spec solo pide que se editen desde el detalle y se guarden al pulsar «Guardar».

**Opciones:** campo dentro de la tarjeta, que emite el texto a la página; botón «Editar observaciones» en el detalle que abre un diálogo, como la foto.

**Decisión:** diálogo `ProductNotes`, abierto desde «Editar observaciones» en el detalle.

**Por qué:** la tarjeta sigue sin guardar (solo emite eventos), y un fallo al guardar (AC9) se ve y se resuelve igual que en la foto y el formulario: el diálogo sigue abierto con el texto.

---

## 2026-12-09 — Límite del origen del PVP  (feature: product-edit, revisión de cierre)

**Contexto:** la spec limitaba el origen a 120 caracteres. La revisión de cierre encontró que 42 de los 171 productos del catálogo traen un origen más largo (hasta 258). Con esa regla no se podían editar sin recortar el texto del catálogo. La entrada de T003 («el catálogo actual no trae ninguno de esos casos») era falsa para el origen.

**Opciones:** aceptar el origen guardado aunque supere el límite; subir el límite; dejarlo y obligar a recortar.

**Decisión:** el usuario eligió subir el límite a 300 caracteres, con su propio mensaje («Máximo 300 caracteres.»).

**Por qué:** cubre todo el catálogo actual con margen y deja una sola regla para propios y del catálogo.

---

## 2026-12-09 — Productos propios con ediciones  (feature: product-edit, revisión de cierre)

**Contexto:** la migración puede dejar un producto propio con `own` y también `edits`, y la vista aplica `edits` encima de `own`. Editar ese producto solo cambiaba `own`, así que el cambio no se veía.

**Decisión:** al editar un producto propio, sus campos se guardan enteros en `own` y se quitan sus `edits`. La foto parte de `own` con las ediciones aplicadas, igual que lo que se ve. Guardar un producto ya no lo mueve al final de la lista.

**Por qué:** lo que el usuario ve y edita es siempre lo que queda guardado. No cambia el formato de los datos.

---

## ADR-043 — Alcance de `findings`

**Estado:** aprobada por el usuario (2026-12-09), en piloto automático, con la [spec](specs/findings.md).

**Contexto:** RF-030 a RF-037 piden siete funciones de hallazgos más crear un producto desde un hallazgo (RF-036), que repite el alta de `product-edit`. La app antigua tenía un formulario global de alta con selector de producto, marcas y producto nuevo. El formato guardado de los hallazgos ya existe (`data-layer`).

**Decisión:** una sola spec. El alta está en la tarjeta de cada producto. RF-036 se cumple encadenando: tras crear un producto propio se ofrece añadir su primer hallazgo. El historial se ve como tendencia en la fila y como lista completa bajo demanda. Marcas, orden por mejor precio, enlaces de tiendas y monedas quedan fuera.

**Consecuencias:** el contrato de datos no cambia. Se pierde paridad con el formulario global de la app antigua. Si el plan supera el presupuesto de revisión, se parte en tareas.

**Alternativas:** formulario global o ambos; formulario mixto con producto nuevo o diferir RF-036; solo tendencia o solo lista; dos specs. Descartadas por el usuario.

---

## ADR-044 — Identidad de un hallazgo y dónde vive su interfaz

**Estado:** aprobada en piloto automático (2026-12-09), con el [plan](plans/findings.md).

**Contexto:** el formato guardado de un hallazgo no tiene id, y se permiten repetidos. Los hallazgos del catálogo se mezclan al calcular la vista, pero esa mezcla no se guarda. Una feature no puede importar otra, y la tarjeta de producto está en `features/catalog`.

**Decisión:** cada acción recibe la posición en la lista ya mezclada con el catálogo y el hallazgo que la pantalla tenía. Si no coinciden, no se cambia nada. Las acciones se aplican sobre la lista mezclada y se guarda el resultado, con las claves de los hallazgos del catálogo. La interfaz de hallazgos va en `features/catalog`.

**Consecuencias:** el contrato de datos no cambia. Si otra pestaña cambia la lista, la acción se rechaza y hay que repetirla. Cuando `marks` o las vistas globales necesiten las filas, subirán a `shared`.

**Alternativas:** añadir un id a cada hallazgo (cambia el formato y la migración); identificar por `findingKey` (no es único); feature `findings` aparte (no puede usarla la tarjeta). Descartadas.

---

## ADR-045 — Alcance de `marks`

**Estado:** aprobada por el usuario (2026-12-09), en piloto automático, con la [spec](specs/marks.md).

**Contexto:** RF-040 a RF-045 piden marcar favorito, wishlist y obtenido, y verlos en vistas globales. En la app antigua cada vista era un filtro global con su propio orden, y eso se mezcla con `search-filter-sort` (F13). El formato guardado de las marcas ya existe (`data-layer`).

**Decisión:** marcas en la tarjeta de cada producto; tres vistas privadas (`/favorites`, `/wishlist`, `/obtained`) con la misma tarjeta, su juego y su expansión. Favoritos en lista única por prioridad; Wishlist y Obtenidos agrupados por juego y expansión. En la ficha, los obtenidos bajan al final bajo «Obtenidos». Sin filtros ni orden elegible: van en `search-filter-sort`.

**Consecuencias:** el contrato de datos no cambia. La tarjeta tiene que poder usarse fuera de la ficha de expansión (ADR-044 ya lo preveía). `search-filter-sort` parte de vistas con orden fijo.

**Alternativas:** fila compacta en las vistas (sin calcular ni añadir hallazgos); todo agrupado; lista única para todo (no cumple RF-044); obtenidos en su sitio dentro de la ficha. Descartadas por el usuario.

---

## ADR-046 — Las vistas de marcas viven en `catalog`, con `product-panel`

**Estado:** aprobada por el usuario (2026-12-09), con el [plan](plans/marks.md). Sustituye la consecuencia de ADR-044 «cuando `marks` necesite las filas, subirán a `shared`».

**Contexto:** las vistas de `marks` usan la tarjeta completa (ADR-045). La tarjeta vive en `features/catalog` y sus diálogos los abre la ficha de expansión. Una feature no importa otra (arquitectura §1) y `shared/ui` no tiene lógica de dominio (§15). El §13 dibuja `marks` como feature propia.

**Decisión:** `/favorites`, `/wishlist` y `/obtained` son una página de `features/catalog`. Se saca `product-panel`, la tarjeta con todos sus diálogos y acciones, y `ProductRows`, las filas de una expansión; los usan la ficha y las vistas. No se crea `features/marks`.

**Consecuencias:** se cumple §1 sin mover dominio a `shared`. `features/catalog` crece. El §13 de arquitectura deja de tener `marks` como feature separada; se corrige con la documentación de la rama.

**Alternativas:** `features/marks` y subir tarjeta, hallazgos, formularios y editores a una carpeta de `shared` con dominio (cambia §15 y mueve unos 15 ficheros); `features/marks` con fila compacta (deshace ADR-045). Descartadas por el usuario.

---

## ADR-047 — Dónde van las marcas en la tarjeta

**Estado:** aprobada (tarea `marks` T004, 2026-12-10).

**Contexto:** la spec de `marks` no fija el sitio de los botones. El E2E de teclado de `catalog` (AC13) recorre precio, «Detalles» y sus controles seguidos.

**Decisión:** las marcas y la prioridad van después de «Detalles» y antes de «Hallazgos», con el mismo orden visual y de tabulación.

**Consecuencias:** el recorrido de teclado anterior no cambia. Al abrir «Detalles», las marcas bajan. Al pasar un producto a «Obtenidos» su tarjeta se crea de nuevo: se pierde el precio escrito y se cierran sus desplegables.

**Alternativas:** marcas junto al nombre o junto al precio; rompen el E2E existente.

---

## ADR-048 — Guardar la prioridad sin mover la tarjeta bajo el puntero

**Estado:** aprobada (tarea `marks` T005, 2026-12-10).

**Contexto:** al guardar la prioridad al salir del campo, Favoritos se reordena entre pulsar y soltar: se perdían clics y el foco volvía al campo.

**Decisión:** si el puntero está pulsado al salir del campo, se guarda al soltar. El foco queda en lo pulsado; al salir con teclado queda en el campo (AC5b). `valueChange` y `priorityChange` emiten `{ value, keepFocus }`.

**Consecuencias:** cambia la interfaz prevista en el plan. En pantalla táctil solo está probado en Chromium emulado.

---

## ADR-049 — Alcance de `search-filter-sort`

**Estado:** aprobada por el usuario (2026-12-10), en piloto automático, con la [spec](specs/search-filter-sort.md).

**Contexto:** RF-050 a RF-055 y RF-006 piden buscar, filtrar, ordenar, contar y recordar la vista. La app antigua tenía búsqueda, filtros por estado, idioma, sobres y tipo de extra, doce órdenes y un contador (F12 a F14). Las vistas de marcas ya existen con orden fijo (ADR-045).

**Decisión:** búsqueda por nombre (sin mayúsculas ni acentos), filtros de estado, idioma, sobres y tipos de extra, los doce órdenes de la app antigua, contador «X de N» y «Quitar filtros», en la ficha de expansión y en Favoritos, Wishlist y Obtenidos. El orden por defecto de cada lista es el de `marks`. Se recuerdan el orden y los filtros en el navegador, un juego común a las fichas y uno por vista; la búsqueda no. La URL no cambia.

**Consecuencias:** hace falta guardar un dato general nuevo (ADR-050). La ficha publicada sigue en el orden del catálogo. Sin búsqueda global ni filtros en la URL.

**Alternativas:** solo buscador; órdenes reducidos; filtros en la URL; búsqueda global. Descartadas por el usuario (P1 a P4).

---

## ADR-050 — Filtros guardados en una clave propia y lógica pura en `core`

**Estado:** aprobada (2026-12-10), en piloto automático, con el [plan](plans/search-filter-sort.md) (T006).

**Contexto:** ADR-049 pide recordar orden y filtros. Las claves de almacenamiento actuales no tienen dónde: `preferences` guarda ayuda y aviso, y cambiarla exige subir su versión. Los filtros llevan schema (art. 4.3) y la regla de mejor precio es lógica de precio (art. 4.4). `core` no importa `features` (§1).

**Decisión:** clave nueva `boostermath.v2.list-filters`, versión 1, con un juego por lista (`expansion`, `favorite`, `wished`, `obtained`), abierta solo por `UserDataRepository` y guardada con `isConfirmed`, como el idioma. `PRODUCT_FILTER_SCHEMA` y las funciones de filtrar y ordenar viven en `core/data/product-filter.ts`, porque la definición guardada las necesita; el mejor precio vive en `core/domain/pricing`. El panel genérico va en `shared/ui/filter-panel`, sin dominio.

**Consecuencias:** un contrato de datos nuevo, sin migración (la app antigua no guardaba filtros). Se documenta en arquitectura §5.2. El schema no está en `features/catalog/*.types.ts` (§2) por la regla de capas.

**Alternativas:** subir `preferences` a versión 2 (mezcla datos de distinta vida y obliga a migrar); una clave por lista (cuatro claves para un mismo dato); guardar en la URL (descartado por ADR-049).

---

## ADR-051 — Trabajar siempre con lo último estable de Angular

**Estado:** aprobada (2026-12-10)

**Contexto:** el proyecto va en Angular 22.3, pero conserva formas antiguas, como `@Injectable({ providedIn: 'root' })` en vez de `@Service()`. Nada obligaba a revisar lo nuevo.

**Decisión:** se usa la última mejora estable de la versión instalada. Lo preliminar y lo experimental no entra; se apunta y se revisa al subir de versión. La regla vive en arquitectura §10.12. La puesta al día es la tarea `angular-22`, que va antes que las demás y aplica las mejoras de una en una.

**Consecuencias:** cada subida de versión incluye leer el registro de cambios y actualizar las reglas.

**Alternativas:** usar también lo preliminar (puede cambiar sin aviso); actualizar solo al tocar cada fichero (deja dos formas conviviendo).

---

## ADR-052 — Alcance de `calendar-news`

**Estado:** aprobada por el usuario (2026-12-10), en piloto automático, con la [spec](specs/calendar-news.md).

**Contexto:** RF-060 a RF-063 y RF-070 a RF-072 piden un calendario mensual y una lista de webs de noticias, con añadidos propios y ocultación del catálogo (F17 y F18). La capa de datos ya lee `calendario.json` y `noticias.json` y ya migra `cal` y `news` de la app antigua a `boostermath.v2.calendar` y `boostermath.v2.news`.

**Decisión:** dos páginas privadas, `/calendar` y `/news`, con enlace en la cabecera. El calendario muestra solo el archivo de calendario del catálogo y las entradas propias; las expansiones y productos con fecha no aparecen (P1). Bajo la rejilla se listan las entradas del mes visible y, al elegir un día, solo las de ese día (P2). Las entradas y webs propias se añaden y se quitan, sin edición; las del catálogo se ocultan y se restauran todas a la vez. Sin exportar, importar ni modo sin conexión.

**Consecuencias:** el contrato de datos no cambia. Lo ocultado en la app antigua sigue oculto porque se conservan sus claves (`s|fecha|título` y el enlace). Una entrada del catálogo que cambia de fecha o título vuelve a verse.

**Alternativas:** sumar las fechas de expansiones y productos propios, o calcularlo todo desde ellos (rompe lo ya ocultado); listar solo el día elegido, como la app antigua; listar las próximas salidas. Descartadas por el usuario.

---

## ADR-053 — Calendario y noticias como dos features, con la lógica pura en `core`

**Estado:** aprobada (2026-12-10), en piloto automático, con el [plan](plans/calendar-news.md).

**Contexto:** el §13 de arquitectura dibuja `calendar` y `news` como features. Las dos solo comparten patrones (ocultar, restaurar, añadir y quitar), no pantallas. El catálogo de fechas y webs ya se carga en `CatalogRepository`, pero `CatalogStore` no lo expone. Las definiciones guardadas viven en `core/data/user-data.ts`, y la lógica pura de datos del proyecto vive en `core/data` (ADR-050).

**Decisión:** `features/calendar` y `features/news`, cada una con su página, su editor inyectable y su formulario. La mezcla, ocultación, alta y baja son funciones puras en `core/data/calendar.ts` y `core/data/news.ts`; la rejilla del mes y los nombres de mes y día, en `core/utils/month.ts`. `CatalogStore` expone las fechas, las webs y si se han podido cargar. El guardado atómico que repiten los editores pasa a `core/storage`.

**Consecuencias:** se cumple §1 sin tocar `features/catalog`, salvo para usar el guardado común. La cabecera gana un grupo de enlaces. `check-meta` comprueba que las dos rutas no se prerenderizan.

**Alternativas:** una sola feature `calendar-news` (mezcla dos dominios); la lógica dentro de cada feature (rompe la costumbre de `core/data` y deja la migración y la lógica en capas distintas).

---

## ADR-054 — Piezas y textos comunes de las listas propias

**Estado:** aprobada (2026-12-10), en piloto automático, al implementar T003 del [plan](plans/calendar-news.md).

**Contexto:** las páginas de calendario y noticias repetían la estructura, la confirmación, el guardado de quitar, ocultar y restaurar, y casi los mismos textos. El plan daba a cada editor los tres métodos y a cada feature sus textos de confirmación.

**Decisión:** los editores exponen un objeto `commits` (`remove`, `hide`, `restore`) creado por `core/data/own-commits.ts`, en lugar de los tres métodos de las interfaces del plan. Las confirmaciones usan textos comunes y neutros (`common.own`). La estructura vive en `app-own-page`, `app-own-actions` y `app-own-form`; cada página les pasa sus textos.

**Consecuencias:** cambia la redacción de las confirmaciones de noticias. Una tercera lista propia reutiliza las piezas sin tocarlas.

**Alternativas:** repetir los tres métodos y los textos en cada feature (rompe §10.8 de arquitectura).

---

## ADR-055 — `core/data` por tema, no por tipo de fichero

**Estado:** aprobada (2026-12-11), en la rama `feature/revision-codigo`.

**Contexto:** `core/data/` tenía 18 ficheros planos (más sus `.spec.ts`) y seguía creciendo. Costaba ver qué pertenece a qué.

**Decisión:** se divide en subcarpetas por tema: `catalog/`, `user/`, `product/`, `finding/`, `library/` y `lists/`. Cada fichero se lleva su `.spec.ts`. Solo se mueven ficheros y se arreglan imports; no cambia ninguna línea de lógica. Dentro de una carpeta los imports son relativos; entre carpetas, `@core/data/<tema>/<fichero>`. Sin barrels. `core/data` sigue siendo el área para `tools/code-map.mjs`.

**Ampliación (2026-12-11):** `shared/ui/` sigue el mismo criterio por tema: `form/` (field-control, text-field, select-field, image-field, field-error, form-actions, save-notice), `dialog/` (form-modal, confirm-dialog, load-error-dialog) y `own/` (own-page, own-form, own-actions). `picture`, `game-mark` y `filter-panel` quedan sueltos. Solo se mueven ficheros y se arreglan imports; selectores y clases no cambian.

**Consecuencias:** hay ciclos entre carpetas (por ejemplo `product` <-> `user`, `catalog` <-> `library`) porque los temas comparten tipos. No se han tocado; si molestan, se sacan los tipos comunes a un tema propio.

**Alternativas:** agrupar por tipo (`services/`, `stores/`, `utils/`): descartada, separa ficheros que cambian juntos y casi todo son funciones puras.

---

## ADR-056 — `jscpd` comprueba el código repetido (`check:dup`)

**Estado:** aprobada (2026-12-11), en la rama `feature/revision-codigo`. El usuario aprobó expresamente instalar `jscpd` (AGENTS.md exige aprobar las dependencias).

**Contexto:** la regla «si algo se repite 2 veces, extraer» (arquitectura §7 y §10.8) dependía de la revisión humana, y se repitió código sin que ninguna comprobación lo viera (auditoría en `progress/revision-codigo-duplicados.md`: 24 hallazgos). Ni ESLint, ni Stylelint, ni `check-bem` detectan duplicación.

**Decisión:** `jscpd` 5.4.3 como devDependency fijada, con `.jscpd.json` en la raíz y el script `check:dup`. Analiza `src/app` y `src/styles.scss` en formatos `typescript`, `markup` (HTML) y `scss`; mínimo 5 líneas y 50 tokens; umbral 0 (cualquier clon falla); ignora las líneas `import …;` (listas de imports parecidas por convención). Se excluyen `*.spec.ts` y `src/app/testing/`: con los specs incluidos aparecen 17 clones de montaje de pruebas, que son ruido de tests y no lógica de producción. Corre en `check:fast` (0,2 s) y en `check`. `tools/check-dup.test.mjs` prueba que la puerta falla con un bloque repetido y pasa con ficheros distintos. El bloque `@defer`/`@error` de §10.12 no salta con estos mínimos; si algún día salta, se justifica aquí y se ignora por ruta, no se sube el umbral.

**Consecuencias:** una devDependency más (sin dependencias de ejecución). Con 5 líneas / 50 tokens no ve repeticiones menores (por ejemplo el `@switch` de veredicto de `finding-list` y `product-item`, visible con 4 / 35); bajar el mínimo es una decisión futura. Tampoco ve repeticiones de valores sueltos en SCSS ni parecidos no literales.

**Alternativas:** script propio (descartada: reinventa un detector de clones con peor cobertura y más mantenimiento); dejarlo a la revisión humana (descartada: ya falló).

---

## ADR-057 — Tipos de cambio únicos y unión de los ya editados

**Estado:** aprobada (2026-12-12), con la [spec](specs/tools.md) (P2 y P6) y el [plan](plans/tools.md).

**Contexto:** hasta ahora cada expansión tenía sus tipos: los del catálogo (`fx` de su JSON, sobre `DEFAULT_RATES`) más los que el usuario editó (`rates` de `boostermath.v2.expansion.<id>`, que hoy solo rellena la migración desde la app antigua). El usuario pide un solo juego de tipos para toda la app y, si ya hay varios editados, que por cada moneda quede el de la expansión de lanzamiento más reciente.

**Decisión:**
- Los tipos que usa la app son uno por moneda (CNY, JPY, KRW, TWD y HKD) y se calculan, sin escribir nada, en este orden de menos a más prioridad: `DEFAULT_RATES` → referencia del catálogo → tipos heredados → ediciones del usuario.
- Referencia del catálogo: los tipos y la nota (`fx`, `fxNote`) de la expansión del catálogo de lanzamiento más reciente. Los archivos del catálogo no cambian.
- Tipos heredados: por cada moneda, el valor de `rates` de la expansión de lanzamiento más reciente que lo tenga, entre todas las del catálogo y las propias.
- Filtrar copias (2026-12-12, tras `analyze` M2): la app antigua guardaba en cada expansión una copia completa de los tipos, y la migración toma por editado todo lo que difiere del catálogo actual. Por eso, al unir, un valor heredado igual, para su moneda, a una referencia ya publicada no cuenta como editado. Referencias publicadas: las tres que aparecen en el repositorio (`old/app.js` `FX0`, `old/data/*.json`, `public/data/*.json` y su historial de git, copia `old/nav_backup`), que quedan en una constante `PUBLISHED_RATES`: BCE 16/10/2026 (CNY 7,524 · JPY 177,58 · KRW 1499,01 · TWD 36,8 · HKD 8,8316), BCE 14/10/2026 (CNY 7,4925 · JPY 177,58 · KRW 1496,54 · TWD 36,8 · HKD 8,7859) y los tipos por defecto de la app antigua, `FX0` = `DEFAULT_RATES` (CNY 7,5 · JPY 177,5 · KRW 1499 · TWD 36,8 · HKD 8,83). Se suman los `fx` de todas las expansiones del catálogo cargado, para que una referencia futura del catálogo también cuente. Una referencia que nunca estuvo en el repositorio no se conoce: si un usuario tenía esa copia, cuenta como editada.
- «Lanzamiento más reciente» es el mismo orden que ya usa la app para listar expansiones (`releaseDay`: la primera fecha de salida, con las ediciones del usuario). Sin fecha, al final; con empate, el orden del catálogo y después las propias.
- Las ediciones nuevas van a una clave propia, `boostermath.v2.rates` (versión 1: `{ edits: { <moneda>: número } }`), que abre `UserDataRepository`. Solo guarda las monedas editadas; una moneda sin editar sigue la referencia.
- La unión no es una migración que escriba: no cambia el formato ni la versión de `boostermath.v2.expansion.<id>` ni de `boostermath.v2.library`, y no borra el `rates` de cada expansión. `ExpansionInfo.rates` de las expansiones propias deja de usarse para calcular: era una copia de los tipos del momento de crearla, no una edición.
- Con el catálogo sin cargar no se guardan ediciones (spec, Error paths).

**Consecuencias:**
- Una migración desde la app antigua que llegue tarde (aplazada) se une sola, porque la unión se calcula cada vez.
- Volver a una versión anterior de la web deja los tipos por expansión intactos; esa versión ignora la clave nueva.
- El PVP en euros de las dos expansiones con la referencia del 14/10 cambia unos céntimos.
- Al leer, la app abre todas las claves de expansión para calcular la unión.
- Exportar, importar y borrar la clave nueva es de `import-export`.

**Alternativas:** migración que escribe la unión en la clave nueva y borra el `rates` de cada expansión (descartada: cambia el formato de una clave con datos, rompe la vuelta atrás y no recoge una migración aplazada); mayoría entre expansiones para la referencia (descartada: no sigue la regla de P6).

---

## ADR-058 — Herramientas en un panel transversal; `/calculadora` publicada después

**Estado:** aprobada (2026-12-12), con la [spec](specs/tools.md) (P1 y P5) y el [plan](plans/tools.md). Difiere una parte de ADR-021.

**Cambio (2026-12-14), con la [spec](specs/seo-geo-base.md) y el [plan](plans/seo-geo-base.md) de `seo-geo-base`:** `/calculadora/` entra. Es una página pública prerenderizada (`features/tools/calculator-page`) que usa la misma calculadora que el panel (`ToolsCalculator`) y el mismo borrador; no edita tipos de cambio. El panel no cambia. Sustituye en la decisión y en las consecuencias lo relativo a la falta de ruta.

**Contexto:** ADR-021 y [SEO/GEO](../product/seo-geo.md) §3.1 preveían una página pública `/calculadora`. El usuario pide que la calculadora y el conversor sean transversales: un botón «Herramientas» en la cabecera abre un panel sobre la página, montado una sola vez en el armazón de la app.

**Decisión:** las herramientas son una feature `features/tools` sin ruta. El armazón (`app`) tiene el botón y monta el panel una vez, cargado al abrirlo (`@defer`). Lo escrito vive en un servicio único y se conserva al cerrar o cambiar de página, hasta recargar. `tools` no crea `/calculadora`; si existe y qué contiene se decide en `seo-geo-base`.

**Consecuencias:** la lista de rutas públicas de ADR-021 pierde `/calculadora` hasta `seo-geo-base`. El HTML inicial de cada página solo lleva el botón, sin datos del usuario.

**Alternativas:** bloque plegable bajo la cabecera o botón flotante (descartadas por el usuario en P5); página `/calculadora` (descartada por el usuario en P1).

---

## ADR-059 — Copiar y mover un producto en una sola escritura de varias claves

**Estado:** aprobada (2026-12-12), con la [spec](specs/product-copy-move.md) y el [plan](plans/product-copy-move.md).

**Contexto:** copiar o mover un producto escribe en la clave de la expansión de destino, en la de origen al mover y en `boostermath.v2.library` si se crea la expansión de destino. Hasta ahora cada acción escribía una sola clave con `save(…, { isAtomic: true })`. La spec pide que un fallo no deje un producto duplicado, perdido ni una expansión vacía (AC8, AC15).

**Decisión:**
- Cada almacén abierto con `StorageService.open()` puede preparar su escritura (`stage`) con la misma comprobación de bloqueo que `save`. `StorageService.saveTogether` escribe todas las claves preparadas con `saveAll`, o ninguna, y solo entonces actualiza los valores en memoria. `commitAll` devuelve `'saved' | 'failed' | 'blocked'`.
- La acción es pura (`core/data/product/product-transfer.ts`) y la compone `ProductTransferEditor` en `features/catalog`.
- El producto del destino es propio, con un id nuevo (`createProduct`) y sus hallazgos copiados con ese id. Mover usa `deleteProduct` en el origen. Ningún formato guardado cambia.

**Consecuencias:** `core/storage` gana una escritura de varias claves para la UI, además de la migración. Volver a una versión anterior de la web no ve nada distinto: los formatos son los mismos.

**Alternativas:** dos escrituras atómicas seguidas, destino y después origen (descartada: si falla la segunda queda un duplicado); guardar un registro de «movimiento en curso» y repararlo al arrancar (descartada: formato nuevo para un caso que `saveAll` ya cubre).

**Nota de `implement` (2026-12-12):** si otra pestaña borra el producto o lo saca de la vista, la tarjeta y su formulario desaparecen antes de poder confirmar; el formulario deja entonces el aviso `'blocked'` en la cabecera de la página (AC8).

**Nota de revisión (2026-12-12):** si `saveAll` falla, la vuelta atrás sobrescribe sin borrar antes (solo borra las claves que no existían), ignora las escrituras rechazadas y reintenta una vez, para que las que encogen dejen sitio a las que crecen. Un destino borrado con el formulario abierto se muestra como «Ya no disponible», nunca con su id.

**Nota de cierre (2026-12-12):** las claves se escriben en este orden: biblioteca (solo si la expansión de destino es nueva), destino y, al mover, origen. Motivo: si el almacenamiento acepta una escritura y rechaza las siguientes, la vuelta atrás no puede deshacer la aceptada. Como el origen se escribe el último, el producto solo sale de él cuando todo lo demás está guardado: el peor caso es un duplicado (o una expansión nueva vacía), nunca una pérdida.

---

## ADR-060 — Importar combina en vez de reemplazar

**Estado:** aprobada (2026-12-13), con la [spec](specs/import-export.md) (P1 y P5). Se desvía a propósito de RF-093.

**Contexto:** RF-093 pedía «confirmar y reemplazar los datos correspondientes» y el inventario (F19) decía que importar «reemplaza catálogo y datos». La app antigua, en realidad, sumaba los hallazgos y las marcas, y reemplazaba el catálogo de productos y los ajustes de cada expansión del archivo. El usuario quiere poder juntar datos de dos navegadores sin perder ninguno.

**Decisión:**
- Importar combina el archivo con lo guardado. Lo que el archivo no menciona se queda; las expansiones y juegos que faltan se crean.
- Hallazgos, marcas, juegos ocultos, calendario y noticias se suman. Importar nunca desmarca ni vuelve a mostrar lo oculto.
- Los productos propios se suman: el mismo producto (por id o, si no, por nombre en la expansión) queda como en el archivo, y los locales que no están en el archivo se conservan (P5).
- Límites, «contar extras», ediciones de productos del catálogo y de la expansión: los de cada expansión del archivo reemplazan a los locales como bloque.
- Observaciones y fotos: gana el archivo en cada producto que las trae. Tipos de cambio: cada moneda editada en el archivo reemplaza a la local.
- El archivo no transmite borrados ni restablecimientos. No hay elección por importación (reemplazar o combinar).
- La tabla completa está en la spec, «Combinar».

**Consecuencias:** cambian RF-093 (`product/documentacion.md`), F19 y el caso límite de importar (`product/app-actual.md`). Importar dos veces el mismo archivo no duplica nada. Para empezar de cero, se restablece antes de importar.

**Alternativas:** reemplazar como dice RF-093 (descartada: pierde lo local); preguntar en cada importación (descartada por el usuario en P1); quitar los productos propios locales que no estén en el archivo, como la app antigua (descartada por el usuario en P5).

---

## ADR-061 — Foco al cambiar de página y anuncios propios, sin CDK

**Estado:** aprobada en piloto automático (2026-12-14), con el [plan](plans/i18n-a11y.md) de `i18n-a11y`.

**Contexto:** la spec `i18n-a11y` pide mover el foco al título al cambiar de página, un enlace «Saltar al contenido» y confirmaciones solo para lector de pantalla que se repiten si la acción se repite. Angular CDK trae `LiveAnnouncer` y `FocusMonitor`, pero no es dependencia del proyecto (ADR-034: componentes propios). La comprobación de idiomas solo mira claves, no textos escritos en las plantillas.

**Decisión:**
- Un servicio `PageFocus` en `shared/services` enfoca el `h1` de la página tras cada `NavigationEnd` que cambia la ruta, salvo la primera carga y la recarga de la misma URL, con `preventScroll`. El enlace para saltar y el cierre de un diálogo sin botón de origen usan el mismo servicio.
- Un servicio `Announcer` en `shared/services` y una región `role="status"` oculta en el armazón. Como lo de fuera de un diálogo modal queda inerte, `FormModal` pinta otra dentro de cada diálogo (panel de herramientas, «primer hallazgo») y llama a `Announcer.clear()` antes de abrirlo, para no repetir una confirmación anterior. Vacía la región y escribe el texto en la siguiente vuelta, para que la misma confirmación se vuelva a oír.
- `SaveOutcome` recibe el `Announcer` y anuncia solo cuando quien llama nombra la confirmación (`saved`, `deleted`, `hidden`, `restored`); un aviso visible con `role="status"` sustituye a la confirmación oculta.
- `check:i18n` analiza las plantillas con `parseTemplate` de `@angular/compiler`, que ya es dependencia, y falla con texto o nombre accesible escrito fuera de los diccionarios en plantillas. No ve textos escritos en TypeScript; el usuario acepta ese límite (2026-12-14).

**Consecuencias:** sin dependencias nuevas. Si `parseTemplate` cambia entre versiones de Angular, se ajusta la herramienta al actualizar (ADR-051). Los componentes que crean `SaveOutcome` fuera de un contexto de inyección le pasan el `Announcer`.

**Alternativas:** añadir `@angular/cdk` (descartada: dependencia nueva para dos servicios pequeños); anunciar en cada `settle` (descartada: filtros y orden también lo usan); buscar textos con expresiones regulares (descartada: falla con etiquetas en varias líneas y bloques `@if`).

---

## ADR-062 — Lista de páginas generada, `/calculadora` con el código del panel y JSON-LD en `SeoService`

**Estado:** aprobada en piloto automático (2026-12-14), con el [plan](plans/seo-geo-base.md) de `seo-geo-base`. Cambia ADR-058 y cierra la parte abierta de ADR-022.

**Contexto:** la [spec](specs/seo-geo-base.md) pide una lista de páginas que salga de lo publicado y sea igual entre compilaciones, reglas para bots, vista previa, páginas de texto, `/calculadora` con la misma calculadora del panel (P5), datos estructurados que sigan a la navegación y una medida de rendimiento, sin dependencias nuevas.

**Decisión:**
- Cada expansión del catálogo guarda su fecha (`updated`, `AAAA-MM-DD`). Las páginas públicas que no salen del catálogo, su dirección y su fecha están en `core/seo/site-pages.ts`.
- `sitemap.xml` se genera tras `ng build` (`build:site`) desde el catálogo y `site-pages.ts`, con la fecha guardada, no la del reloj. `check:meta` lo contrasta con el HTML publicado: cada entrada con su página indexable y cada página indexable con su entrada, y falla nombrándola.
- `robots.txt` es un fichero fijo: búsqueda permitida; `GPTBot`, `ClaudeBot`, `CCBot` y `Google-Extended` bloqueados (respuesta del usuario, 2026-12-14); las vistas privadas sin `Disallow`, solo con `noindex`.
- Las siete páginas de texto son un solo componente (`features/info`) con el contenido en los diccionarios, con forma uniforme (`pages.<clave>`).
- `/calculadora` es una ruta pública de `features/tools` que usa `ToolsCalculator`, sacado del panel; el borrador sigue en `ToolsEditor`. La página no edita tipos de cambio.
- `SeoService` escribe también Open Graph, Twitter y JSON-LD, y lo borra todo en cada llamada. Los nodos se construyen con funciones puras en `core/seo/structured-data.ts` con una unión cerrada de tipos; no hay `structured-data.service.ts`.
- `check:release` (hueco del titular) y `check:perf` (Playwright con CDP, sin Lighthouse) quedan fuera de `npm run check`.

**Consecuencias:** `npm run build` deja la web lista para publicar, lista incluida. La fecha de una página de texto se cambia a mano. Los diccionarios crecen en el paquete inicial; se mide. Si Node no importa `site-pages.ts`, pasa a JSON con un guardián de tipo.

**Alternativas:** lista fija a mano (descartada en la spec); lista leída solo del HTML publicado con la fecha visible (descartada: ata la lista a la maquetación); contenido de texto en ficheros por página (descartada: rompe ADR-027 y la paridad de `check:i18n`); Lighthouse (dependencia nueva).

---

## ADR-063 — Tema por `color-scheme` y `light-dark()`, con script en línea antes de pintar

**Estado:** aprobada (2026-12-16) por el usuario, con el [plan](plans/dark-theme.md) de `dark-theme`.

**Contexto:** la spec `dark-theme` pide oscuro por defecto (también con el sistema en claro), opción de claro recordada en el navegador y ningún destello del otro tema al abrir una página prerenderizada. La compilación inlina el CSS crítico con Beasties, que solo conserva las reglas cuyo selector coincide con el HTML publicado; el CSS completo llega después.

**Decisión:**
- Cada token de color de `_tokens.scss` es `light-dark(<claro>, <oscuro>)` y `:root` declara `color-scheme: dark`. Los valores del claro son los de antes.
- El control es un único botón conmutador «Tema oscuro» con `aria-pressed` en la cabecera (aceptado por el usuario el 2026-12-16); no un grupo de dos botones.
- Un script en línea en el `<head>` de `src/index.html` lee `boostermath.v2.theme` y, solo si es `{"v":1,"data":"light"}`, pone `color-scheme: light` en el estilo en línea de `<html>`. Cualquier otro caso queda oscuro.
- El botón prerenderizado sale con `aria-pressed="true"`. Con el claro guardado, el mismo script lo ajusta al tema pintado (`color-scheme` de `<html>`) en cuanto el botón entra en el documento (`MutationObserver` sobre `[data-theme-toggle]`), para que aspecto y estado accesible sean los reales antes de que llegue Angular.
- `ThemeService` (`core/theme`, `@Service()`) abre la clave con `StorageService.open()`, guarda con `isConfirmed: true` como el idioma y refleja el tema en `color-scheme` de `<html>`. La clave no entra en exportar, importar ni restablecer.

**Consecuencias:** desplegables, selector de fecha y barras de desplazamiento siguen al tema sin más reglas. La clave y el formato se repiten en `index.html` y en `core/theme/theme.ts`, porque el script corre antes que Angular; una prueba e2e con los bundles abortados falla si divergen. Navegadores sin `light-dark()` (anteriores a 2024) quedan fuera, igual que fuera del `browserslist` de Angular 22.

**Alternativas:** atributo `data-theme` con un bloque de tokens claro (descartada: Beasties lo deja fuera del CSS crítico y el claro guardado destella en oscuro); apagar `inlineCritical` (descartada: empeora el LCP); script externo bloqueante (descartada: una petición más antes de pintar); seguir `prefers-color-scheme` (descartada: la spec pide oscuro siempre en la primera visita).

---

## ADR-064 — Identidad visual A · Sobre: paleta verde, letra de títulos autoalojada e iconos Lucide en plantilla

**Estado:** aprobada por el usuario (2026-12-17), con el [plan](plans/visual-review.md) de `visual-review`, trozo 1.

**Contexto:** la spec `visual-review` (aprobada el 2026-12-16) elige la dirección A · Sobre con fondo teñido de verde, una letra libre para títulos servida desde la web, iconos sueltos tipo Lucide y ninguna dependencia nueva. Cambia a propósito dos puntos de `dark-theme`.

**Decisión:**
- Los tokens de color de `_tokens.scss` pasan a la paleta A (plan §2.1), siguen siendo `light-dark()` y el mecanismo de ADR-063 no cambia. `--color-link` se renombra a `--color-brand-text`. Los colores del veredicto no cambian.
- **Modifica ADR-063** en «Los valores del claro son los de antes» y la spec `dark-theme` en P3 («grises neutros de la web antigua»): claro y oscuro pasan a la paleta verde.
- Letra de títulos: Barlow Condensed solo en 800 (ningún estilo usaba el 600; revisado 2026-12-17), subconjunto latino, en `public/fonts/` con `OFL.txt` (SIL Open Font License 1.1), descargada a mano del repositorio oficial; `font-display: swap` y `preload`. **Excepción aprobada por el usuario (2026-12-17):** los `.woff2` completos de jpt/barlow pesan 60 KB, sobre el tope; se usa el subconjunto latino que sirve Google Fonts (`fonts.gstatic.com/s/barlowcondensed/v13/`, bloque `/* latin */`, 22 KB cada uno), descargado a mano el 2026-12-17, misma licencia OFL; `OFL.txt` es el de `github.com/jpt/barlow`. La web no pide nada a otro dominio.
- Iconos: dibujos de Lucide (licencia ISC) copiados a mano, solo los usados, dibujados por `app-icon` en su plantilla con `@switch`; sin `innerHTML` ni sprite externo. Licencia en `shared/ui/icon/LICENSE-lucide.txt`.

**Consecuencias:** la identidad llega a toda la web con dos ficheros de estilo y un componente; sin peticiones a otros dominios. Un `.woff2` (grosor 800) de unos 20–50 KB cada uno, con tope de 50 KB por fichero; solo el grosor de la primera pantalla se precarga.

**Alternativas:** paquete npm de iconos o de letra (descartada: dependencia nueva); Google Fonts (descartada: otro dominio); sprite `icons.svg` con `<use>` (descartada: una petición más y dibujo tardío); segundo bloque de tokens por tema (descartada por ADR-063).

---

## ADR-065 — Armazón en `src/app/shell/` y paneles de navegación con un `<dialog>` modal o no modal según el ancho

**Estado:** aprobada por el usuario (2026-12-17), con el [plan](plans/visual-review-header.md) de `visual-review-header` (trozo 2 de `visual-review`).

**Contexto:** la [spec](specs/visual-review-header.md) pide barra superior con logo, cinco pestañas (abajo en móvil, arriba en escritorio), paneles «Juegos» y «Más» (modal en móvil, desplegable no modal en escritorio, P4), tema e idioma fijos en escritorio y dentro de «Más» en móvil (P2), pie en tres bloques, HTML inicial con todos los enlaces y nada de dependencias. Hoy todo el armazón está en `app.{html,ts,scss}`.

**Decisión:**
- Los componentes del armazón viven en `src/app/shell/` (`site-header`, `nav-panel`, `preferences`, `site-footer`). La capa `shell` de `eslint.layers.config.mjs` ya cubre `src/app`; no cambia la regla. `App` conserva el enlace para saltar, los avisos, el `router-outlet`, el `@defer` de Herramientas y la región del `Announcer`.
- Una sola `nav` principal dentro de `<header>`, recolocada por CSS: fija abajo por debajo de `64rem`, en la barra superior desde `64rem` (`$breakpoint-large`).
- Cada panel es un único `<dialog>` con su contenido en el HTML prerenderizado: `showModal()` por debajo de `64rem`, `show()` desde `64rem`. Foco, Escape, cierre al sacar el foco y clic fuera son propios (sin CDK, ADR-061).
- Solo las preferencias se pintan dos veces (cabecera de escritorio y dentro de «Más»), ocultas por CSS; el script de ADR-063 ajusta todos los `[data-theme-toggle]`.

**Consecuencias:** `arquitectura.md` §1 añade `src/app/shell/`. La consulta de escritorio existe en SCSS y en una constante de TypeScript, y una e2e a 1023 y 1024 px vigila que coincidan. Las e2e que buscan enlaces de sección o el botón Herramientas abren antes «Más».

**Alternativas:** dos navegaciones (arriba y abajo) como el boceto (descartada: enlaces e ids duplicados y foco doble); `popover` para los paneles (descartada: no es modal y obligaría a dos mecanismos); componentes en `shared/ui/` (descartada: no se reutilizan en 2+ features) o en `features/shell/` (descartada: no es un dominio con ruta y no podría abrir Herramientas sin importar otra feature).

---

## ADR-066 — Carta de producto con dos caras en el DOM e `inert`, modal de hallazgos con edición en el sitio y X de cierre en `FormModal`

**Estado:** aceptada el 2026-12-18, con el [plan](plans/visual-review-product.md) de `visual-review-product` (trozo 3 de `visual-review`).

**Contexto:** la [spec](specs/visual-review-product.md) convierte la ficha en carta con anverso y reverso que gira, resume los hallazgos en el reverso y los gestiona en un modal con edición en el sitio, y pide una X en círculo para cerrar todos los modales. Sin dependencias, giro en CSS y accesible sin depender de la animación.

**Decisión:**
- Las dos caras están siempre en el DOM; la oculta lleva `inert`. El anverso, en flujo, da el alto (mínimo 5:10,7); el reverso se superpone y desplaza su contenido. Giro solo con CSS (`preserve-3d`, `rotateY`), sin transición con `prefers-reduced-motion: reduce`. Al girar, el foco va al botón de girar de la cara visible; cada cara es un `group` con nombre.
- `FindingList` pasa a ser el modal (sobre `FormModal`) con todos los hallazgos; `FindingForm` deja de ser un modal y se pinta en el sitio de la fila.
- `FormModal` lleva en su cabecera un `CloseButton` (`shared/ui/dialog/close-button`), que también usa `NavPanel`. El foco al abrir va al primer control del contenido.
- `verdictOf` en `core/domain/pricing/product-price` saca de las plantillas la condición del veredicto.

**Consecuencias:** las e2e que abrían «Detalles» o «Hallazgos (N)» giran la carta o abren el modal (`e2e/support/card.ts`). Desaparecen «Detalles», «Ver todos» y los botones de texto «Cerrar». `FormModal` decide el foco cuando se cierra un diálogo apilado sobre otro.

**Alternativas:** pintar solo la cara visible con `@if` (rompe el giro, el foco y el campo de precio); apilar las caras en una celda para que mande la más alta (cartas mucho más altas); `FindingForm` como modal encima del modal de hallazgos (no es «en el sitio» y apila dos formularios).

---

## ADR-067 — Portada con juego elegido en el estado del historial, sobres `BoosterPack` y bloque `EmptyState`

**Estado:** aceptada por el usuario el 2026-12-21 (D1–D6), con el [plan](plans/visual-review-home.md) de `visual-review-home` (trozo 4a de `visual-review`).

**Contexto:** la [spec](specs/visual-review-home.md) pide elegir juego en la portada sin salir de ella, que «atrás» deje elegido el juego del que se venía y que una entrada nueva elija el primero; las expansiones se ven como sobres en la portada y en la página del juego, y siete pantallas sin datos llevan un bloque «sobre vacío» con tres pasos. Sin rutas nuevas ni dependencias.

**Decisión:**
- El juego elegido se guarda en `history.state.game` con `Location.replaceState`, mezclado con el estado del router (sin borrar `navigationId` ni `ɵrouterPageId`). No va en la URL ni en `localStorage`. Si cambia la lista de juegos, se conserva la elección mientras siga visible.
- El sobre es `BoosterPack` (`features/catalog/games/booster-pack`), un enlace real a la expansión; pinta el logo solo cuando se acerca a la pantalla (`IntersectionObserver`), porque `loading="lazy"` pide demasiado pronto. La rejilla es el bloque global `.booster-list` de `src/styles.scss`, que usan portada y página del juego.
- `EmptyState` (`shared/ui/empty-state`) recibe mensaje y pasos y proyecta su acción; lo usan `catalog` y `news`. `GameEmpty` (`features/catalog/games/game-empty`) agrupa el caso «juego sin expansiones» que comparten portada y página del juego. En la portada sin juegos, la acción es el mismo botón «Nuevo juego».
- El sobre se sirve como `public/booster.webp` (400 × 669), generado una vez desde el original con Chromium de Playwright.

**Consecuencias:** desaparece «Seguir con» de la portada; el juego deja de ser un enlace de la portada (se elige con un botón y se va a su página con «Ir a la página de…»). Una recarga con un juego propio elegido repinta los sobres al hidratar.

**Alternativas:** `?juego=` en la URL (direcciones nuevas y salto al hidratar); `localStorage`/`sessionStorage` (una entrada nueva no elegiría el primero); enlaces a la página del juego como selector (sale de la portada, contra P1).

---

## ADR-068 — Logos del catálogo dentro de la app y `formerLogo` para las ediciones que repetían el antiguo

**Estado:** aprobada (2026-12-21) por el usuario la parte de guardar los logos; `formerLogo`, decisión de implementación.

**Contexto:** la portada pinta los sobres y pedía logos a otros dominios. Además, los datos traídos de la app antigua guardan en `expansionEdits` la dirección remota del logo aunque el usuario no la cambiara, y esa edición taparía el fichero local.

**Decisión:** los logos viven en `public/assets/expansiones/<id>.webp`. Cada expansión cuyo logo se movió lleva `formerLogo` con la dirección anterior; una edición de logo igual a ella no cuenta (vista del catálogo e importación de ficheros antiguos). Los datos guardados no se reescriben. Sin cambio de `rev` ni de `updated`.

**Consecuencias:** quien cambió el logo por otra dirección conserva la suya. Un logo que se mueva en el futuro y ya tenga `formerLogo` necesitará admitir varios.

**Alternativas:** reescribir `localStorage` (toca datos guardados); comparar por nombre de dominio (borraría ediciones del usuario).

---

## ADR-069 — Nombre corto opcional del catálogo (`shortName`) para los sobres de la portada

**Estado:** aprobada (2026-12-21) por el usuario los nombres; el resto, decisión de implementación.

**Contexto:** los nombres completos no caben bien bajo un sobre.

**Decisión:** cada JSON de expansión puede llevar `shortName`; solo la portada lo usa. No entra en `ExpansionInfo`: no se guarda en el navegador ni se exporta, así que llega a todos al cargar el catálogo, sin subir `rev`. Una edición de nombre distinta del nombre del catálogo lo anula.

**Consecuencias:** una expansión sin el campo muestra su nombre completo. Sin traducción, como el nombre.

**Alternativas:** recortar el nombre por reglas (falla con nombres nuevos); guardarlo en los datos del usuario (exigiría migrar).

---

## ADR-070 — Apertura del sobre en un `<dialog>` con entrada propia en el historial, reparto avisado en memoria y ajuste «Sin animaciones» en `boostermath.v2.motion`

**Estado:** aceptada (2026-12-21), aprobada por el usuario con el [plan](plans/visual-review-open.md) de la entrega 4b de `visual-review-home` (D1–D7). «Sin animaciones» apaga todas: apertura, fundido entre páginas y giro de la carta.

**Contexto:** la [spec](specs/visual-review-home.md) (4b) pide que tocar un sobre lo agrande sobre la pantalla de partida, que «atrás» lo cancele y devuelva el foco al sobre, que la apertura se vea cada vez que se entra desde un sobre y nunca por enlace, recarga o «atrás», y un ajuste «Sin animaciones» que sigue al sistema hasta que la persona elige. Sin rutas ni dependencias nuevas; los sobres siguen siendo enlaces reales.

**Decisión:**
- El sobre agrandado es un `<dialog>` modal nativo (`PackDialog`, uno por página) sobre la página de partida. `BoosterPack` se queda con el clic simple en fase de captura antes que `RouterLink`, solo si la expansión tiene productos y no hay «Sin animaciones»; el clic con modificador o con el botón central navega como siempre.
- Abrir añade una entrada con `Location.go` a la misma URL, mezclando `packOpen` con el estado actual (sin perder `navigationId`, `ɵrouterPageId` ni `game`). «Atrás» la quita y cierra; cancelar llama a `Location.back()`; cortar navega con `replaceUrl`.
- Cerrar sin cortar sigue un orden fijo: `dialog.close()`, estado a cero y foco al enlace del sobre (con el diálogo modal abierto el enlace está inerte y `focus()` no hace nada). El router salta el `popstate` a la misma URL pero su `RouterScroller` lleva la página arriba; `PackOpening` guarda la posición al abrir y la repone tras el evento `Scroll` del router, en una microtarea. Comprobado en Chromium el 2026-12-21 (sin fotograma a 0). Al cortar, el diálogo sigue hasta que termina la navegación.
- `BoosterPack` solo intercepta si hay un `PackDialog` creado (`PackOpening.isReady()`); así, si el diálogo va con `@defer (on idle)` y aún no ha cargado o falla, el sobre navega como enlace.
- El aviso de reparto lo guarda `PackOpening` (`features/catalog/shared`) en memoria y lo lee una sola vez `ExpansionPage`. No va en la URL ni en `history.state`.
- El ajuste vive en `boostermath.v2.motion` (`'system' | 'reduced' | 'full'`), abierto por `MotionService` (`core/motion`). `MotionService` pone `data-motion="reduced"` en `<html>` y el fundido de página y el giro de la carta dejan de mirar `prefers-reduced-motion` directamente.

**Consecuencias:** las e2e que pulsan sobres para navegar corren con «menos movimiento» del sistema o cortan el sobre (B1–B9 del plan, aprobadas). La reposición del desplazamiento depende de que el router emita `Scroll` para `NavigationSkipped`; se revisa al subir de versión de Angular. La página de cookies nombra el ajuste. Una recarga con el diálogo abierto deja una entrada repetida de la portada en el historial.

**Alternativas:** parámetro `?abrir=` o ruta propia (dirección nueva; repetiría la apertura al recargar); aviso de reparto en `history.state` o `NavigationExtras.state` (vuelve con la recarga y con «atrás»); diálogo dentro de la página de la expansión (la expansión ya estaría a la vista); `@angular/animations` (dependencia de más; CSS basta); el ajuste dentro de `boostermath.v2.preferences` (exigiría subir su versión).

---

## ADR-071 — Barra de acciones fija y secciones compartidas en los formularios, ventana ajustada a `visualViewport` y carta en modo estático para la vista previa

**Estado:** aceptada (2026-12-22), aprobada por el usuario con el [plan](plans/visual-review-forms.md) de `visual-review-forms` (D1–D7).

**Contexto:** la [spec](specs/visual-review-forms.md) pide que los formularios en ventana vayan por secciones con Cancelar y Guardar siempre al alcance, también con el teclado del móvil; una vista previa de la carta con el mismo cálculo que la real; y las herramientas en tarjetas, también en `/calculadora/`. Sin dependencias y sin tocar a mano la mecánica de ocho formularios.

**Decisión:**
- La barra es `FormActions` con `position: sticky` dentro del `<dialog>` que ya se desplaza; el hallazgo en línea usa `isInline`. Sustituye a `isSplit`. Las secciones son `FormSection` (`shared/ui/form`), un `<fieldset>` con `<legend>`, sin encabezados nuevos.
- `FormModal` se ajusta a la zona visible con `visualViewport` y lleva a la vista el control enfocado cuando esa zona cambia. Con zoom de pellizco no hace nada.
- La vista previa es `ProductItem` con `isStatic`: solo el anverso, sin controles, `id` ni región viva. No hay otra carta ni otro cálculo del veredicto.
- Los tipos de cambio son un componente plegado (`ToolsRates`), editable en el panel y de solo lectura en `/calculadora/`. ADR-058 y ADR-062 siguen en pie: la página no los edita.

**Consecuencias:** un formulario nuevo en ventana tiene la barra sin hacer nada. `FormActions` tiene que ir dentro de un `<form>`. `ProductItem` tiene dos modos; si aparece un tercer uso, se extrae el anverso. El ajuste al teclado está comprobado con una simulación en Chromium; falta un móvil real: se prueba con teclado real al final, con la PR abierta, sin pausa antes. El hallazgo en línea lleva su propia fila (`isInline`) y no la barra fija; la barra es el elemento `form-actions__bar` del bloque global `form-actions`.

**Alternativas:** pie de la ventana fuera del `<form>` con `form="id"` (ids y cambios en todas las plantillas); `interactive-widget=resizes-content` (iOS lo ignora y mueve la barra de pestañas); motor genérico de formularios (contra arquitectura §3.1); componente nuevo para el anverso (mueve unas 330 líneas de una carta recién integrada); tipos editables en la página (cambia el texto publicado).

---

## ADR-072 — Listas propias: formulario en la ventana de 5a, cabecera y fila compartidas y plegado con `<details>`

**Estado:** aceptada (2026-12-22), aprobada por el usuario con el [plan](plans/visual-review-lists.md) de `visual-review-lists`.

**Contexto:** la [spec](specs/visual-review-lists.md) pide que calendario y noticias añadan en la ventana de 5a, con filas compactas, recuento por día y listas de tres entradas con el resto a un toque.

**Decisión:**
- `CalendarForm` y `NewsForm` usan `FormModal`, `FormSection`, `FormActions` y `SaveOutcome.save`. Desaparece `OwnForm`.
- `shared/ui/own` queda con `OwnPage`, `OwnHeading` (título y «+ Añadir») y `OwnRow` (fila con hueco inicial, nombre, origen y botón de icono). Desaparecen `OwnActions` y el bloque global `.own-list`.
- El resto de las entradas de un día va en un `<details>` tras las tres primeras, sin estado en TypeScript.
- La cifra de la insignia se pinta con `content: attr(data-count)` y convive con los puntos de color.

**Consecuencias:** «Ver menos» queda tras la tercera fila. El borrador del formulario se pierde al cerrar, como en las demás ventanas. Dentro de cada día van primero las entradas propias, para que la recién añadida no quede plegada. Al guardar desde «Añadir una web» con noticias vacía, el foco va al título de la página (regla de la app, ADR-061).

**Alternativas:** botón al final con `aria-expanded` (hay que mover el foco y la página salta al plegar); insignia como texto dentro del botón del día (axe falla por `label-content-name-mismatch`); insignia en lugar de los puntos (se pierde el color de cada entrada en el mes).

---

## ADR-073 — Índice de página con las anclas del router, id del título en español y foco en el encabezado

**Estado:** aprobada (2026-12-23), con el [plan](plans/visual-review-text.md) de `visual-review-text`.

**Contexto:** la [spec](specs/visual-review-text.md) pide un índice en preguntas frecuentes y glosario que lleve al encabezado con foco visible. El router repone el desplazamiento y no atiende a los fragmentos: una dirección con `#` acaba arriba. Hay una sola dirección por página para los dos idiomas (ADR-029).

**Decisión:**
- Se activan las anclas del router en toda la app. Un salto dentro de la página no lanza la transición de cambio de página.
- El id sale del título en español, también con la app en inglés. Una prueba fija la lista de ids.
- El encabezado de destino recibe el foco, con anillo también con ratón. El margen superior de 16 px va en un inicializador de la app (`ViewportScroller.setOffset`) y en el CSS del título, sin estado en ninguna página.

**Consecuencias:** los enlaces a una pregunta se pueden compartir y «atrás» funciona. Cambiar un título en español cambia su enlace, y la prueba obliga a decidirlo. Quien añada un enlace con fragmento en otra pantalla tendrá salto y foco sin código.

**Alternativas:** clic interceptado con desplazamiento a mano (sin dirección compartible); id escrito en los diccionarios (dato técnico repetido en los dos idiomas); id por posición (cambia al insertar una pregunta).

---

## ADR-074 — Inglés y migración antigua fuera del paquete inicial, cargados solo cuando hacen falta

**Estado:** aprobada (2026-12-23, decisión del usuario), con el [plan](plans/initial-bundle.md) de `initial-bundle`. Cambia de ADR-027 que los dos diccionarios se incluyan en el paquete.

**Contexto:** el paquete inicial pesa 504,56 kB y la meta es 500. Unos 43 kB son el diccionario inglés y unos 10 kB la migración de la versión antigua; la mayoría de visitas no usa ninguno.

**Decisión:**
- El español sigue en el paquete inicial. El inglés se pide al elegirlo o al abrir con inglés guardado, y el arranque lo espera antes de pintar e hidratar. No se oculta el HTML prerenderizado: quien tiene inglés guardado puede ver español un instante, como hoy (opción B del usuario).
- `LanguageService` publica idioma y diccionario juntos, y solo cuando el diccionario ya está cargado. Los consumidores leen sin esperar.
- Si la carga falla, la app sigue en el idioma que mostraba, con un aviso fijo en los dos idiomas («No se ha podido cargar el inglés. Comprueba tu conexión y vuelve a intentarlo.» y «English could not be loaded. Check your connection and try again.»), y no cambia lo guardado.
- Al abrir con inglés guardado, la espera tiene un tope de 5 segundos. Si el diccionario no responde, la app arranca en español con ese mismo aviso y conserva `en` para la siguiente apertura (decisión del usuario, 2026-12-23). El mismo tope rige al pulsar «English» con la app abierta: pasados 5 segundos sigue en el idioma anterior, muestra el aviso y no guarda `en`; un inglés tardío no se aplica solo (decisión del usuario, 2026-12-23).
- La conversión de datos antiguos pasa a `LegacyMigrator`, que se carga con `injectAsync` solo si hay datos pendientes.
- El aviso del presupuesto inicial baja a 500 kB.

**Consecuencias:** quien usa inglés hace una petición más al abrir. Un texto que se necesite sin red tiene que estar en `es.json`. El código de la app no puede importar `en.json` de forma estática.

**Ajustes de implementación (S-B, 2026-12-23):**
- El español se registra en ngx-translate con `provideSpanishTranslate()` (un inicializador de entorno junto a `provideTranslateService()`), no en el constructor de `LanguageService`, como decía el plan §2.2. Motivo: ocho pruebas con `provideTranslateService()` sin cargador comprueban que el pipe devuelve la clave y el constructor las habría roto. En la app el efecto es el mismo. `provideTestTranslate` es ese mismo proveedor.
- El `MutationObserver` de IB-4 no ve la escritura de `lang` del HTML prerenderizado (el analizador no genera registro); con la espera la lista es `en`, sin espera `es, en`. El plan decía `es, en` y `es, es, en`.
- `own-page.spec`: la aserción de `hide` pierde `language` porque `SeoService` lo lee dentro del efecto; se quita la comprobación del cambio de idioma con un `SeoService` falso, que ya cubre IB-5 en e2e.
- «Sin temporizador vivo» se comprueba como «mismo número de temporizadores que antes de cargar»; TestBed deja dos propios, así que `0` no es alcanzable.

**Alternativas:** subir el aviso (no reduce nada); un diccionario que puede faltar y cada consumidor lo comprueba (esperas repartidas y pantallas a medias); dividir `es.json` por rutas (más cambio y riesgo, aplazado).

---

## ADR-075 — La portada sustituye a la página de juego y a la pestaña «Juegos»

**Estado:** aprobada (2026-12-23, decisión del usuario). Cambia de ADR-065 el panel de juegos y de ADR-067 que la página de juego conviva con la portada.

**Contexto:** la portada ya elige juego y muestra sus sobres y acciones; `/juegos/:game` y la pestaña «Juegos» repetían lo mismo. La app nueva no está publicada, así que no hay posicionamiento que perder.

**Decisión:**
- `/juegos/:game` redirige a `/?juego=<id>` (`gameRedirect`). El juego elegido es el del historial y, si no hay, el de la dirección. Un juego desconocido sigue dando «no encontrada».
- El build estático publica en `juegos/<id>/index.html` una página de redirección (`meta refresh`) por cada juego del catálogo, así que la dirección no da 404. `check:meta` lo comprueba.
- Las páginas de expansión no cambian de dirección. Su «volver» lleva a `/` con el juego en el estado del historial, y sus migas son portada y expansión.
- El sitemap y los datos estructurados dejan de incluir páginas de juego.
- La portada no muestra fecha, introducción ni enlace al método en ninguna anchura; la fecha y la introducción siguen ocultas en el HTML porque `check:meta` las exige. El veredicto y los límites están en el pie.

**Consecuencias:** un juego propio ya no tiene página `noindex`: se ve en la portada. Sin JavaScript la portada solo muestra los sobres del primer juego (hoy el catálogo tiene uno). Un juego del catálogo oculto, al abrir su dirección publicada, lleva a la portada con otro juego.

**Alternativas:** mantener la página con `noindex` (dos sitios para lo mismo); quitar la ruta sin redirección (404 en direcciones ya conocidas).

---

## ADR-076 — Herramientas es la página `/tools`; se retiran el panel y `/calculadora`

**Estado:** aprobada (2026-12-29), pedida por el usuario en `visual-review-2`. Sustituye a ADR-058. Modificada en «se pinta en el cliente» por ADR-095 (2027-01-02).

**Contexto:** las herramientas eran un panel sobre la página y, aparte, la página pública `/calculadora` repetía la misma calculadora. El usuario pide una página como las demás y da por sobrante `/calculadora`.

**Decisión:** la ruta `/tools` carga `features/tools/tools-page`, se enlaza desde el menú «Más», se pinta en el cliente y no se indexa. `/calculadora` y el panel desaparecen. Los tipos de cambio se editan siempre en `/tools`, en un bloque visible, sin plegar. La calculadora arranca con 1 sobre y 6 euros.

**Consecuencias:** no queda ninguna página pública indexable con la calculadora, que era la primera prioridad de SEO de la fase 1. La dirección `/calculadora` deja de existir, sin redirección.

**Alternativas:** mantener `/calculadora` como versión pública (descartada por el usuario); publicar `/tools` indexable.

---

## ADR-077 — Las animaciones están siempre activas; «Sin animaciones» solo afecta al sobre y al reparto

**Estado:** aprobada (2026-12-29), pedida por el usuario en `visual-review-2`. Cambia ADR-070.

**Contexto:** Al añadir los anillos animados, el usuario pide que no se detengan aunque se elija «Sin animaciones», y que ese ajuste afecte de momento solo a la apertura del sobre y a la colocación de las cartas.

**Decisión:** El ajuste «Sin animaciones» (`boostermath.v2.motion`), y con él la preferencia del sistema de reducir movimiento que lee `MotionService`, solo desactiva la apertura del sobre y el reparto de cartas. Los anillos y el resto de adornos no la consultan.

**Consecuencias:** Quien pide reducir el movimiento sigue viendo anillos en bucle, algo que WCAG 2.2 (criterio 2.2.2) pide poder pausar. Se revisa si el ajuste debe volver a cubrirlos.

**Alternativas:** Detener también los anillos (descartada por el usuario).

---

## ADR-078 — Anillos vectoriales `app-rings` como recurso de la identidad y página 404

**Estado:** aprobada (2026-12-29), pedida por el usuario en `visual-review-2`.

**Contexto:** El usuario quiere que los círculos del sobre sirvan como indicador de carga y como elemento de diseño, y falta una página 404.

**Decisión:** `shared/ui/rings` dibuja los anillos en SVG con variantes. Se usan en la carga inicial, el aviso de «Obtenido», la cabecera de expansión (`gear`, centrada sobre el verde de los botones), los estados vacíos (`radar` con la mascota), el pulso del precio de compra (`pulse`, cada vez que cambia dentro del margen), la apertura del sobre (`boot`) y la página 404 (`features/not-found`, ruta `**`, sin indexar).

**Consecuencias:** Sin dependencias ni imágenes nuevas. La variante `mini` queda disponible sin uso.

**Alternativas:** Imágenes rasterizadas de los anillos; una librería de animación.

---

## ADR-079 — Imágenes propias de producto y logos de expansión servidos desde el proyecto

**Estado:** aprobada (2026-12-29), pedida por el usuario en `visual-review-2`.

**Contexto:** Las imágenes de producto eran altas, de calidad desigual y no representaban las variantes. El usuario pide una imagen mejor por producto y los logos en los dos idiomas.

**Decisión:** Cada producto del catálogo usa una imagen 4:3 en `public/assets/productos/<expansión>/`; los logos de expansión en español e inglés viven en `public/assets/expansiones/` en WebP. El nombre de cada expansión incluye el código asiático y el europeo.

**Consecuencias:** El repositorio crece en imágenes; una expansión nueva necesita preparar las suyas. Los códigos europeos de Flowing Fists y 30 aniversario están pendientes de confirmar.

**Alternativas:** Enlazar imágenes externas (rompe sin red y depende de terceros).

---

## ADR-080 — La carta de producto gira desde una esquina doblada y la propia carta es el formulario de alta y edición

**Estado:** aprobada (2026-12-29), pedida por el usuario en `visual-review-2`. Cambia ADR-066 y ADR-071.

**Contexto:** El botón de girar no convencía, el reverso estaba desordenado y la ventana de nuevo producto era poco usable.

**Decisión:** La carta se gira desde la esquina doblada, sin volteo en 3D. Las acciones son botones de icono bajo el título, el título ocupa una línea y el precio en tienda es un campo corto. Los extras tienen un único valor para todos los idiomas, desaparece «origen del PVP», la imagen se puede cambiar y la ventana de producto se edita sobre una carta.

**Consecuencias:** El descuento de extras pasa a un icono del frontal. Los datos guardados con valores de extra por idioma conservan el formato.

**Título de la carta:** el nombre va en una sola línea con letra adaptable (mínimo 9 px). Por debajo de 480 px de ventana o de 13rem de carta pasa a dos líneas. Desde 1280 px, los nombres muy largos (29 de 342) terminan en puntos suspensivos, con el nombre completo al pasar el ratón.

**Alternativas:** Volteo en 3D (descartado por el usuario); mantener el formulario en lista.

---

## ADR-081 — Las ventanas se cierran al pulsar fuera y bloquean el desplazamiento del fondo

**Estado:** aprobada (2026-12-29), pedida por el usuario en `visual-review-2`.

**Contexto:** El usuario pide cerrar cualquier ventana pulsando fuera y que el fondo no se desplace mientras está abierta.

**Decisión:** La ventana se cierra cuando la pulsación empieza y termina fuera de su caja; `html:has(dialog:modal)` oculta el desplazamiento del fondo. El botón de cerrar usa el diseño D.

**Consecuencias:** Un formulario a medio escribir puede cerrarse al pulsar fuera.

**Alternativas:** Cerrar solo con el botón y con Escape.

---

## ADR-082 — Filtros en un panel lateral con botón flotante

**Estado:** aprobada (2026-12-29), pedida por el usuario en `visual-review-2`.

**Contexto:** La barra de filtros ocupaba demasiado y faltaban filtros, como el de precio.

**Decisión:** Un botón flotante de icono abre `shared/ui/filter-panel` desde el lateral, con las opciones como etiquetas pequeñas y un rango de precio (`shared/ui/range-filter`). La búsqueda y el orden quedan fuera.

**Consecuencias:** Los filtros activos no se ven hasta abrir el panel.

**Alternativas:** Las opciones B y C mostradas al usuario.

---

## ADR-083 — Los hallazgos se ordenan por precio en la ventana y por disponibilidad en la carta

**Estado:** aprobada (2026-12-29), pedida por el usuario en `visual-review-2`.

**Contexto:** El usuario quiere que la lista no se reordene al marcar un hallazgo como no disponible, y ver primero en la carta los disponibles.

**Decisión:** La ventana ordena de más barato a más caro, estén o no disponibles, con una línea «Disponible» o «No disponible». El reverso de la carta muestra primero los disponibles. Sin hallazgos, «Añadir hallazgo» abre directamente el formulario.

**Consecuencias:** El orden de la ventana y el de la carta pueden diferir.

**Alternativas:** Ordenar la ventana por disponibilidad.

---

## ADR-084 — Formularios con etiqueta flotante, obligatorios con asterisco y campos numéricos cerrados

**Estado:** aprobada (2026-12-29), pedida por el usuario en `visual-review-2`.

**Contexto:** Los mensajes de error ocupaban sitio, los campos numéricos admitían letras y el desplegable de expansiones era largo.

**Decisión:** Etiqueta flotante con el asterisco delante y una nota «Campos obligatorios»; el error se marca en rojo en campo y etiqueta, y su texto queda solo para lectores de pantalla. La directiva `input[appNumericInput]` y la opción `numeric` de `app-text-field` impiden escribir texto. El desplegable de expansión tiene buscador propio y los colores se eligen con muestras redondas.

**Consecuencias:** Quien ve la pantalla no lee el motivo del error. Sin dependencias nuevas.

**Alternativas:** Mantener el texto de error visible; una librería de selector con búsqueda.

---

## ADR-085 — Las páginas de expansión no muestran enlace de vuelta, fecha de actualización ni fecha del cambio

**Estado:** aprobada (2026-12-29), pedida por el usuario en `visual-review-2`.

**Contexto:** El usuario pide quitar los enlaces de vuelta de toda la web y, en las expansiones, los textos de fecha de actualización y de referencia de los tipos de cambio, el nombre de la serie y la frase de resumen (número de productos y precio por sobre ideal y máximo).

**Decisión:** Se retiran. La fecha de actualización sigue en la portada y en las páginas de información.

**Consecuencias:** Las páginas de expansión ya no cumplen la fecha visible que pide el apartado de SEO; se vuelve a la portada desde la cabecera.

**Alternativas:** Mantener la fecha en texto pequeño.

---

## ADR-086 — Las expansiones del catálogo no se editan y las fechas de salida son opcionales

**Estado:** aprobada (2026-12-29), pedida por el usuario en `visual-review-2`.

**Contexto:** El usuario decide que lo que llega con los datos de la web no se modifica.

**Decisión:** Solo las expansiones propias ofrecen editar y borrar. Una expansión del catálogo con cambios guardados de antes conserva «Restaurar». Las fechas de salida dejan de ser obligatorias.

**Consecuencias:** Un dato erróneo del catálogo solo se corrige publicando una versión nueva.

**Alternativas:** Permitir editar el catálogo como hasta ahora.

---

## Plantilla para nuevas decisiones

```md
## ADR-0XX — Título

**Estado:** propuesta | aprobada | rechazada | sustituida

**Contexto:** ...

**Decisión:** ...

**Consecuencias:** ...

**Alternativas:** ...
```

---

## ADR-087 — Los controles compactos piden 24 px de objetivo táctil, no 44

**Estado:** aprobada (2026-12-30), derivada de las peticiones del usuario en `visual-review-2`.

**Contexto:** El usuario pide varios controles más pequeños (la X de cerrar, los botones de icono de la carta, los chips de los filtros). Specs anteriores exigían un objetivo de 44 por 44 px.

**Decisión:** Los controles compactados en esta revisión cumplen el mínimo de WCAG 2.2 AA, 24 por 24 px: X de cerrar 24, marcas y extras 28, campo de precio 32, casillas de producto 28, controles de rango 28 y chips 32. El resto sigue en 44. Sustituye, solo para estos controles, lo que dicen las specs anteriores.

**Consecuencias:** En pantalla táctil son más difíciles de acertar.

**Alternativas:** Mantener 44 px con un área táctil invisible mayor que el dibujo.

---

## ADR-088 — Service worker oficial, con red primero para páginas y datos

**Estado:** aprobada por el usuario (2026-12-30), incluido el límite de los 10 minutos de caché de GitHub Pages.

**Contexto:** La app debe abrir sin conexión y actualizarse sin aviso, pero una página pública no puede mostrar contenido antiguo con conexión.

**Decisión:** `@angular/service-worker`, con la misma versión que `@angular/core`. Las páginas y los datos del catálogo se piden primero a la red y, si falla, a la caché. El código se sirve de la caché de su versión. Las imágenes propias se guardan al verlas. Sustituye el criterio CA-16 de `bootstrap`.

**Consecuencias:** Con conexión no se ve contenido antiguo por culpa del service worker; queda la caché de 10 minutos de GitHub Pages. El paquete inicial crece unos 7 kB. Con los trozos en caché, el primer render de una ventana diferida cae dentro del clic y cuenta en el INP: la de producto nuevo se abre después de pintar el clic. El registro no se retrasa. Ver [plan](plans/pwa-release.md).

**Alternativas:** Caché primero: más rápida, pero muestra la versión anterior al abrir. Service worker propio: más código crítico que mantener.

---

## ADR-089 — Publicar con una etiqueta `v*` a `gh-pages`

**Estado:** sustituida por ADR-094 (2027-01-01). Completa ADR-014.

**Contexto:** El usuario publica siempre a mano. El botón manual de GitHub Actions exige tener el flujo en la rama por defecto, que es `main` y no se toca.

**Decisión:** El usuario crea una etiqueta `v*`. El flujo falla si el commit etiquetado no está en `develop` (decisión del usuario, 2026-12-30); si está, ejecuta `npm run check:release` y, solo si pasa, sustituye el contenido de `gh-pages` con un push normal y pide a Pages que construya. La primera publicación va antes de cambiar el origen de Pages, y el cambio de origen antes de integrar en `main`. Ningún paso del corte empieza hasta aprobar la paridad (TO-DO §1.16).

**Consecuencias:** `develop` y las PR no publican nada. Para volver atrás se etiqueta el commit anterior. La petición a Pages no se puede probar hasta el corte. La comprobación de `develop` evita un error, no un ataque: el flujo que corre es el del commit etiquetado.

**Alternativas:** Botón manual: solo funcionaría tras integrar en `main`. Despliegue de Pages por artefacto, sin `gh-pages`: evita la petición, pero cambia ADR-014 y no permite publicar antes de cambiar el origen.

## ADR-090 — Pasos de instalación con carga diferida y sin aviso de error

**Estado:** aprobada por el usuario (2026-12-30). Excepción a `arquitectura.md` §10.12.

**Contexto:** Con import directo el paquete inicial queda en 499,20 kB de un máximo de 500. Con `@defer` y `@error` no se ahorra, porque el aviso de error arrastra la ventana al arranque.

**Decisión:** Los pasos de instalación van con `@defer (when …; prefetch on idle)` y sin `@error`. El paquete inicial baja a 493,40 kB.

**Consecuencias:** Si el archivo de los pasos no llega, no se abren y no hay aviso; el resto de la app sigue.

## ADR-091 — Actualización del catálogo: bajas y movimientos de identificadores

**Estado:** propuesta (2026-12-31); la aprueba el usuario al integrar la PR.

**Contexto:** La revisión de todos los productos encontró dos duplicados y cuatro productos en una expansión que no es la suya. El identificador es `<expansión>/<slug>`, así que mover un producto cambia su identificador.

**Decisión:** Se quitan de `tools/catalog-ids.json` seis identificadores: el blíster checklane de Caos Creciente repetido, la colección con póster repetida en Megaevolución, la lata Mega Moonlit (pasa a Caos Creciente) y el Enhanced 2-Pack, la lata Megapotencia y el blíster Zarude (pasan a Oscuridad Absoluta). Los datos añaden `formerRel` (fechas de salida anteriores de una expansión) y `noPhoto` (producto sin foto publicada).

**Consecuencias:** Las marcas y hallazgos guardados con esos identificadores dejan de verse en el producto del catálogo. Al importar una copia antigua, el producto movido aparece como propio en la expansión vieja, con sus datos, y vacío en la nueva.

**Alternativas:** Dejarlos en la expansión equivocada: conserva los datos guardados, pero el catálogo queda mal. Tabla de equivalencias de identificadores: no pierde nada, pero es código nuevo y se puede añadir después.

## ADR-092 — Colecciones como entidad propia y conversión de «serie»

**Estado:** aceptada (2027-01-01), aprobada por el usuario con el [plan](plans/coleccion-expansiones.md) de `coleccion-expansiones`.

**Contexto:** La spec agrupa las expansiones por colección, con logo, cambio de nombre y colecciones vacías. Hoy solo existe el texto `series` de cada expansión, que no se muestra. En el catálogo no coincide con la agrupación pedida: «30.º Aniversario» tiene serie y va sin colección.

**Decisión:**
- Una colección se identifica por su juego y su id. Las del catálogo se declaran en `games.json`, con la lista de sus expansiones; las propias, en la biblioteca, que pasa a la versión 2. La expansión propia guarda un `collectionId` opcional.
- La «serie» de las expansiones propias se convierte en colección propia con una sola función, en tres entradas: datos guardados, app antigua y copias anteriores.
- Si una colección propia coincide en nombre o id con una del catálogo en su juego, manda la del catálogo. Se resuelve al mostrar, sin reescribir datos.
- La «serie» puesta por el usuario a expansiones del catálogo se conserva en `expansionEdits`, pero no agrupa (ADR-086).
- El archivo de copia sigue en la versión 1, con las colecciones como campo opcional. Importar combina (ADR-060) y una expansión sin colección en el archivo no borra la asignación local.
- `tools/catalog-ids.json` vigila también los ids de colección.

**Consecuencias:** Los archivos anteriores se siguen importando. Una versión de la app anterior a esta ve la biblioteca como más nueva y no la modifica, así que volver atrás después de publicar exige una corrección. `series` queda como dato histórico, sin campo en los formularios.

**Alternativas:** Agrupar por el texto `series`: sin migración, pero sin logo ni colecciones vacías, y cambiar el nombre tocaría todas las expansiones. Declarar la colección en cada fichero de expansión: ocho ficheros en vez de uno y el logo seguiría necesitando otro sitio. Subir el archivo de copia a la versión 2: no aporta nada a los lectores actuales, que ya admiten campos opcionales.

## ADR-093 — Ficha para todo producto del calendario: expansiones y colección nuevas

**Estado:** aceptada (2027-01-01); aprobada al integrar la PR #99.

**Contexto:** El calendario anunciaba productos sin ficha en ninguna expansión. El usuario pidió crear todas, cada una en su expansión, y crear expansión o colección si no existía.

**Decisión:**
- `productos-especiales`: expansión sin colección para productos que mezclan expansiones o no pertenecen a ninguna.
- `mega-sky-streak` (China) y `mega-parade` (M7a) entran en la colección Megaevolución.
- `ex-star` es una colección nueva, «ex★».
- El mazo de Liga de Mega-Greninja ex va en Caos Creciente y el blíster de Flygon en Puños Fluidos.
- No se crea ficha para lo que son eventos (presentaciones, JCC Live) ni para una caja de sobres china cuyo número de sobres no está verificado.
- Lo no verificado no se inventa: sin PVP o marcado como estimación o sin confirmar en `origen`.

**Consecuencias:** 14 expansiones, 2 colecciones y 278 productos. Dieciséis fichas quedan sin foto. Varias fechas y precios de 2027 pueden cambiar.

**Enmienda (2027-01-01, `logo-productos-especiales`):** `mega-sky-streak` deja de ser una expansión. Es la edición en chino simplificado, sobre todo, de «Megaevolución», y sus 8 productos pasan a esa expansión, en una sección propia. Quedan 13 expansiones y los mismos 278 productos. La fecha de China no se añade a `rel`: la importación de una copia antigua la tomaría por un cambio del usuario y pisaría las fechas del catálogo.

**Alternativas:** Meter los productos mixtos en la expansión más cercana: menos expansiones, pero el catálogo diría algo falso. Esperar a que todo esté confirmado: el usuario pidió completar ahora.

## ADR-094 — Publicar al integrar en `main`; `develop` integra

**Estado:** aprobada por el usuario (2027-01-01). Sustituye a ADR-089 y cierra ADR-003 con el primer corte. ADR-014 sigue vigente.

**Contexto:** La aplicación nueva está completa en `develop` y la web pública sigue siendo la antigua, en la raíz de `main`. El usuario quiere que `main` sea producción y que integrar en ella publique sin más pasos. ADR-089 publica con una etiqueta y deja `main` fuera.

**Decisión:**
- Las features van por PR a `develop`. Un paquete listo va por PR de `develop` a `main`, que abre el agente solo si se le pide e integra siempre el usuario.
- Un push a `main` lanza `Publish`: `npm run check:release` y, solo si pasa, `gh-pages` y la petición a Pages.
- La etiqueta `v*` se conserva para crear `gh-pages` en el primer corte y se retira después, en una segunda PR. Mientras exista, solo publica commits de `develop`.
- Las PR a `main` pasan las mismas comprobaciones que las de `develop` y se integran con commit de merge, sin *squash* ni *rebase*.
- Volver atrás y las urgencias van por `develop` y de ahí a `main`.
- El primer corte exige `check:perf` en verde y paridad aprobada, y cambia el origen de Pages antes de integrar en `main`.

**Consecuencias:** `main` refleja producción. Una urgencia tarda lo que tarden dos PR y la publicación. Tras el corte, devolver el origen de Pages a `main` deja de servir. Que la PR a `main` venga de `develop` es una regla escrita, no una comprobación. Cambia el art. 9 de la constitución.

**Alternativas:** Seguir con la etiqueta: deja `main` con la web antigua y un paso manual por versión. Un flujo aparte para `main`: duplica pasos y permite publicar dos veces a la vez. Retirar la etiqueta ya: habría que integrar en `main` antes de que exista `gh-pages`, con la web caída. Guardar la build en `main`: mezcla código y salida.

## ADR-095 — `/tools` se sirve ya pintada; medir comprimido e incrustar el logo

**Estado:** aprobada por el usuario (2027-01-02). Modifica ADR-076 solo en «se pinta en el cliente».

**Contexto:** `check:perf` falla en móvil. Sin contenido servido, `/tools` no cumple LCP ni CLS. El logo de la expansión se descubre tarde y el servidor de pruebas no comprimía, a diferencia de producción. Ver el [plan perf-movil](plans/perf-movil.md).

**Decisión:**
- `/tools` se sirve ya pintada y sigue sin indexarse.
- `check:perf` mide la web comprimida, como el alojamiento real. Los límites de LCP (544 y 648 ms) no cambian.
- El logo de cada expansión se incrusta en su página tras compilar.

**Consecuencias:** la dirección directa `/tools` responde 200 tras redirigir a `/tools/`, no 404. Cada página de expansión con logo pesa unos 25 kB más. `build:site` y `check:perf` tienen un paso tras `ng build`.

**Alternativas:** Seguir en el cliente: unos 3120 ms. Generar `tools.html`: exige cambiar el servidor y confiar en una conducta de GitHub Pages sin comprobar. Medir sin comprimir: 648 ms no se alcanza. Solo precargar el logo: 872 a 904 ms, obliga a subir el límite.
