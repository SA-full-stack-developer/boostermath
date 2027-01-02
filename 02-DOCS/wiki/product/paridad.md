---
tags:
  - boostermath
  - migracion
  - paridad
estado: aprobada
actualizado: 2027-01-02
---

# Paridad con la app antigua: lista de comprobación

Requisito del [primer corte](../../../CONTRIBUTING.md#primer-corte) (constitución, art. 11.5). Referencia: [app actual](app-actual.md). La aprueba el usuario.

## Alcance y método

- Se cruzan F1 a F25 con las rutas, los e2e y las decisiones de la app nueva.
- "Con e2e" significa que hay un recorrido automático del camino principal; la suite pasó entera (1067 de 1067) el 2027-01-02. No prueba que se vea o se sienta igual.
- No se ha hecho una comparación pantalla a pantalla de las dos apps en marcha. Lo que no esté en F1 a F25 puede haberse escapado.

## 1. Huecos encontrados y decisión

| Id | Qué falta | Efecto | Recomendación | Decisión |
| --- | --- | --- | --- | --- |
| D1 | Botón "Extras contados (todos)": activar o quitar los extras de toda la expansión de una vez | Hay que hacerlo producto a producto. La spec `search-filter-sort` lo dejó para la tarea de extras y esa tarea solo hizo el control por producto | Añadirlo antes del corte | Añadir (2027-01-02) |
| D2 | Botón de café con PayPal (F23) | Hoy no se ve en la app antigua porque no tiene dirección puesta | Renunciar; añadirlo cuando haya dirección | Renunciar (2027-01-02) |
| D3 | Los enlaces antiguos `…/#<expansión>` abrían esa expansión | Un marcador o un enlace compartido así lleva a la portada | Redirigir a la página de la expansión | Añadir (2027-01-02) |

D1 y D3 están hechos (PR #106), con e2e. Los enlaces antiguos se comprueban abriendo `/#<expansión>`.

## 2. Cambios ya decididos (confirma que siguen valiendo)

- [ ] El alta de hallazgo está en cada producto; no hay formulario global (F8, spec `findings`).
- [ ] La búsqueda no sugiere nombres mientras escribes (spec `search-filter-sort`).
- [ ] Los productos del catálogo se editan y se restauran, pero no se borran (ADR-040).
- [ ] Las expansiones del catálogo no se editan; solo las propias (ADR-086).
- [ ] No hay editor de catálogo en texto (CSV); lo sustituyen los formularios (ADR-038).
- [ ] Exportar e importar es con archivo; no hay cuadro para copiar o pegar texto (spec `import-export`).
- [ ] No se exporta un juego suelto; sus archivos antiguos sí se importan (spec `import-export`).
- [ ] Importar combina con lo guardado (ADR-060).
- [ ] Un precio escrito `17.99` no es válido: el punto separa miles y la coma decimales (ADR-031).
- [ ] Calculadora y conversor están en la página Herramientas (ADR-076), con un tipo de cambio único por moneda (ADR-057).
- [ ] La portada con sobres sustituye a la página de juego (ADR-075).
- [ ] No hay aviso de cookies al entrar; la información está en las páginas legales (spec `seo-geo-base`).

## 3. Funciones, una por una

| Id | Función | Dónde está ahora | Con e2e | Qué mirar a mano | Bien |
| --- | --- | --- | --- | --- | --- |
| F1 | Juegos | Portada | Sí | Cambiar de juego | [ ] |
| F2 | Expansiones | Portada y `/juegos/<juego>/<expansión>` | Sí | Crear una, editarla y borrarla | [ ] |
| F3 | Catálogo de productos | Página de expansión | Sí | Que no falte ningún producto que uses | [ ] |
| F4 | Ficha de producto | Carta de producto | Sí | Las dos caras de la carta | [ ] |
| F5 | Precio y veredicto, límites | Carta y límites de la expansión | Sí | Comparar tres productos con la app antigua | [ ] |
| F6 | Extras | Carta, "Descontar los extras del precio" | Sí | Quitar y poner los de toda la expansión (D1) | [ ] |
| F7 | Hallazgos | Carta y su ventana | Sí | Editar, marcar no disponible y borrar | [ ] |
| F8 | Alta de hallazgo | Carta de cada producto | Sí | Apuntar uno con el móvil | [ ] |
| F9 | Favoritos | `/favorites` | Sí | Prioridad | [ ] |
| F10 | Wishlist | `/wishlist` | Sí | Marcar y desmarcar | [ ] |
| F11 | Obtenidos | `/obtained` | Sí | Agrupado por colección | [ ] |
| F12 | Búsqueda | Expansión y vistas de marcas | Sí | Con tildes | [ ] |
| F13 | Filtros | Panel de filtros | Sí | Combinar dos | [ ] |
| F14 | Orden | Panel de filtros | Sí | Por precio por sobre | [ ] |
| F15 | Calculadora | `/tools` | Sí | Un cálculo | [ ] |
| F16 | Conversor de divisas | `/tools` | Sí | Cambiar un tipo y recargar | [ ] |
| F17 | Calendario | `/calendar` | Sí | Añadir y ocultar una entrada | [ ] |
| F18 | Noticias | `/news` | Sí | Añadir y ocultar una web | [ ] |
| F19 | Exportar e importar | `/data` y cada expansión | Sí | Prueba de datos reales (apartado 4) | [ ] |
| F20 | Imágenes | Carta, expansión y juego | Sí | Subir una foto desde el móvil | [ ] |
| F21 | Restablecer | `/data` y cada expansión | Sí | Restablecer una expansión | [ ] |
| F22 | Instalar (PWA) | Botón de instalar | Sí | En el móvil real, en el paso 3 del corte | [ ] |
| F23 | PayPal | No está | No | Renunciado (D2) | [ ] |
| F24 | Gestión de juegos | Portada | Sí | Crear, renombrar y borrar un juego | [ ] |
| F25 | Exportar todo | `/data` | Sí | Prueba de datos reales (apartado 4) | [ ] |

## 4. Prueba de datos reales (la importante)

1. En la web antigua publicada, pulsa "Exportar todo" y guarda el archivo.
2. En el ordenador, con la rama `develop`, ejecuta `npm start` (arranca la app nueva en <http://localhost:4200>).
3. Entra en `/data`, importa el archivo y lee el resumen: dice lo que no se ha podido asociar.
4. Comprueba tus hallazgos, marcas, fotos, límites, tipos de cambio, calendario y noticias.

- [x] Los datos importados están completos.

Para verlo en el móvil antes del corte: `npm start -- --host 0.0.0.0` (abre la app a tu red) y entra desde el móvil, en la misma wifi, a `http://<IP del ordenador>:4200`. Así no se puede probar la instalación ni el uso sin conexión.

La migración automática de los datos del navegador, sin archivo, solo ocurre en la misma dirección web: tiene e2e y se confirma en el paso 3 del corte.

## 5. Aprobación

- [x] Paridad aprobada por el usuario. Fecha: 2027-01-02. Incluye la prueba de datos reales.
