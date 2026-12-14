---
type: spec
title: Spec — SEO y GEO base
description: Base para que buscadores y asistentes encuentren, entiendan y citen las páginas públicas, con páginas de ayuda, calculadora y legales, sin indexar nada privado.
tags: [sdd, spec]
timestamp: 2026-12-14T18:00:00Z
topic: sdd
slug: seo-geo-base
branch: feature/seo-geo-base-cierre
status: approved
---

# Spec — SEO y GEO base

> Slug: `seo-geo-base` · Status: aprobada en piloto automático (2026-12-14; P1-P5 respondidas) · Created: 2026-12-14 · Plan: [seo-geo-base](../plans/seo-geo-base.md)
> Inherits: [constitution](../constitution.md) · Cierra: RF-140 a RF-150 en lo que falta, ADR-025 y la sección 1.14 del [TO-DO](../todo.md)
> Estrategia: [SEO y GEO](../../product/seo-geo.md) · Decisiones: ADR-021, ADR-022, ADR-029, ADR-058 (se cambia: `/calculadora` entra)

## Problem & why

La portada y las páginas de juego y expansión ya se publican con su contenido, título, descripción y dirección canónica. Las vistas privadas y la página no encontrada ya piden no indexarse. Falta el resto:

- No hay lista de páginas públicas para los buscadores (`sitemap.xml`) ni reglas para los bots (`robots.txt`).
- No hay datos estructurados: un buscador o un asistente no sabe qué es BoosterMath, qué es un juego ni qué expansiones tiene.
- Al compartir un enlace, la vista previa sale incompleta y sin imagen.
- Las páginas públicas no explican cómo se calcula el precio por sobre, ni dicen de cuándo son sus datos.
- No existen las páginas de calculadora, glosario, preguntas frecuentes, metodología y sobre el proyecto, ni las legales.
- No se mide el rendimiento.

## Cost of not building it

La constitución (art. 12) no se cumple y ADR-025 prohíbe publicar sin esto. La web nueva no puede sustituir a la antigua. Si se publica igual, las páginas se descubren más despacio, los asistentes citan peor y los enlaces compartidos se ven pobres.

## The cheapest alternative

Añadir a mano un `robots.txt` y un `sitemap.xml` fijos. Cubre el descubrimiento básico. No sirve: la lista se queda vieja al cambiar el catálogo, y siguen faltando datos estructurados, vista previa y explicación citable.

## Goals

- Quien tiene una duda sobre el cálculo, sus palabras o el proyecto la resuelve en una página propia.
- Quien usa la web sabe quién responde de ella, qué se guarda en su navegador y en qué condiciones la usa.
- Todas las páginas públicas, y solo ellas, se pueden descubrir.
- Un buscador o un asistente entiende qué es cada página sin adivinar.
- Quien llega a una página pública entiende qué es el precio por sobre y de cuándo son los datos.
- Un enlace compartido muestra título, descripción e imagen.
- Un fallo de SEO impide integrar el cambio.

## Non-goals / out of scope

- Contenido editorial más allá de las páginas de esta spec: guías, artículos y comparativas.
- URL en inglés, `hreflang` e indexación del inglés (ADR-029).
- Desplegar la web, dar de alta Search Console o Bing Webmaster Tools, analítica y datos de campo.
- Banner o ventana de consentimiento de cookies (decidido por el usuario, 2026-12-14).
- Formulario de contacto, cuentas, comentarios o envío de datos a un servidor.
- Datos del titular distintos de nombre y correo: ni NIF, ni dirección, ni teléfono.
- Licencia de datos y perfiles sociales: no existen y no se inventan.
- Funciones nuevas de cálculo. La calculadora no cambia de comportamiento.
- PWA, manifest, iconos de instalación y service worker (`pwa-release`).
- `llms.txt`.
- Datos de producto, oferta, valoración, reseña o FAQ para resultados enriquecidos.
- Rediseño y tema oscuro (`dark-theme`, `visual-review`).
- La skill `seo-audit`, el agente `seo-geo-reviewer` y el comando `/seo-audit`.

## Users & context

- Persona que busca en un buscador o pregunta a un asistente cuánto cuesta el sobre de una expansión.
- Persona que comparte un enlace de una expansión en un chat o red social.
- Buscadores y bots de búsqueda de IA que leen la página sin ejecutar su interfaz.
- El dueño del proyecto, que quiere publicar sin romper la búsqueda.

## What the user can do

Cualquier visitante, sin cuenta ni permisos:

- Entrar desde un buscador o un enlace compartido directamente a cualquier página pública.
- Llegar desde el pie de cualquier página a calculadora, glosario, preguntas frecuentes, metodología, sobre el proyecto, aviso legal, privacidad, cookies y almacenamiento local, y condiciones de uso.
- Calcular el precio por sobre y convertir a euros en `/calculadora`.
- Leer en portada, juego y expansión qué es el precio por sobre y de cuándo son los datos.

Nadie puede encontrar en un buscador marcas, hallazgos, calendario, noticias ni datos propios.

## What result they get

Referencia comprobable: los criterios de aceptación. Cambios visibles: las nueve páginas nuevas, el pie con sus enlaces y el bloque de explicación con fecha. No hay boceto: las páginas de texto usan el aspecto actual. El agente redacta todos los textos en español e inglés y el usuario los revisa antes de integrar cada tramo.

Páginas públicas nuevas: `/calculadora`, `/glosario`, `/faq`, `/metodologia`, `/sobre`, `/aviso-legal`, `/privacidad`, `/cookies`, `/condiciones`.

Reglas para bots:

- Búsqueda permitida: `Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot` y el resto de buscadores.
- Entrenamiento bloqueado: `GPTBot`, `ClaudeBot`, `CCBot`, `Google-Extended`.
- Referencia a `https://boostermath.com.es/sitemap.xml`.

## What it must respect

- Arts. 2, 5.8, 8.7 y 12 de la constitución; sin dependencias nuevas sin aprobación.
- Dominio: `https://boostermath.com.es`, el que ya usa la web.
- Una sola dirección por página, publicada en español (ADR-029). El cambio de idioma sigue funcionando.
- El panel de herramientas sigue igual en todas las páginas. `/calculadora` usa la misma calculadora, con el mismo resultado; no hay una segunda (cambia ADR-058).
- Los textos no afirman hechos sobre la persona o el proyecto que no consten.
- Nada escrito o marcado por el usuario aparece en lo publicado.
- Lo que ya funciona no cambia: título, descripción y canónica actuales, `noindex` de las vistas privadas y de la página no encontrada, foco y anuncios (ADR-061).
- Los juegos y expansiones creados por el usuario siguen sin indexarse.
- Textos visibles nuevos en español e inglés.

## How it proves it

- Una comprobación automática revisa lo publicado: cada página pública, la lista de páginas y las reglas para bots. Falla la verificación si algo no cuadra.
- Pruebas del contenido de los datos estructurados contra el catálogo.
- Recorridos en navegador de las vistas privadas, las páginas nuevas y el bloque de explicación, con la auditoría de accesibilidad en los dos idiomas.
- El usuario revisa y aprueba los textos y la imagen; queda con fecha.
- Medición de rendimiento en navegador, con el resultado guardado en la verificación.
- Revisión manual de un ejemplo por tipo de página en los validadores públicos de datos estructurados. La hace el usuario y queda con fecha. Sin web publicada, se pega el HTML.

## Behaviour

**Lista de páginas.** Contiene la portada, las páginas de juego y expansión del catálogo publicado y las nueve páginas nuevas. Sale de lo publicado: una expansión nueva aparece sin editar la lista a mano. No contiene vistas privadas, direcciones con parámetros ni nada del usuario. La fecha de cada entrada es la del último cambio de su contenido, no la del día en que se generó.

**Datos estructurados.**

| Página | Se declara |
| --- | --- |
| Portada | La web, la aplicación, la organización y el catálogo público como conjunto de datos |
| Sobre | La organización |
| Metodología | El catálogo público como conjunto de datos |
| Juego | Ruta de navegación y lista de sus expansiones |
| Expansión | Ruta de navegación |

Solo se declara lo que la página muestra. Salen en el idioma publicado (español). Sin precios como oferta, sin valoraciones, sin buscador que no existe, sin perfiles ni licencia inventados. Las páginas privadas y la no encontrada no llevan datos estructurados.

**Vista previa al compartir.** Cada página pública lleva título, descripción, dirección, tipo, idioma e imagen, en formato de tarjeta grande. La imagen es común, compuesta con el logo y el nombre actuales, y la aprueba el usuario.

**Explicación.** Portada: qué es el precio por sobre, cómo se calcula, qué significa el veredicto y sus límites (precios introducidos a mano, cambios orientativos, sin asesoramiento). Juego y expansión: un resumen corto con sus datos del catálogo, la fecha de actualización y la fuente de los tipos de cambio cuando exista. La fecha se guarda en el catálogo y solo cambia cuando cambian los datos. Las páginas de texto muestran su propia fecha.

**Páginas de texto.**

- Calculadora: la calculadora de precio por sobre y el conversor, con una explicación breve. Lo escrito se comparte con el panel.
- Glosario y preguntas frecuentes: términos y respuestas sobre lo que la app hace hoy.
- Metodología: fórmula, veredicto, origen de los datos y de los tipos de cambio, y límites.
- Sobre: qué es el proyecto, sin historia ni cifras inventadas.
- Aviso legal: titular (nombre y correo) y que el proyecto no tiene actividad económica.
- Privacidad y cookies: lo que ocurre de verdad. Sin cuentas, sin analítica y sin envío de datos propios a un servidor. Qué se guarda en el navegador, para qué y cómo borrarlo. Que hay fotos y enlaces de terceros, y que al cargarlos el tercero recibe la petición del visitante.
- Condiciones de uso: servicio informativo y gratuito, precios orientativos, sin asesoramiento ni garantía.

**Titular.** Nombre y correo aún no se han dado. Se muestran como hueco marcado, visible e inconfundible. Se puede integrar en `develop`; no se puede publicar mientras quede el hueco.

**Indexación.** Las vistas privadas piden no indexarse y no están en la lista. Una dirección inexistente tampoco se indexa. Navegar de una página privada a una pública deja la pública indexable.

**Fallos.** Si falta una página pública, una entrada de la lista no tiene página, el catálogo tiene un fichero incorrecto, o dos páginas repiten título o descripción, la verificación falla.

**Rendimiento.** En portada, juego, expansión, calculadora y una página de texto, medido en la compilación de producción con perfil móvil: carga del contenido principal en 2,5 s o menos y desplazamiento visual acumulado de 0,1 o menos.

## Acceptance criteria

- **AC1.** Given la web compilada, When se lee la lista de páginas, Then contiene exactamente la portada, una entrada por juego y por expansión del catálogo y las nueve páginas nuevas, con dirección absoluta del dominio y fecha.
- **AC2.** Given una expansión añadida al catálogo, When se vuelve a compilar, Then aparece en la lista sin editar la lista.
- **AC3.** Given dos compilaciones sin cambios de contenido, When se comparan las listas, Then son iguales, fechas incluidas.
- **AC4.** Given la web compilada, When se leen las reglas para bots, Then permiten la búsqueda, bloquean los bots de entrenamiento y referencian la lista.
- **AC5.** Given la portada publicada, When se leen sus datos estructurados sin ejecutar la interfaz, Then declaran web, aplicación, organización y conjunto de datos, y cada dirección declarada existe.
- **AC6.** Given una página de juego, When se leen sus datos estructurados, Then la lista coincide en nombres y orden con las expansiones visibles y la ruta de navegación lleva de la portada a ese juego.
- **AC7.** Given cualquier página publicada, When se leen sus datos estructurados, Then no hay tipos de producto, oferta, valoración, reseña ni FAQ.
- **AC8.** Given una página pública, When se navega desde ella a una vista privada, Then la vista pide no indexarse y no quedan datos estructurados, imagen ni dirección de la anterior.
- **AC9.** Given una vista privada, When se navega a una página pública, Then tiene sus metadatos y datos estructurados una sola vez y es indexable.
- **AC10.** Given cualquier página pública publicada, When se leen sus metadatos, Then tiene tipo, idioma, imagen y tarjeta grande, y la imagen existe en la web compilada.
- **AC11.** Given una página pública sin interfaz ejecutada, When se lee, Then muestra la explicación o resumen en sus primeras 200 palabras de contenido principal y una fecha de actualización.
- **AC12.** Given el idioma inglés elegido, When se ve una página pública, Then la explicación y la fecha salen en inglés.
- **AC13.** Given un juego o expansión creado por el usuario, When se abre, Then pide no indexarse, no está en la lista y no lleva datos estructurados.
- **AC14.** Given datos del usuario guardados (hallazgos, marcas, precios editados), When se compila y se revisa lo publicado, Then ninguno aparece.
- **AC15.** Given portada, juego, expansión, calculadora y una página de texto, When se miden en la compilación de producción con perfil móvil, Then cumplen 2,5 s de carga principal y 0,1 de desplazamiento.
- **AC16.** Given un fallo inducido (página sin canónica, entrada de más en la lista, tipo prohibido), When se ejecuta la verificación, Then falla y nombra la página.
- **AC17.** Given cada una de las nueve páginas nuevas, When se lee sin interfaz ejecutada, Then tiene un único título principal, su contenido en español, título y descripción únicos y canónica propia.
- **AC18.** Given el idioma inglés elegido, When se abre una página nueva, Then todo su texto sale en inglés y ambas versiones tienen los mismos apartados.
- **AC19.** Given cualquier página, When se recorre el pie con teclado, Then se llega a las nueve páginas nuevas.
- **AC20.** Given los mismos sobres, precio y expansión, When se calcula en `/calculadora` y en el panel, Then el precio por sobre y el veredicto coinciden.
- **AC21.** Given el titular sin rellenar, When se ejecuta la comprobación previa a publicar, Then falla y nombra el hueco.
- **AC22.** Given un visitante nuevo, When entra en cualquier página, Then no aparece banner de cookies y no se crea ninguna cookie.

## Points to clarify

- **suposición tomada** — P5 (2026-12-14): `/calculadora` lleva la calculadora y el conversor, reutilizando el código del panel «Herramientas». *Base:* respuesta del usuario al aprobar. *Riesgo:* ninguno.
- **suposición tomada** — entrega (2026-12-14): se implementan todas las PR, por tandas, y se para tras cada tanda para preguntar al usuario. *Base:* respuesta del usuario al aprobar.
- **pendiente del usuario** — nombre y correo del titular. No bloquea implementar; bloquea publicar.
- **suposición tomada** — P1 a P4 (2026-12-14): entran las cinco páginas y las cuatro legales; explicación y fecha en portada, juego y expansión; bots de entrenamiento bloqueados; imagen común. *Base:* respuesta del usuario. *Riesgo:* ninguno.
- **suposición tomada** — la fecha inicial de cada expansión es la del último cambio real de sus datos en el repositorio. *Base:* es un hecho comprobable. *Riesgo:* no es la fecha en que se revisaron los precios.
- **suposición tomada** — los enlaces nuevos van en un pie de página, no en la cabecera. *Base:* la cabecera ya está llena. *Riesgo:* se mueven en `visual-review`.
- **suposición tomada** — las direcciones legales son `/aviso-legal`, `/privacidad`, `/cookies` y `/condiciones`, y se pueden indexar. *Riesgo:* cambiar una dirección publicada cuesta.
- **suposición tomada** — los textos legales son borradores redactados por el agente, sin revisión de un profesional. *Base:* no hay ninguno. *Riesgo:* el usuario asume el contenido.
- **suposición tomada** — las fotos de terceros del catálogo se mantienen y se declaran en privacidad. *Base:* cambiarlas es otra tarea. *Riesgo:* dependencia de terceros.
- **suposición tomada** — el dominio es `https://boostermath.com.es`. *Base:* lo usa la app antigua y ya está en las canónicas. *Riesgo:* si cambia, cambian todas las direcciones.
- **suposición tomada** — las vistas privadas no se bloquean en las reglas para bots; solo piden no indexarse y quedan fuera de la lista. Cambia [SEO y GEO](../../product/seo-geo.md) §7.1. *Base:* un bot bloqueado no puede leer la petición de no indexar, y la cabecera enlaza esas vistas. *Riesgo:* algún rastreo inútil.
- **suposición tomada** — los enlaces de la cabecera a vistas privadas se quedan, contra SEO y GEO §3.3. *Base:* quitarlos empeora el uso. *Riesgo:* los bots visitan esas direcciones y las descartan.
- **suposición tomada** — las vistas privadas son favoritos, wishlist, obtenidos, calendario, noticias y datos. *Base:* rutas actuales. *Riesgo:* si calendario o noticias deben indexarse, cambia el alcance.
- **suposición tomada** — sin licencia de datos ni perfiles externos en los datos estructurados. *Base:* no constan. *Riesgo:* un validador puede avisar.
- **suposición tomada** — la interactividad (INP) no se comprueba aquí y el rendimiento se mide sin dependencias nuevas. *Base:* solo hay visitas reales tras publicar. *Riesgo:* si no basta, se pide aprobación.
- **decisión diferida** — Search Console, Bing, analítica y datos de campo: tras el despliegue.
- **decisión diferida** — que el service worker no sirva HTML viejo: `pwa-release`.

## Tamaño y troceo

Supera `review_budget` (400 líneas, 12 ficheros por PR). Una spec y un plan, en diez PR. Si al planificar una no cabe, se parte. El [plan](../plans/seo-geo-base.md) parte tres (1, 7 y 9), junta 5 y 6 y queda en doce PR, en cuatro tandas.

1. Lista de páginas, reglas para bots y sus comprobaciones (AC1-AC4, AC14).
2. Imagen y vista previa al compartir (AC10).
3. Pie, página de texto común, sobre y metodología (AC17-AC19).
4. Glosario y preguntas frecuentes.
5. Aviso legal y condiciones, con el hueco del titular (AC21).
6. Privacidad y cookies (AC22).
7. Calculadora (AC20).
8. Explicación y fecha en portada, juego y expansión (AC11, AC12).
9. Datos estructurados (AC5-AC9, AC13, AC16).
10. Medición de rendimiento (AC15).
