---
type: review
title: Revisión — Skills del harness
description: Revisión de cierre de harness-skills con tres revisores, sin bloqueos.
tags: [sdd, review]
timestamp: 2026-12-07T21:45:00Z
topic: sdd
slug: harness-skills
source_state: 72b8eaa (clean)
---

# Revisión — Skills del harness

10 hallazgos: 0 bloqueos, 2 por corregir, 6 menores y 2 preguntas. Riesgo: nivel 2. Veredicto: aprobada con observaciones; falta la aprobación humana de la PR.

## Evidencia

- Seguridad: leídos los 72 archivos; sin código malicioso, texto oculto, hooks ni permisos.
- Origen: archivos idénticos a los commits registrados (comprobado por dos revisores).
- Pruebas: los siete criterios se cumplen; `npm run check` termina con código 0.

## Hallazgos

Los dos «por corregir» los contrastó el agente principal, no `finding-verifier`.

| Hallazgo | Resultado |
| --- | --- |
| El plan de `bootstrap` cita un script de la skill retirada (T009 y T021) | Cierto, sin efecto: son tareas cerradas y el plan es histórico |
| El contenido de las skills no se comprueba automáticamente | Aceptado: Git muestra cualquier cambio y los commits de origen permiten repetir la comparación |
| La guía de Signal Forms propone `toFixed(2)`, que no respeta el idioma | Pendiente: en `price-rule` se formatea según el idioma |
| Las skills sugieren instalar paquetes o publicar; la prioridad de las normas solo consta en la spec | Prevalecen las prohibiciones de `AGENTS.md` |
| Sin comprobar si `rsc upgrade` conserva las skills externas (nit y pregunta) | Pendiente: mirarlo antes de actualizar RSC |
| El informe de `bootstrap` dice que las skills no se versionan | Histórico: era cierto en su fecha |
| `npm run check` y `rsc doctor` no validan las skills | Cierto: AC1 a AC4 y AC7 se comprueban aparte |
| Un revisor no pudo comprobar AC2 | Resuelto por los otros dos |

## Cómo deshacer

Revertir el merge de la PR y ejecutar `npx @ericrisco/rsc@4.2.3 sync`. No afecta a la app.
