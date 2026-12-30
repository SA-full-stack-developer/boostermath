---
tags:
  - boostermath
  - migracion
  - inventario
  - datos
estado: referencia
actualizado: 2026-12-07
fuente: README.md + app.js + data/*.json del repo boostermath
---

# App actual — Inventario funcional y modelo de datos

> [!info] Para qué sirve este documento
> Es la **referencia de paridad** de la fase 1. Todo lo que aquí aparece debe seguir existiendo (aunque con mejor UX) en la versión Angular. Lo que no aparece aquí no se implementa sin una spec nueva.
>
> Documento principal: [Documentación](documentacion.md) · Arquitectura: [Arquitectura](arquitectura.md) · Datos: este documento.

## 1. Qué es hoy

BoosterMath es una **web estática** (HTML + CSS + JavaScript, sin build) que calcula el **precio real por sobre** de productos TCG. Funciona como PWA instalable y se publica en GitHub Pages.

Regla central:

```text
precio por sobre = (precio del producto − valor de los extras) / número de sobres
```

- Con **0 sobres**, el producto es solo referencia: se compara su PVP en euros.
- Los umbrales **Ideal** y **Máximo** (€/sobre) definen verde, ámbar y rojo.
- Los datos del usuario (hallazgos, marcas, fotos, umbrales, tipos de cambio) viven **solo en el navegador** y se pueden exportar/importar.
- Los catálogos de productos vienen de `data/*.json` y se pueden resetear.

## 2. Inventario de funcionalidades

| #   | Módulo                | Qué hace hoy                                                                                                  | Debe conservarse en fase 1 |
| --- | --------------------- | ------------------------------------------------------------------------------------------------------------- | -------------------------- |
| F1  | Juegos                | Pestañas por juego (`games.json`), icono e imagen                                                             | Sí                         |
| F2  | Expansiones           | Selector de expansiones con logo, nombre y fecha; crear/editar expansión; ocultar/restaurar                   | Sí                         |
| F3  | Catálogo de productos | Productos leídos del campo `csv` de cada expansión                                                            | Sí                         |
| F4  | Ficha de producto     | Foto, nombre, sobres, idioma, fecha, PVP, extras, precio, veredicto                                           | Sí                         |
| F5  | Cálculo de precio     | `(precio − extras) / sobres`; umbrales Ideal/Máximo; verde/ámbar/rojo                                         | Sí                         |
| F6  | Extras                | Lista `descripción:valor`; activar/desactivar su cómputo por producto                                         | Sí                         |
| F7  | Hallazgos             | Tienda, idioma, precio, enlace, disponible/no disponible, observaciones, editar, borrar, historial de precios | Sí                         |
| F8  | Alta de hallazgo      | Producto existente o nuevo, tienda, precio, idioma, enlace, foto, marcas, observaciones                       | Sí                         |
| F9  | Favoritos             | Vista global ordenada por prioridad; marcar/desmarcar                                                         | Sí                         |
| F10 | Wishlist              | Vista global de productos marcados con ❤️                                                                     | Sí                         |
| F11 | Obtenidos             | Vista global de productos marcados con 📦, agrupados por colección                                            | Sí                         |
| F12 | Búsqueda              | Búsqueda por texto en productos                                                                               | Sí                         |
| F13 | Filtros               | Filtro por estado (favorito, wishlist, obtenido, extras, etc.) y por idioma                                   | Sí                         |
| F14 | Orden                 | Orden por precio, nombre, fecha, prioridad, etc.                                                              | Sí                         |
| F15 | Calculadora libre     | Precio / sobres sin producto                                                                                  | Sí                         |
| F16 | Conversor de divisas  | CNY, JPY, KRW, TWD, HKD a EUR, editable                                                                       | Sí                         |
| F17 | Calendario            | Vista mensual, puntos por fecha, entradas, añadir/ocultar                                                     | Sí                         |
| F18 | Noticias              | Lista de webs de noticias; añadir/ocultar; persistencia local                                                 | Sí                         |
| F19 | Exportar/Importar     | Por expansión y todo; JSON; combina datos y reemplaza ajustes y ediciones (ADR-060)                           | Sí                         |
| F20 | Imágenes              | URL externa, foto subida (data URL), assets locales, imagen por defecto                                       | Sí                         |
| F21 | Reset                 | Restablecer expansión; restaurar datos originales                                                             | Sí                         |
| F22 | PWA                   | Manifest, service worker, botón Instalar                                                                      | Sí                         |
| F23 | PayPal                | Botón café si hay URL configurada                                                                             | Sí (configurable)          |
| F24 | Gestión de juegos     | Añadir/editar/borrar juego e iconos                                                                           | Sí                         |
| F25 | Exportar todo         | Un solo JSON con todas las expansiones                                                                        | Sí                         |

## 3. Vistas y navegación actual

- Barra superior con: logo, calendario, café, instalar, noticias.
- Vistas globales: **Favoritos**, **Wishlist**, **Obtenidos**.
- Pestañas de juego.
- Selector de expansión.
- Cabecera de expansión con fechas de salida por región.
- Panel de configuración: umbrales Ideal/Máximo, calculadora libre, conversor de divisas.
- Alta de hallazgo.
- Búsqueda, filtros, orden y contador de resultados.
- Lista de productos.

## 4. Modelo de datos del servidor (JSON versionado)

### 4.1 `data/games.json`

```json
[
  {
    "id": "pokemon",
    "name": "Pokémon",
    "icon": "⚡",
    "img": "assets/juegos/pokemon.webp",
    "expansions": ["gem-pack.json", "megaevolucion.json"]
  }
]
```

### 4.2 `data/expansions.json`

Array de nombres de fichero de expansión que se cargan por defecto:

```json
["oscuridad-absoluta.json", "caos-creciente.json", "dominio-delta.json"]
```

### 4.3 `data/<expansion>.json`

```json
{
  "v": 3,
  "id": "dominio-delta",
  "name": "Megaevolución: Dominio Delta (Delta Reign) · Storm Emeralda (M6)",
  "q": "Pokemon Delta Reign",
  "rel": [["Europa", "2026-11-06"], ["Japón", "2026-07-31"]],
  "rev": 1,
  "ok": 6,
  "mx": 7.5,
  "fx": { "CNY": 7.524, "JPY": 177.58, "KRW": 1499.01, "TWD": 36.8, "HKD": 8.8316 },
  "fxNote": "Texto libre sobre la fuente de los tipos de cambio",
  "csv": "nombre;sobres;pvp;extras;origen;idioma;fecha;imagen",
  "noex": { "Producto": true },
  "dates": { "Producto": "2026-11-06" },
  "finds": [
    {
      "n": "Producto",
      "s": "Tienda",
      "p": 17.99,
      "u": "https://...",
      "a": true,
      "l": "ES",
      "t": 1787312618000,
      "o": "Observaciones"
    }
  ]
}
```

#### Formato del campo `csv`

```text
nombre;sobres;pvp;extras;origen;idioma;fecha;imagen
```

- `nombre`: nombre del producto (clave de cruce con hallazgos, marcas, fotos y observaciones).
- `sobres`: número de sobres (`0` = producto de referencia).
- `pvp`: precio de venta recomendado en euros (vacío si no se conoce).
- `extras`: `descripción:valor|descripción:valor`.
- `origen`: texto libre sobre de dónde sale el PVP.
- `idioma`: `ES`, `EN`, `JP`, `KO`, `ZH`…
- `fecha`: `AAAA-MM-DD`.
- `imagen`: URL opcional de la foto.

Las líneas que empiezan por `#` son comentarios.

### 4.4 `data/calendario.json`

```json
[{ "d": "2026-11-06", "t": "Dominio Delta · ETB 9 sobres", "c": "#16a34a" }]
```

- `d`: fecha `AAAA-MM-DD`.
- `t`: título.
- `c`: color del punto.
- Las entradas añadidas por el usuario se guardan en el navegador.
- Las entradas del servidor se pueden ocultar localmente.

### 4.5 `data/noticias.json`

```json
[{ "n": "Pokémon (oficial)", "u": "https://www.pokemon.com/es/noticias" }]
```

## 5. Modelo de datos del usuario (localStorage)

Namespace actual: `boostermath.v1.`

| Clave | Contenido |
| --- | --- |
| `boostermath.v1.meta` | `{ cur, last, recent, custom, games, gameOv, hiddenGames, expOv, game }` |
| `boostermath.v1.ui` | Estado de interfaz (vista activa, filtros, orden, etc.) |
| `boostermath.v1.news` | `{ mine: [...], hidden: [...] }` |
| `boostermath.v1.cal` | Calendario: `{ mine: [...], hidden: [...] }` |
| `boostermath.v1.s.<expansionId>` | Estado completo de una expansión |

### 5.1 Estado de una expansión (`s.<expansionId>`)

```js
{
  ok: 6,                 // umbral ideal €/sobre
  mx: 7.5,               // umbral máximo €/sobre
  csv: "...",            // catálogo de productos (texto)
  finds: [],             // hallazgos
  imgs: {},              // fotos subidas (data URL) por producto
  imgUrl: {},            // URLs de foto por producto
  seedRev: 0,            // revisión de datos semilla ya fusionada
  noex: {},              // producto -> true si NO se cuentan extras
  dates: {},             // producto -> fecha de salida
  sealed: {},            // producto -> true si está obtenido
  wish: {},              // producto -> true si está en wishlist
  fav: {},               // producto -> true o número de prioridad si es favorito
  obs: {},               // producto -> observaciones
  fx: {}                 // tipos de cambio
}
```

### 5.2 Hallazgo (`finds[]`)

```js
{
  n: "Producto",
  s: "Tienda",
  p: 17.99,
  u: "https://...",      // opcional, solo http/https
  a: true,               // disponible; false = no disponible
  l: "ES",               // idioma
  t: 1787312618000,      // timestamp de actualización
  o: "Observaciones",    // opcional
  h: [{ p: 19.99, t: 0 }] // historial de precios (máx. 10)
}
```

### 5.3 Marcas y estado global

- `fav`, `wish`, `sealed` y `noex` son diccionarios `nombreProducto -> true`; en `fav` el valor puede ser la prioridad.
- Las vistas globales recorren todas las expansiones y cruzan por `nombreProducto`.
- El nombre de producto es la **clave natural** actual. En Angular conviene introducir un `productId` estable y migrar por nombre.

## 6. Reglas de negocio actuales

### 6.1 Precio por sobre

```text
extras = suma de extras si el producto los cuenta; 0 si están desactivados
precioPorSobre = (precio − extras) / sobres
```

- `sobres > 0`: se compara con los umbrales.
- `sobres === 0`: se compara `precio / pvp`:
  - verde hasta +10 %
  - ámbar hasta +30 %
  - rojo por encima
- Verde hasta el punto medio entre Ideal y Máximo; ámbar hasta Máximo; rojo por encima.

### 6.2 Veredicto

| Veredicto | Etiqueta actual | Regla |
| --- | --- | --- |
| `ok` | Compra | `precioPorSobre <= (ideal + máximo) / 2` |
| `wa` | Aceptable | entre el punto medio y el máximo |
| `ko` | Caro | por encima del máximo |

### 6.3 Hallazgos

- Un hallazgo pertenece a un producto por nombre.
- Se ordenan por disponibilidad (disponibles primero) y luego por precio ascendente. En la app Angular, la ventana de hallazgos ordena solo por precio y el reverso de la carta pone primero los disponibles (ADR-083).
- El historial guarda hasta 10 precios anteriores.
- Los enlaces solo se aceptan si son `http` o `https`.

### 6.4 Filtros y orden

- Los filtros actuales se construyen a partir de los productos visibles (estado, idioma, extras, etc.).
- El orden y el texto de búsqueda se combinan con los filtros.
- La vista activa (favoritos, wishlist, obtenidos) actúa como filtro global.

### 6.5 Datos semilla

- Cada expansión tiene una `rev`.
- Si la `rev` del servidor es mayor que `seedRev`, se fusionan los `finds` semilla que no existan.
- Los datos del usuario nunca se borran al actualizar el catálogo, salvo que el usuario importe o resetee.

## 7. Casos límite que la migración debe respetar

- [ ] Producto con `0` sobres.
- [ ] Producto sin PVP.
- [ ] Producto sin fecha.
- [ ] Producto con extras desactivados.
- [ ] Hallazgo sin enlace.
- [ ] Hallazgo no disponible.
- [ ] Precio con coma decimal (`17,99`).
- [ ] Nombres con tildes, símbolos y mayúsculas.
- [ ] Cambio de nombre de producto en el catálogo (hoy rompe el cruce por nombre).
- [ ] Expansión del servidor editada localmente.
- [ ] Expansión personalizada creada por el usuario.
- [ ] Juego sin expansiones.
- [ ] Importar un export que combina sus datos con los guardados y reemplaza ajustes y ediciones de sus expansiones (ADR-060).
- [ ] localStorage lleno o bloqueado.
- [ ] Service worker con caché antigua.
- [ ] Cambio de puerto/origen (localStorage separado).

## 8. Deuda técnica detectada

| Deuda | Impacto | Decisión en Angular |
| --- | --- | --- |
| `app.js` monolítico (~90 KB) | Difícil de mantener y testear | Separar en features, stores y componentes |
| Render manual con `innerHTML` y `document.createElement` | XSS y código imperativo | Plantillas Angular + sanitización |
| Estado global mutable (`S`, `cur`, `meta`) | Efectos secundarios difíciles de seguir | Signals + `signalStore` por feature |
| Cruce por nombre de producto | Rompe al renombrar | Añadir `productId` estable |
| `localStorage` sin migraciones | Riesgo al cambiar el formato | Servicio de persistencia con versión y migraciones |
| Sin tests | Regresiones silenciosas | Vitest + Playwright |
| Sin build | Sin typecheck ni tree-shaking | Angular CLI + TypeScript estricto |
| CSS global | Difícil de aislar | SCSS por componente + tokens |
| Sin i18n | Texto hardcodeado en español | ngx-translate es/en |
| Sin accesibilidad sistemática | Uso limitado con teclado/lector | Componentes propios con ARIA + foco |

## 9. Qué NO se migra tal cual

- El renderizado manual con `innerHTML`.
- La gestión de estado global mutable.
- El service worker hecho a mano (se sustituye por el de Angular/PWA o una estrategia equivalente).
- Los comentarios y el código muerto.
- Las claves de localStorage sin versión (se mapean a un formato nuevo con migración).

## 10. Diagnóstico SEO actual

| Elemento | Estado | Gap |
| --- | --- | --- |
| `title` | Sí, uno global | No hay título por vista ni por juego/expansión |
| `description` | Sí, una global | No hay descripción por ruta |
| URLs por vista | No | Una sola URL; el hash solo se usa para importar |
| Canonical | No | Falta |
| `hreflang` / inglés | No | Solo español |
| Open Graph / Twitter | No | Falta |
| JSON-LD | No | Falta |
| `sitemap.xml` | No | Falta |
| `robots.txt` | No | Falta |
| Prerender | No | El HTML inicial no contiene el catálogo |
| `noindex` en vistas privadas | No | Favoritos, wishlist, obtenidos y ajustes son indexables |
| Imágenes | Assets locales/URL | Sin `width`/`height` sistemáticos ni formatos modernos garantizados |
| Core Web Vitals | Sin medir | Falta medición y presupuesto |

Consecuencia: los buscadores y los agentes de IA que no ejecutan JavaScript ven una página casi vacía y sin rutas que rastrear. La fase 1 debe corregir la base técnica; el contenido editorial se pospone.

## 11. Relación con la documentación

- [Documentación](documentacion.md) contiene el alcance, requisitos y flujo SDD.
- [Arquitectura](arquitectura.md) contiene la arquitectura objetivo, incluidas rutas y SEO.
- [SEO y GEO](seo-geo.md) contiene la estrategia de descubrimiento.
- [Decisiones](../sdd/decisions.md) contiene las decisiones aprobadas.
- [RSC Harness](rsc-harness.md) contiene el harness, modelos y MCPs.
