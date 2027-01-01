---
type: spec
status: borrador
date: 2027-01-01
branch: feature/flujo-produccion
---

# Spec — Flujo a producción

## Problem & why

La aplicación nueva está completa en `develop`, pero boostermath.com.es sigue sirviendo la web estática antigua desde la raíz de `main`. El flujo actual prohíbe tocar `main` y publica con una etiqueta `v*`. El usuario quiere que la aplicación nueva sea la producción y que, desde ahí, las mejoras que funcionen lleguen a `main` y se publiquen solas.

## Cost of not building it

La web pública sigue siendo la antigua. Cada mejora se queda en `develop` sin llegar a nadie, y el harness sigue prohibiendo el camino que el usuario quiere usar.

## The cheapest alternative

Publicar con la etiqueta `v*` que ya existe y no cambiar nada más. Pone la aplicación nueva en producción, pero deja `main` con la web antigua y exige un paso manual por publicación. El usuario quiere que `main` sea el reflejo de producción.

## Goals

- `develop` es el entorno de integración y de prueba; `main` es producción.
- Integrar en `main` publica la aplicación sin más pasos.
- El primer corte se hace sin dejar la web caída y con vuelta atrás.
- Harness, CI y documentación describen el flujo nuevo.

## Non-goals / out of scope

- Preview online de `develop` o de las PR.
- Más entornos que local (`develop`) y producción.
- Guardar la dist en `main` o en `develop`.
- Numeración de versiones, notas de publicación o publicación programada.
- Cambios en la aplicación, incluido poner en verde `check:perf`.
- Borrar `old/`.

## Users & context

Una sola persona desarrolla y administra el repositorio. Trabaja con agentes que abren ramas y PR. Los visitantes de boostermath.com.es, algunos con la app antigua instalada, son los afectados por el corte.

## What the user can do

- Integrar features en `develop` mediante PR, como hoy.
- Probar `develop` en local con `npm run build:site` y `npm run preview`.
- Cuando hay un paquete listo, abrir una PR de `develop` a `main` e integrarla. El merge es siempre suyo.
- Hacer el primer corte siguiendo una lista de pasos ordenada.
- Volver a la versión anterior de producción con pasos escritos.

## What result they get

- Tras integrar en `main`, boostermath.com.es sirve la aplicación construida desde ese estado, sin ninguna acción más.
- Integrar en `develop` no cambia la web.
- Si una comprobación falla, la web no cambia y el flujo queda en rojo.
- Referencia mecánica: el contenido de la rama `gh-pages` es la build de publicación del commit integrado en `main`, y nada más.

## What it must respect

- El dominio `boostermath.com.es` se conserva.
- Nada se publica sin pasar las comprobaciones de publicación actuales (`check:release`), incluidos el análisis de secretos del historial y los textos pendientes.
- Los datos guardados por los usuarios y el relevo de la app antigua instalada (spec `pwa-release`, AC6).
- `old/` no se publica.
- `main` solo cambia mediante PR; se mantienen los rulesets de `develop` y `main`.
- La publicación sigue siendo la única que puede escribir en el repositorio.
- Las ramas de feature siguen saliendo de `develop` y sus PR van contra `develop`. Ningún agente integra en `main` ni empuja directamente.
- Sustituye los criterios AC13 y AC14 de `pwa-release` y ADR-089 (ADR nuevo); ADR-014 sigue vigente. Cambia la sección de ramas de la constitución, que requiere aprobación del usuario.

## How it proves it

- Comprobaciones automáticas sobre el flujo de publicación: qué lo dispara, qué lo bloquea y qué escribe, ejecutando sus pasos contra un repositorio temporal.
- Comprobaciones de PR en verde en una PR a `main`.
- En el corte: primera publicación real, web comprobada en escritorio y móvil, y registro en `progress/flujo-produccion.md`.

## Behaviour

- Principal: PR de `develop` a `main`, comprobaciones en verde, el usuario integra, se comprueba la publicación, se actualiza `gh-pages` y Pages sirve la versión nueva.
- La publicación por etiqueta `v*` deja de existir una vez hecho el corte.
- Error: si la comprobación de publicación falla, no se publica y la web sigue con la versión anterior.
- Error: si Pages no acepta la petición de construcción, el flujo queda en rojo y hay un paso manual escrito.
- Borde: dos integraciones seguidas en `main` no publican a la vez y queda publicada la última.
- Borde: una PR a `main` que no venga de `develop` sigue la respuesta a P2.

### Primer corte (propuesta, pendiente de P4)

1. Aprobar la paridad (TO-DO 1.16).
2. Con la publicación por etiqueta actual, etiquetar `develop`. Crea `gh-pages`; la web no cambia.
3. Admitir `gh-pages` en el entorno `github-pages` y cambiar el origen de Pages a `gh-pages`, raíz. La aplicación nueva pasa a ser pública.
4. Comprobar el dominio, la web y la instalación en un móvil real, también sobre la app antigua instalada. Vuelta atrás: devolver el origen a `main`.
5. Integrar en `develop` esta feature.
6. Ajustar el ruleset de `main` con las comprobaciones requeridas.
7. Abrir e integrar la PR de `develop` a `main`. Publica sola y `main` pasa a tener la aplicación nueva.

Integrar en `main` antes del paso 3 deja la web caída.

## Acceptance criteria

- AC1: Dado el repositorio, cuando llega un cambio a `main`, entonces se lanza la publicación.
- AC2: Dado el repositorio, cuando se integra en `develop`, se abre una PR o se crea una etiqueta, entonces no se publica nada.
- AC3: Dada una publicación con una comprobación en rojo o con textos pendientes, cuando se ejecuta, entonces `gh-pages` no cambia.
- AC4: Dada una publicación en verde, cuando termina, entonces `gh-pages` contiene solo la build, con el dominio `boostermath.com.es` y sin `old/`.
- AC5: Dada una publicación en verde y Pages sirviendo `gh-pages`, cuando termina la subida, entonces se pide a Pages que construya.
- AC6: Dada una PR contra `main`, cuando se abre o se actualiza, entonces se ejecutan las mismas comprobaciones que contra `develop`.
- AC7: Dados los documentos del harness y del repositorio, cuando se revisan, entonces describen features contra `develop`, publicación al integrar en `main` y merge de `main` solo del usuario, y ninguno manda publicar con etiqueta.
- AC8: Dada la sección de publicar, cuando el usuario la lee, entonces encuentra los pasos del primer corte en orden, el de cada publicación normal y el de volver atrás.

## Points to clarify

- **pregunta abierta** P1 — Paridad y `check:perf`. La constitución impide integrar en `main` sin paridad verificada y aprobada, y `check:perf` está en rojo. Recomendado: el usuario revisa la app en local, aprueba la paridad y `check:perf` queda pendiente sin bloquear el corte.
- **pregunta abierta** P2 — Vuelta atrás y arreglos urgentes. Recomendado: todo pasa por `develop`; para volver atrás se revierte en `develop` y se lleva a `main`. Alternativas: rama de arreglo directa a `main` y vuelta a `develop`; conservar la etiqueta `v*` para republicar una versión anterior.
- **pregunta abierta** P3 — PR de `develop` a `main`. Recomendado: la abre el agente solo cuando el usuario lo pide, nunca en piloto automático; el merge es del usuario. Alternativa: la abre siempre el usuario.
- **pregunta abierta** P4 — Primer corte. Recomendado: usar una vez la etiqueta actual antes de retirarla (pasos de arriba), sin caída. Alternativa: integrar directamente en `main` y cambiar el origen de Pages cuando exista `gh-pages`, con la web caída unos minutos.
- **suposición tomada** — Las comprobaciones de PR a `main` son las mismas que las de `develop`, también las que están en observación. *Base:* acordado «comprobaciones en PR a `main`». *Riesgo:* si se quieren menos, cambia AC6.
- **suposición tomada** — No hace falta un botón de publicación manual; se relanza el flujo fallido desde Actions. *Base:* publicar es integrar. *Riesgo:* si se quiere republicar sin cambios, se añade.
