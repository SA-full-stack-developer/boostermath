# Harness decisions

- Accepted plan `386d5b9d4cf80def01a426b4d4706ecf91b4764aaa6b4f1593ffa793a1d5bb37`.
- Project kind: software.
- SDD: deferred.

- Accepted plan `ae1e06974a51c859d591a13aa749243d89a2fa0886cb2da231da0246cb36332b`.
- Project kind: software.
- SDD: selected.

## 2026-12-07 — La detección de secretos no lee la configuración del repositorio (bootstrap, T013)

- Contexto: un `.gitleaks.toml` añadido en una propuesta apagaba O9.
- Opciones: fijar la configuración desde el comprobador; fallar si el fichero existe; dejarlo a la revisión humana.
- Decisión: fijarla desde el comprobador. `.gitleaksignore` se mantiene.
- Por qué: cierra la vía global y conserva la excepción concreta que admite el plan.
