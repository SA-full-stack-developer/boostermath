---
type: plan
title: Plan — Rendimiento en móvil
description: Cómo se pone check:perf en verde — /tools servida ya pintada, «Más» que no se cierra al cargar, logo de la ficha a tiempo y pruebas que miden lo que dicen.
tags: [sdd, plan, rendimiento, movil]
timestamp: 2027-01-02T00:00:00Z
topic: sdd
slug: perf-movil
status: approved-autopilot
---

# Plan — Rendimiento en móvil

> Origen: [spec perf-movil](../specs/perf-movil.md), aprobada el 2027-01-02. Rama `feature/perf-movil`. Estado: aprobado con piloto automático. D1 y D2 (§7) decididas por el usuario el 2027-01-02.

## 0. Restricciones globales

Valores exactos:

- LCP de `/tools` <= 544 ms; LCP de `/juegos/pokemon/30-aniversario/` <= 648 ms; LCP de `/` <= 1332 ms; resto <= 2500 ms. CLS <= 0,1. INP <= 200 ms. **Ningún límite se cambia.** Si uno no se alcanza, parar y preguntar.
- Condiciones de medida intactas: CPU x4, 150 ms de latencia, 1,6 Mbps de bajada y 750 kbps de subida, 412 x 823 a 1,75. Un worker y `retries: 0`. El único cambio es el de D1: el servidor de pruebas comprime, como producción.
- Verde: `npm run check:perf` tres veces seguidas, sin reintentos ni tiempos agotados.
- Paquete inicial: 500 kB como máximo (hoy 496,21 kB). El presupuesto no se sube.
- `/tools` lleva `<meta name="robots" content="noindex">`, no tiene canónica y no entra en `sitemap.xml`.
- El HTML servido no lleva datos locales ni privados (constitución, art. 5.8 y 8.7).
- Un fallo se corrige con una prueba que falla antes (constitución, art. 7.7).
- Cada criterio se cita en el título de un test como `[perf-movil] ACn`. Sin `.skip` ni `.only`.
- Sin dependencias nuevas. No se edita `old/`. Sin secretos. Ningún cambio contra `main`.
- Bloques de 400 líneas y 12 ficheros como máximo.

Reglas de `arquitectura.md` que aplican:

- §9: ficheros `kebab-case`; clases `PascalCase`; miembros `camelCase` y privados con `_`; selectores `app-`; BEM en minúsculas con guiones; claves i18n `<feature>.<bloque>.<clave>`; booleanos `is/has/can`; signals sin sufijo `Signal`.
- §10.1 `inject()` siempre. §10.2 `DestroyRef` como campo; `takeUntilDestroyed()` sin argumento en el constructor y con `this._destroyRef` fuera. §10.3 tipos inferidos. §10.4 signals para el estado; prohibidos `FormGroup` y `BehaviorSubject`.
- §10.5 `@let` para valores solo de plantilla; `ng-template` solo si se usa 2 o más veces. §10.6 sin funciones que solo llamen a otra. §10.7 sin comentarios en el código. §10.8 reutilizar antes de crear y extraer a la segunda repetición (`check:dup`: 5 líneas o 50 tokens). §10.9 `hasValue()` antes de `value()`. §10.10 código muerto fuera.
- §10.11 el bloque BEM se llama como el fichero; sin selectores de etiqueta en componentes, `&--`, `&__`, `[class]` ni `ngClass`; los tests no localizan por clase: usan rol, nombre, texto o atributos.
- §10.12 Angular estable, nada en versión preliminar (ADR-051); `@Service()`; sin `standalone: true` ni `OnPush` explícito; `input()`, `output()` y `model()`; anfitrión en `host`. `injectAsync` y `@defer` solo si una medida de la compilación lo justifica.
- §12: sin `innerHTML` con datos del usuario, `any`, colores ni textos hardcodeados, estado global mutable fuera de un store ni suscripciones manuales para cargar datos.

Las buenas prácticas de Angular (`get_best_practices`) están consultadas. Recomiendan `NgOptimizedImage` para imágenes estáticas; no se adopta: `Picture` prueba varias fuentes y la medida muestra que priorizar la imagen no basta (§1).

## 1. Contexto y diagnóstico

Medido el 2027-01-02 con la limitación de `check:perf`, en una copia del repositorio fuera de él. Son de 3 a 4 cargas por variante, salvo donde se dice otra cosa. El código de la app no se ha tocado.

### Demostrado

| Caso | Causa | Prueba |
| --- | --- | --- |
| LCP de `/tools` (unos 3120 ms) | Se pinta en el cliente: no aparece nada hasta que llega `main.js` (489 kB sin comprimir). | Trazas de red y de pintado |
| CLS de `/tools` (0,524) | El pie se pinta bajo un hueco vacío y la página lo empuja al llegar. | Origen del salto: el pie, y un solo salto |
| «Más» se cierra solo | `NavPanel` se cierra con cualquier `NavigationEnd`, también el de la carga inicial. | Reproducido una vez: con el código de la página retenido, «Más» abierto pasa a cerrado al soltarlo |
| Toque en un producto | La prueba usa el nombre con espacios delante y detrás. | Con el nombre recortado pasa: LCP 1220, CLS 0,059, INP 48 (una pasada) |
| Logos en móvil pequeño | **Fallo de la prueba.** El logo pedido es el del **título** de la colección «Megaevolución» (`pack-sections__logo`, a 1531 px), que usa el mismo fichero que el sobre. Ningún sobre pide su logo: el primero está a 1180 px y el margen acaba en 925. | El observador de los sobres no dio ninguna intersección; 6 cargas iguales |
| LCP de la expansión (unos 1200 ms) | El logo es `loading="lazy"`: se descubre tras maquetar y compite con el resto de descargas. | Trazas |

### Viabilidad de los límites

El servidor de las pruebas (`tools/preview-server.mjs`) **no comprime**. La web publicada (boostermath.com.es, GitHub Pages) sí sirve gzip, comprobado el 2027-01-02: el servidor de pruebas pasa a comprimir (D1).

| Página y variante | Sin comprimir | Comprimido |
| --- | --- | --- |
| `/tools` ya pintada, con su redirección a `/tools/` | 768 a 832 | **476 a 484** |
| `/tools/` ya pintada, sin redirección | 648 a 656 | 320 a 324 |
| `/tools/` y además sin el panel «Más» ni parte del CSS | 536 a 540 | no medido |
| Expansión, hoy | 1192 a 1216 | 1144 a 1216 |
| Expansión, logo precargado y prioritario | 808 a 836 | 872 a 904 |
| Lo anterior con el logo más pequeño (16 kB) | no medido | 712 a 748 |
| Expansión, logo incrustado en el HTML | 960 a 968 | **428 a 452** |

- **544 sin comprimir no es fiable.** Solo se roza, con 4 ms de margen, sin redirección y quitando CSS que Angular incluye siempre en la cabecera.
- **648 sin comprimir no se alcanza con nada de lo probado.** Lo mejor fue 696 a 704 ms, también quitando CSS. El título de la ficha está en el byte 79.728 y se pinta a unos 740 ms.
- **648 comprimido solo se alcanza con el logo incrustado.** Precargar no basta: el logo reparte la red con el HTML, la fuente y el JS.

### Supuesto

- La subida de 548 a unos 1200 ms en la expansión viene de ADR-079: antes los logos eran externos y el texto era el elemento medido. No se ha comprobado con la versión antigua. No cambia el arreglo.
- El INP y el CLS de `/tools` comprimida con interacción no se han medido. Sin comprimir y ya pintada: CLS 0,080, INP 40 (una pasada). El salto restante es el cambio de fuente, que reordena el precio y su etiqueta.

### Fuera de alcance

Rediseñar páginas, meter `check:perf` en CI, medir en móvil real, optimizar páginas que ya pasan y retirar el logo del título de la colección de la portada.

## 2. Arquitectura

```text
ng build --> HTML servido (/, expansiones, textos y ahora tools/)
   |
   v
[ inline-logos ] --> HTML de expansión con su logo dentro
   |
   v
[ preview-server ] (comprime) --> [ Playwright: perf y e2e ]

Router --navegaciones posteriores a la inicial--> [ NavPanel ] y [ PageFocus ]
```

- **Rutas de servidor** (`app.routes.server.ts`, interno): `/tools` pasa de cliente a ya pintada. La página y su `noindex` no cambian.
- **NavPanel** (`shell/nav-panel`, interno): se cierra con las navegaciones del usuario, no con la de carga.
- **Filtro de navegación** (`shared/`, interno): regla única «navegación posterior a la inicial», extraída de `PageFocus` y usada por los dos.
- **inline-logos** (`tools/`, interno, D2): incrusta el logo en cada página de expansión compilada.
- **preview-server** (`tools/`, interno, D1): sirve comprimido lo que comprime el alojamiento real.
- **Alojamiento** (GitHub Pages, externo): sin cambios.

**Decisión principal:** servir `/tools` ya pintada con la ruta normal (`tools/index.html`), no con un fichero especial. Resuelve a la vez el LCP y el salto sin tocar la página. La redirección de `/tools` a `/tools/` cuesta unos 160 ms y cabe en 544 si se mide comprimido. Generar `tools.html` la evitaría, pero exige cambiar el servidor de pruebas y confiar en una conducta de GitHub Pages sin comprobar.

**Segunda decisión (D2):** incrustar el logo tras compilar, no desde `Picture`. Así el código del navegador no cambia y `Picture` no aprende a leer ficheros en el servidor.

## 3. Interfaces y contratos

```text
ruta /tools (servida)
  - /tools responde 301 a /tools/; /tools/ responde 200 con h1 y calculadora
  - robots noindex; sin canónica; ausente del sitemap
  - valores por defecto (1 sobre, 6 euros); nunca datos guardados
  - al activarse aplica idioma y datos del usuario con CLS <= 0,1

navegación posterior a la inicial
  - emite con cada NavigationEnd salvo el de la carga (id 1)
  - PageFocus conserva su regla de comparar direcciones

NavPanel
  - abierto durante la carga: sigue abierto al terminarla
  - se cierra con: botón, Escape, fuera, enlace elegido, cambio a escritorio, navegación posterior

inline-logos(dist) (D2)
  - por cada página de expansión con logo en la cabecera: su src pasa a ser la propia imagen
  - no toca og:image, otras imágenes ni páginas sin logo
  - repetirlo no cambia nada
  - error con el nombre de la página si el logo falta o no se encuentra la imagen

preview-server (D1)
  - comprime html, css, js, json y webmanifest si el navegador lo acepta
  - no comprime webp, png ni woff2
  - content-length y content-encoding correctos; 301, 404 y 400 como hoy
```

`inline-logos` se ejecuta tras `ng build` en `build:site` **y** en `check:perf`: hoy `check:perf` solo ejecuta `ng build` y mediría otra web distinta de la publicada.

## 4. Datos y flujo

No hay entidades, datos guardados ni migraciones nuevas.

Flujo principal, abrir `/tools` en un móvil lento:

1. El servidor redirige a `/tools/` y entrega la página pintada con los valores por defecto.
2. Se ven cabecera, título y calculadora; el pie ya está en su sitio.
3. El usuario puede pulsar «Más»: el toque se atiende al activarse la app y el panel queda abierto.
4. La app se activa y aplica idioma, límites y tipos guardados.

Quien tenga guardados otros límites o tipos verá primero los de fábrica y luego los suyos. Ya ocurre en las demás páginas servidas.

## 5. Estrategia de pruebas

| Criterio | Nivel | Qué comprueba | Qué se simula |
| --- | --- | --- | --- |
| AC1 | perf | Escribir en calculadora y tipos: CLS e INP dentro de límite | Red y CPU |
| AC1 | e2e | `/tools` con inglés, límites y tipos guardados: acaba mostrando lo guardado, con CLS <= 0,1 y sin errores de hidratación | Datos locales |
| AC2 | perf | LCP de `/tools` <= 544 | Red y CPU |
| AC2 | e2e | `/tools` responde 200 con h1 y `noindex`, y no está en el sitemap | Nada |
| AC3 | perf | LCP de la expansión <= 648 | Red y CPU |
| AC3 | unitario de `tools/` | Contrato de `inline-logos`, con sus errores | Carpeta temporal |
| AC4 | perf | Girar y volver con el nombre recortado: LCP, CLS e INP con cifra | Red y CPU |
| AC5 | unitario | La navegación inicial no cierra; la siguiente sí | Router de pruebas |
| AC5 | e2e | Página de cliente con su código retenido: «Más» abierto sigue abierto al soltarlo. También en una página ya pintada y tras la redirección de `/juegos/pokemon` | Solo el retraso |
| AC6 | perf | Ningún sobre lejano pide su logo; al acercarse, los piden todos | Nada |
| AC7 | unitario de `tools/` | El proyecto `perf` tiene un worker y cero reintentos. Las tres pasadas se adjuntan en la verificación | Nada |

- La retención de AC5 usa los trozos que `index.csr.html` no nombra, sin depender de nombres con hash ni de esperas fijas.
- AC6 distingue el logo del sobre del logo del título por su lugar en la página, no por el fichero. Hoy exige al menos un logo al cargar: a 360 x 740 no hay ningún sobre cerca, así que se comprueban cero al cargar y todos al acercarse, cada uno en su sobre.
- Debe romperse a propósito: con el filtro de navegación quitado cae AC5; con los sobres pidiendo siempre su logo cae AC6.
- `pwa-routes.spec.ts` espera 404 en `/tools`; pasa a 200. En la copia fue el único fallo entre los 75 e2e de `tools`, `pwa-routes`, `calculator`, `focus` y `theme`. El resto de la suite no se ha ejecutado.
- `check:meta`, `check:site` y `check-bundle` pasaron con `/tools` ya pintada.

## 6. Secuencia y dependencias

Por tarea, `check:fast` y la prueba afectada. Previsión por bloque, por debajo de 400 líneas y 12 ficheros.

1. **Pruebas que miden (AC4, AC6).** Recortar el nombre y corregir la prueba de logos. Depende de: nada. Unos 2 ficheros.
2. **«Más» (AC5).** Prueba que falla, filtro compartido y arreglo. Depende de: nada. Unos 7 ficheros.
3. **`/tools` ya pintada (AC1, AC2).**
   1. Ruta servida, `pwa-routes`, prueba de `noindex` y ADR-095. Depende de: nada.
   2. Prueba con inglés y datos guardados. Si salta más de 0,1, corregir; si exige cambiar el aspecto, parar y preguntar.
   3. Compresión del servidor de pruebas. Depende de: nada.
   4. Medir. Depende de: 3.1 y 3.3.
4. **Logo de la expansión (AC3).** `inline-logos` con sus pruebas, enlazado en `build:site` y `check:perf`; medir. Depende de: 3.3. Unos 5 ficheros.
5. **Cierre (AC7).** `npm run check` una vez y `check:perf` tres veces seguidas, con las cifras en la verificación. Depende de: todo.

Los bloques 1, 2 y 3.1 son independientes en código. 1, 3 y 4 comparten `performance.perf.spec.ts` y `package.json`: van en serie. Las mediciones nunca se hacen en paralelo.

### ADR-095 (registrada en `decisions.md` el 2027-01-02)

`/tools` se sirve ya pintada y sigue sin indexarse. Cambia ADR-076 solo en «se pinta en el cliente». Motivo: sin contenido servido no se cumplen LCP ni CLS en móvil. Consecuencia: la dirección directa `/tools` responde 200 tras redirigir a `/tools/`, no 404. Alternativas: seguir en el cliente (unos 3120 ms) o generar `tools.html`. La entrada incluye además D1 y D2.

Al cerrar: `arquitectura.md` (rutas servidas), `index.md` y `decisions.md`.

## 7. Riesgos y decisiones

**Decisiones del usuario, 2027-01-02** (ADR-095):

- **D1.** `check:perf` mide la web comprimida, como el alojamiento real. Los límites de 544 y 648 ms no cambian.
- **D2.** El logo de la expansión se incrusta en la página; no basta con precargarlo. Coste: unos 25 kB más por página.

| # | Riesgo | Señal | Impacto | Respuesta |
| --- | --- | --- | --- | --- |
| R1 | GitHub Pages no comprime algún tipo de fichero de los que comprime el servidor de pruebas | Cabeceras de respuesta de la web publicada | La medida sale mejor que la real | gzip comprobado el 2027-01-02; T002 revisa HTML, CSS y JS. Si alguno no va comprimido, parar y preguntar |
| R2 | Al activarse la app, el logo incrustado se cambia por el fichero y parpadea o salta | Captura y CLS tras cargar | Peor aspecto | En la copia el LCP no cambió. Comprobar el parpadeo en el bloque 4; si se ve, parar |
| R3 | CLS de `/tools` cerca del límite (0,080 de 0,1) por el cambio de fuente | Bloque 3.4 por encima de 0,09 | Prueba inestable | Reservar el alto del precio sin cambiar el aspecto final |
| R4 | LCP de `/tools` con unos 60 ms de margen | Alguna de las tres pasadas falla | AC7 | Enlazar y medir sin redirección cambiaría AC2: se pregunta |
| R5 | La carga inicial con redirección puede no tener id 1 | Caso `/juegos/pokemon` de AC5 | «Más» se cierra ahí | La prueba lo decide antes de dar el filtro por bueno |
| R6 | La medida depende de la máquina | Variación entre pasadas | AC7 | Sin otras tareas a la vez; no se añaden reintentos |

**Marcha atrás:** cada bloque se revierte por separado. No hay datos que migrar.

## Tasks
<!-- generated by tasks on 2027-01-02; IDs are stable, do not renumber -->

En serie: las tareas comparten `e2e/performance.perf.spec.ts`. El riesgo es el de `rsc risk` sobre las rutas previstas. La etiqueta `[perf-movil] ACn` va escrita literal en el título: `check:traceability` no lee etiquetas puestas desde una variable. Las mediciones no se hacen con otras tareas en marcha.

| ID | [P] | Task | Done-check | Depends-on | Trace | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| T001 |  | Corregir las pruebas de toque y de logos, fijar un worker sin reintentos y evitar que «Más» se cierre al cargar (bloques 1 y 2) | `npm run check:fast` en verde; `npm run check:perf -- -g '\[perf-movil\] AC(4\|6)'` pasa y `test-results/perf.json` trae LCP, CLS e INP de `#tap`; `npm run check:e2e -- -g '\[perf-movil\] AC5'` pasa (fallaba antes del arreglo) | — | AC4, AC5, AC6, AC7 | 1 |
| T002 |  | Comprimir en el servidor de pruebas y servir `/tools` ya pintada (bloque 3) | `npm run check:fast` en verde; `node --test tools/preview-server.test.mjs` pasa; `npm run check:e2e -- -g '\[perf-movil\] AC(1\|2)\|\[pwa-release\]'` pasa; `npm run check:perf -- -g '\[perf-movil\] AC(1\|2)'` pasa (LCP <= 544, CLS <= 0,1, INP <= 200); `e2e/hydration.hydration.spec.ts` deja de excluir `tools` y `npm run check:hydration` pasa (es quien detecta los errores de hidratación); las cabeceras de HTML, CSS y JS de boostermath.com.es traen `content-encoding: gzip` | T001 | AC1, AC2 | 1 |
| T003 |  | Incrustar tras compilar el logo de cada expansión, en `build:site` y `check:perf` (bloque 4) | `npm run check:fast` en verde; `node --test tools/inline-logos.test.mjs` pasa; `npm run check:perf -- -g '\[perf-movil\] AC3'` pasa (LCP <= 648); `npm run build:site` termina en 0; captura tras cargar sin parpadeo ni salto del logo | T002 | AC3 | 1 |
| T004 |  | Cierre (fase `verify`, sin `developer` propio) | `npm run check` en verde; `npm run check:perf` tres veces seguidas en verde, sin reintentos ni tiempos agotados, con sus cifras en la verificación; `npm run check:traceability` en 0 | T003 | AC7 (y AC1–AC6) | — |

**T001 — Interfaces**
- Produce: filtro «navegación posterior a la inicial» (§3), usado por `PageFocus` (`shared/services/page-focus/`) y `NavPanel`; `tools/perf-config.test.mjs` con AC7 (proyecto `perf`: un worker, cero reintentos).
- AC6: cero logos de sobre al cargar a 360 x 740 y al acercarse se piden todos, comprobados en cada sobre de la página; el logo del título se distingue por su lugar, no por el fichero. AC4: nombre del producto recortado.
- AC4: el límite de LCP del toque es el de la expansión, 648 ms. AC5: la prueba usa una ruta pintada en el cliente que siga siéndolo tras T002, no `/tools`.
- Romper a propósito: sin el filtro cae AC5; con los sobres pidiendo siempre su logo cae AC6. El caso `/juegos/pokemon` decide R5.

**T002 — Interfaces**
- Consume: el filtro y las pruebas de T001.
- Produce: `preview-server` y ruta `/tools` según §3; `pwa-routes.spec.ts` pasa de 404 a 200; la prueba de AC2 comprueba `noindex` y ausencia en el sitemap; la de AC1, inglés con límites y tipos guardados.
- Parar y preguntar si cumplir exige cambiar el aspecto o un límite (R3, R4).

**T003 — Interfaces**
- Consume: el servidor comprimido de T002.
- Produce: `inline-logos(dist)` según §3, ejecutado tras `ng build` en `build:site` y `check:perf`. Parar si hay parpadeo (R2) o no se llega a 648.

## Review Workload Forecast

| Dimension | Forecast | Why |
| --- | --- | --- |
| Estimated changed lines | 350 a 550 en total; cada tarea por debajo de 400 | Tres tareas de código, más pruebas |
| Files / areas | T001 unos 9, T002 unos 7, T003 unos 5 | `e2e/`, `tools/`, `shell/`, `shared/`, rutas de servidor |
| Risk | Máximo 1; ninguna de nivel 2 | `rsc risk`: clase `default` |
| Suggested delivery | single-pr, revisada por tarea | Cada tarea cabe en `review_budget`; la suma puede pasar de 400 líneas |
