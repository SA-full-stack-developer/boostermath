---
type: spec
title: Spec — Tema oscuro por defecto
description: La web se ve en oscuro por defecto, con opción de volver al claro, sin perder legibilidad ni significado.
tags: [sdd, spec]
timestamp: 2026-12-16T00:00:00Z
topic: sdd
slug: dark-theme
branch: feature/dark-theme
status: approved
---

# Spec — Tema oscuro por defecto

> Slug: `dark-theme` · Status: aprobada en piloto automático (2026-12-16; P1-P3 respondidas) · Created: 2026-12-16 · Plan: [dark-theme](../plans/dark-theme.md)
> Inherits: [constitution](../constitution.md) · Cierra: «Tema oscuro por defecto» de la sección 1.14 bis del [TO-DO](../todo.md)

## Problem & why

La web solo existe en claro. La web antigua se veía en oscuro a quien tenía el sistema en oscuro, así que la migración pierde ese comportamiento. El usuario ha pedido que el oscuro sea el tema por defecto.

## Cost of not building it

Quien usa la web en poca luz o con el sistema en oscuro ve una pantalla blanca. Quien venía de la web antigua en oscuro nota un paso atrás. Ninguna función deja de funcionar: el coste es de comodidad y de aspecto.

## The cheapest alternative

Cambiar los colores actuales por unos oscuros, sin opción de elegir. Cubre «oscuro por defecto» con poco trabajo. No sirve a quien lee mejor en claro (se descartó: el usuario quiere el botón).

## Goals

- Quien entra por primera vez ve la web en oscuro.
- Quien prefiere claro lo elige y no tiene que repetirlo.
- Todo se lee igual de bien que hoy, en los dos temas.

## Non-goals / out of scope

- Revisión general del aspecto: tipografías, espacios, disposición (`visual-review`).
- Cambios en los colores del tema claro.
- Más temas, colores a elegir o tema de alto contraste.
- Temas distintos por juego.
- Horario automático.
- Cambios en las fotos, logos e imágenes del catálogo, o en la imagen que sale al compartir un enlace.
- Incluir la elección de tema en exportar, importar o restablecer datos.
- Color de la app instalada e iconos (`pwa-release`).

## Users & context

Cualquier visitante, sin cuenta, en móvil o en ordenador. Compara precios, a veces en una tienda o de noche.

## What the user can do

Cualquier visitante puede, desde cualquier página, cambiar entre tema oscuro y tema claro. No necesita haber hecho nada antes.

## What result they get

La web entera cambia al momento, sin recargar y sin perder lo que estaba haciendo. La próxima visita en ese navegador abre con el tema elegido.

Referencia visual del tema oscuro: los grises neutros de la web antigua (elegidos por el usuario).

| Token de color | Papel | Oscuro | Origen |
| --- | --- | --- | --- |
| `--color-background` | Fondo | `#141413` | web antigua |
| `--color-surface` | Tarjetas y botones | `#1e1e1c` | web antigua |
| `--color-text` | Texto | `#f0f0ea` | web antigua |
| `--color-muted` | Texto secundario | `#9a9a92` | web antigua |
| `--color-border` | Separador decorativo | `#33332f` | web antigua |
| `--color-control` | Borde de control | `#6e6e68` | nuevo (contraste) |
| `--color-link` | Enlace | `#8ab4f8` | nuevo (contraste) |
| `--color-focus` | Foco | `#8ab4f8` | nuevo (contraste) |
| `--color-ok` / `--color-ok-soft` | Verde | `#4cc982` / `#12301f` | web antigua |
| `--color-wa` / `--color-wa-soft` | Ámbar | `#f0b04a` / `#33260c` | web antigua |
| `--color-ko` / `--color-ko-soft` | Rojo | `#ff7b7b` / `#3a1616` | web antigua |

Contraste calculado (WCAG AA pide 4,5:1 en texto y 3:1 en bordes de control):

| Qué | Sobre fondo | Sobre superficie |
| --- | --- | --- |
| Texto | 16,1 | 14,6 |
| Texto secundario | 6,5 | 5,9 |
| Enlace y foco | 8,8 | 7,9 |
| Veredicto verde / ámbar / rojo | 8,8 / 9,7 / 7,4 | 7,9 / 8,8 / 6,7 |
| Borde de control | 3,6 | 3,3 |

Sobre los fondos de veredicto (verde, ámbar, rojo): texto 12,5 o más; texto secundario 5,0 o más; cada color de veredicto sobre su fondo 5,7 o más.

## What it must respect

- El veredicto lleva texto además de color (RF-014, constitución art. 7.3).
- Contraste suficiente y foco visible (RF-134).
- Todo se usa con teclado (RF-133) y en español e inglés (RF-130).
- Las páginas públicas se siguen publicando con su contenido, en una sola URL (ADR-029). El tema no cambia lo que lee un buscador.
- Las páginas «Privacidad» y «Cookies y almacenamiento local» siguen diciendo la verdad sobre lo que se guarda en el navegador.
- El idioma, los filtros, las marcas y los datos guardados no cambian.

## How it proves it

- Una comprobación en navegador por cada criterio de aceptación de comportamiento.
- La comprobación automática de accesibilidad, contraste incluido, pasa en los dos temas.
- Capturas en oscuro y en claro de portada, expansión con los tres veredictos, un formulario abierto, el panel de herramientas y una página de texto. Quedan en el registro de verificación para que el usuario las mire.

## Behaviour

- Camino principal: primera visita, la web se ve en oscuro. El usuario pulsa el control de tema, pasa a claro. Al volver sigue en claro.
- El control dice qué hace o qué tema está puesto, con texto accesible en los dos idiomas.
- Al abrir o recargar cualquier página no se ve un destello del otro tema.
- Las partes que dibuja el navegador (desplegables, selector de fecha, barras de desplazamiento) siguen al tema.
- Si el navegador no permite guardar, el cambio se aplica en la visita actual y se avisa, como ocurre hoy con el idioma.
- Si el valor guardado no es válido, se usa el oscuro.
- Sin JavaScript, las páginas publicadas se ven en oscuro.

## Acceptance criteria

- Given un navegador sin elección guardada, When abre cualquier página, Then se ve en oscuro, también si el sistema está en claro.
- Given el tema oscuro, When el usuario activa el control de tema, Then toda la página pasa a claro sin recargar y lo escrito en un formulario abierto se conserva.
- Given una elección guardada de tema claro, When recarga o abre otra página, Then se ve en claro desde el primer momento, sin destello oscuro.
- Given el tema oscuro por defecto, When carga una página publicada, Then no se ve ningún destello claro.
- Given cualquiera de los dos temas, When se pasa la comprobación de accesibilidad en las pantallas de «How it proves it», Then no hay fallos de contraste.
- Given cualquiera de los dos temas, When se calcula un precio, Then el veredicto se distingue por texto y color.
- Given el idioma inglés, When se mira el control de tema, Then su nombre está en inglés.
- Given el teclado, When se llega al control y se pulsa, Then el tema cambia y el foco sigue visible en él.
- Given un navegador que no permite guardar, When se cambia de tema, Then el cambio se ve y aparece un aviso.
- Given la elección de tema guardada, When se lee la página «Cookies y almacenamiento local», Then la elección figura entre lo que se guarda.
- Given el tema claro, When se compara con la web actual, Then los colores son los mismos.

## Points to clarify

- **suposición tomada** — En la cabecera, el control va junto al idioma. *Base:* es la otra preferencia global. *Riesgo:* cambia la posición, no el comportamiento.
- **suposición tomada** — La elección se guarda solo en este navegador y no se exporta. *Base:* igual que el idioma (spec `import-export`). *Riesgo:* cambiaría exportar e importar.
- **suposición tomada** — Si no se puede guardar, se avisa como con el idioma. *Base:* RF-097. *Riesgo:* ninguno relevante.
- **suposición tomada** — Al imprimir no se promete nada nuevo. *Base:* ningún requisito pide impresión.
- **suposición tomada** — Enlace, foco y borde de control no salen de la web antigua: usan los valores de la tabla. *Base:* su azul de enlace (`#2f6fdd`) da 3,9:1 sobre el fondo oscuro y no cumple AA; su borde (`#33332f`) da 1,5:1 y no sirve como borde de control. *Riesgo:* cambian dos colores, no el comportamiento.

## Clarifications

- 2026-12-16 — P1 ¿se puede elegir tema? → botón oscuro/claro en la cabecera, se recuerda.
- 2026-12-16 — P2 ¿y con el sistema en claro? → oscuro igualmente en la primera visita.
- 2026-12-16 — P3 ¿qué colores? → grises neutros de la web antigua, no azulados.
- 2026-12-16 — P4 ¿qué forma tiene el control? → un único botón conmutador «Tema oscuro», pulsado o sin pulsar (`aria-pressed`).
