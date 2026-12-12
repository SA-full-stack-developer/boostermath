---
type: spec
title: Spec — Herramientas
description: Calculadora libre de precio por sobre y conversor de CNY, JPY, KRW, TWD y HKD a euros, en una herramienta disponible en todas las páginas, con un único juego de tipos de cambio editables y guardados.
tags: [sdd, spec]
timestamp: 2026-12-12T00:00:00Z
topic: sdd
slug: tools
branch: feature/tools
status: approved
---

# Spec — Herramientas

> Slug: `tools` · Status: aprobada (2026-12-12) · Created: 2026-12-12 · Decisiones: ADR-057, ADR-058
> Inherits: [constitution](../constitution.md) · Cubre RF-080 a RF-083 · F15 y F16 de [App actual](../../product/app-actual.md)

## Problem & why

Quien ve un precio de algo que no está en el catálogo no puede saber su precio por sobre. Quien mira una tienda asiática ve el precio en otra moneda y no sabe cuántos euros son. La app antigua tiene una calculadora libre y tipos de cambio editables. La app nueva no enseña ninguna de las dos cosas. Ya usa los tipos de cambio para pasar a euros el PVP, pero el usuario no los puede ver ni corregir, aunque conserva los que editó en la app antigua.

## Cost of not building it

Se pierde paridad en F15 y F16 y no hay corte a `main` sin ella (constitución art. 9.5). Los tipos de cambio se quedan fijos y envejecen: el PVP en euros de los productos en otra moneda se desvía sin que se pueda corregir.

## The cheapest alternative

Dividir a mano el precio entre los sobres y usar un conversor web. No aplica los umbrales ni arregla los tipos con los que la app calcula el PVP.

## Goals

- Saber el precio por sobre y el veredicto de cualquier precio y número de sobres, sin buscar un producto.
- Saber cuántos euros es un importe en CNY, JPY, KRW, TWD o HKD.
- Ver y corregir los tipos de cambio una sola vez para toda la app, y que se recuerden.
- Usar la herramienta desde cualquier página sin salir de ella.

## Non-goals / out of scope

- Una página propia `/calculadora` u otra ruta de herramientas, y un bloque propio en la ficha de expansión.
- Tipos de cambio distintos por expansión.
- Descargar tipos de cambio o actualizarlos solos.
- Otras monedas, o convertir de euros a otra moneda.
- Descontar extras o comparar con un PVP en la calculadora libre.
- Guardar lo escrito en la calculadora o en el conversor, o llevar un historial.
- Un botón para volver a los tipos del catálogo.
- Cambiar los umbrales Ideal y Máximo: ya se cambian en la ficha de la expansión.
- Escribir precios de tienda o hallazgos en otra moneda. El PVP en otra moneda ya se edita en el formulario de producto.
- Exportar, importar o restablecer (`import-export`), y sin conexión (`pwa-release`).
- Contenido SEO, metadatos, datos estructurados, sitemap, `robots.txt` y artículos (`seo-geo-base`).
- Cambiar los archivos del catálogo.
- Dependencias nuevas.

## Users & context

El de `catalog`: quien está ante un precio, en una tienda o en una web, casi siempre con el móvil. Puede ser su primera visita o traer datos de la app antigua.

## What the user can do

Sin cuenta, desde cualquier página, con un panel que se abre sobre la página desde el botón «Herramientas» de la cabecera. El panel es parte del marco de la app, como el menú, y está montado una sola vez (P5):

- Abrirla y cerrarla sin salir de la página.
- Elegir la expansión cuyos umbrales Ideal y Máximo dan el veredicto.
- Escribir un número de sobres y un precio en euros.
- Escribir un importe, elegir su moneda y ver los euros.
- Ver los cinco tipos de cambio y la nota sobre su fuente.
- Cambiar un tipo de cambio. Vale para toda la app.

## What result they get

Referencia aprobada. Es un boceto de contenido y orden, no de estilo; el estilo es el de las pantallas ya existentes. Los números son de ejemplo, con Ideal 6 y Máximo 7,50. Se abre con el botón «Herramientas» de la cabecera (P5).

```text
BoosterMath   [juegos]   [enlaces]   [Herramientas]   [idioma]
                        +---------------------------------------------+
                        | Herramientas                            [x] |
                        | Precio por sobre                            |
                        |   Expansión [Dominio Delta v]               |
                        |   Ideal 6,00 €  ·  Máximo 7,50 €            |
                        |   Sobres [9]   Precio € [54,00]             |
                        |   -> 6,00 €/sobre · Compra                  |
                        | Conversor a euros                           |
                        |   Importe [68]  Moneda [CNY v]  -> 9,04 €   |
                        | Tipos de cambio (unidades por 1 euro)       |
                        |   CNY [7,524]    JPY [177,58]               |
                        |   KRW [1499,01]  TWD [36,8]  HKD [8,8316]   |
                        |   Valores orientativos y su fuente.         |
                        |   Valen para toda la app. Se guardan en     |
                        |   este navegador.                           |
                        +---------------------------------------------+
```

## What it must respect

- El cálculo y el veredicto son los de [price-rule](price-rule.md): Compra, Aceptable y Caro, con texto además de color (art. 6.3).
- Los tipos que el usuario editó, en la app antigua o en la nueva, no se pierden sin más (art. 5.3). Si hay varios editados para una moneda, queda el de la expansión de lanzamiento más reciente (P6). Un valor igual a una referencia ya publicada es una copia, no una edición.
- Cambiar un tipo actualiza el PVP en euros y lo que depende de él en todas las expansiones: fichas, filtros, orden y vistas de marcas.
- La herramienta está una sola vez en la app y no se reinicia al cambiar de página.
- El contenido y los avisos de cada página siguen igual con la herramienta cerrada.
- Coma decimal y punto de miles en ambos idiomas (ADR-031).
- Textos en español e inglés.
- El HTML inicial de las páginas no contiene datos del usuario (art. 5.8).
- Teclado, lector de pantalla y de móvil a escritorio (art. 6). El resultado se anuncia al cambiar.
- Los avisos que ya existen siguen valiendo: carga, catálogo incompleto con reintento y fallo al guardar (art. 5.7).

## How it proves it

- Pruebas unitarias de la lógica: cálculo libre, conversión, validación de importes y tipos, guardado del juego único y unión de los tipos antiguos.
- Un recorrido e2e: abrir desde dos páginas distintas, calcular, convertir, cambiar un tipo, recargar y ver el PVP actualizado en dos expansiones, con comprobación de accesibilidad y cambio a inglés.
- La salida de `npm run check` queda en el informe de verificación.

## Behaviour

- Main path, herramienta: empieza cerrada. El botón «Herramientas» de la cabecera abre un panel sobre la página, en cualquier página; se cierra con su botón o con Escape.
- Main path, calculadora: con sobres y precio válidos se ve el precio por sobre y el veredicto según Ideal y Máximo de la expansión elegida. Se recalcula al escribir.
- Main path, conversor: con un importe válido se ven los euros con dos decimales. Se recalcula al cambiar importe, moneda o tipo.
- Main path, tipos: un tipo válido se guarda al salir del campo o pulsar Enter, y entonces se aplica en toda la app (decidido por el usuario, 2026-12-12: nunca tecla a tecla).
- Edge cases:
  - Lo escrito en la calculadora y el conversor se conserva al cerrar o cambiar de página, hasta recargar.
  - Falta sobres o precio: no hay resultado y no se muestra error.
  - Expansión propia del usuario: usa sus umbrales (6 y 7,50 de partida) y los mismos tipos que todas.
  - Un tipo sin editar sigue la referencia del catálogo; uno editado se queda con el valor del usuario.
  - Mientras carga el catálogo, los campos de tipos son de solo lectura (decidido por el usuario, 2026-12-12).
- Error paths:
  - Sobres que no son un entero mayor que cero, o precio o importe no válido: error junto al campo y sin resultado.
  - Tipo vacío, cero o no numérico: error junto al campo y se mantiene el último válido.
  - Catálogo que no carga: la herramienta sigue con 6 y 7,50 y los tipos por defecto; los cambios de tipos no se guardan y se avisa.
  - Fallo al guardar: se informa y la app sigue.

## Acceptance criteria

- AC1: Dado cualquier página, cuando el usuario abre «Herramientas», la herramienta aparece sin cambiar de página ni de dirección.
- AC2: Cuando cambia de página, hay una sola herramienta y conserva lo escrito y la expansión elegida.
- AC3: Dado Ideal 6 y Máximo 7,50, cuando escribe 9 sobres y 54,00, ve 6,00 €/sobre y Compra; con 67,50 ve 7,50 €/sobre y Aceptable.
- AC4: Dado sobres 0, decimales o negativos, o un precio no válido, no hay resultado y se ve el error.
- AC5: Al elegir otra expansión, cambian los umbrales y el veredicto; los tipos no cambian.
- AC6: Dado un tipo CNY de 7,524, cuando escribe 68 y elige CNY, ve 9,04 €.
- AC7: El conversor y los tipos ofrecen CNY, JPY, KRW, TWD y HKD.
- AC8: Cuando cambia un tipo, la conversión se actualiza sin recargar.
- AC9: Tras cambiar un tipo, el PVP en euros de todas las expansiones con esa moneda usa el valor nuevo.
- AC10: Tras cambiar un tipo y recargar, el tipo sigue.
- AC11: Un tipo no válido no se guarda y se explica por qué.
- AC12: Dado tipos editados por expansión, en la app antigua o en la nueva, tras actualizar queda, por cada moneda, el editado en la expansión de lanzamiento más reciente. Un valor igual a una referencia que el catálogo o la app ya publicaron no cuenta como editado (copias de la app antigua).
- AC13: Si el guardado falla, se informa y la app sigue.
- AC14: Al cambiar de idioma, cambian los textos sin recargar.
- AC15: La herramienta se abre, se usa y se cierra solo con teclado, el foco vuelve a donde estaba y pasa la comprobación de accesibilidad.
- AC16: El HTML inicial de las páginas no contiene tipos ni datos del usuario.

## Points to clarify

- **respondida (2026-12-12)** — P1. Dónde viven. Respuesta literal: «quiero que sea un componente que se cargue en todas pero solo una vez se cargue en la página principal y sea válido para todos como el menú y demás, es decir transversal». No hay página `/calculadora` ni bloque por expansión.
- **respondida (2026-12-12)** — P2. Tipos de cambio: (b) únicos para toda la app.
- **respondida (2026-12-12)** — P3. Conversor: (a) convierte a euros y deja editar los cinco tipos.
- **respondida (2026-12-12)** — P4. Veredicto: (a) umbrales de una expansión elegida en la propia herramienta.
- **respondida (2026-12-12)** — P5. ¿Qué forma tiene? Respuesta: (a), montado una sola vez en el armazón. Opciones: (a) botón «Herramientas» en la cabecera que abre un panel sobre la página; (b) bloque plegable bajo la cabecera, siempre presente en la página; (c) botón flotante en una esquina que abre el panel.
- **respondida (2026-12-12)** — P6. Si ya hay tipos editados distintos en varias expansiones, ¿cuál queda? Respuesta: (a). Opciones: (a) por cada moneda, el editado en la expansión de lanzamiento más reciente; (b) ninguno: todos vuelven a la referencia del catálogo, con un aviso; (c) se pregunta al usuario la primera vez.
- **suposición tomada** — La referencia única es la más reciente del catálogo (BCE 16/10/2026: CNY 7,524, JPY 177,58, KRW 1499,01, TWD 36,8, HKD 8,8316); los tipos propios de cada expansión del catálogo dejan de usarse. Los archivos no cambian. *Base:* dos expansiones traen la referencia anterior (14/10). *Riesgo:* su PVP en euros cambia unos céntimos.
- **suposición tomada** — La expansión preelegida es la de la ficha que se está viendo; fuera de una ficha, la última elegida o la primera del primer juego. No se guarda al recargar. *Base:* la app antigua usaba la expansión abierta. *Riesgo:* volver a elegirla.
- **suposición tomada** — La calculadora libre solo admite euros; para otra moneda se usa el conversor. *Base:* app antigua. *Riesgo:* copiar un número de un campo a otro.
- **suposición tomada** — Un tipo admite hasta cuatro decimales. *Base:* los datos del catálogo. *Riesgo:* ninguno apreciable.
- **suposición tomada** — El error de un campo no aparece mientras está vacío. *Base:* la app antigua enseña un guion. *Riesgo:* ninguno apreciable.
- **suposición tomada** (aprobada por el usuario, 2026-12-12) — Escribir en el panel un tipo igual al que ya se aplica no guarda nada. *Base:* no hay cambio que guardar. *Riesgo:* teclear la referencia no la fija como edición.
- **decisión diferida** — La ruta pública `/calculadora` prevista en ADR-021 y [SEO/GEO](../../product/seo-geo.md) §3.1: `tools` no la crea; se decide en `seo-geo-base` (ADR-058).
- **decisión diferida** — Exportar, importar y borrar los tipos: `import-export`.
- **decisión diferida** — Hallazgos en otra moneda.

## Clarifications

- 2026-12-12 — Pasada de huecos contra constitución, RF-080 a RF-083, `seo-geo.md` §3, las specs `catalog`, `price-rule` y `findings` y la app antigua. Quedan cuatro preguntas que cambian lo que se construye (P1 a P4); el resto son suposiciones. La app antigua no convierte importes en una pantalla: solo deja editar los tipos y admite «68 CNY» en el PVP, que la app nueva ya cubre con el selector de moneda del producto.
- 2026-12-12 — El usuario responde P1 a P4. Cambian: herramienta transversal en lugar de página, y tipos únicos en lugar de por expansión. Salen P5 (forma) y P6 (unión de los tipos ya editados).
- 2026-12-12 — El usuario responde P5 (a: botón «Herramientas» en la cabecera que abre un panel sobre la página, montado una sola vez en el armazón) y P6 (a: por cada moneda, el tipo editado en la expansión de lanzamiento más reciente) y aprueba la spec. Se registran ADR-057 (tipos únicos y unión) y ADR-058 (panel transversal; `/calculadora` diferida a `seo-geo-base`).
- 2026-12-12 — Tras `analyze` (M2), el usuario decide «filtrar copias»: al unir, un valor igual a una referencia ya publicada no cuenta como editado. Referencias sacadas del repositorio (`old/app.js` `FX0`, `old/data`, `public/data` y su historial de git, `old/nav_backup`): BCE 16/10/2026 (CNY 7,524 · JPY 177,58 · KRW 1499,01 · TWD 36,8 · HKD 8,8316), BCE 14/10/2026 (CNY 7,4925 · JPY 177,58 · KRW 1496,54 · TWD 36,8 · HKD 8,7859) y los tipos por defecto de la app antigua, `FX0` = `DEFAULT_RATES` (CNY 7,5 · JPY 177,5 · KRW 1499 · TWD 36,8 · HKD 8,83). Cambia AC12.
