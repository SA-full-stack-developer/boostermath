---
type: spec
title: Spec — Crear, editar y borrar productos
description: Crear productos propios en cualquier expansión, editar cualquier producto, restaurar los del catálogo, borrar los propios, y cambiar foto y observaciones.
tags: [sdd, spec]
timestamp: 2026-12-09T16:30:00Z
topic: sdd
slug: product-edit
branch: feature/product-edit
status: approved-autopilot
approved: 2026-12-09
---

# Spec — Crear, editar y borrar productos

> Slug: `product-edit` · Status: approved-autopilot · Created: 2026-12-09
> Inherits: [constitution](../constitution.md) · Sigue a: [catalog](catalog.md) y [catalog-edit](catalog-edit.md)

## Problem & why

`catalog` muestra los productos de una expansión, con su foto y sus observaciones, pero no deja cambiarlos. `catalog-edit` deja crear expansiones propias, que empiezan vacías y no se pueden llenar. Si al catálogo le falta un producto, o trae mal un precio, un número de sobres o un extra, el usuario no puede corregirlo. En la app antigua sí podía: editaba el producto, lo borraba, cambiaba su foto y escribía observaciones (F3, F4, RF-018, RF-100–RF-102).

## Cost of not building it

Las expansiones propias de `catalog-edit` se quedan vacías para siempre. Un error del catálogo en sobres, PVP o extras da un veredicto equivocado y no se puede arreglar. Se pierde paridad con la app antigua en la edición de productos, la foto y las observaciones.

## The cheapest alternative

Corregir los productos en los JSON del repositorio y esperar a que se publique el catálogo. No basta: solo lo puede hacer quien mantiene el repositorio, llega con retraso y no sirve para las expansiones propias, que no están en el catálogo.

## Goals

- Añadir a cualquier expansión un producto que el catálogo no trae.
- Corregir cualquier dato de un producto, también de los del catálogo, solo en este navegador.
- Deshacer las ediciones de un producto del catálogo.
- Borrar un producto propio sin perder datos por error.
- Poner o quitar la foto de un producto y escribir sus observaciones.

## Non-goals / out of scope

- Borrar u ocultar un producto del catálogo. Decidido por el usuario: solo se editan y se restauran, como las expansiones del catálogo (ADR-040).
- Copiar o mover un producto a otra expansión. Tarea aparte (ADR-038).
- Editor del catálogo en bruto (CSV). Lo sustituyen los formularios (ADR-038).
- Activar o desactivar el cómputo de extras por producto (RF-021, RF-023). Va en la tarea de extras (§1.5 del TO-DO).
- Favoritos, wishlist, obtenidos y prioridad. Van en `marks`.
- Hallazgos, y crear un producto desde un hallazgo (RF-036). Van en `findings`.
- Restablecer una expansión entera (RF-095). Va en `import-export`.
- Recortar, girar o editar la foto subida. Galería de fotos.
- Buscar, filtrar u ordenar productos. Va en `search-filter-sort`.
- Páginas publicadas, metadatos o datos estructurados para productos.
- Dependencias nuevas.

## Users & context

El mismo de `catalog`: quien sigue un juego de cartas y compara precios, casi siempre desde el móvil. Aquí actúa cuando sale un producto que el catálogo aún no trae, cuando el catálogo trae mal un dato o cuando quiere guardar una foto o una nota de un producto.

## What the user can do

Sin cuenta, en cualquier momento, desde la página de una expansión:

- Crear un producto propio en cualquier expansión, también desde una expansión sin productos.
- Editar cualquier producto, propio o del catálogo: nombre, sobres, PVP con su moneda, extras con su valor por idioma, origen del PVP, idioma y fecha de salida.
- Restaurar un producto del catálogo a sus datos originales.
- Borrar un producto propio.
- Poner la foto de cualquier producto por enlace `http`/`https` o subiendo un archivo, y quitarla. El enlace se cambia aquí, no en el formulario del producto.
- Escribir, cambiar o borrar las observaciones de cualquier producto.

## What result they get

Sin referencia visual aprobada: la spec se aprobó en piloto automático. La referencia comprobable es esta. Queda como `review-after` en la [cola de decisiones](../progress/product-edit.md).

- Cada acción abre un formulario con sus campos etiquetados, un botón principal y «Cancelar». Guardar cierra el formulario y la tarjeta muestra el cambio al momento, con el veredicto recalculado.
- Los formularios siguen los estilos y componentes de `catalog-edit`. Funcionan igual en móvil y en escritorio.
- Borrar pide confirmación. El aviso nombra el producto y dice qué se pierde.
- La foto y las observaciones nuevas se ven en el detalle del producto, donde ya las muestra `catalog`.

## What it must respect

- RF-010, RF-011, RF-012, RF-017, RF-018, RF-020, RF-100, RF-101 y RF-102.
- Art. 5.1: el catálogo original no cambia; las ediciones son datos del usuario. Art. 5.2 y 6.6: nada se borra sin confirmación.
- Art. 5.6 y 8.2: los enlaces solo `http`/`https`; las fotos subidas son datos del usuario. Art. 8.1: nada de `innerHTML` con datos del usuario.
- Art. 5.7: si no se puede guardar, se avisa y la app sigue.
- Art. 5.8, 8.7 y 12: lo creado o editado no aparece en el HTML publicado.
- ADR-018 y [`data-layer`](data-layer.md): `productId` estable. Renombrar un producto no le quita sus hallazgos, marcas, foto ni notas. El formato de los datos guardados no cambia: ya tiene sitio para el producto propio, las ediciones, la foto y las notas.
- [`price-rule`](price-rule.md): el cálculo y el veredicto no cambian; solo cambian los datos de entrada.
- [`catalog`](catalog.md) y [`catalog-edit`](catalog-edit.md): sus criterios siguen pasando.
- ADR-034 (componentes propios), ADR-037 (BEM), ADR-038 (alcance) y ADR-039 (formularios).

## How it proves it

Pruebas unitarias por regla, recorridos en navegador en móvil y escritorio por cada criterio, análisis automático de accesibilidad y revisión del HTML publicado. Los resultados y las capturas finales quedan en el archivo de verificación.

## Behaviour

**Nombre.** Se quitan los espacios del principio y del final. Un nombre solo de espacios cuenta como vacío. Máximo 120 caracteres. No puede repetir el de otro producto de la misma expansión, sin distinguir mayúsculas.

**Sobres.** Obligatorio. Número entero, 0 o más. Con 0 el producto es de referencia y se compara con su PVP (RF-012).

**PVP.** Opcional. Importe mayor que 0, con coma o punto según RF-017, y una moneda de una lista fija: EUR, CNY, JPY, KRW, TWD y HKD.

**Extras.** Lista que puede estar vacía. Cada extra tiene una descripción obligatoria y uno o más valores en euros, 0 o más. Un valor puede llevar un idioma de la lista; un idioma no se repite dentro del mismo extra. Qué valor se usa para cada producto lo decide `price-rule`: el de su idioma, si no el de ES, si no el primero. Se pueden añadir, cambiar y quitar extras y valores.

**Origen del PVP.** Texto libre opcional, máximo 300 caracteres. El catálogo trae orígenes de hasta 258.

**Idioma.** Uno de una lista fija: ES, EN, JP, KO y ZH.

**Fecha de salida.** Opcional. Si existe, es una fecha válida.

**Dónde.** «Añadir producto» está en la página de la expansión, también en su estado vacío. Editar, restaurar, borrar, foto y observaciones están en el detalle de cada producto.

**Producto nuevo.** Recibe un identificador estable, formado a partir del nombre con el que se crea (ADR-041), que no coincide con el de ningún producto del catálogo; renombrarlo no lo cambia. Empieza sin foto ni observaciones, en idioma ES y con los extras contados. Aparece al final de la lista de su expansión y cuenta para su recuento.

**Productos del catálogo.** Solo se guarda lo que cambia. Si el catálogo cambia después un campo que el usuario no tocó, se ve el nuevo valor. Vaciar un campo opcional (PVP, origen o fecha) también es una edición: el producto se queda sin ese dato aunque el catálogo lo traiga, hasta que se restaure. «Restaurar» quita las ediciones de los campos del producto. No toca foto, observaciones, extras activados, marcas ni hallazgos. Solo aparece si hay algo que restaurar. Un producto del catálogo no ofrece borrar.

**Borrar un producto propio.** Pide confirmación, que nombra el producto y dice que se pierden su foto, sus observaciones, sus marcas y sus hallazgos. Al confirmar desaparece con todo eso. Al cancelar no cambia nada.

**Foto e imagen.**

- La imagen que se muestra sigue RF-100: foto subida, enlace, imagen del catálogo, imagen por defecto.
- Un enlace se acepta solo si es `http` o `https`.
- Un archivo se acepta solo si es PNG, JPEG, WebP o GIF y no supera el tamaño máximo. SVG se rechaza. Se guarda reducido, con las mismas reglas que las imágenes de `catalog-edit`, en este navegador. Al subirlo se avisa de que solo existe en este navegador.
- Poner una foto nueva sustituye la anterior. «Quitar» vuelve a la imagen siguiente de la lista de RF-100.
- Una imagen que no carga se sustituye por la siguiente, como en `catalog`.

**Observaciones.** Texto libre, máximo 1000 caracteres. Se guardan al pulsar «Guardar». Dejarlas vacías, o solo con espacios, las borra.

**Fallos.**

- Un campo no válido muestra su error junto al campo y no se guarda nada.
- Si no se puede guardar, por falta de espacio u otro motivo, se avisa, el formulario conserva lo escrito y no queda nada a medias.
- Cancelar o cerrar el formulario no cambia nada.

## Acceptance criteria

- AC1: dada una expansión propia sin productos, al crear el producto «Caja de sobres» con 36 sobres, PVP 150 EUR y un extra «Carta promo» de 2 €, aparece en la lista con su precio por sobre y su veredicto al escribir un precio. Al recargar sigue ahí.
- AC1b: dada una expansión sin productos, su página ofrece «Añadir producto».
- AC2: dada una expansión del catálogo, al crear un producto propio, aparece junto a los del catálogo y el recuento de productos sube en uno.
- AC3: dado un producto del catálogo con hallazgos, al cambiar su nombre, sus sobres, su PVP y un extra, la tarjeta muestra los nuevos valores y el veredicto recalculado. El producto conserva sus hallazgos y el catálogo original no cambia. Tras «Restaurar» vuelven los valores originales, y la foto y las observaciones siguen como estaban.
- AC3b: dado un producto del catálogo con PVP, al vaciar su PVP y guardar, la tarjeta deja de mostrarlo y al recargar sigue sin él. Tras «Restaurar» vuelve el PVP del catálogo.
- AC4: dado un producto en JP con un extra de valores ES 2 € y JP 3 €, al cambiar el valor JP a 4 €, el precio por sobre resta 4 €. Al cambiar después el idioma del producto a EN, resta 2 €, el valor de ES.
- AC5: dado un nombre vacío, solo de espacios, de más de 120 caracteres o repetido en la expansión, unos sobres negativos o no enteros, un PVP no válido, un extra sin descripción, sin valores o con un valor negativo, un idioma repetido en un extra, una fecha no válida o un enlace que no es `http`/`https`, al guardar, se ve el error junto al campo y no cambia nada.
- AC6: dado un producto propio con foto, observaciones y un hallazgo, al borrarlo, se pide confirmación nombrando el producto. Al cancelar no cambia nada. Al confirmar desaparecen el producto y sus datos, y el recuento baja en uno. Un producto del catálogo no ofrece borrar.
- AC7: dado un archivo PNG, JPEG, WebP o GIF válido, al subirlo como foto de un producto, se ve en la tarjeta y al recargar sigue ahí. Un SVG, un archivo que no es imagen o uno que supera el tamaño máximo muestra un error y no cambia nada. «Quitar» vuelve a la imagen siguiente de RF-100.
- AC8: dado un producto, al escribir unas observaciones y guardarlas, se ven en su detalle y al recargar siguen ahí. Al vaciarlas y guardar, el detalle deja de mostrarlas.
- AC9: dado un fallo al guardar, al enviar cualquier formulario, se avisa, el formulario conserva lo escrito y los datos guardados siguen como antes.
- AC10: el HTML publicado de cada expansión del catálogo no contiene nada creado ni editado por el usuario.
- AC11: al pasar a inglés, los textos de formularios, avisos y errores cambian sin recargar; los nombres y observaciones que escribe el usuario no.
- AC12: cada formulario se abre, se rellena, se envía y se cierra con teclado, incluido añadir y quitar extras. El foco vuelve al control que lo abrió. Los errores se anuncian. El análisis automático WCAG 2.1 AA no da errores y a 360 px no hay desplazamiento horizontal.
- AC13: los criterios de `catalog` y `catalog-edit` siguen pasando.
- AC14: `npm run check` termina con 0 y no hay dependencias nuevas.

## Points to clarify

- **suposición tomada** — Los productos del catálogo no se borran ni se ocultan. *Base:* decisión del usuario (2026-12-09), para no cambiar el contrato de datos (ADR-040). *Riesgo:* se pierde paridad: la app antigua sí los borraba.
- **suposición tomada** — «Restaurar» deshace solo los campos del producto; foto y observaciones se quitan por su lado. *Base:* mismo criterio que `catalog-edit`, que separa restaurar de borrar datos del usuario. *Riesgo:* bajo; el texto del botón dice qué toca.
- **suposición tomada** — Sobres enteros, 0 o más. *Base:* un sobre no se vende por partes; el catálogo solo trae enteros. *Riesgo:* bajo.
- **suposición tomada** — Monedas del PVP: EUR, CNY, JPY, KRW, TWD y HKD. *Base:* las del conversor (§1.10 del TO-DO); el catálogo usa EUR, CNY, JPY y TWD. *Riesgo:* bajo.
- **suposición tomada** — Idiomas: ES, EN, JP, KO y ZH. *Base:* la lista de la app antigua. *Riesgo:* bajo.
- **suposición tomada** — Nombres únicos dentro de la expansión, sin distinguir mayúsculas. *Base:* la app antigua lo exigía; hallazgos y vistas los muestran por nombre. *Riesgo:* bajo.
- **suposición tomada** — Las fotos subidas siguen las reglas de `catalog-edit`: PNG, JPEG, WebP o GIF, 5 MB como máximo, guardadas reducidas. *Base:* coherencia con `catalog-edit` (lado mayor en 240 px); la app antigua reducía a 160 px. *Riesgo:* espacio del navegador; si se llena, se aplica AC9.
- **suposición tomada** — Las observaciones se guardan con un botón, no a cada tecla, y tienen 1000 caracteres como máximo. *Base:* el resto de formularios guarda al pulsar y avisa si falla (AC9). *Riesgo:* la app antigua guardaba al escribir; quien venga de ella puede salir sin guardar.
- **suposición tomada** — La foto se puede poner a cualquier producto, también a los del catálogo, como en la app antigua. *Base:* RF-102. *Riesgo:* bajo.
- **suposición tomada** — «Añadir producto» en la página de la expansión; el resto, en el detalle del producto. *Base:* `catalog` ya muestra foto y observaciones en el detalle; `catalog-edit` pone sus acciones en la página. *Riesgo:* bajo.
- **suposición tomada** — Un producto nuevo empieza en ES, con los extras contados, y va al final de la lista. *Base:* ES es el idioma de reserva de `price-rule`; los productos propios ya se muestran después de los del catálogo. *Riesgo:* bajo; el orden lo cambiará `search-filter-sort`.
- **suposición tomada** — «Restaurar» no comprueba si el nombre original choca con el de un producto propio creado después; quedan los dos. *Base:* restaurar devuelve datos del catálogo tal cual. *Riesgo:* dos productos con el mismo nombre; se distinguen al editarlos.
- **suposición tomada** — El precio que el usuario escribió en la tarjeta para calcular se conserva tras editar el producto. *Base:* editar no debería borrar lo que se está comparando. *Riesgo:* bajo.
- **suposición tomada** — Dos pestañas abiertas se sincronizan como ya hace `storage` (ADR-032). *Base:* spec `storage`. *Riesgo:* bajo.
- **decisión diferida** — Copiar y mover productos; tarea aparte (ADR-038).
- **decisión diferida** — Activar o desactivar extras por producto; tarea de extras.
- **decisión diferida** — Crear un producto desde un hallazgo (RF-036); va en `findings`.
- **área no formulable** — Si el catálogo publica después un producto igual a uno propio, quedarían dos. Aún no está claro si hay que fusionarlos ni cómo.

## Clarifications

Piloto automático: nadie responde; cada respuesta es la recomendada y queda como `review-after` en la [cola de decisiones](../progress/product-edit.md).

- 2026-12-09 — ¿Dónde están las acciones? → «Añadir producto» en la página de la expansión (también vacía, AC1b); lo demás en el detalle. → Ahí ya se ven foto y observaciones.
- 2026-12-09 — ¿Con qué empieza un producto nuevo? → ES, extras contados, al final de la lista. → Idioma de reserva de `price-rule`.
- 2026-12-09 — ¿«Restaurar» valida nombres repetidos? → no. → Devuelve el catálogo tal cual.
- 2026-12-09 — ¿Editar borra el precio escrito en la tarjeta? → no. → Se sigue comparando.
- 2026-12-09 (revisión de cierre) — ¿Cuál es el límite del origen del PVP? → 300 caracteres. → 42 de los 171 productos del catálogo traían un origen de más de 120 y no se podían editar. Decidido por el usuario.
- 2026-12-09 (revisión de cierre) — ¿Un extra admite dos valores sin idioma? → sí; no se consideran un idioma repetido. → La spec solo prohíbe repetir un idioma. Suposición tomada, `review-after`.

Puntos de la entrega de `specify`: las nueve suposiciones se validaron y se mantienen. Las tres decisiones diferidas no se tocan. El área no formulable (un producto del catálogo igual a uno propio) se anota y sigue sin formular.

## Revisions

- 2026-12-09: en `plan`, el enlace de la imagen pasa del formulario del producto al diálogo de foto (ADR-041). «Restaurar» devuelve el enlace del catálogo.
- 2026-12-09: revisión independiente. Se fijó que el identificador de un producto propio no depende del nombre, que vaciar un campo opcional de un producto del catálogo es una edición (AC3b) y que las fotos siguen las reglas de `catalog-edit`.
- 2026-12-09: objeción de `specify`: borrar productos del catálogo obliga a ampliar el contrato de datos, y el alcance puede superar el presupuesto de revisión. El usuario eligió borrar solo los propios, editar los extras con su valor por idioma, una sola spec y piloto automático. La spec queda aprobada en piloto automático, no punto por punto.
- 2026-12-09: revisión de cierre. El origen del PVP pasa de 120 a 300 caracteres (decisión del usuario). La frase del identificador se ajusta a ADR-041: se forma con el nombre al crearlo y no cambia al renombrar.
