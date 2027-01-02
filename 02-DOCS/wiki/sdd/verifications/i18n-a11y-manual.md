---
type: verification
title: Revisión manual — Idioma y accesibilidad
description: Lista por pantalla y por diálogo que rellena una persona con teclado, lector de pantalla y ampliación (AC11).
tags: [sdd, verification]
timestamp: 2026-12-14T00:00:00Z
topic: sdd
slug: i18n-a11y
---

# Revisión manual — Idioma y accesibilidad

La rellena una persona, una vez, al final. Las casillas están vacías a propósito.

En **Resultado** escribe `bien`, `mal` o `no revisado`. Si es `mal`, di en **Nota** qué pasó.

## Antes de empezar

1. En la carpeta del proyecto ejecuta `npm start` y abre <http://localhost:4200> en una ventana InPrivate de Edge. Así no tocas tus datos.
2. Narrador de Windows: `Ctrl` + `Windows` + `Enter` lo enciende y lo apaga.
3. Ampliación al 200 %: `Ctrl` y `+` hasta ver 200 %. `Ctrl` y `0` vuelve a la normalidad.
4. Anchura de 320 px: `F12`, después `Ctrl` + `Shift` + `M`, y escribe 320 en la anchura.
5. Teclado: `Tab` avanza, `Shift` + `Tab` retrocede, `Enter` activa y `Escape` cierra.
6. Haz la revisión en español. Al final repite las pantallas en inglés con el botón «English».

En cada pantalla, «Tab» significa: el orden sigue lo que se ve y siempre se ve dónde está el foco. «200 % y 320 px» significa: se lee y se usa todo, sin desplazamiento horizontal.

## Pantallas

### 1. Portada — `/`

| Qué probar | Fecha | Resultado | Nota |
| --- | --- | --- | --- |
| Recarga y pulsa `Tab`: sale «Saltar al contenido». Pulsa `Enter` y `Tab`: el foco está dentro del contenido | | | |
| Tab | | | |
| Narrador: los botones «Herramientas», «English» y «Nuevo juego» dicen su nombre | | | |
| 200 % y 320 px | | | |

### 2. Juego — botón «Pokémon» de la cabecera

| Qué probar | Fecha | Resultado | Nota |
| --- | --- | --- | --- |
| Entra con `Enter`: el foco va al título y Narrador lo lee | | | |
| Tab | | | |
| 200 % y 320 px | | | |

### 3. Expansión — Pokémon, «Celebración 30.º Aniversario»

| Qué probar | Fecha | Resultado | Nota |
| --- | --- | --- | --- |
| Entra con `Enter`: el foco va al título y Narrador lo lee | | | |
| Tab, con «Detalles» de «ETB 9 sobres» abierto | | | |
| Narrador: los botones de la tarjeta dicen también el nombre del producto | | | |
| Escribe un precio en «ETB 9 sobres»: Narrador lee el resultado | | | |
| 200 % y 320 px, con «Detalles» y «Filtros» abiertos | | | |

### 4. Favoritos — enlace «Favoritos»

Antes, pulsa «Favorito» en «ETB 9 sobres».

| Qué probar | Fecha | Resultado | Nota |
| --- | --- | --- | --- |
| Al llegar, Narrador lee el título | | | |
| Tab. Quita el favorito: el foco no se pierde | | | |
| 200 % y 320 px | | | |

### 5. Wishlist — enlace «Wishlist»

Antes, pulsa «Wishlist» en «ETB 9 sobres».

| Qué probar | Fecha | Resultado | Nota |
| --- | --- | --- | --- |
| Al llegar, Narrador lee el título | | | |
| Tab. Quita la marca: el foco no se pierde | | | |
| 200 % y 320 px | | | |

### 6. Obtenidos — enlace «Obtenidos»

Antes, pulsa «Obtenido» en «ETB 9 sobres».

| Qué probar | Fecha | Resultado | Nota |
| --- | --- | --- | --- |
| Al llegar, Narrador lee el título | | | |
| Tab. Quita la marca: el foco no se pierde | | | |
| 200 % y 320 px | | | |

### 7. Calendario — enlace «Calendario»

| Qué probar | Fecha | Resultado | Nota |
| --- | --- | --- | --- |
| Al llegar, Narrador lee el título | | | |
| Tab. Pulsa «‹» y «›»: Narrador lee el mes. Cada día dice su fecha y sus entradas | | | |
| En «Añadir entrada», guarda una: Narrador dice «Guardado» | | | |
| 200 % y 320 px | | | |

### 8. Noticias — enlace «Noticias»

| Qué probar | Fecha | Resultado | Nota |
| --- | --- | --- | --- |
| Al llegar, Narrador lee el título | | | |
| Tab. Los enlaces avisan de que se abren en una pestaña nueva | | | |
| En «Añadir web», añade `https://example.com` con el nombre «Mi tienda»: Narrador dice «Guardado» | | | |
| 200 % y 320 px | | | |

### 9. Datos — enlace «Datos»

| Qué probar | Fecha | Resultado | Nota |
| --- | --- | --- | --- |
| Al llegar, Narrador lee el título | | | |
| Tab. Pulsa «Exportar todo»: Narrador lee «Archivo descargado.» (guarda el archivo para «Importar») | | | |
| 200 % y 320 px | | | |

### 10. Página no encontrada — `/no-existe`

| Qué probar | Fecha | Resultado | Nota |
| --- | --- | --- | --- |
| Narrador lee el título y el mensaje | | | |
| Tab hasta «Ir a la portada», `Enter`: el foco va al título de la portada | | | |
| 200 % y 320 px | | | |

### 11. Panel de herramientas — botón «Herramientas»

| Qué probar | Fecha | Resultado | Nota |
| --- | --- | --- | --- |
| Narrador lee los campos de la calculadora, el conversor y los tipos de cambio | | | |
| Tab sin salir del panel. `Escape`: el foco vuelve a «Herramientas» | | | |
| Escribe letras en un precio: Narrador lee el error | | | |
| 200 % y 320 px | | | |

## Diálogos

En cada uno comprueba cuatro cosas:

- Narrador lee el título al abrir.
- `Tab` no sale del diálogo y el foco se ve.
- `Escape` o «Cancelar» cierran y el foco vuelve al botón que lo abrió.
- A 200 % y 320 px se lee y se usa entero.

Las confirmaciones («Guardado», «Borrado», «Oculto», «Restaurado») solo se oyen. Sigue el orden de la tabla: los primeros pasos crean los datos que usan los siguientes.

| Diálogo y cómo abrirlo | Fecha | Resultado | Nota |
| --- | --- | --- | --- |
| Juego: en la portada, «Nuevo juego». Pulsa «Guardar» vacío y se lee el error. Crea «Mi juego»: «Guardado» | | | |
| Expansión: en «Mi juego», «Nueva expansión». Pulsa «Guardar» vacío. Crea «Origen» y «Destino»: «Guardado» | | | |
| Producto: en «Origen», «Añadir producto», «Añadir extra», «Guardar» vacío. Crea «Caja propia» con 4 sobres: «Guardado» | | | |
| Primer hallazgo: se abre solo al crear «Caja propia» | | | |
| Hallazgo: en «Caja propia», «Añadir hallazgo», «Guardar» vacío. Guarda tienda «Mi tienda» y precio 20: «Guardado» | | | |
| Borrar hallazgo: botón «Borrar hallazgo» de ese hallazgo. Confirma: «Borrado» | | | |
| Observaciones: «Caja propia», «Detalles», «Editar observaciones» | | | |
| Foto: «Caja propia», «Detalles», «Cambiar foto» | | | |
| Copiar: «Caja propia», «Detalles», «Copiar a…» | | | |
| Mover: «Caja propia», «Detalles», «Mover a…» | | | |
| Borrar producto: «Caja propia», «Detalles», «Borrar producto». Confirma: «Borrado» y foco en un sitio visible | | | |
| Borrar expansión: en «Origen», «Borrar expansión». Confirma: «Borrado» y foco en el título | | | |
| Borrar juego: en «Mi juego», «Borrar juego». Confirma: «Borrado» y foco en el título | | | |
| Ocultar juego: en «Pokémon», «Ocultar juego». Confirma: «Oculto». Vuelve a mostrarlo desde la portada: «Restaurado» | | | |
| Restaurar expansión: en «Celebración 30.º Aniversario», «Editar expansión», cambia el nombre, guarda y pulsa «Restaurar»: «Restaurado» | | | |
| Restaurar producto: en «ETB 9 sobres», «Detalles», «Editar producto», cambia los sobres, guarda y pulsa «Restaurar producto»: «Restaurado» | | | |
| Ocultar de una lista: en «Noticias», «Ocultar» en una web del catálogo. Confirma: «Oculto». Restaura lo oculto: «Restaurado» | | | |
| Quitar de una lista: en «Noticias», «Quitar» en «Mi tienda». Confirma: «Borrado» | | | |
| Importar: en «Datos», «Importar archivo» y elige el archivo exportado antes | | | |
| Restablecer expansión: en «Celebración 30.º Aniversario», «Restablecer expansión» | | | |
| Exportación incompleta: daña los datos (ver abajo) y en «Datos» pulsa «Exportar todo» | | | |
| Restablecer todo: con los datos dañados, en «Datos», «Restablecer todas las expansiones» | | | |
| Error de carga: recarga la portada, en `F12`, pestaña Red, marca «Sin conexión» y pulsa «Nuevo juego». Si sale el formulario normal, anota `no revisado` | | | |

Para dañar los datos, en la ventana InPrivate abre `F12`, pestaña Consola, pega esta línea y recarga:

```js
localStorage.setItem('boostermath.v2.expansion.30-aniversario', '{"v":1,"data":{"seedRevision":"x"}}');
```

## Contraste a ojo

La auditoría automática no puede decidirlo en estos dos formularios.

| Qué mirar | Fecha | Resultado | Nota |
| --- | --- | --- | --- |
| «Nuevo juego»: el título, las etiquetas y el error se leen sin esfuerzo | | | |
| «Añadir producto»: el título, las etiquetas y el error se leen sin esfuerzo | | | |

## Solo si hay un Mac

| Qué probar | Fecha | Resultado | Nota |
| --- | --- | --- | --- |
| En Safari, haz clic con el ratón en «Nuevo juego», cierra con `Escape` y pulsa `Tab`: el foco sigue cerca del botón, no al principio de la página | | | |

## Cierre

| Revisado por | Fecha | Resultado | Fallos A o AA abiertos |
| --- | --- | --- | --- |
| | | | |
