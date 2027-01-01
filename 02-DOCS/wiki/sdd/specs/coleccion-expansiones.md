---
type: spec
title: Spec — Colecciones de expansiones
description: Agrupar las expansiones de cada juego en colecciones con logo, visibles al mostrarlas, crearlas y editarlas.
tags: [sdd, spec]
timestamp: 2027-01-01T00:00:00Z
topic: sdd
slug: coleccion-expansiones
branch: feature/coleccion-expansiones
status: approved
---

# Spec — Colecciones de expansiones

> Slug: `coleccion-expansiones` · Status: approved · Created: 2027-01-01
> Inherits: [constitution](../constitution.md)

## Problem & why

Las expansiones de un juego salen en una sola lista. El usuario quiere verlas agrupadas por colección, como «Megaevolución» en Pokémon, cada una con su logo. Lo pidió así: «agrupar las expansiones por una colección o subcolección […] y eso debería llevar un logo».

Hoy cada expansión tiene un campo opcional «Serie» («Megaevolución», «Edición especial») que la app no muestra ni usa para agrupar, y que no tiene logo.

## Cost of not building it

La lista crece con cada expansión y cuesta más encontrar una. No se pierde ningún dato ni función.

## The cheapest alternative

Enseñar el texto «Serie» en cada sobre. No agrupa, no tiene logo y no sirve para crear ni ordenar colecciones.

## Goals

- Ver las expansiones de cada juego agrupadas por colección, con el nombre y el logo de la colección.
- Traer las colecciones del catálogo ya asignadas.
- Poder crear y editar colecciones propias y asignarles expansiones propias.

## Non-goals / out of scope

- Subcolecciones: hay un solo nivel, Juego > Colección > Expansión.
- Página, dirección o metadatos propios de una colección.
- Límites de precio, filtros o totales por colección.
- Editar colecciones o expansiones del catálogo (ADR-086).
- Añadir juegos o expansiones nuevos al catálogo.
- Progreso de obtenidos («3 de 12»): descartado por el usuario.

## Users & context

El de `catalog` y `catalog-edit`: sigue un juego de cartas, casi siempre desde el móvil, y a veces añade juegos o expansiones que el catálogo no trae.

## What the user can do

Sin cuenta. Ver las expansiones agrupadas. Crear una colección en un juego con nombre y logo opcional, editarla y borrarla si es propia, desde la página del juego. Elegir o quitar la colección al crear o editar una expansión propia, o crear ahí una con «Nueva colección».

## What result they get

En la página del juego, los sobres aparecen en secciones seguidas, siempre visibles; cada sección lleva como título el logo de su colección (o su nombre si no tiene logo) y debajo sus sobres, alineados a la izquierda.

## What it must respect

- `catalog`: navegación, última expansión visitada y direcciones actuales no cambian.
- `catalog-edit` y ADR-086: lo del catálogo no se edita.
- ADR-068 y ADR-079: logos del catálogo dentro de la app, no enlazados fuera, con versión por idioma cuando exista.
- `data-layer`, `import-export` y ADR-060: no se pierde ningún dato guardado; los archivos exportados antes se siguen importando; importar combina.
- Datos de la app antigua: su «serie» no se pierde.
- Español e inglés, WCAG 2.1 AA, sin desplazamiento horizontal. Lo creado por el usuario no sale en el HTML publicado.

## How it proves it

Un test por criterio, citado como `[coleccion-expansiones] ACn`, con recorridos en navegador en móvil y escritorio y análisis de accesibilidad. Resultados y capturas en `verifications/`.

## Behaviour

- Agrupación: una expansión está en una colección o en ninguna. Una colección pertenece a un juego.
- Orden: las colecciones, por su expansión más reciente; dentro, el orden actual. Después van las expansiones sin colección, bajo «Otras expansiones» (en el catálogo, «30.º Aniversario» y «Gem Pack»), y al final del todo las colecciones propias. Las otras ocho expansiones de Pokémon son «Megaevolución». Si ninguna tiene colección, la lista se ve como hoy.
- Logo: es el título de la sección y su texto alternativo es el nombre; sin logo, o si no carga, se lee el nombre. Megaevolución reutiliza el logo de la expansión del mismo nombre, con su versión inglesa.
- Sitios: sobres de la página del juego y de la portada; página de la expansión (nombre de su colección); formularios de crear y editar expansión; selectores de expansión de la calculadora y de copiar o mover producto, agrupados; exportar, importar y restaurar.
- Colección vacía: no se muestra como grupo, pero se puede elegir al editar una expansión.
- Borrar: pide confirmación; sus expansiones no se borran, quedan sin colección.
- Cambiar de juego una expansión la deja sin colección.
- Errores: nombre vacío, repetido en el juego o de más de 120 caracteres, e imagen no válida, se avisan junto al campo y no guardan nada. Si no se puede guardar, se avisa como hoy.

## Acceptance criteria

- AC1: dado Pokémon con el catálogo, al abrir su página las expansiones de Megaevolución salen juntas bajo el logo de «Megaevolución» como título, con ese nombre como texto alternativo.
- AC2: dadas expansiones sin colección y otras con ella, las primeras salen bajo «Otras expansiones», después de las colecciones del catálogo y antes de las propias.
- AC2b: dado el catálogo de Pokémon, «30.º Aniversario» y «Gem Pack» salen bajo «Otras expansiones» y las otras ocho bajo «Megaevolución».
- AC3: dado un juego sin ninguna colección, la lista se ve sin encabezados de grupo.
- AC4: dado un juego, al crear una colección con nombre y logo y asignarle una expansión propia, la expansión sale bajo ella y al recargar sigue ahí.
- AC4b: dado el formulario de crear o editar una expansión propia, al elegir «Nueva colección», dar un nombre, con o sin logo, y guardar, la colección queda creada y la expansión sale bajo ella; al cancelar no se crea nada.
- AC4c: dada la página de un juego, se puede crear, editar y borrar una colección propia, también si aún no tiene expansiones.
- AC5: dada una colección propia, al cambiar su nombre o logo, el cambio se ve en todos los sitios.
- AC6: dada una colección propia con expansiones, al borrarla y confirmar, las expansiones siguen, sin colección; al cancelar no cambia nada.
- AC7: dada una colección o expansión del catálogo, no se ofrece editarla ni borrarla.
- AC8: dada una colección sin logo o con un logo que no carga, se lee su nombre.
- AC9: dados datos propios con «serie» y sin colección, la expansión sale bajo una colección con ese nombre.
- AC10: dado un archivo exportado con colecciones, al importarlo en un navegador limpio se ven las mismas colecciones, logos y asignaciones; un archivo anterior sin ellas se importa como hoy.
- AC11: en los selectores de la calculadora y de copiar o mover, las expansiones salen agrupadas por colección.
- AC12: en inglés, los textos propios de la app cambian y el logo del catálogo usa su versión inglesa si existe.
- AC13: el HTML publicado de Pokémon contiene la agrupación del catálogo y ningún dato del usuario.
- AC14: el análisis WCAG 2.1 AA de la página de juego agrupada y de los formularios no encuentra fallos, en móvil y escritorio.

## Points to clarify

- **suposición tomada** — La colección sustituye al campo «Serie». *Base:* ya contiene ese dato. *Riesgo:* si «Serie» significa otra cosa para el usuario, habría dos campos.
- **suposición tomada** — «sorbes» es «sobres»: los de la portada y la página del juego. *Base:* son donde se muestran las expansiones. *Riesgo:* si pedía el logo de colección dibujado en cada sobre, cambia el diseño.
- **suposición tomada** — El logo se pone como las demás imágenes: en el catálogo viene con la app; en lo propio, por enlace o archivo. *Base:* ADR-068 y `catalog-edit`.
- **suposición tomada** — Las vistas Favoritos, Wishlist y Obtenidos no añaden un nivel de colección. *Base:* ya agrupan por juego y expansión. *Riesgo:* si «todas partes» las incluye, cambia su agrupación.
- **suposición tomada** — Una expansión propia puede ir en una colección del catálogo de su juego, como «Megaevolución». *Base:* asignar no edita el catálogo. *Riesgo:* si no se quiere, solo se ofrecen las propias.
- **suposición tomada** — Borrar un juego propio borra también sus colecciones. *Base:* ocurre igual con sus expansiones (`catalog-edit`).

## Clarifications

- 2027-01-01 — ¿Cuántos niveles? → Uno: Juego > Colección > Expansión. *Por qué:* respuesta del usuario.
- 2027-01-01 — ¿Cómo se ven en la página del juego? → Secciones seguidas, cada una con logo y sobres debajo. *Por qué:* respuesta del usuario.
- 2027-01-01 — ¿Dónde se crean y editan? → En la página del juego y con «Nueva colección» en el formulario de expansión. *Por qué:* respuesta del usuario.
- 2027-01-01 — Boceto: las colecciones propias van al final, tras «Otras expansiones»; el logo de Megaevolución es el título; sobres alineados a la izquierda. Orden: colecciones del catálogo, «Otras expansiones», colecciones propias. Boceto aprobado por el usuario el 2027-01-01. *Por qué:* respuesta del usuario.
- 2027-01-01 — Las colecciones propias se editan y se borran desde un botón «Colecciones» en la página del juego, que abre una ventana con todas, también las vacías. *Por qué:* respuesta del usuario.
- 2027-01-01 — «Nueva colección» en el formulario de expansión pide nombre y logo opcional (enlace o archivo). *Por qué:* respuesta del usuario.
- 2027-01-01 — ¿30.º Aniversario y Gem Pack? → Sin colección, al final en «Otras expansiones». *Por qué:* respuesta del usuario.
