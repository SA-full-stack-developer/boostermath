---
type: verification
title: Verificación — Crear y editar juegos y expansiones — 2026-12-09 (r2)
description: Nueva ejecución del control completo tras las correcciones de la revisión de cierre.
tags: [sdd, verification]
timestamp: 2026-12-09T13:40:00Z
topic: sdd
slug: catalog-edit
source_state: 494eb66 (dirty; la rama sin commit y cambios de otra terminal en el árbol)
---

# Verificación — Crear y editar juegos y expansiones — 2026-12-09 (r2)

**PASS** — sustituye las cifras de [la primera verificación](catalog-edit-2026-12-09.md). Los criterios y su evidencia siguen igual, con estas pruebas nuevas:

- AC5: subida del logo de una expansión, con recarga (E2E).
- AC4: un `data:image` escrito en el enlace se rechaza (unitaria de `image-field`).
- AC6: la confirmación de borrar un juego nombra solo lo que se borra (unitaria de `CatalogEditor`).
- AC7: los límites siguen tras mostrar los juegos ocultos (E2E).
- AC8: borrar los datos de una expansión olvida un guardado fallido (unitaria de `StorageService`).
- AC11: `noindex` en una expansión propia (E2E).
- AC13: el foco va al título si el control que abrió el diálogo ya no existe (unitaria de `form-modal`).

## Control completo

`npm run check` termina con 0. Son 417 pruebas unitarias, 70 recorridos en navegador y 8 de accesibilidad, con 116 claves en es y en, 12 páginas publicadas iguales y sin secretos. `npm audit` da 0 vulnerabilidades.

## Capas no ejecutadas

Las mismas que en la primera verificación. Además:

- **SUSTITUIDA** — AC12 con el formulario abierto: mientras un diálogo modal está abierto, el selector de idioma no se puede usar. La prueba cambia de idioma con el formulario cerrado y comprueba los textos y los errores en inglés.

## Verdict: PASS
