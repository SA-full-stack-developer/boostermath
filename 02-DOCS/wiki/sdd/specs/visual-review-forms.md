---
type: spec
title: Spec — Revisión visual, trozo 5a: formularios y herramientas
description: Los formularios en ventana se ordenan en secciones con barra de acciones fija, el formulario de producto gana vista previa de la carta y las herramientas pasan a tarjetas con el resultado siempre visible.
tags: [sdd, spec]
timestamp: 2026-12-22T00:00:00Z
topic: sdd
slug: visual-review-forms
branch: feature/visual-review-forms
status: approved
---

# Spec — Revisión visual, trozo 5a: formularios y herramientas

> Slug: `visual-review-forms` · Status: aprobada por el usuario el 2026-12-22 (clarify hecho) · Created: 2026-12-22
> Inherits: [spec madre `visual-review`](visual-review.md) (trozo 5 de 5, entrega 5a), [trozo 3](visual-review-product.md), [trozo 4](visual-review-home.md), [constitution](../constitution.md).
> El trozo 5 se parte en 5a formularios y herramientas (esta), 5b calendario y noticias, 5c datos y páginas de texto. Las maquetas de 5a las aprobó el usuario antes de escribir esta spec.

## Problem & why

Los formularios en ventana son una lista larga de campos del mismo peso, con Cancelar y Guardar al final del desplazamiento (en móvil, tapados por el teclado). Al crear un producto no se ve cómo quedará su carta. Las herramientas son tres bloques de campos sueltos con un resultado en texto gris. Dos defectos visibles: el cuadro de observaciones sale gris claro en tema oscuro, y en el modal de hallazgos «Añadir hallazgo» queda apilado bajo Cancelar y Guardar.

## Cost of not building it

Nada se rompe: todo se puede calcular y guardar hoy. El coste es de coherencia: tras tres trozos con identidad nueva, formularios y herramientas siguen con el aspecto anterior, y el defecto del tema oscuro se queda.

## The cheapest alternative

Corregir solo los dos defectos y poner Guardar fijo. Arregla lo roto, pero no agrupa campos, no enseña el veredicto del precio por sobre como sello ni da vista previa del producto.

## Goals

- Un formulario se lee por secciones y sus acciones están siempre al alcance, también con el teclado del móvil abierto.
- Al crear o editar un producto se ve su carta mientras se escribe.
- Cada herramienta es una tarjeta clara y su resultado se ve sin buscarlo.
- Los dos defectos desaparecen.

## Non-goals / out of scope

- Calendario, noticias, datos e importar, páginas de texto (5b y 5c).
- Cambiar cálculos, límites del veredicto, campos, validaciones o mensajes de error.
- Rutas, datos guardados o campos nuevos. Dependencias nuevas.
- Cambiar los diálogos de confirmación o de error de carga, que no son formularios.
- Nuevas herramientas.

## Users & context

El autor y cualquier visitante que añade o edita juegos, expansiones y productos, o calcula un precio por sobre, en móvil (320/360 px, a una mano, teclado en pantalla) y en ordenador, con dedo, ratón, teclado o lector de pantalla.

## What the user can do

- Rellenar los formularios en ventana (juego, expansión, producto, copiar o mover, observaciones y foto) con campos agrupados en secciones con título (observaciones y foto, con un solo campo, van sin título de sección) y pulsar Cancelar o Guardar desde una barra fija en la parte baja. El hallazgo en línea lleva su propia fila de acciones; el calendario y las noticias (5b) siguen como están.
- Al crear o editar un producto, ver encima la carta que quedará, actualizada al escribir.
- En «Herramientas» (panel) y en `/calculadora/`: calcular el precio por sobre y ver al instante el resultado con su sello Compra/Aceptable/Caro; convertir a euros; consultar los tipos de cambio, plegados hasta que se abren.
- Ver el botón de cerrar con la X centrada en su círculo.
- Escribir observaciones y añadir hallazgos con los mismos controles que el resto de campos.

## What result they get

Referencia visual: las maquetas aprobadas por el usuario para 5a (las capturas de las pantallas actuales, antes del cambio, están en el scratchpad de la sesión `shots5a`). Los criterios de abajo son verificables sin ellas; las capturas finales se revisan junto a las maquetas.

- **Formularios modales**: campos en secciones con título (por ejemplo Producto, Precio, Extras), pares de campos en fila cuando caben (precio y moneda, idioma y fecha), barra fija inferior con Cancelar y Guardar.
- **Producto (alta y edición)**: vista previa de la carta arriba, con nombre, sobres, idioma, PVP y veredicto según los límites de la expansión. Sin límites o sin PVP, sin veredicto, como hoy.
- **Herramientas**: tres tarjetas (precio por sobre, conversor a euros, tipos de cambio). El resultado del precio por sobre se ve siempre, con el sello del veredicto. Tipos de cambio plegados por defecto. En `/calculadora/` la herramienta va antes del texto explicativo, que sigue debajo con el mismo contenido y encabezados.
- **Defectos**: el cuadro de observaciones tiene el estilo de los demás campos en los dos temas; en hallazgos, «Añadir hallazgo» no queda bajo Cancelar y Guardar.

## What it must respect

- Mismos campos, validaciones, mensajes y comportamiento de guardado que hoy; ningún dato guardado cambia.
- El veredicto y el precio por sobre usan el mismo cálculo y los mismos límites de hoy.
- La vista previa usa el mismo cálculo que la carta real: mismos valores que la carta guardada.
- `/calculadora/` conserva dirección, texto, encabezados y datos estructurados: SEO sin cambios (ADR-021, ADR-029).
- Dos temas, español e inglés (textos nuevos incluidos, sin texto fijo en el código), 320, 360 y 1280 px sin desplazamiento horizontal, y letra ancha (la CI corre en Linux).
- Accesibilidad AA (art. 6): etiquetas en cada campo, foco visible y dentro de la ventana, contraste 4,5:1 en texto y 3:1 en bordes y controles, controles táctiles de 44 px como mínimo. La barra fija no tapa el campo enfocado ni se tapa con el teclado en pantalla.
- El color del veredicto no es lo único que lo señala (sello con texto y forma).
- Sin dependencias nuevas.

## How it proves it

- Una comprobación automática por criterio de comportamiento; la de navegador cubre barra fija, plegado de tipos de cambio y vista previa.
- Accesibilidad automática en los dos temas: cada formulario, el panel y `/calculadora/`.
- Comprobación de que los resultados del precio por sobre y de la vista previa coinciden con los de hoy en casos fijos (incluidos los tres veredictos y los casos sin límites o sin PVP).
- Capturas a 320, 360 y 1280 px, en oscuro y claro, español e inglés: cada formulario, herramientas y `/calculadora/`. El usuario las mira junto a las maquetas y dice si vale.

## Behaviour

- Principal (producto): se abre «Añadir producto»; arriba se ve una carta provisional; al escribir nombre, sobres, idioma o PVP, la carta cambia; Guardar crea el producto igual que hoy.
- Edición de producto: la carta arranca con los datos del producto y cambia al escribir.
- Sin límites en la expansión o sin PVP: la vista previa no muestra veredicto.
- Error de validación: mismos mensajes que hoy, junto al campo; la barra fija sigue visible.
- Formulario más alto que la pantalla (móvil, teclado abierto): solo se desplaza el contenido; la barra no se mueve.
- Herramientas: sin datos suficientes el resultado queda vacío, como hoy; con datos, precio por sobre y sello. Los tipos de cambio se despliegan y pliegan con un control accesible por teclado.
- Hallazgo en línea: «Añadir hallazgo» abre el formulario en la misma ventana; lleva su propia fila de acciones al final del formulario, nunca apiladas con las de la ventana.

## Acceptance criteria

- **5a-1** Given cada una de las seis ventanas de formulario (juego, expansión, producto, copiar o mover, observaciones y foto), When se abre, Then Cancelar y Guardar están en una barra fija inferior y, salvo en observaciones y foto (un solo campo), los campos están en secciones con título; Given el formulario de hallazgo en línea, Then sus campos están en secciones con título y sus acciones van en una fila propia al final, sin barra fija.
- **5a-2** Given un formulario más alto que la ventana, When se desplaza, Then la barra de acciones sigue visible; Given 360 px y el teclado en pantalla con un campo enfocado, Then ese campo y la barra son alcanzables.
- **5a-3** Given 320, 360 y 1280 px, When se abre cada formulario, Then no hay desplazamiento horizontal y los pares de campos van en fila cuando caben y apilados cuando no.
- **5a-4** Given un formulario con datos inválidos, When se pulsa Guardar, Then salen los mismos mensajes y las mismas reglas que antes del cambio y no se guarda nada.
- **5a-5** Given «Añadir producto», When se escribe nombre, sobres, idioma y PVP, Then la carta de arriba refleja cada valor al momento; Given un ancho menor de 480 px (pantalla de móvil), Then la vista previa no lleva la ventana de la imagen y, a 360 × 740 con el teclado cerrado, los campos «Nombre» y «Sobres» se ven enteros sobre la barra sin desplazar. *(Ajuste del usuario, 2026-12-22.)*
- **5a-6** Given un producto con PVP y una expansión con límites, When se previsualiza, Then el veredicto es el mismo que muestra la carta guardada; Given sin límites o sin PVP, Then no hay veredicto.
- **5a-7** Given «Editar producto», When se abre, Then la carta muestra los datos actuales y cambia al escribir.
- **5a-8** Given el panel «Herramientas» y `/calculadora/`, When se entra, Then el precio por sobre, el conversor y los tipos de cambio son tarjetas separadas; el resultado del conversor reserva solo una línea y no mueve la tarjeta al aparecer.
- **5a-9** Given una expansión con límites, sobres y precio válidos, When se calcula, Then el resultado y el sello Compra, Aceptable o Caro se ven sin acción extra, con el mismo veredicto que da hoy para los mismos datos.
- **5a-10** Given la herramienta recién abierta, When se mira, Then los tipos de cambio están plegados; Given que se despliegan con teclado o ratón, Then se leen y vuelven a plegarse.
- **5a-11** Given `/calculadora/`, When se mira, Then la herramienta va antes del texto explicativo, y el HTML servido conserva ese texto y sus encabezados.
- **5a-12** Given el tema oscuro, When se mira el cuadro de observaciones, Then su fondo, borde, texto y foco son los de los demás campos.
- **5a-13** Given el modal de hallazgos, When se pulsa «Añadir hallazgo», Then el formulario aparece sin que ese botón quede apilado bajo Cancelar y Guardar.
- **5a-14** Given cada pantalla de 5a en los dos temas y los dos idiomas, When pasa la comprobación de accesibilidad, Then no hay fallos AA y todo control tiene nombre y foco visible.
- **5a-16** Given el botón de cerrar (círculo con X) en cualquier ventana, When se mide, Then el centro de la X coincide con el del círculo con 1 px de tolerancia como máximo, en todos los tamaños, en los dos temas y con el foco puesto; una prueba mide el glifo frente al círculo.
- **5a-17** Given un formulario con un campo erróneo fuera de la pantalla, When se pulsa Guardar, Then el foco va al primer campo con error y queda a la vista, con los mismos mensajes y reglas de siempre. *(Respuesta del usuario a Q1, 2026-12-22.)*
- **5a-15** Given los textos nuevos (títulos de sección, vista previa, tarjetas), When se cambia de idioma, Then todos salen en español e inglés.

## Points to clarify

- **suposición tomada** — Los títulos de sección los propone la implementación y los revisa el usuario en las capturas. *Base:* dependen de cada formulario. *Riesgo:* cambios de texto al final.
- **suposición tomada** — Si la vista previa no cabe con el teclado abierto en móvil, sale de pantalla; barra y campos tienen prioridad. *Riesgo:* el usuario la quiere siempre visible.
- **decisión diferida** — Formularios de importar y datos (5c) y de noticias (5b).

## Clarifications

- **2026-12-22 — Hallazgo en línea.** Lleva su propia fila de acciones al final; la barra fija es solo para las ventanas de formulario. (Usuario.)
- **2026-12-22 — Vista previa.** Solo el anverso de la carta, estática, sin giro ni enlaces. (Usuario.)
- **2026-12-22 — Botón de cerrar.** Defecto nuevo: la X no está centrada en su círculo. Criterio 5a-16. (Usuario.)
- **2026-12-22 — Guardar con error fuera de pantalla.** El foco va al primer campo con error. Criterio 5a-17. (Usuario.)
- **2026-12-22 — Tipos de cambio en `/calculadora/`.** Solo lectura; se editan en el panel. Criterios 5a-8 y 5a-10 se cumplen con la lista de lectura. (Usuario.)
- **2026-12-22 — Corrección de 5a-1 (analyze M1).** 5a-1 nombra solo las seis ventanas con barra fija; el hallazgo en línea lleva su propia fila, como el usuario ya había dicho. (Usuario.)
- **2026-12-22 — Sin pausa tras la primera sesión.** El teclado en pantalla se prueba con un móvil real al final, con la PR abierta; mientras tanto vale la simulación automática de `visualViewport`. (Usuario.)
- **2026-12-22 — Aprobación.** El usuario aprueba la spec de la 5a. (Usuario.)
