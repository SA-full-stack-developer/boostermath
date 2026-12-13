---
type: spec
title: Spec — Exportar, importar y restablecer los datos
description: Guardar en un archivo los datos del usuario, recuperarlos con validación y confirmación, y volver a los datos originales.
tags: [sdd, spec]
timestamp: 2026-12-13T12:00:00Z
topic: sdd
slug: import-export
branch: feature/import-export
status: approved
---

# Spec — Exportar, importar y restablecer los datos

> Slug: `import-export` · Status: aprobada (2026-12-13; P1-P5 respondidas) · Created: 2026-12-13
> Inherits: [constitution](../constitution.md) · Cierra: RF-091 a RF-095 y la sección 1.11 del [TO-DO](../todo.md)

## Problem & why

Los datos del usuario (hallazgos, marcas, fotos, productos y expansiones propias) solo existen en un navegador. Si cambia de equipo, borra los datos del sitio o se equivoca, los pierde. La app antigua permitía exportar, importar y restablecer; la nueva todavía no.

## Cost of not building it

No hay copia de seguridad ni forma de pasar de un dispositivo a otro. Un borrado del navegador pierde todo. La nueva web no puede sustituir a la antigua (F19, F21 y F25 son paridad obligatoria).

## The cheapest alternative

Explicar cómo copiar el almacenamiento del navegador a mano. No sirve: exige herramientas de desarrollo, no funciona en el móvil y no valida nada.

## Goals

- Llevarse los datos en un archivo: una expansión o todo.
- Recuperarlos sabiendo antes qué va a cambiar.
- Que un archivo malo, o un fallo al guardar, no toque nada.
- Volver a los datos originales de una expansión, o de todas.

## Non-goals / out of scope

- Sincronizar, subir a la nube o compartir por enlace (fase 2).
- Exportar o importar un juego suelto desde su menú (la app antigua lo tenía; no está en el inventario F1-F25 ni en RF-091/092). Los archivos de juego de la app antigua sí se importan.
- Pegar o copiar el contenido como texto: solo se descarga y se elige un archivo.
- Elegir qué partes de un archivo se importan, o editarlas antes.
- Deshacer una importación o un restablecimiento.
- Copias automáticas, recordatorios, cifrado o compresión.
- Borrar los datos antiguos de la app anterior.
- Importar o exportar el catálogo publicado (productos sin editar).
- Sin conexión (`pwa-release`).

## Users & context

Persona que usa la web sin cuenta, en móvil u ordenador, y quiere guardar sus datos, moverlos a otro navegador o empezar de cero.

## What the user can do

- Abrir una página de datos desde cualquier página.
- Exportar todo a un archivo.
- Exportar una expansión, desde esa expansión.
- Importar un archivo, que se combina con lo que ya hay: ver un resumen de lo que hará y confirmarlo o cancelarlo.
- Restablecer una expansión del catálogo, con confirmación.
- Restablecer todas las expansiones del catálogo, con confirmación.
- Descargar los datos de la app antigua que sigan en el navegador.

## What result they get

Sin boceto. Las pantallas usan los componentes ya aprobados (botones, diálogo de confirmación y avisos). La referencia comprobable son los criterios de aceptación: qué queda guardado después de cada acción.

Textos principales (los claves y la redacción final van en los diccionarios):

| Español | English |
| --- | --- |
| Datos | Data |
| Exportar todo | Export all |
| Exportar expansión | Export expansion |
| Importar archivo | Import file |
| Restablecer expansión | Reset expansion |
| Restablecer todas las expansiones | Reset all expansions |
| Tus datos solo están en este navegador. Exporta una copia para no perderlos. | Your data only lives in this browser. Export a copy so you do not lose it. |
| Se van a combinar los datos del archivo con los tuyos. Los ajustes y ediciones de {expansiones} se reemplazarán. Esta acción no se puede deshacer. | The file data will be merged with yours. Settings and edits for {expansions} will be replaced. This cannot be undone. |
| El archivo no es válido. No se ha cambiado nada. | The file is not valid. Nothing was changed. |
| El archivo es demasiado grande. No se ha cambiado nada. | The file is too large. Nothing was changed. |
| El archivo es de una versión más nueva de la web. No se ha cambiado nada. | The file comes from a newer version of the site. Nothing was changed. |
| No hay espacio para guardar. No se ha cambiado nada. | There is not enough storage space. Nothing was changed. |

## What it must respect

- Arts. 2, 3, 5-9 y 12 de la constitución; sin dependencias nuevas sin aprobación.
- El archivo es entrada no confiable (constitución, seguridad; RF-094).
- Datos dañados, más nuevos o sin leer no se sobrescriben sin confirmación (ADR-032).
- Los ids del catálogo no cambian; los datos de un producto que ya no está en el catálogo se guardan, ocultos.
- Lo que el usuario guardó, editó o borró gana a las novedades del catálogo (RF-098).
- Tipos de cambio únicos (ADR-057); exportar, importar y borrar los editados se decide aquí.
- Compatibilidad con archivos antiguos (ADR-018).
- RF-093 se desvía a propósito (ver «Desviaciones»).
- La página de datos es privada: `noindex` y fuera del sitemap (ADR-021).
- Español e inglés; teclado, foco, anuncios a lector de pantalla y contraste como en el resto.

## How it proves it

- Pruebas unitarias de validación e importación: archivos válidos, mal formados, con tipos erróneos, enlaces e imágenes no permitidos, demasiado grandes y de versión más nueva.
- Prueba de ida y vuelta: exportar, borrar el navegador, importar y comparar lo guardado.
- Prueba de fallo al guardar: lo guardado antes queda igual.
- Recorrido en navegador de exportar e importar.
- Queda el registro de `npm run check` en la verificación.

## Behaviour

**Exportar.**
- Se descarga un archivo `.json` con marca de formato y versión. El nombre incluye «boostermath», qué contiene y la fecha.
- Exportar no cambia nada.
- Una expansión: sus datos (hallazgos con historial, marcas, prioridad, observaciones, fotos subidas, enlaces de foto, límites, productos propios y ediciones) y lo necesario para recrearla (sus ediciones, o la expansión y el juego propios).
- Todo: juegos propios, ediciones y juegos ocultos, todas las expansiones propias y con datos, calendario, noticias y tipos de cambio editados. No incluye idioma, filtros ni estado de la pantalla.
- Las fotos subidas van siempre dentro del archivo.
- Si algún dato no se puede leer, no se descarga un archivo incompleto en silencio: se avisa de qué falta.
- Lo que la web guarda hoy, y por tanto exporta, siempre se puede volver a importar.

**Importar.**
1. El usuario elige un archivo.
2. La web lo valida entero. Si algo falla, lo rechaza con el motivo y no cambia nada.
3. Muestra un resumen: expansiones nuevas y combinadas, hallazgos que se añaden, qué ajustes y ediciones se reemplazan, si trae calendario, noticias o tipos, y lo que se descarta.
4. Al confirmar, guarda todo o nada. Al cancelar, no cambia nada.
5. Informa del resultado. Lo importado se ve sin recargar, también en otras pestañas abiertas.

**Combinar.** Importar añade lo del archivo a lo que hay. Lo que el archivo no menciona se queda. Las expansiones y juegos que faltan se crean.

| Dato | Qué pasa |
| --- | --- |
| Hallazgos | Se suman. Es el mismo si coinciden producto, tienda, precio y enlace: queda el local, con su historial y disponibilidad. Con otro precio, es otro hallazgo. |
| Marcas (favorito, wishlist, obtenido) | Se suman. Si ambos tienen prioridad, gana la del archivo. Importar nunca desmarca. |
| Observaciones, fotos subidas y enlaces de foto | Gana el archivo en cada producto que los trae; si no los trae, se conserva lo local. Excepción (P10): si el archivo solo trae un enlace y hay una foto subida local, la foto subida se conserva y es la que se ve. Si se reemplazan observaciones, foto o prioridad, el resumen lo avisa (P11). |
| Productos propios | Se suman. El mismo producto (por identificador o, si no, por nombre en la expansión) queda como en el archivo. Los locales que no están en el archivo se conservan. |
| Límites, «contar extras», ediciones de productos del catálogo y de la expansión | Los de cada expansión del archivo reemplazan a los locales como bloque: una edición local que el archivo no tiene se quita. |
| Juegos y expansiones propios | Los que faltan se crean; en los que ya existen, sus datos quedan como en el archivo. |
| Juegos ocultos | Se suman; importar nunca vuelve a mostrar uno. |
| Calendario y noticias | Se suman las entradas y webs propias (la misma, por identificador o por enlace, queda como en el archivo) y lo oculto. |
| Tipos de cambio | Cada moneda editada en el archivo reemplaza a la local; las demás no cambian. |
| Borrado o restablecido aquí | Si el archivo lo trae, vuelve. El archivo no transmite borrados ni restablecimientos. |

Validación del archivo:
- Se rechaza entero si: no es JSON, no es un export de BoosterMath, es de una versión más nueva, supera el tamaño máximo (20 MB) o algún dato no cumple las reglas de tipo, rango, id, enlace e imagen que se exigen al escribirlo a mano en la web. La longitud de los textos solo la limita el tamaño del archivo (P6). Excepción (P7): los valores que la web ya puede tener guardados de datos migrados (sobres 0 o con decimales, precio oficial 0 o en otra moneda, idioma fuera de la lista, precio ideal mayor que el máximo) se aceptan, para que una copia exportada por la web siempre se pueda volver a importar. Ampliación (P8): también se admiten como estén guardadas las fechas no válidas, los números fuera de rango (precios, extras, sobres, semilla, prioridad), y los nombres vacíos. El historial de más de 10 entradas sigue rechazado: la app ya lo recorta al guardar y un archivo manipulado podría congelar la página. Enlaces, imágenes e identificadores siguen estrictos.
- Solo se aceptan enlaces `http` o `https`, e imágenes por esos enlaces, rutas `assets/` o imágenes subidas (`data:image/…;base64`) de los tipos que la web ya puede tener guardados, incluidas las SVG migradas de la app antigua (P6).
- El texto del archivo se muestra siempre como texto, nunca como contenido ejecutable.
- Lo que la web no conoce se ignora y no se guarda.

Archivos de la app antigua: se aceptan los de una expansión, un juego o todo. Se combinan igual y siguen las reglas de la migración (ADR-033): lo que no corresponde a ningún producto no se importa, y el resumen dice cuánto se descarta. Sus tipos de cambio solo cuentan como editados si difieren de las referencias publicadas (ADR-057).

**Restablecer.**
- Una expansión del catálogo: borra sus hallazgos, productos propios, ediciones de producto, marcas, observaciones, fotos, límites y ediciones de la expansión. Queda como la primera vez, con los hallazgos de ejemplo del catálogo.
- Todas: lo mismo en cada expansión del catálogo. No toca juegos ni expansiones propios, calendario, noticias, tipos de cambio ni idioma.
- En una expansión propia no se ofrece: ya se puede borrar.
- Siempre con confirmación que dice qué se pierde y ofrece exportar antes.
- Restablecer una expansión no cambia los tipos de cambio en uso.

**Datos de la app antigua:** si el navegador aún los tiene, la página de datos permite descargarlos tal como están. Ese archivo se puede importar.

**Errores.**
- Sin espacio o almacenamiento bloqueado: no cambia nada y se avisa.
- Si los datos actuales de una expansión están dañados o son más nuevos, no se pueden combinar: la confirmación dice que se reemplazarán o borrarán.
- Si el catálogo no ha cargado, no se importa ni se restablece, y se explica.

## Acceptance criteria

- AC1: Dada una expansión con datos, al exportarla se descarga un JSON con esos datos y ningún dato de otras expansiones; lo guardado no cambia.
- AC2: Dado un navegador con datos, al exportar todo, borrar los datos del sitio, importar el archivo y confirmar, se ve lo mismo que antes, fotos incluidas.
- AC3: Dado un archivo válido, al elegirlo se muestra el resumen y no cambia nada hasta confirmar. Al cancelar, no cambia nada.
- AC4: Dada una expansión con datos distintos de los del archivo, tras confirmar quedan los hallazgos y marcas de ambos, con los ajustes y ediciones del archivo; las expansiones que no están en él quedan igual.
- AC4b: Al importar dos veces el mismo archivo, la segunda no añade ni duplica nada.
- AC4c: Un producto propio local que no está en el archivo sigue, con sus datos.
- AC4d: Con calendario, noticias y tipos propios, al importar quedan las entradas de ambos y las monedas editadas del archivo; las demás no cambian.
- AC5: Dado un archivo que no es JSON, no es de BoosterMath, es de versión más nueva, pesa más de 20 MB o tiene un solo dato inválido, se muestra el motivo y lo guardado no cambia.
- AC6: Dado un archivo con un enlace `javascript:` o una imagen de tipo no admitido, se rechaza. Un texto con etiquetas HTML se ve como texto.
- AC7: Dado un navegador sin espacio suficiente, al confirmar la importación se avisa y lo guardado queda igual que antes, sin cambios a medias.
- AC8: Dado un archivo exportado por la app antigua (una expansión o todo), se importa y el resumen dice cuántos hallazgos o marcas no se han podido asociar.
- AC9: Dada una expansión del catálogo con datos, al restablecerla y confirmar queda como la primera vez; el resto y los tipos de cambio en uso no cambian. Al cancelar, no cambia nada.
- AC10: Al restablecer todas y confirmar, todas las del catálogo quedan originales; juegos y expansiones propios, calendario y noticias siguen.
- AC11: Con datos de la app antigua en el navegador se pueden descargar; sin ellos, la opción no aparece.
- AC12: Todos los textos nuevos están en español e inglés, y cada acción se puede hacer con teclado y anuncia su resultado.
- AC13: La página de datos lleva `noindex` y no está en el sitemap.

## Points to clarify

- **respondida** — P5: al importar, los productos propios locales que no están en el archivo se conservan (la app antigua los quitaba).
- **suposición tomada** — Las fotos subidas van siempre en el archivo, sin casilla (la app antigua la tenía, desmarcada). *Base:* una copia sin fotos pierde datos. *Riesgo:* archivos grandes.
- **suposición tomada** — Máximo 20 MB por archivo. *Base:* supera lo que un navegador deja guardar. *Riesgo:* un archivo legítimo mayor se rechaza.
- **suposición tomada** — Un solo dato inválido rechaza el archivo nuevo entero. *Base:* RF-094. *Riesgo:* no se recupera un archivo dañado en parte.
- **suposición tomada** — Solo archivo, sin cuadro de texto para pegar o copiar. *Base:* descargar y elegir archivo funciona en móvil y ordenador. *Riesgo:* se pierde paridad menor.
- **suposición tomada** — Hay página propia de datos; exportar y restablecer una expansión están además en la expansión. *Base:* ADR-021 la prevé privada. *Riesgo:* cambia la navegación.
- **suposición tomada** — «Restablecer todas» entra y no toca lo propio. *Base:* `catalog-edit` la dejó para aquí; app antigua. *Riesgo:* el TO-DO solo nombra la de una expansión.
- **suposición tomada** — Restablecer también deshace las ediciones de nombre, serie, fechas y logo de la expansión. *Base:* «restaurar los datos originales» (RF-095). *Riesgo:* la app antigua las conservaba.
- **suposición tomada** — Restablecer no se ofrece en expansiones propias. *Base:* no tienen original y ya se borran. *Riesgo:* no hay «vaciar».
- **suposición tomada** — Los datos de expansiones o productos que ya no están en el catálogo se importan y quedan ocultos. *Base:* arquitectura §5.2. *Riesgo:* bajo.
- **suposición tomada** — Un hallazgo es el mismo con igual producto, tienda, precio y enlace, como en la app antigua (la web nueva usa otra regla al migrar). *Base:* P1. *Riesgo:* dos filas de la misma oferta con precios distintos.
- **suposición tomada** — Dos productos propios con el mismo nombre en una expansión son el mismo. *Base:* la app antigua los identificaba por nombre. *Riesgo:* se funden dos productos distintos homónimos.
- **suposición tomada** — En juegos y expansiones propios que ya existen gana el archivo (la app antigua no tocaba el juego). *Base:* regla de P1 para ediciones. *Riesgo:* se pierde un nombre o icono local.
- **suposición tomada** — Calendario, noticias y juegos ocultos se suman (la app antigua no los exportaba). *Base:* regla de P1. *Riesgo:* reaparecen entradas borradas.
- **decisión diferida** — Exportar un juego suelto.

## Desviaciones

Registradas al aprobar la spec (2026-12-13): ADR-060 y los cambios de:

- `product/documentacion.md`, RF-093: dice «reemplazar los datos correspondientes»; pasa a «combinar, reemplazando ajustes y ediciones».
- `product/app-actual.md`: F19 («reemplaza catálogo y datos») y el caso límite «Importar un export que reemplaza el catálogo».

## Clarifications

- 2026-12-13 — P1 ¿reemplazar o combinar? → combinar como la app antigua; ajustes y ediciones se reemplazan por los del archivo; sin elección por importación. Decidido por el usuario.
- 2026-12-13 — P2 ¿archivos antiguos? → sí, expansión, juego o todo; lo que no case se descarta y se informa.
- 2026-12-13 — P3 ¿qué es «todo»? → todos los datos del usuario; sin idioma ni filtros.
- 2026-12-13 — P4 ¿descargar datos antiguos? → sí, visible solo si quedan.
- 2026-12-13 — P6 (en `plan`) ¿reglas de validación frente a datos antiguos ya guardados? → opción A: tipos, rangos, ids, enlaces e imágenes; la longitud de los textos solo la limita el tamaño del archivo. Decidido por el usuario.
- 2026-12-13 — P5 ¿productos propios locales que no están en el archivo? → se conservan (se suman). Decidido por el usuario. `clarify` cerrado; spec aprobada por el usuario.
- 2026-12-13 — P7 (en `implement`, T001) ¿valores raros de datos migrados? → se aceptan; se siguen comprobando tipos, ids, enlaces e imágenes. Decidido por el usuario.
- 2026-12-13 — P8 (en `implement`, T001) ¿resto de valores no válidos que pueden venir de datos migrados? → aceptar lo inofensivo (fechas, números, prioridades, historial, nombres); enlaces, imágenes e ids siguen estrictos. Decidido por el usuario.
- 2026-12-13 — P9 (revisión de T001) ¿enlaces que el formulario guarda pero no se pueden leer, como `https://`? → se aceptan como en el formulario (empiezan por `http://` o `https://`); `javascript:` y `data:` siguen rechazados. Decidido por el usuario.
- 2026-12-13 — P10 (revisión de T003) ¿foto subida local frente a un enlace del archivo? → se queda la foto subida. Decidido por el usuario.
- 2026-12-13 — P11 ¿avisar al reemplazar observaciones, foto o prioridad? → sí, esa expansión figura en el resumen como reemplazada. Decidido por el usuario.

## Límites conocidos

- Si otra pestaña tiene un guardado fallido pendiente, no se refresca tras importar o restablecer y su siguiente guardado puede pisar esos datos (revisión de T005).

## Revisions

- 2026-12-13 — Primer borrador.
- 2026-12-13 — Respuestas P1-P4; combinar definido por tipo de dato.
- 2026-12-13 — P5 respondida; spec aprobada. ADR-060 registrada y RF-093, F19 y el caso límite cambiados.
