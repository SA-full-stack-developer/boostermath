---
type: spec
title: Spec — Paquete inicial de 500 kB o menos
description: Cargar el diccionario inglés y la migración de datos antiguos solo cuando hacen falta, y bajar el aviso del presupuesto inicial de 505 a 500 kB.
tags: [sdd, spec, rendimiento]
timestamp: 2026-12-23T00:00:00Z
topic: sdd
slug: initial-bundle
branch: perf/initial-bundle
status: approved
---

# Spec — Paquete inicial de 500 kB o menos

> Slug: `initial-bundle` · Status: aprobada por el usuario (2026-12-23) · Created: 2026-12-23
> Inherits: [constitution](../constitution.md) (arts. 3, 6, 7, 12), TO-DO §1.14 quater.
> Base de medición: [informe del 2026-12-23](../verifications/initial-bundle-medicion-2026-12-23.md).

## Problem & why

El paquete inicial pesa 504,56 kB sin comprimir (135,88 kB transferidos) y el aviso de `angular.json` se subió de 500 a 505 kB en la entrega 4b. Casi 90 kB son los dos diccionarios completos (español 46,2 kB e inglés 43,0 kB) y unos 10 kB son el código de migración de datos de la versión antigua. Un visitante que usa español y no tiene datos antiguos descarga ambas cosas sin usarlas.

## Cost of not building it

Nada deja de funcionar. Coste: el aviso del presupuesto queda en 505 kB, por encima de la meta de 500 kB que se pidió, y cada visita descarga unos 52 kB sin comprimir (unos 12-14 kB transferidos) que no usa. Es una mejora pequeña pero pedida; cada entrega nueva la encarece.

## The cheapest alternative

Subir otra vez el aviso del presupuesto (ya se hizo una vez). No reduce nada; solo oculta el aviso. Otras opciones menores (sacar CSS global, diferir nav y preferencias) ahorran de 1 a 8 kB con más riesgo visual y de accesibilidad: no alcanzan solas la meta (ver informe, candidatos 3 y 5).

## Goals

- Paquete inicial de 500 kB o menos sin comprimir (el informe estima unos 452 kB).
- Quien usa español y no tiene datos antiguos no descarga el diccionario inglés ni el código de migración.
- Quien usa inglés o tiene datos antiguos recibe exactamente lo mismo que hoy, sin cambio visible.
- El aviso del presupuesto inicial baja a 500 kB y queda como guarda contra el crecimiento futuro.

## Non-goals / out of scope

- Dividir `es.json` por rutas o espacios de nombres.
- Optimizar CSS global o de componente.
- Imágenes (no cuentan en el presupuesto inicial).
- Diferir nav, preferencias, iconos o `form-modal`.
- Sustituir `@ngx-translate/core` o quitar hidratación o transiciones de vista.
- Cualquier cambio visible de diseño, textos o rutas.
- Dependencias nuevas.

## Users & context

Cualquier visitante, en móvil o en ordenador, con conexión lenta o rápida. Tres casos: español sin datos antiguos (el habitual), inglés guardado en el navegador, y persona con datos de la app antigua que se migran una sola vez.

## What the user can do

Nada nuevo. Sigue pudiendo abrir la app en español o inglés, cambiar de idioma en caliente y migrar o importar datos. Solo cambia cuándo se descarga el código.

## What result they get

- Español: la app abre igual que hoy y descarga menos.
- Inglés guardado: la app espera el diccionario inglés antes de arrancar, 5 segundos como máximo; nunca muestra claves sin traducir. El HTML prerenderizado en español puede verse un instante, como hoy.
- Cambio de idioma a inglés: el texto cambia por completo o la app se queda en el idioma actual con un aviso legible; nunca a medias.
- Migración: mismo resultado que hoy; el código solo se descarga si hay datos antiguos pendientes.
- Sin cambio visual: lo prueba que el HTML prerenderizado salga idéntico (IB-7). Las mediciones antes y después van en kB en un informe de verificación.

## What it must respect

- Español e inglés sin texto fijo en el código (art. 3, reglas de i18n); cualquier texto nuevo va en los dos diccionarios.
- El sitio prerenderizado sigue generando las mismas rutas y el mismo HTML en español que hoy; hay que comprobar cómo se produce hoy el inglés (las rutas prerenderizadas no llevan idioma: el inglés se decide en el navegador desde el idioma guardado).
- La hidratación no da desajuste y los metadatos SEO de la página siguen correctos en cada idioma (art. 12).
- `check:meta`, `check:e2e` y `check:a11y` siguen verdes; los tests de migración e importación siguen pasando sin cambiar su expectativa.
- Sin dependencias nuevas (AGENTS.md); sin código ni textos muertos; capas y reglas §9, §10 y §12 de `arquitectura.md`.
- El diccionario español sigue en el paquete inicial.

## How it proves it

- Medición del paquete inicial antes y después con el mismo método del informe (`ng build --stats-json` y suma de `main-*.js` y `styles-*.css`), en kB, anotada en `verifications/`.
- Pruebas unitarias nuevas para la carga del diccionario (español inmediato, inglés asíncrono, fallo, tope de 5 segundos) y para que `MigrationService` no cargue la conversión sin datos antiguos.
- Prueba en navegador: abrir con inglés guardado, cambiar de idioma en caliente, simular fallo de carga y simular una descarga que no responde.
- `npm run check` completo al cerrar.

## Behaviour

- Main: con idioma español, solo el diccionario español está en el paquete inicial. Con inglés guardado o al elegirlo, se pide el diccionario inglés y la interfaz lo usa en cuanto llega.
- Main: `MigrationService.run()` sin claves antiguas pendientes termina sin pedir el código de conversión; con claves, lo pide una vez y sigue como hoy.
- Edge: cambio de idioma repetido (es, en, es) no vuelve a descargar lo ya cargado.
- Error: con inglés guardado, si la descarga no responde en 5 segundos, la app arranca en español con el mismo aviso y conserva `en` guardado para reintentarlo en la siguiente apertura.
- Error: con la app abierta, si al pulsar «English» la descarga no responde en 5 segundos, la app sigue en el idioma anterior, muestra el aviso bilingüe y no guarda `en`; si el inglés llega después, no se aplica solo.
- Error: si falla la carga del inglés, la app sigue en el idioma que tenía y lo comunica de forma legible. Si falla la carga de la migración, el resultado sigue siendo `postponed` (comportamiento actual del `catch`) y se reintenta en la siguiente apertura.

## Acceptance criteria

- **IB-1.** Given un build de producción, When se suman `main-*.js` y `styles-*.css`, Then el total sin comprimir es de 500 kB o menos.
- **IB-2.** Given ese build, When se inspecciona el metafile, Then `en.json` no está en `main-*.js` y `es.json` sí.
- **IB-3.** Given idioma guardado en español, When la app arranca, Then no se solicita ningún fichero del diccionario inglés (comprobable en la red del navegador).
- **IB-4.** Given idioma guardado en inglés, When la app abre, Then la app espera el diccionario inglés (con el tope de IB-15) antes de arrancar o hidratar; nunca se muestran claves sin traducir; el español prerenderizado puede verse un instante, igual que hoy; y desde que la app pinta, todo el texto está en inglés.
- **IB-5.** Given la app abierta en español, When se cambia a inglés y viceversa, Then todo el texto visible cambia, el `lang` del documento y los metadatos SEO acompañan, y volver a un idioma ya cargado no repite la descarga.
- **IB-6.** Given que falla la carga del diccionario inglés al cambiar de idioma, When ocurre, Then la interfaz sigue completa en el idioma anterior, se ve un aviso bilingüe fijo en `es.json` (que siempre está cargado), con el texto exacto «No se ha podido cargar el inglés. Comprueba tu conexión y vuelve a intentarlo.» y debajo «English could not be loaded. Check your connection and try again.», la app no cambia de idioma y el idioma guardado no cambia. Lo mismo ocurre si la descarga no responde en 5 segundos (mismo tope que IB-15): pasado el tope la app sigue en el idioma anterior, muestra el aviso y no guarda `en`; si el inglés llega después, no se aplica solo.
- **IB-7.** Given el sitio prerenderizado, When se genera, Then salen las mismas rutas que antes y el HTML de cada una no cambia respecto a hoy (comparación de la salida), y la hidratación no registra desajuste en español ni en inglés guardado.
- **IB-8.** Given que no hay claves `boostermath.*` antiguas pendientes, When corre `MigrationService.run()`, Then devuelve `none` y no se carga el código de conversión, de fusión ni de lectura de datos antiguos (salvo `LEGACY_PREFIX`, que el arranque ya usa).
- **IB-9.** Given claves antiguas pendientes, When corre la migración e importación, Then los tests existentes de migración e importación pasan sin cambiar sus expectativas y el resultado es idéntico (`done` o `postponed`).
- **IB-10.** Given que falla la carga del código de migración, When corre `run()`, Then devuelve `postponed` sin lanzar error ni bloquear el arranque.
- **IB-11.** Given `angular.json`, When se lee el presupuesto `initial`, Then `maximumWarning` es `500kB` y `ng build` no emite aviso.
- **IB-12.** Given el informe en `verifications/`, When se abre, Then recoge el total antes (504,56 kB) y después, y el peso de `en.json` y de la migración como trozos aparte.
- **IB-13.** Given los diff y `package.json`, When se revisan, Then no hay dependencias nuevas, ni código, estilos o textos sin uso, y el verificador de i18n (`check-i18n`) sigue en verde con los dos diccionarios.
- **IB-14.** Given `npm run check` completo, When termina, Then todas las comprobaciones pasan, incluidas meta, e2e y a11y.
- **IB-15.** Given idioma guardado en inglés y una descarga del diccionario que no responde ni falla, When pasan 5 segundos desde el arranque, Then la app arranca completa en español y se puede usar, se ve el aviso bilingüe de IB-6, el idioma guardado sigue siendo `en` y la siguiente apertura lo vuelve a intentar; si el diccionario llega después del tope, la app no cambia sola de idioma.

## Points to clarify

- **resuelta (usuario, 2026-12-23: esperar y pintar ya en inglés)** — Mientras llega el inglés al abrir con inglés guardado: ¿se espera a tener el diccionario antes de pintar (sin parpadeo, primera pintura algo más tarde) o se pinta en español y se cambia (parpadeo)? Recomendación en la respuesta al coordinador: esperar. Fija IB-4.
- **resuelta (usuario, 2026-12-23: opción B, dejarlo como hoy)** — El instante en español del HTML prerenderizado al abrir con inglés guardado no se oculta ni se evita con script; IB-4 y IB-7 ya no se contradicen. Fija IB-4 e IB-7.
- **resuelta (usuario, 2026-12-23: aviso bilingüe fijo y la app se queda como estaba)** — Texto del aviso si falla la carga del inglés al cambiar de idioma: el aviso debe poder leerse sin el diccionario inglés. ¿Mensaje bilingüe fijo en el diccionario español, o solo en el idioma actual? Fija IB-6.
- **resuelta (usuario, 2026-12-23: tope de 5 segundos y sigue en español)** — Con inglés guardado, la descarga del diccionario se queda colgada sin dar error. Fija IB-15 y limita la espera de IB-4.
- **resuelta (usuario, 2026-12-23: mismo tope de 5 s y aviso)** — Con la app ya abierta en español, al pulsar «English» la descarga se queda colgada sin dar error. Rige el mismo tope de 5 segundos que al abrir: sigue en español, aviso bilingüe, no se guarda `en`. Fija IB-6.
- **suposición tomada** — El prerender no cambia: las rutas prerenderizadas salen en español y el inglés se aplica en el navegador desde el idioma guardado, como hoy. *Base:* `app.routes.server.ts` no define rutas por idioma. *Riesgo:* si hoy el prerender ya leyera el idioma, IB-7 cambia; hay que comprobarlo.
- **suposición tomada** — Hay usos síncronos de `DICTIONARIES[idioma]` en unos doce sitios (SEO, páginas, `inject-texts`, `translate-key`, portada, páginas de información, herramientas y 404). *Base:* búsqueda en `src/`. *Riesgo:* el informe los trata como un solo cambio en `DictionaryLoader`, pero cada uno que lea el inglés necesita un acceso que espere a la carga. Es más trabajo del estimado; lo mide `plan`.
- **suposición tomada** — La meta de 500 kB se mide sin comprimir, como el presupuesto de `angular.json`. *Base:* el informe. *Riesgo:* si se quisiera medir comprimido, cambian IB-1 e IB-11.
- **decisión diferida** — Dividir `es.json` por rutas, y diferir nav, preferencias e iconos; el informe los estima en 3-20 kB con riesgo medio o alto.
- **área no formulable** — Si bajar el presupuesto por debajo de 500 kB (480-490) merece otra entrega cuando el informe estima unos 452 kB.
