---
author: SA-full-stack-developer
branch: feature/sin-knowledge-sync
status: in-progress
---
# Sin sincronización de RSC

## Intent

Con la sincronización apagada, la comprobación de documentos bloquea `/nueva-tarea`. El usuario pide quitarla y que el comando siga funcionando.

## Scope

Dentro: retirar `tools/check-docs-sync.mjs` y sus pruebas, y adaptar `/nueva-tarea`, `/estado` y sus documentos. Fuera: borrar `rsc/knowledge`.

## Checklist

- [x] `/nueva-tarea` compara la rama nueva con `origin/develop`.
- [x] Ningún comando usa el script retirado.
- [x] `npm run check` termina con 0.
- [x] Revisión independiente.

## Evidence

- Un revisor ejecutó en un clon los pasos de Git de `/nueva-tarea`: crea la rama desde el `origin/develop` actualizado y se detiene con cambios sin guardar, un nombre no válido o una rama que ya existe.
- La confirmación final acepta una rama idéntica a `develop` y rechaza una con cambios o atrasada.
- Corrección, seguridad y pruebas aprueban; solo detalles de documentación, corregidos.
- `npm run check` termina con 0.
- RSC lo clasifica como tier 2 porque cambia comandos: exige spec y tres revisores.

## Next

Integrar la PR, cuando el usuario lo decida.
