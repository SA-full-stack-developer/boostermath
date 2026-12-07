---
type: spec
title: Spec — Bootstrap
description: WHAT y WHY de la base de la nueva app — portada es/en y comprobaciones automáticas.
tags: [sdd, spec]
timestamp: 2026-12-07T15:16:40Z
topic: sdd
slug: bootstrap
branch: feature/bootstrap
status: draft
---

# Spec — Bootstrap

> Slug: `bootstrap` · Status: draft · Created: 2026-12-07
> Inherits: [constitution](../constitution.md)

## Problem & why

La web actual no tiene compilación, tests ni comprobaciones automáticas. Nada avisa si un cambio rompe algo. Las 12 specs siguientes del [TO-DO](../todo.md) necesitan una base común donde construirse y demostrar que funcionan.

## Cost of not building it

Ninguna spec de la fase 1 puede empezar. La web actual sigue funcionando, así que ningún usuario pierde nada hoy: el coste es que la migración queda parada.

## The cheapest alternative

Crear el proyecto vacío y añadir las comprobaciones más adelante. No basta: las primeras specs entrarían sin red, y la constitución exige tests y detección de secretos (arts. 7 y 8).

Otra opción era unir `bootstrap` con la calculadora libre, para entregar algo útil al usuario final. Se propuso el 2026-12-07 porque `bootstrap` solo apenas tiene comportamiento visible. El usuario eligió `bootstrap` solo, sin indicar motivo.

## Goals

- Una persona con un clon limpio abre la nueva app siguiendo solo la documentación.
- La portada demuestra que el español y el inglés funcionan.
- Un cambio defectuoso se detecta de forma automática antes de integrarse.
- La web antigua queda conservada como referencia, y la pública no cambia.

## Non-goals / out of scope

- Funciones de producto: precios, calculadora, catálogo, hallazgos, marcas.
- Menú, secciones vacías o páginas «próximamente».
- Publicar en internet, aunque sea una preview; va en `pwa-release`.
- App instalable o uso sin conexión; va en `pwa-release`.
- Leer, migrar o borrar datos guardados por el usuario; va en `data-layer`.
- Recordar el idioma o detectarlo por el navegador; va en `i18n-a11y`.
- Mapa del sitio, reglas para bots y datos estructurados; va en `seo-geo-base`.
- Modo oscuro, logotipo nuevo, analítica o aviso de cookies: nadie lo ha pedido.

## Users & context

- **Quien desarrolla** (el usuario del proyecto y sus agentes): parte de un clon y quiere saber si su cambio es correcto.
- **Quien visita la portada en local:** comprueba que la app arranca en ambos idiomas.

No hay público final en esta entrega.

## What the user can do

- Quien desarrolla puede arrancar la app y lanzar todas las comprobaciones en su equipo. Necesita el clon y los requisitos documentados, sin cuentas ni claves.
- Quien propone un cambio hacia `develop` ve el resultado de las comprobaciones sin lanzarlas a mano.
- Quien abre la portada puede cambiar entre español e inglés, sin iniciar sesión.

## What result they get

Referencia de la portada, que se aprueba junto con esta spec:

```text
Español, en "/"                          Inglés, en "/en/"
+----------------------------------+     +----------------------------------+
| BoosterMath      [ES]  English   |     | BoosterMath      Español  [EN]   |
|                                  |     |                                  |
| BoosterMath                      |     | BoosterMath                      |
| Descubre el precio real de       |     | Find out the real price of       |
| cada sobre.                      |     | every booster pack.              |
+----------------------------------+     +----------------------------------+
```

El dibujo fija contenido y orden; no fija colores ni tipografía.

En las comprobaciones, el resultado es «correcto» o «fallo». Un fallo indica qué comprobación no pasó.

## What it must respect

- `main` y la web pública no cambian (ADR-003).
- La app antigua se conserva como referencia, fuera de la app nueva, de sus comprobaciones y de la publicación (ADR-004, ADR-020).
- Stack y separación en capas aprobados (constitución, arts. 3 y 4).
- Español e inglés con direcciones propias; contenido legible sin JavaScript (art. 12).
- Teclado, foco y contraste (art. 6); WCAG 2.1 AA (RNF-008).
- Sin secretos en el repositorio (art. 8, ADR-016).

## How it proves it

- Cada criterio se ejecuta y su salida queda en el informe de verificación de `bootstrap`.
- La portada deja capturas en ambos idiomas, en móvil y escritorio, para que el usuario las compare con la referencia.
- Cada comprobación demuestra que sabe fallar: se introduce un defecto a propósito, se guarda el fallo y se retira.
- El secreto de prueba es ficticio y nunca se sube.

## Behaviour

- **Main path:** quien desarrolla sigue la documentación y abre la portada. Al proponer un cambio, las comprobaciones se ejecutan solas.
- **Edge cases:** entrar directamente en la dirección inglesa muestra inglés. La dirección manda siempre sobre el idioma. Sin JavaScript se lee la portada y se puede pasar al otro idioma.
- **Error paths:** una dirección inexistente muestra un aviso y un enlace a la portada. Si falla una comprobación, el resultado global es «fallo», aunque las demás pasen.

## Acceptance criteria

**Arranque**

- **CA-01** — Given un clon limpio y los requisitos documentados, When se siguen solo los pasos del README, Then la portada se abre en local.
- **CA-02** — Given el proyecto preparado, When existen dependencias descargadas, resultados de compilación o un fichero local de claves, Then el control de versiones no los ofrece para subir.

**Portada**

- **CA-03** — Given la app en marcha, When se abre `/`, Then se ven los textos españoles de la referencia y la página se declara en español.
- **CA-04** — Given la app en marcha, When se abre `/en/`, Then se ven los textos ingleses de la referencia y la página se declara en inglés.
- **CA-05** — Given la portada en un idioma, When se elige el otro, Then cambian textos y dirección sin recargar la página.
- **CA-06** — Given un navegador sin JavaScript, When se abre la portada en cualquiera de los idiomas, Then se leen sus textos y se puede ir al otro idioma.
- **CA-07** — Given la portada, When se usa solo el teclado, Then se alcanza y activa el cambio de idioma con el foco visible.
- **CA-08** — Given la portada en ambos idiomas, When se analiza con una herramienta automática de accesibilidad, Then hay cero incumplimientos de WCAG 2.1 A y AA.
- **CA-09** — Given una ventana de 360 o 1440 píxeles de ancho, When se abre la portada, Then no hay desplazamiento horizontal ni errores en la consola.
- **CA-10** — Given la app en marcha, When se navega a una dirección inexistente, Then se ve un aviso y un enlace que lleva a la portada.

**Comprobaciones**

- **CA-11** — Given un proyecto sin defectos, When se propone un cambio hacia `develop`, Then todas las comprobaciones se ejecutan solas y terminan en «correcto».
- **CA-12** — Given un único defecto de esta lista, When se lanzan las comprobaciones, Then el resultado es «fallo» e identifica cuál no pasó: (a) regla de estilo, (b) error de tipos, (c) test unitario, (d) recorrido en navegador, (e) dependencia prohibida entre capas, (f) texto sin traducir en un idioma, (g) secreto ficticio.

**Lo que no cambia**

- **CA-13** — Given la web antigua tal como está en `main`, When se compara con la copia de referencia, Then sus ficheros son idénticos.
- **CA-14** — Given la copia de referencia, When se prepara la app nueva y se lanzan las comprobaciones de código, Then ningún fichero antiguo se entrega ni se analiza. La detección de secretos sí la revisa.
- **CA-15** — Given el trabajo terminado, When se revisa el repositorio remoto, Then `main` sigue en `bb3710a` y nada de este cambio publica en internet.
- **CA-16** — Given la app nueva, When se abre en un navegador, Then no ofrece instalarse ni deja nada preparado para usarse sin conexión.

## Points to clarify

- **pregunta abierta** — ¿Un «fallo» debe impedir técnicamente integrar en `develop`, o basta con que se vea? Impedirlo requiere que el usuario cambie los ajustes del repositorio. Recomendación: impedirlo.
- **suposición tomada** — Los metadatos completos de la portada (art. 12.2) y su comprobación (art. 7.6) esperan a `seo-geo-base`. *Base:* nada se publica todavía y el TO-DO los sitúa allí. *Riesgo:* si la constitución se aplica desde la primera ruta, hay que añadirlos aquí.
- **suposición tomada** — La web pública sale de `main`. *Base:* no existe rama `gh-pages`. *Riesgo:* si sale de `develop`, integrar este cambio alteraría la web; hay que confirmarlo antes de integrar.
- **suposición tomada** — Los datos del catálogo quedan con la copia de referencia hasta la spec `catalog`. *Base:* la portada no los usa. *Riesgo:* bajo; se recuperan de la copia.
- **decisión diferida** — En el corte a `main` hay que conservar el dominio y sustituir la app instalada en los dispositivos actuales; va en `pwa-release`.
- **decisión diferida** — Cobertura mínima de tests; se fija en `price-rule`.
