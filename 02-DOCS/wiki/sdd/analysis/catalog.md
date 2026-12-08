---
type: analysis
title: Análisis — Consultar el catálogo y calcular precios
description: Contraste de spec, plan y tareas de catalog.
tags: [sdd, analysis]
timestamp: 2026-12-08T22:10:00Z
topic: sdd
slug: catalog
---

# Análisis — Consultar el catálogo y calcular precios

**GATE: PASS.** AC1 a AC15 tienen tarea y prueba; ninguna tarea carece de criterio.

| Punto | Resolución |
| --- | --- |
| Art. 3.4 pide NgRx Signals y la spec no admite dependencias | Sin estado propio que gestionar, ADR-027 lo aplaza |
| Arquitectura §3.3 pide schemas en formularios | No hay formularios: son controles sueltos. Los schemas llegan con `catalog-edit` |
| RF-004 pide crear una expansión desde el juego vacío | La spec lo difiere a `catalog-edit` |
| Art. 7.6 pide JSON-LD | ADR-025 lo sitúa en `seo-geo-base`, antes de publicar |
