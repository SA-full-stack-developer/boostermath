---
tags:
  - boostermath
  - seo
  - geo
  - prerender
  - json-ld
estado: aprobada
actualizado: 2026-12-30
---

# SEO y GEO — BoosterMath

> [!abstract] Decisión
> La fase 1 incluye **base técnica SEO/GEO**: rutas públicas prerenderizadas, metadatos únicos, canonical, JSON-LD, sitemap, robots y `noindex` en rutas privadas. El **contenido editorial** se produce después de la paridad funcional.

Documento principal: [Documentación](documentacion.md) · Arquitectura: [Arquitectura](arquitectura.md) · Inventario: [App actual](app-actual.md) · Decisiones: [Decisiones](../sdd/decisions.md) (ADR-021, ADR-022).

## 1. Objetivo

Que BoosterMath sea encontrable y citable:

1. **SEO clásico**: Google, Bing y otros buscadores entienden e indexan cada página.
2. **GEO** (Generative Engine Optimization): asistentes y motores generativos pueden leer, entender y citar el contenido.
3. **Sin engaños**: nada de datos estructurados falsos, reseñas inventadas ni contenido cloaking.

## 2. Situación actual

La base técnica está implementada: rutas prerenderizadas, `title` y `description` por página, canonical, Open Graph y Twitter, JSON-LD, `sitemap.xml`, `robots.txt` y `noindex` en las páginas que no son públicas. `npm run check:meta` y `npm run check:hydration` la vigilan.

Pendiente: medir Core Web Vitals con datos de campo, Search Console y el contenido editorial (fase 2). No hay `hreflang`: el inglés comparte URL (ADR-029).

El punto de partida (la web antigua sin metadatos por vista) está en [App actual](app-actual.md) §10.

## 3. Rutas y arquitectura de información

### 3.1 Públicas

```text
/                              es · inicio
/juegos/:game                  redirige a la portada, sin indexar (ADR-075)
/juegos/:game/:expansion       es · ficha de expansión
/glosario                      es
/faq                           es
/metodologia                   es
/sobre                         es
/aviso-legal                   es
/privacidad                    es
/cookies                       es
/condiciones                   es
```

La calculadora y el conversor están en `/tools`, que no se indexa (ADR-076).

### 3.2 Privadas (`noindex`)

```text
/favorites
/wishlist
/obtained
/calendar
/news
/data
/tools
/**                            página no encontrada (404)
```

No llevan `Disallow` en `robots.txt`: el bot tiene que poder leer el `noindex` (ADR-062).

### 3.3 Regla de oro

- Cada intención de búsqueda tiene **una URL canónica**.
- Solo se indexa el español; el inglés comparte URL y se elige en el navegador (ADR-029).
- Las vistas privadas no se enlazan desde el HTML público ni entran en el sitemap.
- El contenido generado por el usuario nunca se prerenderiza ni se indexa.

El aviso legal publica el nombre y el correo de contacto de quien es titular de la web.

## 4. Metadatos

### 4.1 Por página

| Etiqueta | Regla |
| --- | --- |
| `<title>` | Único, <= 60 caracteres, con marca |
| `meta description` | <= 160 caracteres, con propuesta de valor |
| `link rel=canonical` | Absoluto, sin parámetros |
| Open Graph | `og:title`, `og:description`, `og:type`, `og:url`, `og:image`, `og:locale` |
| Twitter | `summary_large_image` |
| `robots` | `index,follow` público; `noindex` privado |

### 4.2 Implementación

- `core/seo/seo.service.ts` centraliza la escritura.
- En SSR/prerender se escribe en el HTML; en cliente se actualiza al navegar.
- Los datos vienen de `seo.config.ts` y del catálogo, no de strings sueltos.
- Tests: una ruta pública no puede quedar sin `title`, `description` ni canonical.

## 5. JSON-LD

Tipos permitidos y su uso:

| Tipo | Dónde | Datos |
| --- | --- | --- |
| `WebApplication` | Inicio | Nombre, URL, categoría, idioma, funcionalidad |
| `WebSite` | Inicio | Nombre, URL, idioma, buscador si existe |
| `Organization` | Inicio/Sobre | Nombre, logo, URL, mismos perfiles reales |
| `BreadcrumbList` | Juego/expansión | Ruta de navegación |
| `ItemList` | Hub de juego | Lista de expansiones |
| `Dataset` | Catálogo/metodología | Catálogo público, licencia y distribución JSON |

Prohibido:

- `Product`, `Offer`, `AggregateRating` o `Review` si no hay datos reales verificables.
- `FAQPage` para rich results; la FAQ va como texto visible.
- Datos de usuario en JSON-LD.
- Marcar contenido que no está visible en la página.

Validación: Rich Results Test, Schema Markup Validator y test unitario del JSON generado.

## 6. Contenido y GEO

### 6.1 Principios

- **Answer-first**: la respuesta principal en las primeras 40–200 palabras.
- Un H1 por página; H2/H3 por subintención.
- Entidades consistentes: BoosterMath, juegos, expansiones y monedas con el mismo nombre.
- Fechas de actualización visibles en la portada y en las páginas de texto; las fichas de expansión no la muestran (ADR-085).
- Fuentes y metodología citadas; estadísticas verificables.
- Enlaces internos descriptivos entre juegos y glosario.
- Sin páginas thin, duplicadas o generadas en masa.

### 6.2 Bloques que un motor generativo puede citar

- Qué es el precio por sobre y cómo se calcula.
- Qué incluye cada expansión y cuántos sobres trae.
- Cómo se interpreta el veredicto verde/ámbar/rojo.
- Limitaciones: precios manuales, tipos de cambio orientativos, sin asesoramiento financiero.

### 6.3 Qué no hacer

- No escribir artículos antes de cerrar la paridad.
- No inventar comparativas, cifras ni reseñas.
- No usar `llms.txt` como sustituto del HTML; es opcional y no es factor de ranking.
- No bloquear a Googlebot creyendo que eso controla AI Overviews.

## 7. Bots y archivos públicos

### 7.1 `robots.txt`

Es `public/robots.txt`. Un grupo `Disallow: /` por cada bot de entrenamiento (§7.3), `Allow: /` para los de búsqueda (§7.2) y para `*`, y `Sitemap: https://boostermath.com.es/sitemap.xml`. Las vistas privadas no llevan `Disallow` (§3.2).

### 7.2 Bots de búsqueda de IA

Permitidos explícitamente:

- `Googlebot`
- `OAI-SearchBot`
- `PerplexityBot`
- `Claude-SearchBot`
- `Bingbot`

### 7.3 Bots de entrenamiento

Bloqueados (ADR-022): `GPTBot`, `ClaudeBot`, `CCBot`, `Google-Extended`.

> [!important] `Google-Extended`
> No controla AI Overviews ni la indexación de Google Search. Solo afecta al uso de contenido para entrenamiento/grounding de Gemini. Bloquearlo no mejora el SEO.

### 7.4 `sitemap.xml`

- Solo rutas públicas.
- `lastmod` real.
- Sin parámetros, sin sesiones, sin datos de usuario.
- Referenciado desde `robots.txt`.
- Lo genera `tools/write-sitemap.mjs` tras `ng build` (`npm run build:site`) a partir del catálogo publicado y de `core/seo/site-pages.ts`; la fecha sale del contenido, no del reloj.
- `tools/check-site.mjs`, dentro de `npm run check:meta`, comprueba la lista contra las páginas publicadas y las reglas para bots.

## 8. Rendimiento y Core Web Vitals

| Métrica | Objetivo p75 |
| --- | --- |
| LCP | <= 2,5 s |
| INP | <= 200 ms |
| CLS | <= 0,1 |

Medidas:

- Prerender + hidratación.
- Imágenes con `width`/`height`, `loading="lazy"` salvo LCP, formatos modernos.
- Fuentes con `font-display: swap` y precarga.
- CSS crítico y presupuesto por ruta.
- Evitar que el service worker sirva HTML obsoleto de rutas públicas.
- Medir con Lighthouse, Chrome DevTools y datos de campo cuando existan.

## 9. Medición

- Search Console y Bing Webmaster Tools: indexación, consultas, CTR.
- Analítica respetuosa con privacidad (sin cookies no esenciales).
- Informe mensual: páginas indexadas, impresiones, clics, CWV y errores de datos estructurados.
- Revisión tras cada release.

## 10. Plan por fases

| Fase | Entregable |
| --- | --- |
| 1 | Prerender, rutas, metadatos, canonical, JSON-LD, sitemap, robots, noindex, CWV |
| 1 | Fichas de juego/expansión indexables |
| 2 | Glosario, FAQ y metodología ampliados |
| 2 | Guías y comparativas con intención de búsqueda |
| 2 | Enlaces internos y actualización editorial |
| 2 | Informe de rendimiento SEO |

## 11. Checklist por release

- [ ] La ruta pública está prerenderizada y tiene H1.
- [ ] `title`, `description` y canonical son únicos y correctos.
- [ ] Open Graph y Twitter funcionan.
- [ ] El JSON-LD valida y coincide con el contenido visible.
- [ ] La ruta privada lleva `noindex`.
- [ ] `sitemap.xml` incluye solo rutas públicas y `lastmod` correcto.
- [ ] `robots.txt` permite búsqueda y referencia el sitemap.
- [ ] No hay contenido duplicado ni thin.
- [ ] Core Web Vitals dentro de presupuesto.
- [ ] No hay datos de usuario en HTML público.
- [ ] Search Console sin errores nuevos.

## 12. Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Prerender incompleto | Build que falla si falta una ruta pública |
| Metadatos duplicados | Test por ruta |
| JSON-LD inválido | Validación en CI |
| Bots bloqueados por error | Test de `robots.txt` |
| Contenido thin | Matriz de intención y revisión |
| Service worker con HTML viejo | Estrategia network-first para navegación |
| Depender de `llms.txt` | Tratarlo como opcional |

## 13. Referencias

- Google Search Essentials y guías de datos estructurados.
- Bing Webmaster Guidelines.
- Schema.org: `WebApplication`, `WebSite`, `Organization`, `BreadcrumbList`, `ItemList`, `Dataset`.
- Documentación de Angular sobre prerender/SSG.
- [Arquitectura](arquitectura.md) §14.
- [Decisiones](../sdd/decisions.md) ADR-021 y ADR-022.
