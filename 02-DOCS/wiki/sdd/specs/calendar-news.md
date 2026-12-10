---
type: spec
title: Spec — Calendario y noticias
description: Calendario mensual de lanzamientos y lista de webs de noticias, con las entradas del catálogo y las propias, que se pueden añadir, quitar, ocultar y restaurar.
tags: [sdd, spec]
timestamp: 2026-12-10T18:00:00Z
topic: sdd
slug: calendar-news
branch: feature/calendar-news
status: approved
---

# Spec — Calendario y noticias

> Slug: `calendar-news` · Status: aprobada por el usuario (2026-12-10) · Created: 2026-12-10 · Decisión: [ADR-051](../decisions.md)
> Inherits: [constitution](../constitution.md) · Cubre RF-060 a RF-063 y RF-070 a RF-072 · F17 y F18 de [App actual](../../product/app-actual.md)

## Problem & why

Quien sigue un juego de cartas quiere saber qué sale y cuándo, y dónde leer las novedades. La app antigua tiene un calendario mensual de lanzamientos y una lista de webs de noticias, con añadidos propios. La app nueva no enseña ninguna de las dos cosas, aunque ya carga las fechas y las webs del catálogo y ya conserva lo que el usuario añadió u ocultó en la app antigua.

## Cost of not building it

Se pierde paridad en dos funciones (F17, F18) y no hay corte a `main` sin ella (constitución art. 9.5). Quien migra tiene entradas y webs propias guardadas que no puede ver.

## The cheapest alternative

Una lista de fechas ordenada, sin vista de mes, y las webs como enlaces fijos. No cumple RF-060 ni RF-071, y deja invisibles o inmanejables los datos propios ya migrados.

## Goals

- Ver en un mes qué sale cada día.
- Apuntar fechas propias y guardar webs propias.
- Quitar de la vista lo del catálogo que no interesa, y poder recuperarlo.
- Abrir una web de noticias sin perder la app.

## Non-goals / out of scope

- Editar una entrada o una web ya añadida: se quita y se vuelve a añadir.
- Mostrar noticias dentro de la app, leer feeds o titulares, o comprobar que una web responde.
- Avisos, recordatorios, notificaciones o exportar a un calendario externo.
- Vistas de semana, año o agenda; buscar, filtrar por juego o expansión.
- Enlazar una entrada con su producto o su expansión.
- Elegir qué webs o entradas van primero.
- Exportar, importar o restablecer estos datos (`import-export`).
- Funcionamiento sin conexión (`pwa-release`) y botón «Café».
- Cambiar los archivos de datos del catálogo o traducir sus títulos y nombres.
- Contenido SEO nuevo o páginas indexables.
- Dependencias nuevas.

## Users & context

El de `catalog`: quien sigue un juego de cartas, casi siempre desde el móvil. Entra a ver qué sale pronto o a mirar novedades antes de comprar.

## What the user can do

Sin cuenta, en cualquier momento, desde dos enlaces de la cabecera: «Calendario» y «Noticias».

En el calendario:

- Ver el mes actual con hoy señalado, ir al mes anterior o siguiente y volver a hoy.
- Elegir un día y ver sus entradas.
- Añadir una entrada propia con fecha, título y color.
- Quitar una entrada propia.
- Ocultar una entrada del catálogo y restaurar las ocultas.

En noticias:

- Ver las webs del catálogo y las propias.
- Abrir una web en una pestaña nueva.
- Añadir una web propia con enlace y nombre opcional.
- Quitar una web propia.
- Ocultar una web del catálogo y restaurar las ocultas.

Nadie puede borrar ni cambiar el catálogo: solo ocultarlo en su navegador.

## What result they get

Referencia aprobada con esta spec. Es un boceto de contenido y orden, no de estilo; el estilo es el de las pantallas ya existentes.

```text
Calendario
[<]  noviembre de 2026  [>]  [Hoy]
 L   M   X   J   V   S   D
                             1
 2   3   4   5   6*  7   8      * = punto(s) de color
 ...
Noviembre
 6 nov  • Dominio Delta · ETB 9 sobres     Catálogo   [Ocultar]
 9 nov  • Recoger reserva                  Tuya       [Quitar]
[Restaurar entradas ocultas (2)]
Añadir entrada: Fecha [____]  Título [________]  Color [■]  [Añadir]

Noticias
 Pokeguardian (se abre en una pestaña nueva)   Catálogo   [Ocultar]
 Mi tienda (se abre en una pestaña nueva)      Tuya       [Quitar]
[Restaurar webs ocultas (1)]
Añadir web: Enlace [https://___]  Nombre (opcional) [____]  [Añadir]
```

## What it must respect

- Lo añadido y lo ocultado en la app antigua aparece igual en la nueva, sin pérdida (art. 5.3).
- Los datos propios se guardan solo en este navegador. La pantalla lo dice.
- Quitar algo propio pide confirmación (arts. 5.2 y 6.6). Ocultar algo del catálogo también, como en la app antigua.
- Solo enlaces `http` o `https` (art. 5.6). Las páginas abiertas no pueden controlar la app ni reciben desde dónde se abrieron.
- El color nunca es la única señal: cada entrada tiene título y origen en texto, y cada día con entradas lo dice en su nombre accesible (art. 6.3).
- Todo el calendario se usa con teclado y lector de pantalla, de móvil a escritorio (art. 6).
- Textos de la interfaz, nombres de mes y días y fechas en español e inglés. Títulos y nombres del catálogo y del usuario se muestran como están.
- `/calendar` y `/news` son privadas: `noindex`, y el HTML inicial no contiene datos del usuario ([SEO/GEO](../../product/seo-geo.md) §3.2, art. 5.8).
- Los avisos que ya existen siguen valiendo: carga, catálogo incompleto con reintento y fallo al guardar (art. 5.7).

## How it proves it

- Pruebas unitarias de la lógica de datos: mezcla de catálogo y propios, ocultar, restaurar, validación de enlace y fecha, rejilla del mes.
- Un recorrido e2e por calendario y otro por noticias, con comprobación de accesibilidad, en español y con cambio a inglés.
- La salida de `npm run check` queda en el informe de verificación.

## Behaviour

- Main path, calendario: se abre en el mes actual. Los días con entradas llevan un punto por color distinto. Debajo se listan las entradas del mes visible por fecha; al elegir un día, solo las de ese día, con una acción para volver al mes (P2, respondida). Tras añadir una entrada se muestra su mes y aparece en la lista.
- Fuentes del calendario: las fechas del archivo de calendario del catálogo y las que el usuario añade (P1, respondida). Las expansiones y productos con fecha, del catálogo o propios, no aparecen.
- Main path, noticias: primero las webs del catálogo, en su orden, y después las propias, en el orden en que se añadieron.
- Edge cases:
  - Mes o día sin entradas: lo dice con texto.
  - Lista de webs vacía: lo dice y el alta sigue disponible.
  - Varias entradas el mismo día: se ven todas en la lista.
  - Web sin nombre: se usa el dominio del enlace, sin `www.`.
  - Restaurar devuelve todas las ocultas a la vez y solo aparece si hay alguna.
  - Una entrada del catálogo que cambia de fecha o título cuenta como nueva y vuelve a verse.
- Error paths:
  - Entrada sin fecha válida o sin título: error junto al campo y no se añade.
  - Enlace vacío, mal escrito o que no es `http`/`https`: error y no se añade.
  - Enlace que ya está en la lista visible: se avisa y no se duplica.
  - Si el calendario o las webs del catálogo no cargan: aviso con reintento, y lo propio se sigue viendo.
  - Si no se puede guardar: se informa y la app sigue.

## Acceptance criteria

- AC1: Dado cualquier pantalla, cuando el usuario toca «Calendario» o «Noticias» en la cabecera, llega a esa página y el enlace queda señalado como actual.
- AC2: Cuando abre el calendario, ve el mes actual, con hoy señalado y la semana empezando en lunes.
- AC3: Anterior, siguiente y «Hoy» cambian el mes, también entre años.
- AC4: Un día con entradas del catálogo o propias se distingue a la vista y por su nombre accesible.
- AC5: Cuando elige un día, ve solo sus entradas y puede volver a las del mes.
- AC6: Cada entrada indica con texto si es del catálogo o del usuario.
- AC7: Dado una fecha y un título válidos, cuando añade, la entrada aparece en su día y sigue tras recargar.
- AC8: Sin fecha o sin título, no se añade y se ve el error.
- AC9: Quitar una entrada propia pide confirmación; al cancelar sigue, al aceptar desaparece y no vuelve tras recargar.
- AC10: Ocultar una entrada del catálogo pide confirmación, la quita de la vista y sigue oculta tras recargar; «Restaurar» la devuelve.
- AC11: Noticias muestra las webs del catálogo y las propias, distinguidas con texto.
- AC12: Al abrir una web, se abre en una pestaña nueva sin acceso a la app y sin enviar el origen; el nombre accesible avisa de la pestaña nueva.
- AC13: Dado un enlace `http`/`https`, al añadirlo aparece y sigue tras recargar; sin nombre, muestra el dominio.
- AC14: Un enlace no válido o repetido no se añade y se explica por qué.
- AC15: Quitar, ocultar y restaurar webs se comportan como en AC9 y AC10.
- AC16: Dado datos de calendario y noticias de la app antigua, tras migrar se ven las entradas y webs propias, y lo oculto sigue oculto.
- AC17: Al cambiar de idioma, cambian textos, nombres de mes y días y formato de fecha, sin recargar.
- AC18: Si no cargan las fechas o las webs del catálogo, lo propio sigue visible y se ofrece reintentar.
- AC19: `/calendar` y `/news` llevan `noindex`.
- AC20: Ambas páginas se completan solo con teclado y pasan la comprobación de accesibilidad.

## Points to clarify

- **respondida (2026-12-10)** — P1. ¿De dónde salen las fechas del calendario? Respuesta: (a) el archivo de calendario del catálogo y lo añadido a mano, como la app antigua. Las expansiones y productos propios con fecha no aparecen.
- **respondida (2026-12-10)** — P2. ¿Qué se lista bajo la rejilla? Respuesta: (a) las entradas del mes visible y, al elegir un día, solo las de ese día.
- **suposición tomada** — Son dos páginas, `/calendar` y `/news`, con enlace en la cabecera, y no una ventana ni un desplegable. *Base:* [SEO/GEO](../../product/seo-geo.md) §3.2 y las vistas de marcas. *Riesgo:* cambia la navegación.
- **suposición tomada** — La entrada propia conserva color elegible, azul por defecto. *Base:* paridad y datos ya guardados. *Riesgo:* sobra un campo.
- **suposición tomada** — Ocultar pide confirmación y la restauración es de todas a la vez. *Base:* app antigua. *Riesgo:* un toque de más, o falta restaurar una sola.
- **suposición tomada** — La semana empieza en lunes en los dos idiomas. *Base:* app antigua y público en España. *Riesgo:* quien use inglés puede esperar domingo.
- **suposición tomada** — Título de entrada y nombre de web tienen la misma longitud máxima que un nombre de producto. *Base:* formularios existentes. *Riesgo:* ninguno apreciable; los datos migrados más largos se muestran enteros.
- **suposición tomada** — Se puede navegar a cualquier mes y añadir fechas pasadas. *Base:* app antigua. *Riesgo:* ninguno apreciable.
- **decisión diferida** — Exportar, importar y borrar estos datos: `import-export`.
- **decisión diferida** — Consulta sin conexión: `pwa-release`.

## Clarifications

- 2026-12-10 — Pasada de huecos sobre la spec contra constitución, RF-060 a RF-072, `seo-geo.md` §3.2 y la app antigua. Quedan dos preguntas que cambian lo que se construye (P1 y P2); el resto son suposiciones.
- 2026-12-10 — El usuario responde P1 (a) y P2 (a) y aprueba la spec. Registrado en ADR-051.
