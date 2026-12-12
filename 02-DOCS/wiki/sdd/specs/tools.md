---
type: spec
title: Spec — Herramientas
description: Calculadora libre de precio por sobre y conversor de CNY, JPY, KRW, TWD y HKD a euros, con tipos de cambio editables y guardados.
tags: [sdd, spec]
timestamp: 2026-12-12T00:00:00Z
topic: sdd
slug: tools
branch: feature/tools
status: draft
---

# Spec — Herramientas

> Slug: `tools` · Status: borrador, pendiente de respuestas (P1 a P4) y de aprobación · Created: 2026-12-12
> Inherits: [constitution](../constitution.md) · Cubre RF-080 a RF-083 · F15 y F16 de [App actual](../../product/app-actual.md)

Lo que depende de P1 a P4 está redactado con la opción recomendada y puede cambiar.

## Problem & why

Quien ve un precio de algo que no está en el catálogo no puede saber su precio por sobre. Quien mira una tienda asiática ve el precio en otra moneda y no sabe cuántos euros son. La app antigua tiene una calculadora libre y tipos de cambio editables. La app nueva no enseña ninguna de las dos cosas. Ya usa los tipos de cambio para pasar a euros el PVP, pero el usuario no los puede ver ni corregir, aunque conserva los que editó en la app antigua.

## Cost of not building it

Se pierde paridad en F15 y F16 y no hay corte a `main` sin ella (constitución art. 9.5). Los tipos de cambio se quedan fijos y envejecen: el PVP en euros de los productos en otra moneda se desvía sin que se pueda corregir.

## The cheapest alternative

Dividir a mano el precio entre los sobres y usar un conversor web. No aplica los umbrales ni arregla los tipos con los que la app calcula el PVP.

## Goals

- Saber el precio por sobre y el veredicto de cualquier precio y número de sobres, sin buscar un producto.
- Saber cuántos euros es un importe en CNY, JPY, KRW, TWD o HKD.
- Ver y corregir los tipos de cambio, y que se recuerden.

## Non-goals / out of scope

- Descargar tipos de cambio o actualizarlos solos.
- Otras monedas, o convertir de euros a otra moneda.
- Descontar extras o comparar con un PVP en la calculadora libre.
- Guardar lo escrito en la calculadora o en el conversor, o llevar un historial.
- Un botón para volver a los tipos del catálogo.
- Cambiar los umbrales Ideal y Máximo: ya se cambian en la ficha de la expansión.
- Escribir precios de tienda o hallazgos en otra moneda. El PVP en otra moneda ya se edita en el formulario de producto.
- Exportar, importar o restablecer (`import-export`), y sin conexión (`pwa-release`).
- Datos estructurados, sitemap, `robots.txt` y artículos (`seo-geo-base`).
- Cambiar los archivos del catálogo.
- Dependencias nuevas.

## Users & context

El de `catalog`: quien está ante un precio, en una tienda o en una web, casi siempre con el móvil. Puede ser su primera visita o traer datos de la app antigua.

## What the user can do

Sin cuenta, desde el enlace «Calculadora» de la cabecera (P1):

- Elegir la expansión cuyos umbrales y tipos de cambio se usan (P2, P4).
- Escribir un número de sobres y un precio en euros.
- Escribir un importe, elegir su moneda y ver los euros (P3).
- Ver los cinco tipos de cambio y la nota sobre su fuente.
- Cambiar un tipo de cambio.

## What result they get

Referencia propuesta, pendiente de aprobación. Es un boceto de contenido y orden, no de estilo; el estilo es el de las pantallas ya existentes. Los números son de ejemplo, con Ideal 6 y Máximo 7,50.

```text
Calculadora
El precio por sobre es el precio dividido entre el número de sobres.
Expansión: [Dominio Delta v]     Ideal 6,00 €  ·  Máximo 7,50 €

Precio por sobre
  Sobres [9]   Precio € [54,00]
  -> 6,00 €/sobre · Compra

Conversor a euros
  Importe [68]   Moneda [CNY v]
  -> 9,04 €

Tipos de cambio (unidades por 1 euro)
  CNY [7,524]  JPY [177,58]  KRW [1499,01]  TWD [36,8]  HKD [8,8316]
  Nota del catálogo sobre la fuente. Valores orientativos.
  Se guardan en este navegador, para la expansión elegida.
```

## What it must respect

- El cálculo y el veredicto son los de [price-rule](price-rule.md): Compra, Aceptable y Caro, con texto además de color (art. 6.3).
- Los tipos editados en la app antigua aparecen en la nueva, sin pérdida (art. 5.3).
- Cambiar un tipo actualiza el PVP en euros y lo que depende de él en esa expansión: ficha, filtros, orden y vistas de marcas.
- Coma decimal y punto de miles en ambos idiomas (ADR-031).
- Textos en español e inglés.
- `/calculadora` es pública (ADR-021): prerenderizada en español, con título, descripción, canonical y Open Graph, y con su texto principal sin depender de JavaScript (art. 12). El HTML inicial no contiene datos del usuario (art. 5.8).
- Teclado, lector de pantalla y de móvil a escritorio (art. 6). El resultado se anuncia al cambiar.
- Los avisos que ya existen siguen valiendo: carga, catálogo incompleto con reintento y fallo al guardar (art. 5.7).

## How it proves it

- Pruebas unitarias de la lógica: cálculo libre, conversión, validación de importes y tipos, y guardado por expansión.
- Un recorrido e2e: calcular, convertir, cambiar un tipo, recargar y ver el PVP actualizado en la ficha, con comprobación de accesibilidad y cambio a inglés.
- Una comprobación de metadatos y canonical de `/calculadora`.
- La salida de `npm run check` queda en el informe de verificación.

## Behaviour

- Main path, calculadora: con sobres y precio válidos se ve el precio por sobre y el veredicto según Ideal y Máximo de la expansión. Se recalcula al escribir.
- Main path, conversor: con un importe válido se ven los euros con dos decimales. Se recalcula al cambiar importe, moneda o tipo.
- Main path, tipos: un tipo válido se guarda para la expansión elegida y se aplica al momento. Cambiar de expansión muestra los suyos y sus umbrales.
- Edge cases:
  - Falta sobres o precio: no hay resultado y no se muestra error.
  - Expansión propia del usuario: usa 6 y 7,50 y los tipos por defecto hasta que se cambien.
  - Un tipo sin editar sigue al catálogo; uno editado se queda con el valor del usuario.
- Error paths:
  - Sobres que no son un entero mayor que cero, o precio o importe no válido: error junto al campo y sin resultado.
  - Tipo vacío, cero o no numérico: error junto al campo y se mantiene el último válido.
  - Catálogo que no carga: aviso con reintento; la calculadora sigue con 6 y 7,50 y los tipos por defecto, sin guardar cambios de tipos.
  - Fallo al guardar: se informa y la app sigue.

## Acceptance criteria

- AC1: Dado cualquier pantalla, cuando el usuario toca «Calculadora» en la cabecera, llega a `/calculadora` y el enlace queda señalado como actual.
- AC2: Dado Ideal 6 y Máximo 7,50, cuando escribe 9 sobres y 54,00, ve 6,00 €/sobre y Compra; con 67,50 ve 7,50 €/sobre y Aceptable.
- AC3: Dado sobres 0, decimales o negativos, o un precio no válido, no hay resultado y se ve el error.
- AC4: Dado un tipo CNY de 7,524, cuando escribe 68 y elige CNY, ve 9,04 €.
- AC5: El conversor ofrece CNY, JPY, KRW, TWD y HKD.
- AC6: Cuando cambia un tipo, la conversión se actualiza sin recargar.
- AC7: Tras cambiar un tipo y recargar, el tipo sigue.
- AC8: Tras cambiar un tipo, el PVP en euros de esa expansión usa el valor nuevo y las demás no cambian.
- AC9: Un tipo no válido no se guarda y se explica por qué.
- AC10: Dado tipos editados en la app antigua, tras migrar se ven en su expansión.
- AC11: Al elegir otra expansión, cambian sus umbrales, sus tipos, su nota y los resultados.
- AC12: Si el guardado falla, se informa y la app sigue.
- AC13: Al cambiar de idioma, cambian los textos sin recargar.
- AC14: El HTML inicial de `/calculadora` trae título, descripción, canonical, Open Graph, el título visible y la explicación, sin datos del usuario.
- AC15: La página se usa entera solo con teclado y pasa la comprobación de accesibilidad.

## Points to clarify

- **pregunta abierta** — P1. ¿Dónde viven las herramientas? (a, recomendada) página pública `/calculadora` con enlace en la cabecera; (b) bloque en cada ficha de expansión, como la app antigua; (c) las dos.
- **pregunta abierta** — P2. ¿Los tipos de cambio son por expansión o únicos? (a, recomendada) por expansión, como se guardan hoy; (b) únicos para toda la app.
- **pregunta abierta** — P3. ¿Qué hace el conversor? (a, recomendada) convierte un importe a euros y deja editar los tipos; (b) solo la tabla de tipos, como la app antigua; (c) como (a) y además el precio de la calculadora libre admite cualquiera de esas monedas.
- **pregunta abierta** — P4. ¿Con qué umbrales da veredicto la calculadora libre? (a, recomendada) los de la expansión elegida; (b) campos propios, 6 y 7,50 de partida, sin guardar; (c) sin veredicto.
- **suposición tomada** — La calculadora libre solo admite euros; para otra moneda se usa el conversor (salvo P3 c). *Base:* app antigua. *Riesgo:* copiar un número de un campo a otro.
- **suposición tomada** — Al entrar se elige la primera expansión del primer juego, y la elección no se guarda. *Base:* lo más simple. *Riesgo:* volver a elegirla en cada visita.
- **suposición tomada** — Un tipo admite hasta cuatro decimales. *Base:* los datos del catálogo (7,524; 8,8316). *Riesgo:* ninguno apreciable.
- **suposición tomada** — El error de un campo no aparece mientras está vacío. *Base:* la app antigua enseña un guion. *Riesgo:* ninguno apreciable.
- **suposición tomada** — La ruta es `/calculadora`, en español, aunque otras rutas estén en inglés. *Base:* ADR-021 y [SEO/GEO](../../product/seo-geo.md) §3.1. *Riesgo:* incoherencia entre rutas.
- **decisión diferida** — Exportar, importar y borrar los tipos: `import-export`.
- **decisión diferida** — Hallazgos en otra moneda.

## Clarifications

- 2026-12-12 — Pasada de huecos contra constitución, RF-080 a RF-083, `seo-geo.md` §3, las specs `catalog`, `price-rule` y `findings` y la app antigua. Quedan cuatro preguntas que cambian lo que se construye (P1 a P4); el resto son suposiciones. La app antigua no convierte importes en una pantalla: solo deja editar los tipos y admite «68 CNY» en el PVP, que la app nueva ya cubre con el selector de moneda del producto.
