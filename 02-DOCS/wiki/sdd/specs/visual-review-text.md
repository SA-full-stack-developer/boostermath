---
type: spec
title: Spec — Revisión visual, trozo 5c: datos y páginas de texto
description: Datos separa copia de seguridad y zona delicada; las páginas de texto limitan el ancho de línea en ordenador; preguntas frecuentes y glosario ganan un índice «En esta página».
tags: [sdd, spec]
timestamp: 2026-12-22T00:00:00Z
topic: sdd
slug: visual-review-text
branch: feature/visual-review-text
status: approved
---

# Spec — Revisión visual, trozo 5c: datos y páginas de texto

> Slug: `visual-review-text` · Status: aprobada por el usuario el 2026-12-22 · Created: 2026-12-22 · Plan: [visual-review-text](../plans/visual-review-text.md)
> Inherits: [spec madre `visual-review`](visual-review.md) (trozo 5, entrega 5c), [5a](visual-review-forms.md), [5b](visual-review-lists.md), [constitution](../constitution.md).
> Último trozo de la revisión visual.

## Problem & why

En `/data` las tres acciones (exportar, importar, restablecer) son tres botones sueltos de peso parecido; «Restablecer todas las expansiones» destruye datos y se ve igual que exportar. En las páginas de texto la línea ocupa todo el ancho en ordenador y se lee mal. En preguntas frecuentes y glosario, páginas largas, no hay forma de saltar a una pregunta o término.

## Cost of not building it

Nada se rompe. Coste: riesgo de pulsar por error una acción que borra datos, lectura cansada en pantalla ancha y desplazamiento largo para hallar un término. Es el último trozo de la revisión; sin él queda incoherente con 5a y 5b.

## The cheapest alternative

Solo cambiar el color del botón de restablecer y poner un `max-width` a las páginas. Cubre la lectura, pero no agrupa las acciones por riesgo ni resuelve la navegación en las dos páginas largas.

## Goals

- Se distingue de un vistazo lo seguro (copia de seguridad) de lo que borra (zona delicada).
- El texto se lee con línea de longitud cómoda en ordenador.
- Se llega a cualquier pregunta o término sin recorrer toda la página.

## Non-goals / out of scope

- Cambiar el texto, los encabezados o las rutas de las páginas (SEO/GEO).
- La lógica de importar, exportar o restablecer, sus confirmaciones y mensajes.
- Calendario, noticias, formularios y cualquier otra pantalla.
- Índice en otras páginas de texto; botón «volver arriba»; buscador.
- Dependencias nuevas.

## Users & context

Cualquier visitante que lee las páginas de información y quien gestiona sus datos locales; móvil (320/360 px) y ordenador (1280 px), con dedo, ratón, teclado o lector de pantalla.

## What the user can do

- Datos: encontrar «Exportar todo» e «Importar archivo» bajo «Copia de seguridad», y «Restablecer todas las expansiones» bajo «Zona delicada», con una frase que dice qué borra y qué no.
- Preguntas frecuentes y glosario: usar «En esta página» para saltar a una pregunta o término.
- Páginas de texto: leerlas con un límite de 60ch en ordenador, columna centrada con su título (media de 65 a 75 caracteres por línea).

## What result they get

Referencia: capturas actuales (antes del cambio) en el scratchpad de la sesión (`shots5c`: datos, confirmaciones, faq, glosario, metodología, sobre, legal, 404). Las capturas finales las revisa el usuario.

- **Datos**: dos secciones con título; el restablecer deja de ser un botón relleno junto a las acciones normales y queda en la zona delicada.
- **Páginas de texto**: bloque de lectura con límite de 60ch en ordenador, centrado en la página con el título (h1), el índice y el contenido dentro de la columna; la cabecera y el pie no cambian; en móvil igual que hoy.
- **Preguntas y glosario**: lista «En esta página» al inicio, en el orden de la página.

## What it must respect

- Mismas confirmaciones, mensajes, deshabilitados, foco y anuncios en `/data`; el aviso de datos antiguos y la descarga siguen disponibles.
- Textos, encabezados y rutas de las páginas sin cambio; siguen en el HTML prerenderizado.
- Dos temas, español e inglés (textos nuevos incluidos), 320, 360 y 1280 px sin desplazamiento horizontal, letra ancha (la CI corre en Linux).
- Accesibilidad AA (art. 6): contraste 4,5:1 y 3:1, objetivos de 44 px, foco visible, información no solo por color.
- Sin código, estilos ni textos sin uso; agrupar por tema; sin dependencias nuevas.

## How it proves it

- Una comprobación automática por criterio; la de navegador cubre confirmaciones de `/data`, saltos del índice con teclado y ancho de línea medido.
- Accesibilidad automática en los dos temas para `/data`, `/faq`, `/glosario` y una página legal.
- Capturas a 320, 360 y 1280 px, oscuro y claro, español e inglés, revisadas por el usuario.

## Behaviour

- Datos: las acciones funcionan como hoy; la frase de la zona delicada dice qué se borra (expansiones abiertas y marcadas) y qué no, sin desviarse de lo que hace hoy el restablecer.
- Índice: activar un enlace lleva a la pregunta o término; con teclado funciona con Tab y Enter y deja el foco visible en el destino.
- Datos sin escritura posible: importar y restablecer siguen deshabilitados como hoy.

## Acceptance criteria

- **5c-1** Given `/data`, When se carga, Then hay dos secciones con título, «Copia de seguridad» con Exportar todo e Importar archivo y «Zona delicada» con Restablecer.
- **5c-2** Given la zona delicada, When se mira, Then lleva una frase de qué borra y qué no, y el botón no es un botón relleno primario ni del estilo de las acciones normales.
- **5c-3** Given exportar, importar o restablecer, When se usan, Then las confirmaciones, mensajes, estados deshabilitados, foco y anuncios son los de hoy.
- **5c-4** Given el aviso de datos antiguos, When existe, Then sigue visible con su descarga.
- **5c-5** Given `/faq`, `/glosario`, `/metodologia`, `/sobre`, las legales y la calculadora donde corresponda al texto, When se mide a 1280 px, Then el texto tiene un límite de 60ch, la columna (título incluido) va centrada, la media es de 65 a 75 caracteres por línea y ninguna línea pasa de 85 (subido de 80 por margen entre Windows y Linux, decisión del usuario 2026-12-23), medido con la letra real.
- **5c-6** Given esas páginas a 320 y 360 px, When se comparan con hoy, Then el ancho de línea no cambia y no hay desplazamiento horizontal.
- **5c-7** Given `/faq` y `/glosario`, When se cargan, Then hay un índice «En esta página» al principio con un enlace por pregunta o término, en el mismo orden.
- **5c-8** Given un enlace del índice, When se activa con ratón o teclado, Then se llega a su encabezado, que queda visible y con foco visible.
- **5c-9** Given el HTML prerenderizado, When se compara con hoy, Then encabezados y párrafos son idénticos y el índice está presente.
- **5c-10** Given cada pantalla afectada en los dos temas, idiomas y anchos, When pasa la comprobación de accesibilidad, Then no hay fallos AA ni desplazamiento horizontal.
- **5c-11** Given los textos nuevos (títulos de sección, frase de zona delicada, «En esta página»), When se cambia de idioma, Then salen en español e inglés.

## Points to clarify

- **resuelta (2026-12-22)** — El límite de ancho alcanza a las páginas de texto y al bloque de texto de la calculadora. La portada no cambia.
- **resuelta (2026-12-23)** — El límite se fija en 60ch, no en 70ch: medido con la letra real, 70ch da 81 a 84 caracteres de media y 60ch da 68 a 73 (máximo 79). El criterio 5c-5 se mide así.
- **resuelta (2026-12-23)** — Los estilos de la barra de formularios de 5a pasan de globales a su componente, con el mismo aspecto, para que el paquete inicial no pase de 505 kB.
- **suposición tomada** — El aviso y la descarga de datos antiguos van dentro de «Copia de seguridad». *Base:* es una copia descargable. *Riesgo:* si el usuario prefiere sección propia, cambia 5c-1.
- **suposición tomada** — El 404 recibe el límite de ancho solo si usa el mismo componente que las páginas de texto. *Base:* el usuario lo pidió condicionado.
- **suposición tomada** — Los títulos y la frase nueva los propone la implementación y se revisan en capturas.
- **decisión diferida** — Índice en metodología u otras páginas largas.
