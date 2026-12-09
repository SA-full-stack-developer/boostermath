---
type: spec
title: Spec — Crear y editar juegos y expansiones
description: Crear, editar, borrar u ocultar juegos y expansiones en el navegador, con imagen por enlace o subida, y restaurar los del catálogo.
tags: [sdd, spec]
timestamp: 2026-12-09T12:00:00Z
topic: sdd
slug: catalog-edit
branch: feature/catalog-edit
status: approved-autopilot
approved: 2026-12-09
---

# Spec — Crear y editar juegos y expansiones

> Slug: `catalog-edit` · Status: approved-autopilot · Created: 2026-12-09
> Inherits: [constitution](../constitution.md) · Sigue a: [catalog](catalog.md)

## Problem & why

`catalog` solo deja consultar. El usuario no puede añadir un juego o una expansión que el catálogo aún no trae, ni corregir un nombre, una fecha o un logo. En la app antigua sí podía (F2, F24). Quien llega con datos migrados ve sus expansiones propias, pero no puede cambiarlas ni borrarlas. Una expansión de un juego desconocido se queda en el primer juego (ADR-036), sin forma de moverla.

## Cost of not building it

Se pierde paridad con la app antigua en F2 y F24. Un juego sin expansiones se queda en un callejón sin salida (RF-004). Las expansiones migradas a un juego equivocado no se pueden corregir. `product-edit` no tiene dónde crear sus expansiones propias.

## The cheapest alternative

Esperar a que el catálogo traiga cada juego y expansión, y corregirlos en los JSON del repositorio. No basta: el catálogo se publica con retraso y solo lo cambia quien mantiene el repositorio. Además, los datos propios migrados seguirían sin poder editarse.

## Goals

- Crear un juego o una expansión propios sin esperar al catálogo.
- Corregir nombre, imagen, serie y fechas de un juego o una expansión, también los del catálogo, solo en este navegador.
- Deshacer las ediciones de una expansión del catálogo.
- Quitar de la vista lo que ya no interesa, sin perder datos por error.

## Non-goals / out of scope

- Productos: crear, editar, borrar, foto y observaciones. Van en `product-edit` (ADR-038).
- Editor del catálogo en bruto (CSV) de la app antigua. Lo sustituyen los formularios (ADR-038).
- Copiar o mover un producto a otra expansión. Queda como tarea aparte en el TO-DO (ADR-038).
- Restablecer una expansión borrando hallazgos, marcas y fotos (RF-095) y «Restablecer todo». Van en `import-export`.
- Ocultar o borrar una expansión del catálogo. La app antigua no lo permite.
- Exportar, importar y compartir lo creado.
- Recortar, girar o editar la imagen subida. Galería de imágenes.
- Páginas publicadas o metadatos nuevos para lo que crea el usuario.
- Publicar las ediciones fuera del navegador o en el catálogo original.
- Dependencias nuevas, salvo `@angular/forms` (ADR-039).

## Users & context

El mismo de `catalog`: quien sigue un juego de cartas y compara precios, casi siempre desde el móvil. Aquí actúa cuando sale una expansión que el catálogo aún no trae, cuando quiere seguir otro juego o cuando ordena lo que migró de la app antigua.

## What the user can do

Sin cuenta, en cualquier momento. Crear un juego y mostrar los ocultos se hace desde la lista de juegos de la portada. Lo demás, desde la página del juego o de la expansión:

- Crear un juego propio con nombre, icono e imagen.
- Editar el nombre, el icono y la imagen de cualquier juego, incluidos los del catálogo.
- Borrar un juego propio, u ocultar uno del catálogo, y volver a mostrar los ocultos.
- Crear una expansión propia en un juego, con nombre e imagen. También desde un juego sin expansiones.
- Editar el nombre, la serie, las fechas de salida por región y el logo de cualquier expansión.
- Cambiar de juego una expansión propia.
- Restaurar una expansión del catálogo a sus datos originales.
- Borrar una expansión propia.
- Poner cada imagen por enlace `http`/`https` o subiendo un archivo, y quitarla.

## What result they get

Sin referencia visual aprobada: la spec se aprobó en piloto automático. La referencia comprobable es esta. Queda como `review-after` en la [cola de decisiones](../progress/catalog-edit.md).

- Cada acción abre un formulario con sus campos etiquetados, un botón principal y «Cancelar». Guardar cierra el formulario y la página muestra el cambio al momento.
- Los formularios siguen los estilos y componentes de `catalog`. Funcionan igual en móvil y en escritorio.
- Las acciones destructivas piden confirmación. El aviso nombra el elemento y dice qué se pierde.
- Tras borrar u ocultar, la app lleva a una página que existe.

## What it must respect

- RF-004, RF-110, RF-111, RF-112, RF-113 y, para imágenes de juego y expansión, RF-101 y RF-102.
- Art. 5.1: el catálogo original no cambia; las ediciones son datos del usuario. Art. 5.2 y 6.6: nada se borra sin confirmación.
- Art. 5.6 y 8.2: los enlaces solo `http`/`https`; las imágenes subidas son datos del usuario. Art. 8.1: nada de `innerHTML` con datos del usuario.
- Art. 5.7: si no se puede guardar, se avisa y la app sigue.
- Art. 5.8, 8.7 y 12: lo creado o editado no aparece en el HTML publicado. Las páginas propias llevan `noindex`, como en `catalog`.
- [`catalog`](catalog.md): navegación, veredictos, última expansión visitada y AC1–AC15 siguen funcionando.
- [`data-layer`](data-layer.md): `productId` estable y formato de los datos guardados; de lo del catálogo solo se guarda lo editado.
- ADR-034 (componentes propios), ADR-035 (límites), ADR-036 (expansión de un juego desconocido) y ADR-037 (BEM).

## How it proves it

Pruebas unitarias por regla, recorridos en navegador en móvil y escritorio por cada criterio, análisis automático de accesibilidad y revisión del HTML publicado. Los resultados y las capturas finales quedan en el archivo de verificación.

## Behaviour

**Nombres.** Se quitan los espacios del principio y del final. Un nombre solo de espacios cuenta como vacío. Máximo 120 caracteres.

**Direcciones.** La dirección de un juego o una expansión propios se fija al crearlos y no cambia al renombrarlos.

**Juego.** El nombre es obligatorio y no puede repetir el de otro juego visible. El icono se elige de una lista fija. La imagen es opcional y, si existe, se muestra en lugar del icono.

**Expansión.** El nombre es obligatorio y puede repetirse. La serie es opcional. Cada fecha de salida tiene región y fecha válida; puede no haber ninguna. Una expansión nueva empieza sin productos y con los límites por defecto (Ideal 6, Máximo 7,5), y queda abierta.

**Ediciones de lo del catálogo.** Solo se guarda lo que cambia. Si el catálogo cambia después un campo que el usuario no tocó, se ve el nuevo valor. «Restaurar» quita las ediciones de la expansión: nombre, serie, fechas y logo. No toca límites, hallazgos, marcas ni datos de productos. Solo aparece si hay algo que restaurar.

**Borrar y ocultar.**

| Acción | Qué pasa | Confirmación |
| --- | --- | --- |
| Borrar juego propio | Se borran el juego y sus expansiones propias, con todos sus datos | Nombra el juego y cada expansión que se pierde |
| Ocultar juego del catálogo | Deja de verse. Sus datos se conservan | Dice que se puede volver a mostrar |
| Mostrar juegos ocultos | Vuelven a verse todos a la vez, con sus datos | No hace falta |
| Borrar expansión propia | Se borran la expansión y todos sus datos | Nombra la expansión y dice qué se pierde |

No se puede ocultar ni borrar el último juego visible.

En este navegador, la dirección de un juego oculto o borrado, o de una de sus expansiones, muestra «Página no encontrada», como cualquier dirección inexistente. La portada deja de ofrecer volver a una última expansión que esté en un juego oculto o borrado. Al mostrar de nuevo el juego, todo vuelve.

**Imágenes.**

- Un enlace se acepta solo si es `http` o `https`.
- Un archivo se acepta solo si es PNG, JPEG, WebP o GIF y no supera el tamaño máximo. SVG se rechaza. Se guarda reducido, en este navegador.
- Al subir un archivo se avisa de que la imagen solo existe en este navegador.
- Poner una imagen nueva sustituye la anterior. «Quitar» vuelve al icono o al hueco de imagen.
- Una imagen que no carga se sustituye por el hueco, como en `catalog`.

**Fallos.**

- Un campo no válido muestra su error junto al campo y no se guarda nada.
- Si no se puede guardar, por falta de espacio u otro motivo, se avisa, el formulario conserva lo escrito y no queda nada a medias.
- Cancelar o cerrar el formulario no cambia nada.

## Acceptance criteria

- AC1: dado el catálogo sin datos del usuario, al crear el juego «Lorcana» con un icono, aparece en la portada y en la cabecera. Al recargar sigue ahí y su página dice que no tiene expansiones, con la acción de crear una.
- AC2: dado ese juego, al crear la expansión «Primer capítulo» desde su estado vacío, se abre su página, sin productos y con Ideal 6 y Máximo 7,5. Al recargar sigue ahí.
- AC3: dada una expansión del catálogo de Pokémon, al cambiar su nombre, su serie y una fecha, se ven los nuevos valores en su página y en la del juego. El catálogo original no cambia. Tras «Restaurar» vuelven los originales y los límites siguen como estaban.
- AC4: dado un nombre vacío o solo de espacios, uno de más de 120 caracteres, un nombre de juego repetido, una fecha no válida o un enlace que no es `http`/`https`, al guardar, se ve el error junto al campo y no cambia nada.
- AC5: dado un archivo PNG, JPEG, WebP o GIF válido, al subirlo como imagen de un juego o logo de una expansión, se ve en la página y al recargar sigue ahí. Un SVG, un archivo que no es imagen o uno que supera el tamaño máximo muestra un error y no cambia nada. «Quitar» vuelve al icono o al hueco.
- AC6: dado un juego propio con dos expansiones propias con datos, al borrarlo, se pide confirmación nombrando el juego y las dos expansiones. Al cancelar no cambia nada. Al confirmar desaparecen el juego, sus expansiones y sus datos, y la app muestra una página que existe.
- AC7: dado Pokémon y un juego propio, al ocultar Pokémon, deja de verse en la portada y la cabecera. Al mostrar los ocultos vuelve con sus límites y extras como estaban. Con un solo juego visible no se ofrece ocultarlo ni borrarlo.
- AC7b: dado Pokémon oculto con una de sus expansiones como última visitada, al abrir la dirección de Pokémon o de esa expansión, se ve «Página no encontrada», y la portada no ofrece volver a ella. Al mostrar los ocultos, ambas direcciones vuelven a funcionar.
- AC8: dada una expansión propia, al borrarla con confirmación, desaparece con sus datos y la app lleva a la página de su juego. Una expansión del catálogo no ofrece borrar.
- AC8b: dada una expansión propia, al renombrarla, su dirección no cambia y el enlace anterior sigue abriéndola.
- AC9: dada una expansión propia migrada a un juego desconocido, al cambiarla a otro juego, aparece en la página de ese juego y no en la del anterior. Al recargar sigue así.
- AC10: dado un fallo al guardar, al enviar cualquier formulario, se avisa, el formulario conserva lo escrito y los datos guardados siguen como antes.
- AC11: el HTML publicado de cada juego y expansión del catálogo no contiene nada creado ni editado por el usuario. Las páginas de lo propio llevan `noindex`.
- AC12: al pasar a inglés, los textos de formularios, avisos y errores cambian sin recargar; los nombres que escribe el usuario no.
- AC13: cada formulario se abre, se rellena, se envía y se cierra con teclado. El foco vuelve al control que lo abrió. Los errores se anuncian. El análisis automático WCAG 2.1 AA no da errores y a 360 px no hay desplazamiento horizontal.
- AC14: los criterios de `catalog` siguen pasando.
- AC15: `npm run check` termina con 0 y la única dependencia nueva es `@angular/forms` (ADR-039).

## Points to clarify

- **suposición tomada** — Borrar un juego del catálogo lo oculta; no lo borra. *Base:* paridad con la app antigua (`delGame`) y `hiddenGames` de `data-layer`. *Riesgo:* que el usuario espere que se borren sus datos.
- **suposición tomada** — Las expansiones del catálogo no se ocultan ni se borran; solo se editan y se restauran. *Base:* la app antigua no lo permite y los datos guardados no tienen dónde marcarlo. *Riesgo:* F2 dice «ocultar/restaurar»; si se refería a esconder expansiones, haría falta otra tarea.
- **suposición tomada** — Solo se cambian de juego las expansiones propias. *Base:* ADR-036 nace de expansiones migradas; una del catálogo ya tiene su juego. *Riesgo:* bajo.
- **suposición tomada** — «Restaurar» deshace solo nombre, serie, fechas y logo. Los datos del usuario los borra «Restablecer» (RF-095, `import-export`). *Base:* la app antigua separa las dos acciones (`exz` frente a `rx`). *Riesgo:* confundir los dos botones. Por eso el texto de cada uno dice qué toca.
- **suposición tomada** — Las imágenes subidas se guardan reducidas, con el lado mayor en 240 px, y se rechazan archivos de más de 5 MB. *Base:* la app antigua reduce a 240 px; el límite de 5 MB evita bloquear el móvil al leer el archivo. *Riesgo:* el espacio del navegador es limitado; si se llena, se aplica AC10.
- **suposición tomada** — La región de cada fecha de salida se escribe a mano; no hay lista fija. *Base:* la app antigua usa texto libre («Región: AAAA-MM-DD»). *Riesgo:* la misma región escrita de dos formas.
- **suposición tomada** — Las páginas de un juego oculto dan «Página no encontrada» en ese navegador. *Base:* hoy un juego oculto ya no está en la lista de juegos. *Riesgo:* el HTML publicado sí las muestra antes de arrancar la app; es contenido del catálogo, sin datos del usuario.
- **suposición tomada** — Los iconos de juego son una lista fija, como en la app antigua. *Base:* F24. *Riesgo:* bajo.
- **suposición tomada** — Las ediciones de un juego del catálogo no tienen «Restaurar» propio: se vuelven a editar. *Base:* la app antigua solo ofrece «Quitar imagen». *Riesgo:* bajo; se puede añadir después.
- **suposición tomada** — Nombres recortados, sin vacíos y de 120 caracteres como máximo. *Base:* el nombre más largo del catálogo tiene 76; 120 deja margen para editarlo. *Riesgo:* bajo.
- **suposición tomada** — Los nombres de expansión pueden repetirse; los de juego no. *Base:* cada expansión tiene su propia dirección; los juegos se distinguen solo por el nombre en la cabecera. *Riesgo:* dos expansiones iguales confunden; se distinguen por la fecha.
- **suposición tomada** — La dirección de lo propio no cambia al renombrarlo. *Base:* arts. 5.5 y 12; un enlace guardado no debe romperse. *Riesgo:* la dirección conserva el nombre antiguo.
- **suposición tomada** — En el navegador, el título de la pestaña y la cabecera usan el nombre editado; el HTML publicado conserva el original. *Base:* arts. 5.8 y 8.7. *Riesgo:* bajo.
- **suposición tomada** — Solo PNG, JPEG, WebP y GIF; SVG se rechaza. *Base:* art. 8; un SVG puede llevar código. *Riesgo:* bajo.
- **suposición tomada** — «Mostrar juegos ocultos» los muestra todos a la vez. *Base:* paridad con la app antigua («Restaurar juegos ocultos»). *Riesgo:* bajo.
- **suposición tomada** — Al cambiar de juego una expansión, el juego anterior deja de ofrecerla como última visitada. *Base:* «lleva a una página que existe». *Riesgo:* bajo.
- **suposición tomada** — Si se edita lo mismo en dos pestañas, se aplica lo que ya hace `storage` (ADR-032): las pestañas se sincronizan. *Base:* spec `storage`. *Riesgo:* bajo.
- **decisión diferida** — Productos, fotos de producto y observaciones; van en `product-edit` (ADR-038).
- **decisión diferida** — Copiar y mover productos; tarea aparte (ADR-038).
- **decisión diferida** — Restablecer expansión y restablecer todo; van en `import-export`.
- **área no formulable** — Cuánto espacio dejan las imágenes subidas en móviles con poco almacenamiento. Lo dirá el uso real.

## Clarifications

Piloto automático: nadie responde; cada respuesta es la recomendada y queda como `review-after` en la [cola de decisiones](../progress/catalog-edit.md).

- 2026-12-09 — ¿«https» o «http/https» para las imágenes? → `http`/`https`. → Art. 5.6; la spec decía las dos cosas.
- 2026-12-09 — ¿Límites de los nombres? → recortados, no vacíos, 120 caracteres como máximo. → Error claro en vez de nombres que rompen la cabecera.
- 2026-12-09 — ¿Nombres de expansión repetidos? → permitidos. → Tienen dirección propia; los juegos no.
- 2026-12-09 — ¿Cambia la dirección al renombrar lo propio? → no. → Los enlaces guardados no se rompen (AC8b).
- 2026-12-09 — ¿Qué formatos de imagen? → PNG, JPEG, WebP y GIF; SVG no. → Seguridad (art. 8).
- 2026-12-09 — ¿Mostrar los ocultos uno a uno o todos? → todos. → Paridad.
- 2026-12-09 — ¿Nombre editado en el título de la pestaña? → sí en el navegador, no en el HTML publicado. → Arts. 5.8 y 8.7.

Puntos de la entrega de `specify`: las nueve suposiciones se validaron y se mantienen. Las tres decisiones diferidas no se tocan. El área no formulable (espacio de las imágenes en móvil) se anota y sigue sin formular.

## Revisions

- 2026-12-09: en `plan` apareció que Signal Forms necesita `@angular/forms`. El usuario aprobó instalarlo (ADR-039); cambia AC15.

- 2026-12-09: se objetó que el alcance del TO-DO superaba una spec. El usuario eligió dividirlo en dos: `catalog-edit` (juegos y expansiones) y `product-edit` (productos, fotos y observaciones).
- 2026-12-09: el usuario eligió subir imágenes ya, además de por enlace, dejar fuera el CSV en bruto y copiar/mover, y seguir en piloto automático. La spec queda aprobada en piloto automático, no punto por punto.
- 2026-12-09: revisión independiente. Se añadió dónde se crea un juego y se muestran los ocultos, la confirmación nombra cada expansión, qué pasa con las páginas de un juego oculto (AC7b) y que las regiones se escriben a mano.
