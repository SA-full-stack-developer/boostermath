---
type: spec
title: Spec — Revisión visual, trozo 4: portada y pantallas vacías
description: La portada pasa a elegir juego y mostrar sus expansiones como sobres que se abren cortándolos; las pantallas sin datos ganan un bloque de sobre vacío con tres pasos. Dos entregas, 4a y 4b.
tags: [sdd, spec]
timestamp: 2026-12-21T00:00:00Z
topic: sdd
slug: visual-review-home
branch: feature/visual-review-home
status: approved
---

# Spec — Revisión visual, trozo 4: portada y pantallas vacías

> Slug: `visual-review-home` · Status: aprobada por el usuario el 2026-12-21 (clarify hecho, P1 y P2 resueltas); plan de la entrega 4a en [plans/visual-review-home](../plans/visual-review-home.md) y de la 4b en [plans/visual-review-open](../plans/visual-review-open.md) · Created: 2026-12-21 · Prototipo aprobado por el usuario: [artefacto privado](https://claude.ai/artifact/VgrQUp1exMZM9Zsjrh7Tvq)
> Inherits: [spec madre `visual-review`](visual-review.md) (trozo 4 de 5), [trozo 3](visual-review-product.md), [constitution](../constitution.md), ADR-064 (identidad A · Sobre).

## Problem & why

La portada es un título, un texto largo y una lista de juegos. No se ve ninguna expansión: hay que leer, bajar, elegir juego y elegir expansión. No tiene nada del juego de cartas que la app trata. Las pantallas sin datos son una sola frase gris que no dice qué hacer.

## Cost of not building it

No falla ningún cálculo. La primera impresión sigue siendo la de una página de texto, llegar a una expansión cuesta dos pantallas y quien entra sin datos no sabe cómo empezar.

## The cheapest alternative

Poner los logos de las expansiones como lista en la portada y añadir un botón a cada frase de pantalla vacía. Ahorra un paso, pero no da la personalidad que el usuario pide ni la apertura de sobres.

## Goals

- Desde la portada se llega a cualquier expansión del juego elegido con una sola acción.
- Elegir una expansión se siente como abrir un sobre, sin obligar a nadie a verlo.
- Una pantalla sin datos dice qué falta, cómo se llena y ofrece el botón.
- La portada sigue siendo legible y rastreable por buscadores.

## Entregas

| Entrega | Contiene | Se integra |
| --- | --- | --- |
| 4a · Portada | Selector de juegos, sobres, pantallas vacías. Tocar un sobre abre la expansión | Con su PR, antes de empezar 4b |
| 4b · Apertura | Sobre agrandado, corte, reparto de cartas y ajuste «Sin animaciones» | Con su PR |

## Non-goals / out of scope

- Cambiar las cartas de producto (trozo 3), el cálculo o el veredicto.
- Rutas nuevas, sonido, sorteo o azar al abrir: salen los productos que la expansión ya tiene.
- Buscar, filtrar u ordenar expansiones en la portada, o limitar cuántas se muestran. Se decidirá si un día son demasiadas.
- Crear juegos (Magic, Digimon) o conseguir logos: lo hará el usuario.
- Imágenes nuevas generadas o dependencias nuevas. La única imagen nueva es el sobre que aporta el usuario.
- Herramientas, calendario, formularios y páginas de texto (trozo 5).
- Pantalla grande de vacío para hallazgos (sigue su línea dentro de la carta y del modal) y para calendario (trozo 5).

## Users & context

El autor y cualquier visitante, en móvil (360 px, una mano) y en ordenador, con dedo, ratón, teclado o lector de pantalla. Entran para ver los precios de una expansión concreta, a veces con prisa en una tienda.

## What the user can do

Cualquier visitante, sin cuenta:

**4a**
- Ver en la portada los juegos visibles, con Pokémon primero y ya elegido, y cambiar de juego sin salir de la portada.
- Ir desde la portada a la página del juego elegido, donde se gestiona (añadir expansiones, editar u ocultar el juego).
- Añadir un juego y recuperar los juegos ocultos, como hoy.
- Ver todas las expansiones visibles del juego elegido, incluidas las propias, como sobres con su nombre.
- Tocar un sobre para ir a su expansión.
- En una pantalla vacía, leer tres pasos y pulsar el botón que la llena.

**4b**
- Abrir el sobre deslizando por la línea, con un clic o toque, o con el teclado.
- Cancelar y volver a la portada.
- Activar «Sin animaciones» para ir directo a la expansión, y desactivarlo.

## What result they get

Referencia visual aprobada: el [prototipo](https://claude.ai/artifact/VgrQUp1exMZM9Zsjrh7Tvq) y la imagen del sobre aportada por el usuario (`public/booster.png`).

- **Portada**, de arriba abajo: título y lema, selector de juegos, «Nuevo juego», enlace a la página del juego elegido, sobres, y debajo el texto explicativo de hoy (precio por sobre, veredicto, límites, fecha y enlace a la metodología). Desaparece «Seguir con <expansión>».
- **Sobre**: la imagen alargada con el logo de la expansión en el centro; sin logo, el nombre en el centro. Debajo, siempre, el nombre. En la portada es el nombre corto (ver Clarifications). Detalle aprobado para el plan: el hueco del logo empieza al 30 % del alto del sobre. Dos por fila en móvil; cuatro o cinco centrados en ordenador.
- **Pantalla vacía**: bloque de borde discontinuo «sobre vacío» con la llama fantasma; debajo, tres pasos numerados y un botón.
- **Apertura**: el sobre se agranda con una línea discontinua en diagonal; se corta, las dos mitades se separan, salen las cartas y se colocan en la rejilla de la página de la expansión.

| Pantalla vacía | El botón lleva a |
| --- | --- |
| Favoritos, Wishlist, Obtenidos | La portada, para elegir expansión |
| Juego sin expansiones | Añadir expansión |
| Expansión sin productos | Añadir producto |
| Portada sin ningún juego visible | Nuevo juego (y recuperar ocultos) |
| Noticias sin webs | Añadir web |

## What it must respect

- La expansión conserva su dirección; las cartas y la página de la expansión no cambian, salvo su pantalla vacía.
- La página de cada juego se mantiene, con su dirección y su gestión de hoy; sus expansiones se ven como los mismos sobres de la portada.
- Cada sobre y cada juego es un enlace real, presente en la página antes de ejecutar nada, para buscadores (ADR-021, ADR-029). Título, descripción y datos estructurados de la portada no empeoran.
- El texto explicativo sigue completo en la portada.
- Los juegos y expansiones propios aparecen; los ocultos, no. Recuperar ocultos sigue funcionando. Ningún dato guardado se pierde.
- Todo se hace con teclado, con foco visible y contraste AA (art. 6); los controles táctiles miden al menos 44 px.
- El movimiento nunca es la única forma de enterarse de algo ni de llegar a las cartas.
- Español e inglés, también los tres pasos y el ajuste.
- Core Web Vitals en verde con todos los sobres (art. 12.11).
- El ajuste se guarda en el navegador con las demás preferencias, sin perder las ya guardadas.
- Sin dependencias nuevas.

## How it proves it

- Una comprobación automática por criterio de comportamiento; la de navegador cubre clic, deslizamiento y teclado.
- Accesibilidad automática en los dos temas: portada, cada pantalla vacía y apertura.
- El HTML servido de la portada se revisa: contiene los enlaces y el texto.
- Capturas a 360 px y en ordenador, en oscuro y claro: portada, sobre con y sin logo, pantallas vacías, apertura. El usuario las mira junto al prototipo y dice si vale.
- Peso de la imagen del sobre y medida de carga de la portada anotados en la verificación.

## Behaviour

**4a**
- Principal: se entra, Pokémon está elegido, se ven sus sobres, se toca uno y se abre la expansión.
- Cambiar de juego cambia los sobres sin salir de la portada.
- La página del juego enseña los mismos sobres, que se comportan igual que en la portada (en 4b también se abren). Bajo el nombre mantiene «fecha · N productos» y «Última visitada»; la portada muestra solo sobre y nombre.
- Volver atrás desde una expansión deja elegido el juego del que se venía. Una entrada nueva a la portada elige el primero.
- Mismo orden de expansiones que la página del juego de hoy.
- Juego sin expansiones: pantalla vacía en lugar de sobres.
- Logo que no carga o no existe: el nombre en el centro del sobre, sin hueco roto.
- Si la imagen del sobre no carga, se lee el nombre y el enlace funciona.

**4b**
- Principal: tocar un sobre lo agranda sobre la pantalla en la que está (portada o página del juego); el siguiente clic o toque sobre él, o un deslizamiento por la línea, lo corta; las cartas salen y quedan colocadas en la expansión.
- Un deslizamiento que no recorre la línea lo bastante no corta: el sobre sigue entero.
- Cancelar: botón de cerrar, tecla Escape, tocar fuera o «atrás». Se vuelve a la pantalla de partida, al mismo sobre.
- Se ve cada vez que se entra desde un sobre. Por enlace directo, recarga o «atrás», no.
- Durante el reparto, cualquier clic o tecla lo termina al momento.
- Expansión sin productos: sin apertura, va directa a su pantalla vacía.
- Sin la apertura disponible (fallo de carga, sin scripts): el sobre es un enlace y lleva a la expansión.
- «Sin animaciones» empieza desactivado; si el sistema pide menos movimiento, empieza activado. Lo que la persona elija manda después y se recuerda.

## Acceptance criteria

### Entrega 4a — portada y pantallas vacías

- **4a-1** Given una entrada nueva a la portada con el catálogo publicado, When se mira, Then Pokémon es el primer juego, aparece elegido y se ven tantos sobres como expansiones visibles tiene.
- **4a-2** Given dos juegos, When se elige el segundo, Then, sin salir de la portada, solo se ven sus sobres y queda marcado como elegido sin depender del color.
- **4a-3** Given un sobre, When se pulsa con ratón, dedo o Enter, Then se abre la dirección de esa expansión.
- **4a-4** Given una expansión con logo y otra sin logo o con un logo que falla, When se ven sus sobres, Then la primera muestra el logo y la segunda el nombre en el centro, y las dos llevan el nombre debajo.
- **4a-5** Given 360 px, When se abre la portada, Then hay dos sobres por fila sin desplazamiento horizontal; Given 1280 px o más, Then hay cuatro o cinco por fila y la última fila queda centrada.
- **4a-6** Given el HTML servido de la portada sin ejecutar scripts, When se examina, Then contiene un enlace a cada juego del catálogo, un enlace a cada expansión de Pokémon y el texto explicativo.
- **4a-7** Given una expansión visitada antes, When se vuelve a la portada, Then no existe «Seguir con».
- **4a-8** Given un juego o expansión propios, When se mira la portada, Then aparecen; Given uno ocultado, Then no aparece; Given juegos ocultos, When se pulsa recuperarlos, Then vuelven al selector.
- **4a-9** Given cada caso de la tabla de pantallas vacías, When se abre sin datos, Then se ven el bloque de sobre vacío, tres pasos numerados propios del caso y un botón que hace lo que dice la tabla.
- **4a-10** Given la imagen del sobre tal como se sirve, When se mide, Then pesa 150 KB como mucho.
- **4a-11** Given la portada en móvil con todos los sobres, When se mide la carga, Then el contenido principal llega en 2,5 s como mucho, nada salta al cargar las imágenes (desplazamiento 0,1 como mucho) y los sobres fuera de pantalla no piden su logo de entrada.
- **4a-12** Given un juego elegido en la portada, When se pulsa el enlace a su página, Then se abre esa página, con los mismos sobres en el mismo orden y las acciones de gestión de hoy.

### Entrega 4b — apertura

- **4b-1** Given una preferencia sin tocar y un sistema que no pide menos movimiento, When se pulsa un sobre, Then se agranda con la línea diagonal y la expansión aún no está a la vista.
- **4b-2** Given el sobre agrandado, When se desliza por la línea con dedo o ratón, Then se corta y acaba en la página de la expansión con sus cartas; lo mismo con un solo clic o toque, y con Enter.
- **4b-3** Given el sobre agrandado, When se pulsa Escape, cerrar, fuera o «atrás», Then se vuelve a la pantalla de partida y el foco queda en ese sobre.
- **4b-4** Given un enlace directo, una recarga o «atrás» hacia la expansión, When carga, Then no hay apertura.
- **4b-5** Given una expansión ya abierta, When se vuelve a entrar desde su sobre, Then la apertura se ve otra vez.
- **4b-6** Given «Sin animaciones» activado, When se pulsa un sobre, Then se abre la expansión directa, sin sobre agrandado ni reparto.
- **4b-7** Given un sistema que pide menos movimiento y sin elección guardada, When se abre la web, Then «Sin animaciones» está activado; Given que la persona lo desactiva, When recarga, Then sigue desactivado.
- **4b-8** Given las cartas recién repartidas, When se miran, Then son las mismas, en el mismo orden y con la misma forma que al entrar por enlace directo.
- **4b-9** Given un lector de pantalla y solo teclado, When se abre el sobre, Then se anuncia qué sobre es y qué hacer, el foco no se escapa mientras está abierto y al terminar queda en el título de la expansión.
- **4b-10** Given el reparto en marcha, When se pulsa una tecla o se hace clic, Then las cartas quedan colocadas al momento; sin intervenir, desde el corte hasta el final pasan 2 s como mucho.
- **4b-11** Given una expansión sin productos, When se pulsa su sobre, Then se ve su pantalla vacía sin apertura.

## Points to clarify

- **suposición tomada** — El ajuste «Sin animaciones» va junto a tema e idioma (cabecera en ordenador, «Más» en móvil). *Base:* ahí están las preferencias. *Riesgo:* si se quiere junto a los sobres, cambia 4b.
- **decidido (2026-12-21)** — Los logos del catálogo se guardan en la app; la portada no pide imágenes a otro dominio. Un logo que falla se sustituye por el nombre. (Usuario; antes era una suposición.)
- **suposición tomada** — Límites de 150 KB, 2,5 s y 2 s. *Base:* el original pesa 1,3 MB y los umbrales de Core Web Vitals. *Riesgo:* si el sobre pierde calidad a ese peso, se sube.
- **suposición tomada** — Los textos de los tres pasos los propone la implementación y los revisa el usuario en las capturas. *Base:* dependen de cada pantalla. *Riesgo:* cambios de texto al final.
- **decisión diferida** — Cuántas expansiones mostrar cuando sean muchas.

## Clarifications

- **2026-12-21 — 4b, alcance de «Sin animaciones».** Apaga todas las animaciones: apertura y reparto, fundido entre páginas y giro de la carta. (Usuario.)
- **2026-12-21 — 4b, dónde se abre el sobre.** En la portada y en la página del juego. Plan de 4b y ADR-070 aprobados. (Usuario.)

- **2026-12-21 — P1. ¿Qué pasa al elegir otro juego?** Cambian los sobres sin salir de la portada; la página de cada juego se mantiene para gestionarlo, con los mismos sobres, y la portada enlaza a ella. *Motivo:* elegir es inmediato y la gestión no se mueve. (Usuario.)
- **2026-12-21 — P2. ¿Qué pantallas llevan el bloque «sobre vacío» con tres pasos?** Favoritos, Wishlist, Obtenidos, juego sin expansiones, expansión sin productos, portada sin juegos y noticias sin webs. Hallazgos sigue como línea; calendario va al trozo 5. (Usuario.)
- **2026-12-21 — Línea bajo el sobre.** La página del juego mantiene «fecha · N productos» y «Última visitada»; la portada muestra sobre y nombre. (Usuario.)
- **2026-12-21 — Botón de alta de juego.** Se llama «Nuevo juego», como hoy. (Usuario.)
- **2026-12-21 — Hueco del logo.** Empieza al 30 % del alto del sobre. (Usuario; detalle para el plan.)
- **2026-12-21 — Nombres cortos en la portada.** Bajo el sobre, y en su centro si no hay logo, la portada escribe el nombre corto: Gem Pack, Megaevolución, Fuegos Fantasmales, Héroes Ascendentes, Equilibrio Perfecto, Caos Creciente, Oscuridad Absoluta, 30.º Aniversario, Dominio Delta y Flowing Fists. La página del juego y la de la expansión siguen con el completo. Sin nombre corto (expansión propia) o con el nombre cambiado por el usuario, sale su nombre. No se traducen, como el resto de nombres. (Usuario.)
