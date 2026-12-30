---
type: progress
title: Progreso — Revisión visual 2
description: Correcciones visuales pedidas una a una por el usuario en la rama visual-review-2.
tags: [sdd, progress]
topic: sdd
slug: visual-review-2
---

# Progreso — Revisión visual 2

Rama `feature/visual-review-2`. Sin spec ni plan: el usuario pidió trabajar en pareja, con correcciones aplicadas directamente y las revisiones y pruebas al cierre.

## Estado

Lista para integrar (2026-12-30).

## Cierre

Comprobación final de `npm run check`:

| Paso | Resultado |
| --- | --- |
| style, layers, build | en verde |
| unit | en verde, 1723 pruebas, cobertura 100 % |
| i18n | en verde, 633 claves |
| e2e | 973 en verde y 1 en rojo: INP de `/favorites`, 209,8 ms con límite 200 (`e2e/search-filter-sort.spec.ts`). Aislada, 15 de 15 en verde; el umbral no se ha tocado |
| a11y, hydration | en verde, 700 y 44 pruebas |
| meta, secrets, ids, dup | en verde |

Tras esa ejecución hubo un último arreglo en el formulario de producto (un cambio hecho en otra pestaña se pisaba al guardar); después se repitieron `check:fast` y las pruebas e2e de ficha y catálogo (29 de 29), no la batería completa.

`npm run check:audit` en verde, con 1 vulnerabilidad moderada (`minimatch`). `npm run check:perf`, manual y fuera del cierre, falla en `/tools`: CLS 0,524 (límite 0,1) y LCP unos 3060 ms (límite 544), porque la página se pinta en el cliente (ADR-076). Sin corregir.

Revisión: tres revisores (corrección, seguridad y pruebas) y dos rondas de verificación sobre las correcciones. Se corrigieron la pérdida de una foto al reintentar tras llenar el almacenamiento, el cierre del panel al seleccionar texto, una edición creada sin cambios, una precarga duplicada y huecos de pruebas. Antes, las pruebas sacaron a la luz fallos de foco y de desborde a 320 px.

`tools/check-meta.mjs` y `tools/check-site.mjs` dejan de exigir fecha visible en las fichas de expansión (ADR-085); en el resto de páginas se sigue exigiendo. Los controles compactos se prueban a 24 px (ADR-087). Varios criterios de specs anteriores describen la interfaz antigua y se han reescrito o retirado en las pruebas.

## Qué se ha hecho

| Área | Cambios |
| --- | --- |
| Cabecera y navegación | Menú «Más» de tres puntos, ayudas que se cierran solas, tema e idioma, flechas flotantes para ir arriba y abajo, sin enlaces de vuelta, página 404 |
| Portada y sobre | Logo y número de expansiones, colores del sobre, apertura con cartas rectangulares y dorso de anillos |
| Identidad | Mascota reutilizable, anillos animados (ADR-078), logos de expansiones en dos idiomas |
| Expansiones | Cabecera centrada sobre verde, códigos asiático y europeo, sin fecha ni texto de tipos de cambio (ADR-085), ventana rediseñada y catálogo no editable (ADR-086) |
| Carta de producto | Imagen 4:3 propia por producto (ADR-079), giro desde la esquina, reverso nuevo, iconos de acción, precio compacto, extras y formulario sobre la carta (ADR-080), aviso al marcar como obtenido, colores del veredicto |
| Hallazgos | Ventana rediseñada, orden y disponibilidad (ADR-083) |
| Filtros | Botón flotante y panel lateral con rango de precio (ADR-082) |
| Formularios y ventanas | Etiqueta flotante, obligatorios, campos numéricos, buscador de expansiones, muestras de color (ADR-084), cierre al pulsar fuera (ADR-081), botones de papelera |
| Herramientas | Página `/tools` sin `/calculadora` (ADR-076), valores por defecto y bloque de tipos visible |
| Calendario, datos y legal | Papelera en lugar de la equis, muestras de color, avisos rediseñados, titular y correo en el aviso legal |

## Pendiente de decidir por el usuario

- Los productos sin PVP se ven en gris: buscar los PVP que faltan (recomendado) o cambiar el aspecto.
- Ya no hay ninguna página pública indexable con la calculadora (ADR-076).
- Los anillos no se detienen con «Sin animaciones» (ADR-077).
- Las páginas de expansión no muestran fecha de actualización (ADR-085).
- Códigos europeos de Flowing Fists y 30 aniversario, pendientes de confirmar.
- El logo definitivo en vector y el texto legal siguen pendientes de tareas anteriores.
- Nombres muy largos con puntos suspensivos en la carta a partir de 1280 px (ADR-080).
- Salto de contenido al cargar `/tools` (`check:perf`).
- La guía de código del vault está sin regenerar.

## Corrección tras la CI de la PR 90 (2026-12-30)

- Fallo: en inglés, con las fuentes del servidor, "1 booster" pisaba los botones de marca en fichas estrechas (360, 375 y 768 px).
- Arreglo: en fichas de menos de 13rem, botones de 24 px, huecos menores y contador a 0.625rem; el contador baja de línea solo si no cabe.
- Controles: tests `check:fast` en verde (1723 unitarios) y Playwright product-card, product-preview y marks 196/196; build: no ejecutado aparte (lo cubre la CI); seguridad: no aplica (estilos y prueba); trazabilidad: AC18.
- La accesibilidad trozo 1/4 se canceló al instalar el navegador (15 min) sin ejecutar pruebas.
