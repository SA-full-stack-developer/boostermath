---
type: spec
title: Spec — Revisión visual
description: La web pasa a tener la identidad del logo (verde, letra, iconos, llama) y se rediseña en cinco trozos, cada uno aprobado e integrado antes del siguiente.
tags: [sdd, spec]
timestamp: 2026-12-16T00:00:00Z
topic: sdd
slug: visual-review
branch: feature/visual-review
status: approved
---

# Spec — Revisión visual

> Slug: `visual-review` · Status: aprobada por el usuario (2026-12-16, modo manual) · Created: 2026-12-16 · Boceto: [tres direcciones](visual-review-boceto/index.html)
> Inherits: [constitution](../constitution.md) · Cierra: «visual-review» del [TO-DO](../todo.md)

## Problem & why

La web funciona, pero no gusta verla. Es gris, no usa el verde del logo, casi no tiene iconos y podría ser cualquier web. En el móvil la cabecera ocupa cinco filas y empuja el contenido hacia abajo. Quien la usa (sobre todo su autor) la quiere juvenil, con color y personalidad, y ante todo usable.

## Cost of not building it

No falla ningún cálculo. La web se queda sin identidad, se parece a cualquier plantilla y en el móvil obliga a bajar antes de ver el primer producto.

## The cheapest alternative

Poner el verde del logo en enlaces y botones y no tocar nada más. Quita parte del gris. No arregla la cabecera, no da personalidad y confunde la marca con el veredicto «Compra».

## Goals

- La web se reconoce como BoosterMath por su color, su letra, sus iconos y la llama del logo.
- El veredicto se distingue de la marca de un vistazo.
- Se sigue usando igual o mejor, en móvil y en ordenador.

## Los cinco trozos

Cada trozo se define, se aprueba, se implementa y se integra antes de empezar el siguiente.

| Trozo | Qué cambia | Criterios |
| --- | --- | --- |
| 1. Identidad | Color, letra, iconos, botones y campos, forma del veredicto y papel de la llama, en toda la web | En esta spec |
| 2. Cabecera y pie | Menú y preferencias, sobre todo en móvil | [Spec del trozo 2](visual-review-header.md) |
| 3. Producto y veredicto | Disposición de la ficha y de la lista de productos | [Spec del trozo 3](visual-review-product.md) |
| 4. Portada y estados vacíos | Primera impresión, pantallas sin datos | [Spec del trozo 4](visual-review-home.md) |
| 5a. Formularios y herramientas | Formularios en secciones con barra fija, vista previa de la carta en producto, herramientas en tarjetas | [Spec del trozo 5a](visual-review-forms.md) |
| 5b. Calendario y noticias | Formularios en ventana, calendario con insignias y lista plegada, noticias en filas | [Spec del trozo 5b](visual-review-lists.md) |
| 5c. Datos y páginas de texto | Datos con zona delicada, ancho de línea en páginas de texto, índice en preguntas y glosario | [Spec del trozo 5c](visual-review-text.md) |

## Non-goals / out of scope

- Imágenes generadas con IA, ilustraciones de relleno o fotos de banco.
- Cambiar cómo se calcula el precio o el veredicto.
- Funciones, datos o rutas nuevas.
- Cambiar textos, salvo los nombres accesibles que pidan los iconos.
- Más temas o colores a elegir.
- Rediseñar el logo.
- Icono de la app instalada (`pwa-release`) y la imagen que sale al compartir un enlace.
- En el trozo 1: reorganizar la cabecera, el pie, las fichas o la portada.

## Users & context

El autor, sobre todo, y cualquier visitante. Comparan precios en el móvil, a veces en una tienda, y en el ordenador.

## What the user can do

Cualquier visitante hace lo mismo que hoy, en toda la web, con la identidad nueva, en oscuro o en claro. No necesita nada previo.

## What result they get

Referencia visual: la dirección **A · Sobre** del [boceto](visual-review-boceto/index.html), elegida por el usuario el 2026-12-16, con fondo teñido de verde y una letra libre para los títulos, servida desde la propia web (tipo Barlow Condensed). B y C quedan descartadas.

Del boceto, en el trozo 1 cuentan: colores, tipo de letra, forma de botones y campos, iconos, forma del veredicto y papel de la llama. La cabecera y la disposición de la ficha son orientativas.

| Dirección | Idea | Letra | Llama |
| --- | --- | --- | --- |
| A · Sobre | El sobre del logo: verde profundo, borde termosellado, veredicto como sello cortado | Alta y estrecha | Marca de agua |
| B · Llama | Verde lima, formas redondas, veredicto en franja con círculo | Redondeada | Mascota que resume la lista |
| C · Marcador | Cabecera verde maciza, lista densa, marcador de veredicto y €/sobre | Sobria y gruesa | Solo en el logo |

Si la dirección elegida cambia la forma de la ficha (el borde de sobre en A, la tarjeta redonda en B), eso llega en el trozo 3.

## What it must respect

- El veredicto lleva texto, icono y forma además de color; el color nunca es la única señal (constitución art. 6.3, RF-014).
- El veredicto y el precio por sobre se ven sin abrir detalles (art. 6.7).
- Oscuro por defecto y claro a elegir, sin destello al cargar (`dark-theme`, ADR-063).
- Contraste AA, foco visible y todo con teclado (art. 6).
- Español e inglés (art. 6.1).
- Sin dependencias nuevas. Los iconos se copian como dibujos sueltos de una colección libre (tipo Lucide), solo los usados, con su licencia anotada.
- La letra de los títulos es libre y se sirve desde la propia web, con su licencia anotada (aprobada el 2026-12-16).
- Componentes propios y colores como valores compartidos (art. 3.3, ADR-034).
- Core Web Vitals en verde (art. 12.11). Las páginas públicas conservan su contenido (ADR-029).
- Esta spec cambia a propósito dos puntos de `dark-theme`: los grises elegidos para el oscuro y «el claro conserva los colores de hoy».

## How it proves it

- Una comprobación en navegador por criterio de comportamiento.
- La comprobación automática de accesibilidad pasa en los dos temas.
- Capturas a 360 px y en ordenador, en oscuro y claro, de portada, expansión con los tres veredictos, formulario abierto, herramientas y una página de texto.
- El usuario mira las capturas junto al boceto y dice si vale. Ningún agente lo da por bueno en su lugar.

## Behaviour

- Camino principal: el usuario abre cualquier página y la ve con los colores, la letra, los botones y los iconos de la dirección elegida.
- Un icono nunca sustituye a un texto que hoy se lee. Si un botón queda solo con icono, tiene nombre accesible y es de uso universal (cerrar, menú, buscar).
- Las marcas puestas (Favorito, Wishlist, Obtenido) se distinguen de las no puestas por relleno y estado, no solo por color.
- Las acciones destructivas no usan el verde de marca.
- Sin precio no hay veredicto ni su icono, como hoy.
- Si la letra propia no carga, se lee con la del sistema.
- Las fotos, logos y emojis que pone el usuario en sus juegos se ven como hoy.

## Acceptance criteria

Solo del trozo 1.

- Given cualquier página en oscuro o en claro, When se mira, Then fondo, botones, enlaces y campos usan la paleta de la dirección elegida y no queda el azul de enlace actual.
- Given los dos temas, When se pasa la comprobación de accesibilidad en las pantallas de «How it proves it», Then no hay fallos de contraste en texto (4,5:1) ni en bordes de control y foco (3:1).
- Given un producto con precio, When se ve su veredicto, Then lleva la palabra, un icono propio de ese veredicto y la forma de la dirección elegida.
- Given los tres veredictos vistos en escala de grises, When se comparan, Then se distinguen entre sí.
- Given un botón principal de marca y un «Compra» en la misma pantalla, When se miran en escala de grises, Then el veredicto se reconoce por su icono y su forma.
- Given los botones Favorito, Wishlist y Obtenido, When se ven, Then cada uno lleva icono y texto, y el estado puesto se distingue sin depender del color.
- Given cualquier control con icono, When se recorre con lector de pantalla, Then tiene nombre en el idioma activo y el dibujo no se anuncia aparte.
- Given la web cargada, When se miran las peticiones, Then no se pide ninguna letra, icono ni imagen a otro dominio.
- Given 360 px de ancho, When se abre cualquiera de las pantallas de «How it proves it», Then no hay desplazamiento horizontal ni texto cortado.
- Given un control táctil, When se mide en móvil, Then tiene al menos 44 px de alto.
- Given la llama, When se mira la web, Then aparece solo donde dice la dirección elegida y nunca como señal del veredicto.
- Given el proyecto, When se compara antes y después, Then no hay dependencias nuevas.

## Points to clarify

- **resuelto (2026-12-16)** — Dirección A · Sobre.
- **resuelto (2026-12-16)** — Letra libre propia para los títulos: aprobada.
- **decisión diferida** — Logo en vectorial o más grande: se avanza con el actual (395 × 512), usado solo en tamaños pequeños. El usuario mirará si consigue uno mejor.
- **resuelto (2026-12-16)** — Fondo teñido de verde.
- **suposición tomada** — Ámbar y rojo del veredicto se mantienen, y «Compra» sigue en verde. *Base:* ya se entienden y cumplen contraste. *Riesgo:* si aún se confunde con la marca, «Compra» necesita otro tono.
- **suposición tomada** — El trozo 1 llega a toda la web, incluidas las páginas que se rediseñan después. *Base:* una web a dos colores se ve rota. *Riesgo:* más capturas que revisar.
- **suposición tomada** — Las fotos de producto son las que ya tiene el catálogo. *Base:* no usar imágenes nuevas. *Riesgo:* los productos sin foto siguen con un hueco hasta el trozo 4.
- **decisión diferida** — Disposición de cabecera, ficha y portada: trozos 2 a 4.
