---
type: spec
title: Spec — Bootstrap
description: WHAT y WHY de la base de la nueva app — portada es/en y comprobaciones automáticas.
tags: [sdd, spec]
timestamp: 2026-12-07T15:16:40Z
topic: sdd
slug: bootstrap
branch: feature/bootstrap
status: approved
approved: 2026-12-07
---

# Spec — Bootstrap

> Slug: `bootstrap` · Status: approved · Created: 2026-12-07 · Approved: 2026-12-07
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
- Un cambio que no supera las comprobaciones obligatorias no puede integrarse en `develop`.
- La portada cumple desde el primer día los metadatos básicos en ambos idiomas.
- La web antigua queda conservada como referencia, y la pública no cambia.

## Non-goals / out of scope

- Funciones de producto: precios, calculadora, catálogo, hallazgos, marcas.
- Menú, secciones vacías o páginas «próximamente».
- Publicar en internet, aunque sea una preview; va en `pwa-release`.
- App instalable o uso sin conexión; va en `pwa-release`.
- Leer, migrar o borrar datos guardados por el usuario; va en `data-layer`.
- Detectar el idioma por el navegador; va en `i18n-a11y`.
- Datos estructurados (JSON-LD), mapa del sitio, reglas para bots, Twitter Cards e imagen para compartir; va en `seo-geo-base`.
- Contenido amplio, con fuentes y fecha, en la portada (art. 12.8); va en `seo-geo-base`, antes de publicar.
- Exigir la aprobación de otra persona para integrar, o un mínimo de rendimiento o de cobertura.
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
Español, en "/"                          Inglés, también en "/"
+----------------------------------+     +----------------------------------+
| BoosterMath      [ES]  English   |     | BoosterMath      Español  [EN]   |
|                                  |     |                                  |
| BoosterMath                      |     | BoosterMath                      |
| Descubre el precio real de       |     | Find out the real price of       |
| cada sobre.                      |     | every booster pack.              |
+----------------------------------+     +----------------------------------+
```

El dibujo fija contenido y orden; no fija colores ni tipografía.

Metadatos de la portada en cada idioma. El HTML inicial lleva los españoles; los ingleses se aplican al elegir inglés:

| Dato | Español | Inglés |
| --- | --- | --- |
| Idioma declarado (`<html lang>`) | `es` | `en` |
| Título | BoosterMath: precio real por sobre de productos TCG | BoosterMath: real price per TCG booster pack |
| Descripción | BoosterMath te ayuda a saber si un producto TCG está caro o barato según su precio real por sobre. | BoosterMath helps you tell whether a TCG product is cheap or expensive by its real price per booster pack. |
| Canonical | `https://boostermath.com.es/` | `https://boostermath.com.es/` |
| `hreflang` | Ninguno | Ninguno |
| Open Graph | Título, descripción y dirección de esta columna | Título, descripción y dirección de esta columna |

Comprobaciones **obligatorias** para integrar en `develop`:

| ID | Comprobación | Falla si… |
| --- | --- | --- |
| O1 | Estilo | Se incumple una regla de estilo |
| O2 | Capas | Una capa depende de otra que tiene prohibida |
| O3 | Tipos y compilación | Hay un error de tipos o la app no se genera |
| O4 | Tests unitarios | Falla algún test |
| O5 | Traducciones | Falta un texto en alguno de los idiomas |
| O6 | Recorridos en navegador | Falla algún recorrido de CA-03 a CA-07, CA-09 o CA-10 |
| O7 | Accesibilidad automática | axe detecta alguna incidencia A o AA |
| O8 | Metadatos | Falta o difiere un dato de la tabla anterior |
| O9 | Secretos | Se detecta un secreto |

Las nueve bloquean. Fallida, cancelada, pendiente o sin ejecutar significa «no se integra». La revisión manual de accesibilidad (CA-18) es condición de cierre de esta spec, no una comprobación automática.

En las comprobaciones, el resultado es «correcto» o «fallo». Un fallo indica qué comprobación no pasó.

## What it must respect

- `main` y la web pública no cambian (ADR-003).
- La app antigua se conserva como referencia, fuera de la app nueva, de sus comprobaciones y de la publicación (ADR-004, ADR-020).
- Stack y separación en capas aprobados (constitución, arts. 3 y 4).
- Una sola dirección para español e inglés; contenido en español legible sin JavaScript (art. 12, ADR-029).
- Teclado, foco y contraste (art. 6); WCAG 2.1 AA (RNF-008).
- Metadatos en cada ruta pública (art. 12.2), comprobados (art. 7.6). JSON-LD, mapa del sitio y reglas para bots, y el contenido del art. 12.8, esperan a `seo-geo-base` (ADR-025).
- Sin secretos en el repositorio: O9 y la detección propia de GitHub, que activa el usuario (art. 8.4, ADR-016).

## How it proves it

- Cada criterio se ejecuta y su salida queda en el informe de verificación de `bootstrap`.
- La portada deja capturas en ambos idiomas, en móvil y escritorio, para que el usuario las compare con la referencia.
- Cada comprobación demuestra que sabe fallar: se introduce un defecto a propósito, se guarda el fallo y se retira.
- El secreto de prueba es ficticio y nunca se sube; O9 se demuestra en local.
- El bloqueo se demuestra con una propuesta de prueba defectuosa, que se cierra sin integrar.
- La revisión manual deja fecha, quién la hizo y resultado de cada punto.

## Behaviour

- **Main path:** quien desarrolla sigue la documentación y abre la portada. Al proponer un cambio hacia `develop`, las nueve comprobaciones se ejecutan solas; si todas pasan, se puede integrar.
- **Edge cases:** la primera visita es en español y después se recuerda el idioma elegido. Con JavaScript, el cambio de idioma no recarga la página; sin JavaScript, no se ofrece. `/en/` es una dirección inexistente. Un cambio que solo toca documentación pasa por las mismas comprobaciones.
- **Error paths:** una dirección inexistente muestra un aviso y un enlace a la portada. Si una comprobación obligatoria no termina en «correcto», no se puede integrar.

## Acceptance criteria

**Arranque**

- **CA-01** — Given un clon limpio y los requisitos documentados, When se siguen solo los pasos del README, Then la portada se abre en local.
- **CA-02** — Given el proyecto preparado, When existen dependencias descargadas, resultados de compilación o un fichero local de claves, Then el control de versiones no los ofrece para subir.

**Portada**

- **CA-03** — Given una primera visita, When se abre `/`, Then se ven los textos españoles de la referencia y la página se declara en español.
- **CA-04** — Given la portada, When se elige inglés, Then se ven los textos ingleses de la referencia y la página se declara en inglés; y When se recarga, Then sigue en inglés.
- **CA-05** — Given la portada **con** JavaScript, When se elige el otro idioma, Then cambian textos y metadatos sin recargar la página ni cambiar la dirección.
- **CA-06** — Given la portada **sin** JavaScript, When se abre, Then se leen sus textos en español y no se ofrece cambiar de idioma.
- **CA-07** — Given la portada, When se usa solo el teclado, Then se alcanza y activa el cambio de idioma con el foco visible.
- **CA-08** — Given la portada en ambos idiomas, When se analiza con axe, Then detecta cero incidencias de WCAG 2.1 A y AA. Esto no demuestra por sí solo la conformidad AA; la completa CA-18.
- **CA-09** — Given una ventana de 360 o 1440 píxeles de ancho, When se abre la portada, Then no hay desplazamiento horizontal ni errores en la consola.
- **CA-10** — Given la app en marcha, When se navega a una dirección inexistente, Then se ve un aviso y un enlace que lleva a la portada.

**Comprobaciones**

- **CA-11** — Given un proyecto sin defectos, When se propone un cambio hacia `develop`, Then O1–O9 se ejecutan solas, terminan en «correcto» y GitHub permite integrar.
- **CA-12** — Given un único defecto propio de una de las comprobaciones O1–O9, When se lanzan, Then esa comprobación termina en «fallo» y se identifica por su nombre. Se prueba una vez por comprobación.

**Lo que no cambia**

- **CA-13** — Given la web antigua tal como está en `main`, When se compara con la copia de referencia, Then sus ficheros son idénticos.
- **CA-14** — Given la copia de referencia, When se prepara la app nueva y se lanzan las comprobaciones de código, Then ningún fichero antiguo se entrega ni se analiza. La detección de secretos sí la revisa.
- **CA-15** — Given el trabajo terminado, When se revisa el repositorio remoto, Then `main` no ha recibido commits de esta spec y nada de este cambio publica en internet.
- **CA-16** — Given la app nueva, When se abre en un navegador, Then no ofrece instalarse ni deja nada preparado para usarse sin conexión.

**Añadidos en clarify**

- **CA-17** — Given el HTML inicial de `/`, sin ejecutar JavaScript, When se inspecciona, Then contiene exactamente los metadatos de la columna española y ningún `hreflang`.
- **CA-18** — Given la portada en ambos idiomas, When una persona revisa orden de teclado, foco visible, contraste, ampliación al 200 % y lectura con lector de pantalla, Then los cinco puntos quedan registrados como correctos.
- **CA-19** — Given una propuesta hacia `develop` con alguna de O1–O9 fallida, pendiente o sin ejecutar, When se intenta integrar, Then GitHub lo impide, también a quien administra el repositorio.
- **CA-20** — Given la rama `develop`, When alguien intenta subir commits sin pasar por una propuesta, Then GitHub lo rechaza.

## Points to clarify

- **suposición tomada** — La web pública sale de `main`. *Base:* no existe rama `gh-pages`. *Riesgo:* si sale de `develop`, integrar este cambio alteraría la web; el usuario lo confirma en GitHub antes de integrar.
- **suposición tomada** — Los datos del catálogo quedan con la copia de referencia hasta la spec `catalog`. *Base:* la portada no los usa. *Riesgo:* bajo; se recuperan de la copia.
- **suposición tomada** — Open Graph básico entra aquí. *Base:* el art. 12.2 lo exige junto a los metadatos pedidos. *Riesgo:* bajo.
- **suposición tomada** — La revisión manual (CA-18) la hace el usuario. *Base:* un agente no puede juzgar por sí solo un lector de pantalla. *Riesgo:* si no hay nadie disponible, la spec no se cierra.
- **suposición tomada** — El bloqueo alcanza a administradores y a subidas directas. *Base:* sin ello, un cambio en rojo podría entrar igualmente. *Riesgo:* una urgencia exige cambiar la regla a mano.
- **suposición tomada** — GitHub permite esta regla en el plan actual. *Base:* sin comprobar; en repositorios privados puede requerir un plan de pago. *Riesgo:* CA-19 y CA-20 no serían alcanzables.
- **área no formulable** — Los commits automáticos de conocimiento llevan `[skip ci]`. Si uno encabeza una propuesta, sus comprobaciones podrían no ejecutarse y bloquearla; `plan` debe tratarlo.
- **decisión diferida** — En el corte a `main` hay que conservar el dominio y sustituir la app instalada en los dispositivos actuales; va en `pwa-release`.
- **decisión diferida** — Cobertura mínima de tests; se fija en `price-rule`.

## Clarifications

### 2026-12-07

- **¿Pueden esperar los metadatos?** → No: idioma, título, descripción, canonical y `hreflang` recíproco entran ya. JSON-LD, mapa del sitio y reglas para bots esperan. *Por qué:* el art. 12.2 no admite `/` y `/en/` sin metadatos. La suposición del borrador no se sostuvo.
- **¿Cómo cambia el idioma?** → Con JavaScript, sin recarga; sin él, enlace normal. *Por qué:* CA-05 y CA-06 se contradecían.
- **¿Qué demuestra la accesibilidad?** → Cero incidencias detectadas por axe, más revisión manual. *Por qué:* un analizador no puede demostrar la conformidad AA. Se elige axe porque Lighthouse usa ese mismo motor.
- **¿Cómo se comprueba que `main` no cambia?** → No recibe commits de esta spec. *Por qué:* fijar un commit fallaría por cambios ajenos.
- **¿Un fallo bloquea la integración en `develop`?** → Sí, con comprobaciones obligatorias definidas: O1–O9. *Por qué:* decisión del usuario, que pidió concretar la lista.
- **¿La portada debe cumplir ya el art. 12.8?** → No; se exige en `seo-geo-base`, antes de publicar. *Por qué:* hallazgo A3 de `analyze`; el usuario aceptó la corrección.

## Revisions

- **2026-12-07** — El usuario aprobó el borrador («apruebo»). Después pidió en `clarify` los cambios anteriores, así que la versión actual requiere una nueva aprobación.
- **2026-12-07** — El usuario aprobó la versión clarificada («si»), incluidas sus suposiciones.
- **2026-12-07** — Correcciones de `analyze` (A2 y A3) aplicadas a petición del usuario («aplica las correcciones»).
- **2026-12-07** — El usuario retira `/en/` (ADR-029). Cambian CA-03 a CA-06 y CA-17; las aclaraciones anteriores sobre `hreflang` y el enlace sin JavaScript quedan sustituidas.
