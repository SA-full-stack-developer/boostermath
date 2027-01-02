---
type: spec
title: Spec — Revisión visual, trozo 3: producto y veredicto
description: La ficha de producto pasa de fila a carta coleccionable con anverso (veredicto y precio) y reverso (hallazgos, extras y acciones); los hallazgos se ven en una línea y se gestionan en un modal. Mismo cálculo, mismos datos.
tags: [sdd, spec]
timestamp: 2026-12-18T00:00:00Z
topic: sdd
slug: visual-review-product
branch: feature/visual-review-product
status: approved
---

# Spec — Revisión visual, trozo 3: producto y veredicto

> Slug: `visual-review-product` · Status: aprobada por el usuario el 2026-12-18 (P1-P3 resueltas; clarify hecho; P4 resuelta: 44 px en todo) · Created: 2026-12-18 · Boceto aprobado: [carta C · estilo Yu-Gi-Oh](visual-review-product-boceto/index.html) (ábrelo como código para ver medidas y comportamiento)
> Inherits: [spec madre `visual-review`](visual-review.md) (trozo 3 de 5), [trozo 2](visual-review-header.md), [constitution](../constitution.md), ADR-064 (identidad A · Sobre).

## Problem & why

La ficha de producto es una fila larga: nombre, datos, campo de precio, límites, un desplegable «Detalles» con extras y acciones, marcas y una lista de hallazgos en un segundo desplegable. En móvil ocupa casi una pantalla por producto, mezcla lo que se mira (veredicto, €/sobre) con lo que se edita, y no tiene la personalidad que el trozo 1 dio a la web. Los hallazgos, además, muestran historial, tendencia y botones por fila, y alargan la ficha.

## Cost of not building it

Funciona, pero la pieza central de la web, la que se ve más veces al día, sigue siendo la parte más gris y más alta de la app. Los trozos 4 y 5 heredarían una lista de productos que no se parece a nada del resto.

## The cheapest alternative

Aplicar el verde, los iconos y el sello de veredicto a la fila actual y acortar el desplegable. Mejora el color pero deja la altura, la mezcla de lectura y edición y la lista de hallazgos igual.

## Goals

- Cada producto es una carta con identidad: se reconoce el veredicto por borde, sello y palabra antes de leer nada.
- Veredicto y €/sobre visibles sin abrir nada (art. 6.7); lo que se edita vive en el reverso.
- Más productos por pantalla: dos por fila en móvil, cuatro en escritorio.
- Los hallazgos ocupan una línea cada uno en la carta, y se gestionan completos en un modal.
- Se mantiene todo lo que la ficha hace hoy: lo mismo, mejor organizado.

## Non-goals / out of scope

- Portada y estados vacíos (trozo 4); herramientas, calendario, noticias, datos, formularios y páginas de texto (trozo 5).
- Cambiar cómo se calcula el precio o el veredicto, los datos guardados, las rutas o los textos de las páginas.
- Número de serie en la carta (la web no lo tiene).
- Imágenes generadas con IA, librerías de animación u otras dependencias.
- Nuevos campos o reglas de hallazgos (ver «Qué es nuevo y qué es solo apariencia»).
- Rediseñar el logo; solo se recorta el fantasma de marca del original.

## Users & context

El autor y cualquier visitante que consulta un expansión o sus marcas (Favoritos, Wishlist, Obtenidos) en el móvil (360 px, una mano, a veces en la tienda) y en el ordenador. Se usa para comprobar de un vistazo si un precio es bueno, anotar hallazgos de tiendas y marcar productos.

## What the user can do

Cualquier visitante, sin cuenta, puede:

- Ver cada producto como carta con veredicto, €/sobre, límites («Compra hasta», «Máximo») y escala sin abrir nada.
- Escribir un precio en la carta y ver el veredicto al momento, como hoy.
- Marcar favorito, wishlist y obtenido desde el anverso.
- Girar la carta (clic en ella, fuera de los controles, o el botón redondo de la foto) para ver el reverso, y volver.
- En el reverso: ver hasta cuatro hallazgos en una línea, la línea «Extras» y las acciones de hoy (editar, foto, notas, copiar, mover, borrar, restaurar).
- Pulsar la sección de hallazgos para abrir un modal con todos: editarlos, borrarlos y añadir otro, incluido su enlace.
- Hacerlo todo solo con teclado y con lector de pantalla.

## What result they get

Referencia visual: la [maqueta aprobada](visual-review-product-boceto/index.html), con la identidad del trozo 1. La maqueta fija estructura, orden y comportamiento; los tamaños exactos salen de ella y de los valores compartidos.

- **Carta:** proporción aproximada 5:10,7 y borde grueso del color del veredicto (verde, amarillo o rojo), siempre acompañado de la palabra del veredicto.
- **Anverso:** placa con nombre y sello de veredicto; fila de puntos con el nº de sobres; foto en marco doble con botón redondo para girar; línea «Español · PVP 50,00 €» (idioma · PVP; el tipo de producto, caja o bundle, no se guarda hoy y se añadirá como dato opcional en la fase 2, en blanco si falta); caja con campo de precio, «Compra hasta», «Máximo», barra de escala, palabra del veredicto y €/sobre; tres marcas (favorito, wishlist, obtenido) como iconos con nombre accesible; pie con la marca de colección (fantasma verde pequeño), la colección y la fecha.
- **Sello de veredicto:** el fantasma/llama con la cara del logo, teñido verde, amarillo o rojo, sustituye a los iconos check, aviso y X. La marca de colección es el mismo fantasma, siempre verde. El recorte sale de `design/originales/logo-original.png` (carpeta ignorada por git) y se guarda pequeño en `public/` o en los assets de la app.
- **Reverso:** cabecera de hallazgos con recuento («Hallazgos · N»), hasta cuatro líneas «tienda · precio · veredicto (palabra y color)» con la tienda acortada con «…» si no cabe (nombre completo en el modal y en el nombre accesible), sin «hace X días», y «+ N más…» si hay más; línea «Extras» (sin título «Detalles»; el PVP y los sobres ya están delante); acciones.
- **Modal de hallazgos:** `<dialog>` con todos los hallazgos, editar, borrar y añadir. Cada hallazgo tiene tienda, precio y enlace. En edición: Tienda y Precio, Enlace a ancho completo y, abajo, Guardar y Cancelar con la misma altura que los campos.
- **Tamaño:** dos cartas por fila a 360 px y cuatro en escritorio, con el marco centrado y tan ancho como cuatro cartas, sin hueco sobrante a la derecha. Cuando no caben dos cartas de 160 px (por debajo de unos 360 px, p. ej. 320 px) hay una carta por fila.
- **Cerrar un modal:** botón con una X en un círculo de 44 px, sin texto visible, con nombre accesible «Cerrar». La regla vale para todos los modales de la web, no solo el de hallazgos.

## Qué es nuevo y qué es solo apariencia

Comprobado en el código de hoy (`product-item`, `finding-list`, `finding-form`, `core/data/finding`):

- **Ya existe, solo cambia el aspecto:** tienda, precio, veredicto por hallazgo, enlace (guardado como `url`, validado `http/https` y abierto con `rel="noopener noreferrer"`), alta, edición y borrado de hallazgos (formulario con tienda, precio, idioma, enlace y notas), estado disponible/no disponible, historial y tendencia de precio, límite visible de hallazgos con «ver todos», extras y su casilla, acciones, marcas y prioridad de favoritos, campo de precio con veredicto.
- **Nuevo (apariencia y comportamiento, sin datos nuevos):** carta, giro 3D en CSS, sello-fantasma, rejilla 2/4 columnas, hallazgos en una línea con máximo cuatro, modal de hallazgos con la lista completa, botón de cerrar en círculo en todos los modales.
- **Reubicado:** el historial, la tendencia, el estado «no disponible», el idioma y las notas del hallazgo dejan de ir en la línea y pasan al modal (ver P2). PVP y sobres salen de «Detalles» porque ya están delante.
- **Nada de lo anterior requiere campos, reglas ni rutas nuevas.** Si algo exigiera datos o comportamiento nuevos, se registra como pregunta, no se inventa.

## What it must respect

- Constitución art. 2 (solo lo aprobado), 3 (stack, sin dependencias nuevas; giro en CSS puro), 5 (los datos no cambian), 6 (español e inglés; teclado y nombre accesible; el color nunca es la única señal, 6.3; confirmación al borrar, 6.6; veredicto y precio por sobre sin abrir nada, 6.7), 7 (pruebas), 8 (enlaces `http/https` con `noopener noreferrer`, nada de `innerHTML`), 9 y 12 (HTML prerenderizado; el prerender no incluye datos locales; Core Web Vitals en verde).
- Identidad del trozo 1 (ADR-064): iconos Lucide copiados a mano, solo los usados; oscuro y claro con contraste AA (texto 4,5:1, bordes y foco 3:1).
- Cálculo de precio y veredicto sin cambios; mismos datos guardados y mismas rutas.
- `prefers-reduced-motion`: el giro se hace sin animación.
- Cara oculta de la carta con `inert`: ningún control de la cara no visible recibe foco ni se anuncia.
- Componentes propios y valores compartidos (art. 3.3, ADR-034); la lógica no se mueve a la plantilla.
- Sin texto fijo en la interfaz: todo del diccionario, mismas claves en español e inglés.

## How it proves it

- Una comprobación en navegador por criterio de comportamiento, incluidas las pruebas de accesibilidad automáticas en los dos temas y los dos idiomas.
- Las pruebas e2e que hoy leen la ficha (catálogo, edición, marcas, hallazgos) se actualizan a la nueva estructura sin debilitar lo que comprueban.
- Capturas a 360 px y en escritorio (1280 px), oscuro y claro, con cartas en los tres veredictos, anverso y reverso, y el modal abierto, en una expansión y en una marca; el usuario las mira junto a la maqueta. Ningún agente las da por buenas.
- Medida de Core Web Vitals (LCP, INP, CLS) antes y después con la prueba de rendimiento existente.

## Behaviour

- **Camino principal:** el usuario ve cartas en rejilla, escribe un precio en una, el borde, el sello y la palabra cambian al momento; gira la carta, ve hallazgos y acciones, pulsa «Hallazgos» y gestiona todos en el modal.
- **Giro:** clic en la carta fuera de controles, o en el botón redondo de la foto (anverso) o su equivalente (reverso), la gira. La cara oculta lleva `inert`; el foco pasa al botón de girar de la cara visible; ambos botones tienen nombre accesible. El giro se anuncia (estado de la carta o su cara) sin depender de la animación.
- **Sin precio escrito:** la carta muestra lo que hoy muestra la ficha (aviso de preguntar, «sin comparación», o veredicto contra PVP), sin sello de color inventado; el borde y el sello de color solo aparecen con veredicto, y el veredicto contra PVP cuenta: tiñe borde y sello igual que con precio escrito (decisión del usuario, 2026-12-18).
- **Producto sin sobres o sin PVP:** se conserva el mensaje de hoy en lugar de límites y escala.
- **Hallazgos:** si no hay ninguno, la sección lo dice y permite abrir el modal para añadir. Con 1-4, una línea cada uno. Con más de 4, cuatro más «+ N más…». La sección entera es un botón que abre el modal. El orden es el de hoy.
- **Modal:** se abre con la lista completa; Escape o el botón X en círculo lo cierra y devuelve el foco a la sección que lo abrió. Editar abre los campos en el sitio; Guardar y Cancelar quedan alineados abajo, con la altura de los campos. Borrar pide confirmación (art. 6.6). Un enlace inválido se rechaza con mensaje, como hoy.
- **Enlace de hallazgo:** solo `http` o `https`; se abre en pestaña nueva con aviso accesible («se abre en una pestaña nueva»).
- **Estados:** carga y error de catálogo como hoy; catálogo vacío es del trozo 4.
- **Sin JavaScript / prerender:** el HTML inicial lleva el nombre del producto como encabezado y el veredicto no se pinta sin datos del usuario (art. 8.7); los controles que necesitan JavaScript (girar, modal, marcas) no se muestran sin él.

## Acceptance criteria

1. Given 360 px de ancho, When se abre una lista de productos, Then hay dos cartas por fila (y una por fila cuando no caben dos de 160 px, p. ej. a 320 px), sin desplazamiento horizontal y sin texto cortado, salvo la tienda del resumen de hallazgos del reverso, que se acorta con «…» (su nombre completo está en el modal y en el nombre accesible).
2. Given un ancho de escritorio, When se abre la lista, Then hay cuatro cartas por fila y el marco mide exactamente cuatro cartas, centrado, sin hueco sobrante a la derecha.
3. Given una carta con precio escrito, When se mira el anverso sin pulsar nada, Then se ven el veredicto en palabra y el €/sobre, «Compra hasta», «Máximo» y la escala (art. 6.7).
4. Given los tres veredictos, When se examina la carta, Then el borde es verde, amarillo o rojo y siempre va con la palabra del veredicto y una forma de sello; en escala de grises se distinguen. Lo mismo vale para el veredicto contra PVP sin precio escrito.
5. Given el sello de veredicto y la marca de colección, When se pintan, Then usan el fantasma del logo (no los iconos check, aviso o X), teñido por veredicto y siempre verde en la marca de colección, y el recorte pesa poco (< 20 KB) y vive en `public/` o assets.
6. Given la línea del anverso, When se lee, Then muestra «idioma · PVP» y, si falta el PVP, el texto de hoy para PVP desconocido (el tipo de producto no se muestra: no se guarda hoy).
7. Given el pie del anverso, When se lee, Then muestra la marca de colección, la colección y la fecha si existe.
8. Given las tres marcas, When se recorre la carta con teclado, Then cada una es un botón con `aria-pressed`, nombre accesible con el producto, objetivo táctil de al menos 44 × 44 px, y estado distinguible sin color.
9. Given una carta, When se pulsa su botón redondo o la carta fuera de un control, Then gira; con `prefers-reduced-motion` el cambio es inmediato sin animación.
10. Given una carta girada, When se recorre con Tab o lector de pantalla, Then solo se alcanza la cara visible (la otra tiene `inert`), el foco queda en el botón de girar de la cara visible y su nombre accesible dice a qué cara se vuelve.
11. Given el reverso, When se lee, Then lleva Hallazgos, la línea «Extras» sin título «Detalles» y las acciones de hoy (editar, foto, notas, copiar, mover si es propio, borrar si es propio, restaurar si está editado), y no repite PVP ni sobres.
12. Given hallazgos, When se lee la sección, Then cada uno es una sola línea «tienda · precio · veredicto en palabra y color» sin «hace X días»; con más de cuatro se ven cuatro y «+ N más…», y la cabecera dice «Hallazgos · N».
13. Given la sección de hallazgos, When se pulsa o se activa con teclado, Then se abre un `<dialog>` con todos los hallazgos, y el foco entra en él.
    - Cambio de requisito por diseño (2026-12-18, decidido por el usuario): el modal lista todos los hallazgos, sin tope, y el botón «Ver todos» ya no existe. El criterio AC15b de `search-filter-sort` (el botón de «Ver todos» sale de pantalla al mover la carta y el foco pasa al contador) se sustituye por: el modal lista los 11 hallazgos, no hay «Ver todos» y el foco se queda en el botón de la fila.
    - Decisión del usuario (panel de cierre, 2026-12-21): mientras hay un modal de una carta abierto, la lista no cambia de orden ni pierde cartas (ni al guardar un precio con orden por precio, ni al borrar el último hallazgo o marcarlo no disponible con un filtro que depende de hallazgos). El filtro y el orden se aplican al cerrar el modal; el foco vuelve a la sección que lo abrió o, si la carta sale de la lista, al contador. Sustituye a lo que AC15 y AC15b de `search-filter-sort` hacían con el modal abierto. Un producto borrado o movido desaparece en el momento.
14. Given el modal de hallazgos, When se edita uno, Then se ven Tienda, Precio y Enlace a ancho completo, y Guardar y Cancelar quedan abajo en una fila con la misma altura que los campos.
15. Given un hallazgo con enlace `https://…`, When se abre, Then se muestra como enlace con `target="_blank"`, `rel="noopener noreferrer"` y un aviso accesible de pestaña nueva; Given una URL `javascript:` o sin protocolo permitido, Then no se enlaza y el formulario la rechaza.
16. Given borrar un hallazgo o un producto, When se confirma, Then funciona como hoy; sin confirmar, no se borra (art. 6.6).
17. Given cualquier modal de la web, When se mira su cierre, Then es una X en un círculo de 44 px, sin texto visible, con nombre accesible «Cerrar» en el idioma activo; Escape lo cierra y el foco vuelve al control que lo abrió.
18. Given español e inglés, When se recorre carta, reverso y modal, Then no hay texto fijo, ambos diccionarios tienen las mismas claves y las etiquetas largas no se solapan ni se cortan a 360 px.
19. Given oscuro y claro, When se pasa la comprobación de accesibilidad automática (texto 4,5:1; bordes y foco 3:1) en anverso, reverso y modal, Then no hay fallos.
20. Given cualquier producto, When se calcula, Then el veredicto, los límites y el €/sobre son idénticos a los de antes (las pruebas de cálculo existentes pasan sin cambios).
21. Given el HTML inicial de una ruta pública, When se lee sin JavaScript, Then cada producto lleva su nombre como encabezado y no se incluyen datos locales ni contenido privado.
22. Given la carga con y sin catálogo, When se mide, Then el CLS no empeora (≤ 0,1) por las cartas, y LCP e INP siguen en verde (art. 12.11); el INP de la interacción principal de la carta (girarla) se mide con un test nuevo de la prueba de rendimiento y se compara con el mismo test antes del cambio (pulsar «Detalles» de la ficha de hoy).
23. Given las pruebas e2e que hoy leen la ficha o los hallazgos, When se ejecutan los proyectos `e2e` y `a11y` completos, Then pasan actualizadas a la nueva estructura sin debilitar lo que comprueban.
24. Given el proyecto antes y después, Then no hay dependencias nuevas.

## How each criterion is tested (clarify, 2026-12-18)

U = unitaria (Vitest), E = e2e Playwright (`e2e`), A = e2e con axe (`a11y`), P = prueba de rendimiento existente, C = captura que mira el usuario (no la da por buena ningún agente).

| Criterio | Forma |
| --- | --- |
| 1, 2 | E: medir cajas a 320, 360, 375 y 1280 px (nº de cartas por fila, `scrollWidth` = `clientWidth` salvo la tienda del resumen, marco = 4 cartas + huecos, centrado); C |
| 3, 6, 7, 11, 12 | E: texto y roles leídos en cada cara (sin «hace X días», sin «Detalles», ≤ 4 líneas + «+ N más…») |
| 4 | U: veredicto → clase de borde y sello; E: palabra del veredicto presente en los tres; la lectura en grises es solo C |
| 5 | E: el recurso responde con peso < 20 KB; el sello usa la imagen y no los iconos check/aviso/X |
| 8 | E: roles, `aria-pressed`, nombre con el producto; medida del objetivo según P4 |
| 9, 10 | E: giro por botón y por clic fuera de control; `inert` en la cara oculta; foco en el botón de la cara visible; con `reducedMotion: reduce` el cambio es inmediato; A en ambas caras |
| 13-17 | E: modal, foco al abrir y al cerrar, edición, enlace seguro, confirmación; U: validación de URL y de cierre del `form-modal` |
| 18 | U: mismas claves es/en; E: sin desbordes a 360 px en en/es |
| 19 | A: ambos temas, anverso, reverso y modal |
| 20 | U: las pruebas de cálculo existentes, sin tocar |
| 21 | E: HTML sin JavaScript con el nombre como encabezado (patrón de `seo.spec.ts`) |
| 22 | P: LCP, INP y CLS antes y después; el INP de la carta con un test nuevo en la prueba de rendimiento (gesto «Detalles» antes, girar después) |
| 23, 24 | los proyectos `e2e` y `a11y` completos; revisión de `package.json` |

## Points to clarify

- **P1 (resuelta el 2026-12-18: recomendación) — ¿Qué es «la colección» en el pie?** Hoy la ficha muestra «juego · expansión» solo en listas mixtas (marcas); en la página de una expansión no se repite. *Recomendación:* mostrar siempre el nombre de la expansión en el pie, venga de donde venga, para que la carta sea autónoma. *Alternativa:* solo en listas mixtas, como hoy (el pie queda sin colección en una expansión).
- **P2 (resuelta el 2026-12-18: recomendación) — ¿Qué pasa con lo que hoy se ve por hallazgo y no cabe en una línea?** Idioma, notas, historial de precios, tendencia («bajó desde X») y estado «no disponible», más sus botones por fila. *Recomendación:* todo se mantiene en el modal (junto con editar y borrar); en la línea del reverso solo tienda, precio y veredicto, y un hallazgo «no disponible» lleva una marca de texto corta. *Alternativa:* quitar historial y tendencia (pérdida de función; contra «mantener lo de hoy»).
- **P3 (resuelta el 2026-12-18: recomendación) — ¿Dónde van la casilla «usar extras» y la prioridad de favoritos?** Hoy están en «Detalles» y junto a las marcas. *Recomendación:* la casilla de extras va en la línea «Extras» del reverso; la prioridad se queda en el reverso, visible solo si el producto es favorito. *Alternativa:* en el anverso, ocupando el sitio de la caja (la saturaría).
- **P4 (resuelta el 2026-12-18: 44 × 44 px en todo, recomendación) — Tamaño táctil de los controles de la carta.** El trozo 2 fija 44 × 44 px para la cabecera, barra y paneles, y el criterio 8 lo repite para las marcas; la maqueta usa 32 px (girar) y 34 px (marcas y botones del reverso). La constitución no fija un mínimo (WCAG 2.2 AA pide 24 px). A 360 px una carta mide unos 160 px de ancho. *Recomendación:* 44 × 44 px en girar, marcas, casilla de extras y botones del reverso, con la carta creciendo en alto lo necesario; el modal ya usa 44 px en cerrar. *Alternativa:* 44 px solo en girar y marcas (anverso) y 34 px en el reverso, documentado como excepción. Afecta a criterios 8, 9 y 11.
- **suposición tomada** — La línea «Extras» muestra el total y, al pulsarla o abrirla, el detalle de cada extra; las notas y el origen del producto van también en el reverso. *Base:* hoy están en «Detalles»; solo cambia dónde. *Riesgo:* el reverso crece si hay muchos; el criterio 11 lo cubre al medir en la maqueta.
- **suposición tomada** — El orden de los hallazgos y sus reglas (disponible/no) son los de hoy; la carta no los reordena. *Base:* no es cambio de datos. *Riesgo:* ninguno.
- **suposición tomada** — La tienda con más de una carta se identifica solo por texto. *Base:* mismo criterio que hoy; no se añaden logos.
- **suposición tomada** — El fantasma recortado del logo es un solo recurso (PNG pequeño con alfa o vectorial, a decidir en el plan) tintado por CSS. *Base:* decisión del usuario de teñirlo por veredicto. *Riesgo:* si el recorte no tiñe bien, se prepara un derivado por color.
- **suposición tomada (corregida en el plan, D2)** — Accesibilidad del giro: ambas caras están en el DOM, la oculta con `inert`; ningún control de la carta tiene `role=button` anidado (el clic en la carta es una ayuda para ratón y táctil, el control de teclado es el botón de girar); al girar, el foco pasa al botón de la cara visible, y cada cara es un grupo con nombre («Reverso de <producto>») que el lector anuncia al entrar el foco, sin región `aria-live` por carta (con muchas cartas serían decenas de regiones vivas). Sin trampa de foco: no es modal, Tab sigue por las demás cartas. Con `prefers-reduced-motion: reduce` no hay transición. *Base:* criterios 9-10 y ADR de accesibilidad de los trozos 1-2. *Riesgo:* ninguno por avisos repetidos; el nombre del grupo se comprueba en e2e.
- **suposición tomada** — Alturas distintas: la proporción 5:10,7 se aplica como alto mínimo; todas las cartas de una fila se estiran al mismo alto (rejilla), y si el texto no cabe (zoom 200 %, texto grande, nombres largos) la carta crece en lugar de cortar. El reverso desplaza su contenido dentro de la carta solo si supera el alto disponible, con la región accesible por teclado. *Base:* WCAG 1.4.4 y 1.4.10, y «sin texto cortado» (criterio 1). *Riesgo:* filas de alturas distintas entre sí; se acepta.
- **suposición tomada** — Orden de lectura y de tabulación: el de la rejilla (izquierda a derecha, arriba abajo), y dentro de cada carta anverso, y reverso solo si está girada (la oculta es `inert`). Las cartas son elementos de una lista (`ul/li`) con el nombre del producto como encabezado. *Base:* orden del DOM = orden visual, sin `order` ni posicionamiento que lo altere.
- **suposición tomada** — «Todos los modales»: `form-modal` (base de editar, copiar/mover, confirmar, reset y error de carga) y el panel «Más» de la cabecera. La X sustituye al texto «Cerrar» de la cabecera; el botón de acción «Cancelar» y el «Cerrar» único de acción del diálogo de error de carga se conservan solo si son una acción, no el cierre. *Base:* usuario: «el cerrar que sea una X en un círculo y no ponga cerrar en las modales». *Riesgo:* el diálogo de error de carga queda con X y sin otra acción; se revisa en la captura.
- **suposición tomada** — Compatibilidad con los trozos 1 y 2: no hay contradicción (colores y verdes del 1; la barra inferior no tapa cartas por el criterio 3 del trozo 2). El panel «Más» ya tiene cierre con nombre accesible; el criterio 17 solo cambia su aspecto.
- **decisión diferida** — Valores exactos de borde, radios, escala y tamaños del giro: se fijan en el plan al medir la maqueta.
- **decisión diferida** — Comportamiento en tablet y apaisado (cuántas cartas por fila entre 360 px y escritorio): se fija en el plan al medir.

## Clarifications

- **2026-12-18 · Decisiones del usuario antes de la spec** (viendo la maqueta C): carta en lugar de fila; frontal tal cual la maqueta (sin quitar contenido) con solo la llama cambiada; reverso con hallazgos, «Extras» sin «Detalles» y acciones; hallazgos en una línea, máximo cuatro, modal con edición y enlace; botones de edición abajo y de la altura de los campos; cierre en círculo con X sin texto en todos los modales; más separación bajo la cabecera del pie y entre las líneas de precios del anverso; caja de escritorio ajustada a cuatro cartas y centrada.
- **2026-12-18 · clarify.** Spec aprobada por el usuario. Recorrido el checklist contra el código y la maqueta. P1-P3 siguen resueltas. Nueva P4 (tamaño táctil) devuelta como duda de diseño. Suposiciones registradas: accesibilidad del giro, alturas y orden, alcance de «todos los modales», compatibilidad con trozos 1-2. Tabla de pruebas por criterio añadida.

- **2026-12-18 · Decisiones del usuario tras `plan` y `analyze`.** (1) La línea bajo la foto es «idioma · PVP», no «tipo · idioma · PVP»: el producto no guarda el tipo (caja, bundle, lata). Se añadirá como dato opcional en la fase 2, cuando los datos pasen a base de datos, y saldrá en blanco si un producto no lo tiene (tarea aparte; también se guardará cualquier otro dato que falte). (2) En el resumen del reverso la tienda se acorta con «…» cuando no cabe; el nombre completo está en el modal y en el nombre accesible. El criterio «sin texto cortado» (1) vale para todo lo demás. (3) Una columna cuando no caben dos cartas de 160 px (por debajo de unos 360 px, p. ej. 320 px): lo hace la rejilla con ese mínimo, sin corte propio (el análisis midió que dos columnas piden 360 px; Q4 del plan, simplificada). (4) 44 × 44 px en girar, marcas, casilla, resumen, acciones y cierre (P4). (5) El veredicto contra PVP sin precio escrito tiñe el borde y el sello igual que con precio. (6) D2 del plan: sin región `aria-live` por carta; cada cara es un grupo con nombre. (7) INP: la prueba de rendimiento mide hoy abrir y cerrar «Más», no una carta; se añade un test de la ficha (gesto «Detalles» antes, girar después) para que la base sea comparable.

## Pruebas existentes que habrá que adaptar (sin editar aún)

- e2e: `catalog`, `catalog-edit`, `catalog-edit.a11y`, `theme.a11y`, `tools`, `tools.a11y`, `performance.perf`, `findings`, `findings.a11y`, `marks`, `marks.a11y`, `product-edit`, `product-edit.a11y`, `product-copy-move`, `product-copy-move.a11y`, `search-filter-sort`, `search-filter-sort.a11y`, `focus`, `announce`, `data`, `migration`, `page-transitions`, `audit.a11y`, `visual-identity`, `visual-review.capture`.
- unitarias: `finding-form.spec`, `marks-page.spec`, `product-panel.spec`, `product-transfer-form.spec`, `form-modal.spec`, `confirm-dialog.spec`; faltan unitarias de `product-item` y `finding-list` (hoy sin spec; se crean con el trozo).
- Dependen de la ficha actual: el desplegable `details/summary` («Detalles»), la lista de hallazgos con historial y botones por fila, el botón de texto «Cerrar» (`common.form.close`) de los diálogos y los selectores de las marcas.
