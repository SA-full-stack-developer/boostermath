---
type: review
title: Revisión de cierre — SEO y GEO base
description: Panel de tres refutadores sobre toda la feature; sin bloqueos, siete correcciones hechas y tres puntos aceptados.
tags: [sdd, review]
timestamp: 2026-12-14T23:00:00Z
topic: sdd
slug: seo-geo-base
---

# Revisión de cierre — SEO y GEO base

11 hallazgos: 0 bloqueos, 7 para corregir (todos corregidos), 2 descartados como fallo, 2 detalles sin corregir. **APPROVE.**

- Rango: `6c1ee2b..6bcfbad` (76 ficheros, ~3600 líneas). Correcciones: `0a293b3`.
- Panel (Sonnet): corrección, seguridad y pruebas, una vez. Segunda ronda: `finding-verifier` sobre el delta, sin fallos.
- El tamaño supera `review_budget`; cada revisor leyó el diff en bloques.

## Hallazgos y resultado

| Lente | Hallazgo | Resultado |
| --- | --- | --- |
| Pruebas | Ninguna prueba veía la fecha en inglés (AC12) | Corregido; el mutante ya falla |
| Pruebas | Los enlaces «ver también» podían salir en español (AC18) | Corregido; el mutante ya falla |
| Pruebas | La prueba de AC12 daba por buena la nota de tipos en español | Corregido: nota en inglés (decisión del usuario, 2026-12-14) |
| Pruebas | `check-release` podía salir con éxito con huecos (AC21) | Corregido; el mutante ya falla |
| Pruebas | `check-meta` no tenía ningún fallo inducido | Corregido; `check-meta.test.mjs` |
| Seguridad | La privacidad negaba enviar el nombre propio que va en la dirección | Texto corregido; pendiente de aprobación del usuario |
| Corrección | `dateModified` del catálogo era la fecha de la página | Descartado como fallo (cumplía el plan); el usuario pidió cambiarlo y se cambió |
| Corrección | `Dataset` apunta a `games.json`, que no trae los productos | Descartado: es lo que fija el plan. Mejora opcional |
| Corrección | Con fechas empatadas, la nota del juego sale de la primera expansión | Sin corregir (detalle) |
| Corrección | Nada obliga a cambiar `updated` al cambiar datos o textos | Sin corregir: límite aceptado en el plan (R6) |
| Corrección y pruebas (2.ª ronda) | `check-meta.test.mjs` no vería que se quite una llamada a las reglas | Sin corregir (detalle) |

Ya conocidos antes del panel y sin corregir: con catálogo parcial, una expansión sin cargar conserva el `<head>` de la página anterior.
