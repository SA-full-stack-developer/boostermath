# Progreso — Guardado local

Rama `feature/storage`. Spec: [storage](../specs/storage.md). Piloto automático tras la aprobación del 2026-12-08; commit, subida y PR requieren permiso.

## Decision queue

- `review-after` — La protección se comprueba también al guardar (suposición de `clarify`).
- `review-after` — El idioma se guarda con versión en su misma clave (suposición de `clarify`).
- `review-after` — Un dato que no se pudo leer al abrir no se sobrescribe sin confirmación (hallazgo de la revisión).

## T001 a T004 — 2026-12-08

- Estado: completas.
- Rojo y verde: 40 pruebas fallaban con los módulos vacíos; ahora pasan 178 en total.
- Riesgo 1; un revisor, dos rondas. Evidencias en la [verificación](../verifications/storage-2026-12-08.md).
- Commit y PR autorizados por el usuario.
