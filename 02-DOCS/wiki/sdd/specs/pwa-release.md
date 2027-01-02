---
type: spec
title: Spec — PWA y entrega
description: Qué y por qué de pwa-release — instalar, usar sin conexión, actualizar y publicar la nueva app.
tags: [sdd, spec, pwa]
timestamp: 2026-12-30T00:00:00Z
topic: sdd
slug: pwa-release
status: approved
branch: feature/pwa-release
---

# Spec — PWA y entrega

> Slug: `pwa-release` · Status: approved (2026-12-30) · Creada: 2026-12-30
> AC13 y AC14 quedan sustituidos por [flujo-produccion](flujo-produccion.md) (ADR-094).
> Hereda: [constitución](../constitution.md) · Origen: TO-DO §1.15, ADR-003, ADR-014, ADR-024, RF-120 a RF-123, RNF-005, RNF-013

## Problem & why

La app publicada (la de `old/`) se instala en el móvil y abre sin conexión. La nueva app no hace ninguna de las dos cosas y no tiene forma de publicarse. Publicarla así sería perder una función que ya existe (F22) e incumplir la constitución.

## Cost of not building it

El corte a `main` queda bloqueado: el usuario sigue con la app antigua. Si se cortara sin esto, quien la tiene instalada perdería el uso sin conexión.

## The cheapest alternative

Publicar la nueva app como web normal y dejar la PWA para después. No basta: es una regresión para quien ya la tiene instalada y la paridad es requisito de la fase 1. Publicar a mano tampoco sirve: no es reproducible (RNF-013).

## Goals

- La nueva app se instala y abre como aplicación.
- Lo ya cargado se usa sin conexión.
- Una versión nueva llega al usuario sin dejar la app inservible ni perder datos.
- El usuario puede probar en su equipo, en local, lo que hay en `develop`, y publicar de forma repetible cuando él decida.

## Non-goals / out of scope

- El corte: integrar en `main`, publicar en producción y cambiar la configuración del repositorio. Lo hace el usuario.
- Una web publicada con la versión previa de `develop` y la prueba de instalación en móvil antes del corte.
- Avisar de que hay una versión nueva o forzar la recarga.
- La verificación de paridad de toda la app contra `old/` y su aprobación (§1.16). Aquí solo la paridad de la PWA (F22).
- Página pública indexable de la calculadora (ADR-076) y el resto de pendientes de `visual-review-2`.
- Botón del café (F23), notificaciones, sincronización en segundo plano, tiendas de aplicaciones, atajos del icono y compartir hacia la app.
- Garantizar sin conexión las imágenes de enlaces externos puestos por el usuario y las webs de noticias o tiendas.
- MCP de Sentry o Semgrep, analítica y monitorización.

## Users & context

- Quien compra cartas y consulta precios en el móvil, en una tienda con poca o ninguna cobertura.
- Quien ya tiene instalada la app antigua.
- El dueño del proyecto, que revisa y publica.

## What the user can do

- Cualquier visitante: instalar la app cuando su navegador lo permite, abrirla sin conexión y pasar a la versión nueva cuando la hay.
- Solo el dueño del repositorio: publicar en producción y servir en local la versión de `develop`.

## What result they get

- Icono «BoosterMath» con el logo del sobre (el mismo que usa la app antigua, `old/assets/icon-512.png`), que abre en ventana propia en la portada.
- Sin conexión, las pantallas y datos cargados se ven y los cambios propios se guardan como con conexión.
- La versión nueva llega sin aviso ni recarga: entra al abrir la app la próxima vez.
- Acción «Instalar» con los estilos actuales, en español e inglés.

## What it must respect

- Los datos del usuario no se borran al actualizar ni al instalar; la migración desde la app antigua sigue funcionando.
- Quien tiene instalada la antigua pasa a la nueva en la misma dirección, `boostermath.com.es`, sin reinstalar.
- Las páginas públicas no deben servirse con contenido antiguo habiendo conexión (`seo-geo.md` §8 y §12; arquitectura §14). Límite aceptable con la actualización silenciosa: ver Clarifications, P3.
- El contenido prerenderizado, los metadatos, `sitemap.xml` y `robots.txt` se publican como hoy se construyen.
- WCAG 2.2 AA, textos en español e inglés y el presupuesto del paquete inicial (500 kB).
- `old/` no se publica. No se toca `main` (ADR-003).
- Única dependencia nueva aprobada: `@angular/service-worker`, la oficial.

## How it proves it

- Una prueba automática por criterio, citada como `[pwa-release] ACn`; `npm run check` y `npm run check:traceability` en verde. La salida queda en la verificación de `verifications/`.
- Comprobación manual del usuario, que no es criterio automático: antes del corte, en su equipo y en local, instalar, abrir sin conexión y ver entrar una versión nueva. La instalación en un móvil real solo se puede probar tras publicar en producción. Se anota en la verificación como hecha o no ejecutada.
- La publicación en producción no se ejecuta en esta feature: queda «no ejecutada» hasta el corte.

## Behaviour

**Principal.** El usuario abre la web, puede instalarla y, tras una primera visita con conexión, la abre sin ella. Cuando se publica una versión nueva, la app la descarga sin avisar y la usa al abrirla la próxima vez, sin perder datos.

**Límites.**

- Primera visita sin conexión: no hay nada que mostrar; vale el error del navegador.
- Sin conexión están el catálogo entero y las pantallas de la app; las portadas de juegos y expansiones, desde la primera visita; el resto de imágenes, solo las ya vistas. Una imagen no vista muestra la imagen de reserva y la app sigue usable.
- Pestañas o ventana ya abiertas cuando llega una versión: siguen con la suya, sin romperse, hasta que se cierran.
- Formulario a medias cuando llega una versión: no hay recarga, así que no se pierde nada.
- Ya instalada: no se ofrece instalar.

**Errores.** Si el navegador no permite la función sin conexión (modo privado, sin soporte, sin espacio), la web funciona como web normal, sin mensajes de error. Si la versión nueva no se descarga entera, sigue la anterior.

**Publicación.** Nada se publica sin una acción explícita del usuario. Una publicación con comprobaciones en rojo, con textos pendientes o de un commit que no está en `develop` no llega a producción.

**Acciones manuales del usuario** (la feature las documenta, no las ejecuta). Hoy GitHub Pages sirve la raíz de `main` con el dominio `boostermath.com.es`:

Orden aceptado por el usuario el 2026-12-30. No se empieza hasta aprobar la paridad (TO-DO §1.16).

1. Lanzar la primera publicación con una etiqueta `v*` sobre `develop`. Crea la rama de despliegue `gh-pages`; la web no cambia.
2. Permitir la rama `gh-pages` en el entorno de publicación `github-pages`.
3. Cambiar en los ajustes del repositorio el origen de Pages a `gh-pages`, conservando el dominio. Aquí la app nueva pasa a ser pública. Debe hacerse **antes** de integrarla en `main`; si no, la web deja de funcionar.
4. Probar la instalación en un móvil real, también sobre la app antigua ya instalada.
5. Integrar en `main`.

## Troceado

Supera una revisión de 400 líneas y 12 ficheros. Tres entregas, cada una con su revisión y, si el usuario lo quiere, su PR:

1. Instalable, sin conexión, actualización y prueba en local: AC1 a AC7 y AC15.
2. Botón instalar: AC8 a AC10.
3. Publicación: AC11 a AC14.

El plan divide las dos primeras en dos partes cada una para respetar ese límite: cinco entregas en total.

## Acceptance criteria

- AC1: Dada la app publicada, cuando el navegador la evalúa, entonces es instalable con nombre «BoosterMath», iconos de 192 y 512 px (incluido uno adaptable), apertura en ventana propia y arranque en la portada.
- AC2: Dada una primera visita con conexión, cuando se corta la red y se recarga la portada, entonces se muestra con sus juegos.
- AC3: Dada una primera visita con conexión a la portada, cuando sin red se abre una expansión no visitada del catálogo, entonces se ven sus productos y precios, con la imagen de reserva donde la imagen no se había visto.
- AC4: Dado el uso sin conexión, cuando el usuario guarda un hallazgo y recarga, entonces el hallazgo sigue ahí.
- AC5: Dada una versión abierta, cuando se publica otra, entonces no hay aviso ni recarga, lo escrito en pantalla se conserva, las pantallas no visitadas siguen abriendo y, al cerrar y volver a abrir, se muestra la nueva con los datos del usuario intactos.
- AC6: Dado un navegador con la app antigua ya instalada, cuando se publica la nueva en la misma dirección, entonces como tarde en la segunda apertura con conexión se muestra la nueva y los datos antiguos se conservan.
- AC7: Dada una versión nueva publicada y conexión disponible, cuando se abre una página pública, se cierra y se vuelve a abrir, entonces no queda contenido de la versión anterior.
- AC8: Dado un navegador que ofrece instalar, cuando se abre la app, entonces aparece la acción «Instalar» y al pulsarla se abre el diálogo del navegador.
- AC9: Dada la app instalada o recién instalada, cuando se muestra la pantalla, entonces no hay acción «Instalar».
- AC10: Dado Safari de iPhone sin la app instalada, cuando se abre, entonces aparece «Instalar» y al pulsarla se muestran los pasos en el idioma activo; en cualquier otro navegador que no ofrezca instalar, la acción no aparece.
- AC11: Dada la versión construida para publicar, cuando se abre directamente cualquier dirección de la app (también calendario, noticias, datos, herramientas y marcas), entonces carga esa pantalla.
- AC12: Dada la versión construida para producción, cuando se revisa, entonces conserva el dominio `boostermath.com.es` y no incluye `old/`.
- AC13: Dado el repositorio, cuando se integra algo en `develop` o se abre una PR, entonces no se publica nada en producción.
- AC14: Dada una publicación con una comprobación en rojo, con textos pendientes o de un commit que no está en `develop`, cuando se lanza, entonces no publica.
- AC15: Dado lo que hay en `develop`, cuando el dueño construye la versión para publicar y la sirve en local, entonces es instalable en ese equipo y abre sin conexión, sin publicar nada.

## Points to clarify

- **suposición tomada** — icono y nombre iguales a los de la app antigua. *Base:* mismo logo y paridad. *Riesgo:* si se quiere el fantasma de la marca, hay que dibujar iconos nuevos.
- **suposición tomada** — colores de la ventana instalada según el tema oscuro por defecto, no el azul antiguo. *Base:* la revisión visual ya sustituyó esa paleta.
- **suposición tomada** — ficha de instalación solo en español, sin versión inglesa. *Base:* el idioma no tiene dirección propia (ADR-029). *Riesgo:* quien usa inglés ve la descripción en español.
- **suposición tomada** — la publicación la lanza siempre el usuario; el disparador exacto lo fija el plan. *Base:* ADR-003 y la regla de no publicar sin él.
- **suposición tomada** — el botón instalar sigue los estilos actuales, sin boceto previo. *Riesgo:* si el usuario quiere aprobar un boceto, se hace antes del plan.
- **suposición tomada** — sin indicador de «sin conexión» ni botón «buscar actualizaciones»: la versión nueva se busca al abrir la app. *Base:* la app antigua no los tiene y nadie los ha pedido. *Riesgo:* una app abierta durante días tarda en enterarse.
- **suposición tomada** — los pasos de instalación son solo para iPhone, no para iPad. *Base:* la respuesta del usuario a P5. *Riesgo:* en iPad no aparece «Instalar».
- **decisión diferida** — vuelta atrás tras el corte: volver a publicar la versión anterior; antes del corte, devolver el origen de Pages a `main`. El ensayo se hace al cortar.

## Clarifications

- 2026-12-30 — Pasada de huecos: constitución (art. 8 PWA), ADR-003, ADR-014 y ADR-024 ya fijan PWA, `gh-pages` y la versión previa dentro de esta feature; no se vuelven a preguntar. P1 a P5 se preguntaron al usuario; el resto, anotado como suposición tomada. Comprobado en GitHub: Pages sirve hoy la raíz de `main` con `boostermath.com.es`.
- 2026-12-30 — ¿Publica cualquier etiqueta `v*`? → no, solo si el commit etiquetado está en `develop` (AC14).
- 2026-12-30 — P1, ¿dependencia para el uso sin conexión? → sí, `@angular/service-worker`. Por qué: es la oficial y la recomendada.
- 2026-12-30 — P2, ¿cómo probar `develop`? → solo en local, sin web publicada. Consecuencia: la instalación en móvil no se prueba antes del corte (AC15).
- 2026-12-30 — P3, ¿cómo llega una versión nueva? → silenciosa, al abrir la próxima vez (AC5, AC7). Consecuencia: la primera apertura tras publicar puede mostrar la versión anterior, también en páginas públicas; arquitectura §14 y `seo-geo.md` §12 piden no servir HTML antiguo. El plan debe evitarlo si puede sin añadir aviso ni recarga; si no puede, se consulta.
- 2026-12-30 — P4, ¿qué queda sin conexión? → catálogo entero; imágenes, las ya vistas (AC3).
- 2026-12-30 — P5, ¿«Instalar» sin soporte del navegador? → pasos solo en Safari de iPhone (AC10).
- 2026-12-30 — ¿Se acepta que GitHub Pages guarde cada página 10 minutos (AC7)? → sí. Quien abrió una página justo antes de publicar puede ver la anterior durante ese rato; el alojamiento no permite cambiarlo.
- 2026-12-30 — ¿Orden del corte? → el de «Acciones manuales», después de aprobar la paridad (§1.16). La app nueva es pública antes de integrar en `main`.
- 2026-12-30 — Las portadas vistas en la primera visita no quedaban guardadas. ¿Qué se hace? → guardarlas: portadas de juegos y expansiones por adelantado; las fotos de producto, solo las ya vistas (AC3; precisa P4).
