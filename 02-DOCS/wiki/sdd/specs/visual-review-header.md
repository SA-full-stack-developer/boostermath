---
type: spec
title: Spec — Revisión visual, trozo 2: cabecera y pie
description: La cabecera pasa a barra superior con logo y, en móvil, barra de pestañas inferior con panel «Más»; el pie se agrupa en tres bloques. Misma navegación, menos altura.
tags: [sdd, spec]
timestamp: 2026-12-17T00:00:00Z
topic: sdd
slug: visual-review-header
branch: feature/visual-review-header
status: approved
---

# Spec — Revisión visual, trozo 2: cabecera y pie

> Slug: `visual-review-header` · Status: aprobada por el usuario (2026-12-17, modo manual) · Created: 2026-12-17 · Boceto aprobado: [dirección 2](visual-review-header-boceto/index.html) (capturas `s2*.png` en la misma carpeta)
> Inherits: [spec madre `visual-review`](visual-review.md) (trozo 2 de 5), [constitution](../constitution.md), ADR-064 (identidad A · Sobre), ADR-029, ADR-063.

## Problem & why

En móvil la cabecera ocupa cinco filas (marca, juegos, marcas, secciones, herramientas, tema e idioma) y empuja el primer producto fuera de la pantalla. Los enlaces están en el borde superior, lejos del pulgar. El pie es una lista plana de enlaces sin agrupar. El trozo 1 dio identidad visual, pero el logo aún no aparece en la cabecera y la estructura sigue igual.

## Cost of not building it

La web mantiene el color nuevo sobre una estructura vieja: el usuario baja varias filas antes de ver contenido y las marcas (Favoritos, Wishlist, Obtenidos), que usa a diario, quedan a media pantalla. Los trozos 3 a 5 heredan una cabecera que ocupa el espacio que necesitan.

## The cheapest alternative

Mantener la cabecera y reducir su altura con letra y espacios menores, o plegarla toda tras un botón «Menú» (dirección 1 del boceto). Recorta filas pero deja las marcas a dos toques o a una fila de distancia, y no mueve nada hacia el alcance del pulgar. La dirección 2 se eligió por tener las marcas a un toque y la sección actual siempre visible.

## Goals

- La cabecera ocupa una sola barra fina en móvil y deja ver contenido sin bajar.
- Favoritos, Wishlist y Obtenidos están siempre a un toque; la sección actual se reconoce sin depender del color.
- El logo y la marca aparecen en la cabecera.
- El pie agrupa sus enlaces en Herramientas, Información y Legal.
- Se mantiene la navegación, las preferencias y el pie de hoy: lo mismo, mejor organizado.

## Non-goals / out of scope

- Ficha de producto, lista de productos y veredicto (trozo 3).
- Portada y estados vacíos (trozo 4).
- Herramientas, calendario, noticias, datos, formularios y páginas de texto por dentro (trozo 5).
- Rutas, enlaces, textos de página y páginas nuevas; solo se reorganiza dónde están los enlaces y los controles existentes.
- Recortar, reescalar o rehacer el logo y extraer la llama (la llama es del trozo 3).
- Más temas, más idiomas, buscador en la cabecera o notificaciones.
- Cambiar qué guarda el tema o el idioma, o cómo se recuerdan.
- Animaciones de transición entre paneles más allá de lo mínimo (respetando `prefers-reduced-motion`).

## Users & context

El autor y cualquier visitante, en el móvil (360 px, una mano, a veces en tienda) y en el ordenador. Se usa para ir a un juego, ver las marcas, y de forma ocasional calendario, noticias, datos, herramientas, tema e idioma.

## What the user can do

Cualquier visitante, sin cuenta ni requisito previo, puede:

- Ir a Favoritos, Wishlist y Obtenidos con un toque desde cualquier página.
- Abrir el panel de Juegos y elegir juego.
- Abrir el panel «Más» y desde él ir a Calendario, Noticias y Datos, abrir Herramientas y cambiar tema e idioma.
- Volver a la portada con el logo.
- Leer el pie en tres bloques y llegar a cada enlace actual.
- Hacer todo lo anterior solo con teclado y con lector de pantalla.

## What result they get

Referencia visual aprobada por el usuario: la dirección 2 del [boceto](visual-review-header-boceto/index.html) y sus capturas (`s2.png`, `s2m.png`, `s2d.png`, `s2e.png`), con la identidad del trozo 1. El boceto fija estructura, agrupación y comportamiento de los paneles; los tamaños exactos y el estilo de los paneles vienen de la identidad.

- Móvil: barra superior fina con logo y nombre; barra de pestañas fija abajo con Juegos, Favoritos, Wishlist, Obtenidos y Más. «Juegos» y «Más» abren panel; las otras tres son enlaces.
- Escritorio: las pestañas suben a la cabecera, a la derecha del logo; los paneles son desplegables bajo su botón.
- Pie: tres bloques (Herramientas, Información, Legal); en móvil, acordeones.

## What it must respect

- Constitución art. 6: español e inglés, control con nombre accesible y teclado, contraste y foco, estados de carga y error, responsive. Art. 12: HTML prerenderizado con contenido y enlaces, Core Web Vitals en verde (12.11); ADR-029 (idioma por navegador).
- Tema oscuro por defecto, sin destello al cargar (ADR-063); tema e idioma se recuerdan como hoy.
- Identidad del trozo 1 (ADR-064): iconos Lucide copiados a mano, solo los usados; sin dependencias nuevas; sin peticiones a otros dominios.
- Rutas, nombres de página y enlaces del pie actuales; el enlace «Saltar al contenido» sigue siendo el primer elemento y mueve el foco al título (comportamiento de hoy).
- Las páginas privadas (`noindex`) y las públicas no cambian de contenido.
- Sin JavaScript hoy no hay Herramientas, tema ni idioma (`scripting: none`); se conserva el criterio: lo que necesita JavaScript no se muestra sin él.
- Componentes propios y valores compartidos (art. 3.3, ADR-034).

## How it proves it

- Una comprobación en navegador por criterio de comportamiento, incluidas las pruebas de accesibilidad automáticas en los dos temas y los dos idiomas.
- Capturas a 360 px y en escritorio (1280 px), oscuro y claro, con paneles cerrados y abiertos, en la ruta de un juego, en una marca y en una página de texto; el usuario las mira junto al boceto. Ningún agente las da por buenas.
- Medida de Core Web Vitals (LCP, INP y CLS) antes y después con la prueba de rendimiento existente, ampliada para medir también INP (decisión del usuario, 2026-12-17).

## Behaviour

- **Camino principal (móvil):** el usuario ve la barra superior y la inferior. Toca «Wishlist» y va a esa página; la pestaña queda marcada. Toca «Más» y se abre el panel con Calendario, Noticias, Datos, Herramientas, tema e idioma.
- **Panel (Juegos / Más):** se abre con un botón con `aria-expanded`; trae foco al primer control; se cierra con Escape, con el botón de cerrar, al elegir un destino o al sacar el foco; al cerrar, el foco vuelve al botón que lo abrió.
- **Sección activa:** pestaña con `aria-current="page"` y marca visual no cromática (relleno o subrayado más icono con forma distinta). «Juegos» y «Más» se marcan cuando la ruta activa está dentro de ellos, como hoy hacen los enlaces de juego.
- **Herramientas:** sigue abriendo el panel de herramientas actual desde «Más» (decidido en P3).
- **Sin JavaScript / prerender:** el HTML inicial contiene los enlaces a juegos, marcas, secciones y pie, y el H1 de cada página. Los controles que necesitan JavaScript (paneles, tema, idioma, herramientas) no se muestran o degradan a enlaces.
- **Error / catálogo sin juegos:** si el catálogo no carga o está vacío, la barra muestra marcas y «Más»; «Juegos» se oculta o queda deshabilitada con explicación (como hoy no aparece la lista de juegos).
- **Preferencias que no se guardan:** los avisos de tema e idioma no guardados siguen visibles.

## Acceptance criteria

1. Given 360 px de ancho, When se abre cualquier página, Then la cabecera superior mide como máximo 56 px y no hay desplazamiento horizontal ni texto cortado.
2. Given cualquier control de la cabecera, la barra inferior, los paneles y el pie en móvil, When se mide, Then mide al menos 44 × 44 px de objetivo táctil.
3. Given la barra inferior, When se desplaza hasta el final de cualquier página, Then ningún contenido, enlace ni botón queda tapado por ella, y al enfocar con Tab un control cercano al borde el navegador lo deja visible por encima de la barra.
4. Given el foco en el botón «Más» o «Juegos», When se pulsa Intro o Espacio, Then el panel se abre, el foco entra en él y `aria-expanded` pasa a `true`.
5. Given un panel abierto, When se pulsa Escape, Then se cierra y el foco vuelve al botón que lo abrió.
6. Given un panel abierto, When el foco sale de él con Tab o Shift+Tab, Then el panel se cierra, sin perder el foco ni dejar un control huérfano.
7. Given el panel «Más» abierto, When se recorre con lector de pantalla, Then se anuncia como diálogo con nombre en el idioma activo y su título, y el contenido de la página detrás no se puede alcanzar con Tab mientras está abierto (o se justifica y se prueba la alternativa de desplegable no modal en escritorio).
8. Given la primera pulsación de Tab en cualquier página, When se mira dónde cae el foco, Then es el enlace «Saltar al contenido», visible al recibir foco, y al activarlo el foco va al título como hoy.
9. Given la pestaña de la sección actual (incluso dentro de un juego o de «Más»), When se examina, Then lleva `aria-current="page"` y una señal visual que no es solo color; en escala de grises se distingue de las demás.
10. Given español e inglés, When se recorre la cabecera, los paneles y el pie, Then todo texto visible y todo nombre accesible sale del diccionario (sin texto fijo) y ambos idiomas tienen las mismas claves.
11. Given inglés con las etiquetas más largas, When se abre a 360 px, Then no hay solapes, truncados ni saltos de línea que rompan la barra inferior.
12. Given oscuro y claro, When se pasa la comprobación de accesibilidad automática (contraste de texto 4,5:1 y de bordes y foco 3:1) en cabecera, barra inferior, paneles abiertos y pie, Then no hay fallos.
13. Given el usuario cambia tema o idioma desde «Más», When recarga, Then se mantienen (como hoy) y no hay destello de tema; si no se pueden guardar, el aviso sigue apareciendo.
14. Given un ancho de escritorio, When se abre la web, Then las pestañas están en la cabecera, los paneles se abren bajo su botón y no queda barra inferior.
15. Given el HTML inicial de cualquier ruta pública (sin ejecutar JavaScript), When se lee, Then contiene los enlaces de navegación y del pie y el H1 de la página, y los paneles cerrados no ocultan enlaces que sean el único camino a una página pública.
16. Given JavaScript desactivado, When se abre la web, Then no se muestran botones inertes (paneles, tema, idioma, herramientas) y los enlaces a Favoritos, Wishlist, Obtenidos, secciones y pie funcionan.
17. Given el pie en móvil, When se abre cada acordeón, Then se muestra con `aria-expanded`, sin salto brusco de página, y con todos los enlaces de hoy en su bloque; en escritorio los tres bloques están visibles.
18. Given la carga de cualquier página con y sin catálogo, When se mide, Then el CLS no cambia respecto a antes (≤ 0,1) por la cabecera o la barra inferior, y LCP e INP siguen en verde (art. 12.11).
19. Given un navegador sin la letra propia o sin soporte de `prefers-reduced-motion`, When se abren paneles, Then se leen con la letra del sistema y sin animación obligatoria.
20. Given las pruebas e2e que hoy localizan la cabecera por `banner` y `navigation` (calendar, catalog, catalog-edit, data, focus, home, marks, marks.a11y, migration, news, site-pages, tools), pulsan «Herramientas» o cambian el idioma con `button[lang]` (en total 30 ficheros, nombrados en el plan §5.1), When se ejecutan los proyectos `e2e` y `a11y` completos, Then pasan actualizadas a la nueva estructura sin debilitar lo que comprueban.
21. Given el proyecto antes y después, Then no hay dependencias nuevas.

## Points to clarify

- **resuelto (2026-12-17, el usuario acepta la recomendación)** P1 — ¿Dónde va «Mi juego» / elegir juego? Hoy los juegos son enlaces directos en la cabecera (un toque); en la dirección 2 pasan al panel «Juegos» (dos toques). *Recomendación:* panel «Juegos», con el juego actual marcado y el nombre del juego actual visible en la pestaña; si solo hay un juego, un enlace directo.
- **resuelto (2026-12-17, el usuario acepta la recomendación)** P2 — ¿Qué pasa con tema e idioma en escritorio? El boceto los deja solo dentro del panel «Más». *Recomendación:* en escritorio, dos botones pequeños fijos en la cabecera (tema e idioma) para no esconder un cambio de un toque, y dejar «Más» solo con secciones y herramientas; en móvil, dentro de «Más».
- **resuelto (2026-12-17, el usuario acepta la recomendación)** P3 — ¿Herramientas es un panel o una página? Hoy es un diálogo que se abre desde un botón. *Recomendación:* seguir siendo un panel (el actual), abierto desde «Más»; convertirlo en página es una ruta nueva, fuera de alcance.
- **resuelto (2026-12-17, el usuario acepta la recomendación)** P4 — ¿El panel «Más» es modal (bloquea el fondo) en móvil y desplegable en escritorio, o siempre diálogo? *Recomendación:* diálogo modal en móvil y desplegable no modal en escritorio; el criterio 7 queda según la respuesta.
- **suposición tomada** — Las cinco pestañas son Juegos, Favoritos, Wishlist, Obtenidos y Más, como el boceto. *Base:* elección del usuario. *Riesgo:* si «Obtenidos» o «Wishlist» deben ir a «Más» por ancho en inglés, el criterio 11 lo detecta.
- **suposición tomada** — La barra superior no es fija (se desplaza con la página) y la inferior sí. *Base:* gana espacio en móvil. *Riesgo:* si se prefiere superior fija, el criterio 3 pasa a medirse con ambas.
- **suposición tomada** — La llama no aparece en la cabecera (solo el logo), según la spec madre. *Base:* spec madre, papel de la llama. *Riesgo:* ninguno visible.
- **decisión diferida** — Logo en vectorial o más grande: sigue la decisión de la spec madre; este trozo no lo rehace.
- **suposición tomada (corregida 2026-12-17, dato del usuario)** — El logo de la cabecera es una versión ligera derivada del original con transparencia, en dos tamaños (1x y 2x, PNG con canal alfa, menos de 20 KB cada uno), a 40 px de alto en CSS. `public/logo.png` (395 × 512, 282 KB) no se toca: lo siguen usando los datos estructurados. *Base:* servir 282 KB para pintar 40 px pesa en cada primera visita; el original ya tiene fondo transparente. *Riesgo:* si cambia la proporción, hay que revisar el alto de la barra (criterio 1).
- **suposición tomada (corregida 2026-12-17, dato del usuario)** — El original pesado es `public/logo-transparente.png` (888 × 1152, RGBA, 1,4 MB, fondo ya transparente: es el antiguo `Gemini_Generated_Image_e788c262d431bc10.png` renombrado). Se mueve a `design/originales/logo-original.png`, fuera de `public/`, en una carpeta ignorada por git; la versión ligera se deriva de él sin dependencias nuevas. *Base:* `angular.json` copia todo `public/` al despliegue, así que cualquier fichero allí se publica y pesa. *Riesgo:* git no guarda el original; el usuario conserva una copia aparte.
- **suposición tomada** — La llama es un recorte para el trozo 3 (veredicto y marca de agua), no para este. *Base:* spec madre; en la cabecera solo va el logo. Se extraerá de la imagen nueva en ese trozo.
- **área no formulable** — Comportamiento en tablet y en apaisado de móvil (de qué ancho en adelante sube la barra): se fija en el plan al medir el boceto.

## Clarifications

- **2026-12-17 · Barrido de clarify.** Ninguna pregunta nueva cambia lo que se construye: P1-P4 ya estaban resueltas por el usuario; los huecos restantes son supuestos arriba. Estado de cada punto: P1-P4 resueltos; las cinco pestañas, barra superior no fija y llama fuera, validadas (se mantienen); logo vectorial, diferida; tablet y apaisado, área no formulable (se fija en el plan); logo de cabecera y originales fuera de `public/`, supuestos nuevos.
- **Q: ¿Qué logo se sirve en la cabecera? → una versión ligera (1x y 2x, < 20 KB) derivada del original transparente** (corregido 2026-12-17: el original `logo-transparente.png` ya tiene fondo transparente; solo pesa demasiado, 1,4 MB, para servirse tal cual). *Por qué:* entra a 40 px y no hace falta servir 282 KB ni 1,4 MB.
- **Q: ¿Dónde viven los originales pesados? → `design/originales/`, fuera de `public/`** porque `public/` se despliega entero. El usuario aprueba (2026-12-17) mover `public/logo-transparente.png` a `design/originales/logo-original.png`; git no guarda esa copia.
- **2026-12-17 · Tras `analyze`.** El usuario decide que INP se mide de verdad (se amplía `performance.perf.spec.ts`; no se quita de AC18) y que la sesión de pruebas se parte en dos. AC20 pasa de 12 a 30 ficheros porque `Preferences` se pinta dos veces y los `button[lang]` ya no son únicos; el comportamiento pedido no cambia.
