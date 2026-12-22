---
type: spec
title: Spec — Revisión visual, trozo 5b: calendario y noticias
description: El calendario gana cuadrícula con insignias de entradas y lista plegada por día; las noticias pasan a filas con inicial y botón de ocultar de icono; los dos formularios de añadir pasan a la ventana de formulario de 5a.
tags: [sdd, spec]
timestamp: 2026-12-22T00:00:00Z
topic: sdd
slug: visual-review-lists
branch: feature/visual-review-lists
status: approved
---

# Spec — Revisión visual, trozo 5b: calendario y noticias

> Slug: `visual-review-lists` · Status: aprobada por el usuario el 2026-12-22 · Created: 2026-12-22 · Plan: [visual-review-lists](../plans/visual-review-lists.md)
> Inherits: [spec madre `visual-review`](visual-review.md) (trozo 5, entrega 5b), [5a](visual-review-forms.md), [4a](visual-review-home.md), [constitution](../constitution.md).
> Las maquetas de 5b las aprobó el usuario antes de escribir esta spec.

## Problem & why

En `/calendario/` y `/noticias/` el formulario de añadir va en línea al final de la página, lejos de lo que se mira y con otro aspecto que los formularios de 5a. «Ocultar» es un botón grande con texto en cada fila, y en noticias cada fila repite «(se abre en una pestaña nueva)». El calendario no dice cuántas entradas tiene cada día ni resume la lista cuando un día acumula muchas.

## Cost of not building it

Nada se rompe. El coste es de coherencia: tras 5a, estas dos páginas son las únicas con formulario en línea y con filas pesadas, y un mes cargado se lee como una lista larga.

## The cheapest alternative

Solo mover los dos formularios a la ventana de 5a y achicar «Ocultar». Cubre la coherencia, pero no da la visión del mes por insignias ni la lista plegada, que es lo que hace útil un calendario con muchas entradas.

## Goals

- Añadir una entrada o una web se hace en la misma ventana de formulario que el resto de la app.
- De un vistazo se ve qué días del mes tienen entradas y cuántas.
- Las listas son compactas: pocas entradas visibles, el resto a un toque.
- Cada fila de noticias dice de qué web es sin ruido.

## Non-goals / out of scope

- Datos e importar y páginas de texto (5c).
- Cambiar qué entradas o webs trae el catálogo.
- Filtros por origen (catálogo/propia) y vista semanal: no se hacen.
- Cambiar fechas, zonas horarias, campos, validaciones o mensajes de los formularios.
- Rutas, datos guardados, dependencias nuevas, cálculos.

## Users & context

Cualquier visitante que consulta el calendario de lanzamientos y torneos y las noticias de webs, y quien añade entradas o webs propias; móvil (320/360 px) y ordenador, con dedo, ratón, teclado o lector de pantalla.

## What the user can do

- Calendario: ver el mes con el número de entradas de cada día; elegir un día y leer sus entradas (3 primeras, el resto a un toque); sin día elegido, leer las del mes agrupadas por día; ocultar y restaurar entradas; pulsar «+ Añadir» y rellenar el formulario en una ventana.
- Noticias: ver filas con inicial de la web, nombre, etiqueta de origen y botón de ocultar; abrir la web en una pestaña nueva; ocultar y restaurar; pulsar «+ Añadir» y rellenar el formulario en una ventana.

## What result they get

Referencia: las maquetas aprobadas por el usuario para 5b; las capturas actuales (antes del cambio) están en el scratchpad de la sesión `shots5b`. Los criterios son verificables sin ellas; las capturas finales se revisan junto a las maquetas.

- **Calendario**: cuadrícula del mes con insignia de recuento por día, además de las marcas de hoy y de día elegido; lista debajo con etiqueta «Catálogo» o «Propia» por entrada y «Ver las N restantes ›».
- **Noticias**: filas de inicial, nombre enlazado, etiqueta de origen y botón de icono.
- **Formularios**: ventana con secciones y barra fija Cancelar/Guardar, como 5a.

## What it must respect

- Mismos campos, validaciones, mensajes, orígenes y guardado que hoy; los datos guardados (entradas propias, webs propias, ocultas) siguen funcionando sin migrar.
- Lógica de fechas y zonas del calendario sin cambios.
- Rutas, estado vacío «sobre vacío» de 4a y estado de error de carga sin cambios.
- Dos temas, español e inglés (textos nuevos incluidos), 320, 360 y 1280 px sin desplazamiento horizontal, letra ancha (la CI corre en Linux).
- Accesibilidad AA (art. 6): etiquetas, foco visible y dentro de la ventana, contraste 4,5:1 y 3:1, objetivos de 44 px; la información no depende solo del color.
- Sin código, estilos ni textos sin uso; agrupar por tema; sin dependencias nuevas.

## How it proves it

- Una comprobación automática por criterio; la de navegador cubre abrir y cerrar la ventana con retorno de foco, plegado de la lista y recuentos.
- Accesibilidad automática en los dos temas: calendario, noticias y sus ventanas.
- Capturas a 320, 360 y 1280 px, oscuro y claro, español e inglés; el usuario las mira junto a las maquetas.

## Behaviour

- Principal (calendario): se pulsa «+ Añadir», se abre la ventana, se guarda y la entrada aparece en su día con el recuento actualizado; el foco vuelve a «+ Añadir».
- Principal (noticias): igual con la web añadida en la lista.
- Cancelar o cerrar devuelve el foco al botón y no guarda nada.
- Error de validación: mismos mensajes junto al campo y foco al primer campo con error (5a).
- Día con más de 3 entradas: se ven 3 y «Ver las N restantes ›»; sin día elegido, cada día del mes se pliega igual.
- Ocultar: el botón de icono oculta la fila; restaurar funciona como hoy.
- Sin entradas o sin webs: estados vacíos como hoy.

## Acceptance criteria

- **5b-1** Given `/calendario/` y `/noticias/`, When se cargan, Then no hay formulario en línea y hay un botón «+ Añadir».
- **5b-2** Given «+ Añadir», When se pulsa, Then se abre la ventana de formulario con secciones y barra fija Cancelar/Guardar, con los mismos campos y mensajes que hoy.
- **5b-3** Given la ventana abierta, When se cierra con Cancelar, la X, Escape o tras guardar, Then el foco vuelve a «+ Añadir»; Given que se guarda desde el botón «Añadir una web» de noticias vacía (el botón desaparece), Then el foco va al título de la página, como hoy.
- **5b-4** Given datos inválidos, When se pulsa Guardar, Then salen las mismas reglas y mensajes, no se guarda nada y el foco va al primer campo con error.
- **5b-5** Given una entrada o web válida, When se guarda, Then aparece en la lista con etiqueta «Propia» y queda guardada como hoy.
- **5b-6** Given «Ocultar» en cualquier fila, When se mide, Then es un botón de icono de 44 px como mínimo cuyo nombre accesible es «Ocultar <título>»; Given que se pulsa, Then la fila se oculta y se puede restaurar como hoy.
- **5b-7** Given una fila de noticias, When se mira, Then «(se abre en una pestaña nueva)» no se ve, pero el nombre o descripción accesible del enlace lo conserva; el enlace abre pestaña nueva con rel seguro.
- **5b-8** Given una fila de noticias, When se mira, Then lleva inicial de la web, nombre enlazado, etiqueta «Catálogo» o «Propia» y el botón de ocultar.
- **5b-9** Given el calendario, When se mira un mes, Then cada día con entradas muestra insignia con su número, la cuenta coincide con las entradas visibles de ese día, y hoy y el día elegido se distinguen además del color.
- **5b-10** Given un día elegido con más de 3 entradas, When se mira, Then se ven 3 y «Ver las N restantes ›» con N correcto; Given que se activa con teclado o ratón, Then se ven todas.
- **5b-11** Given ningún día elegido, When se mira, Then las entradas del mes salen agrupadas por día, con cada grupo plegado igual que 5b-10.
- **5b-12** Given cualquier entrada del calendario, When se mira, Then lleva etiqueta «Catálogo» o «Propia» y sigue siendo ocultable y restaurable.
- **5b-13** Given cambiar de mes, de día o de zona, When se compara con hoy, Then las fechas que se asignan a cada día son las mismas.
- **5b-14** Given cada pantalla de 5b en los dos temas y los dos idiomas a 320, 360 y 1280 px, When pasa la comprobación de accesibilidad, Then no hay fallos AA, ni desplazamiento horizontal, y todo control tiene nombre y foco visible.
- **5b-15** Given los textos nuevos (botón, insignias, «Ver las N restantes», etiquetas, nombres accesibles), When se cambia de idioma, Then salen en español e inglés.

## Points to clarify

- **aprobado (usuario, 2026-12-22)** — El botón «+ Añadir» va junto al título de la lista en cada página.
- **aprobado (usuario, 2026-12-22)** — La fecha por defecto al abrir el formulario del calendario es la del día elegido si lo hay y la de hoy si no, como ahora.
- **aprobado (usuario, 2026-12-22)** — «Ver las N restantes ›» se pliega de nuevo con «Ver menos».
- **aprobado (usuario, 2026-12-22)** — La inicial de la web es la primera letra del nombre, sin favicon ni petición externa.
- **aprobado (usuario, 2026-12-22)** — La etiqueta de lo propio es «Propia» (no «Tuya») en calendario y noticias; en inglés sigue «Yours».
- **aprobado (usuario, 2026-12-22)** — La fecha va en el título del día, «Ver menos» queda tras la tercera fila y la insignia convive con los puntos de color.
- **suposición tomada** — Los títulos de sección de las ventanas los propone la implementación y los revisa el usuario en capturas.
- **decisión diferida** — Datos e importar y páginas de texto (5c); filtros y vista semanal, descartados.
