# Harness decisions

- Accepted plan `386d5b9d4cf80def01a426b4d4706ecf91b4764aaa6b4f1593ffa793a1d5bb37`.
- Project kind: software.
- SDD: deferred.

- Accepted plan `ae1e06974a51c859d591a13aa749243d89a2fa0886cb2da231da0246cb36332b`.
- Project kind: software.
- SDD: selected.

## 2026-12-07 — La detección de secretos no lee la configuración del repositorio (bootstrap, T013)

- Contexto: un `.gitleaks.toml` o un `.gitleaksignore` añadido en una propuesta apagaba O9.
- Opciones: fijar la configuración desde el comprobador; fallar si el fichero existe; dejarlo a la revisión humana.
- Decisión: la configuración se fija desde el comprobador, y O9 falla si existe `.gitleaksignore` (decisión del usuario).
- Por qué: ninguna propuesta puede ocultar un secreto por esas vías; hoy no hay falsos positivos. Una excepción futura se haría en el comprobador.

## 2026-12-07 — OpenCode queda como terminal auxiliar de documentación

- Contexto: Claude Code ejecuta el harness y las fases RSC; OpenCode se usa para documentar, revisar y llevar git sin gastar tokens de Claude.
- Opciones: mantener OpenCode fuera del flujo; usarlo como terminal auxiliar; instalar RSC también en OpenCode.
- Decisión: OpenCode solo documenta, revisa y lleva git. No implementa código ni ejecuta fases RSC.
- Por qué: conserva los hooks y guards de Claude Code como única vía de implementación y evita editar los mismos archivos desde dos terminales.
- Consecuencia: `/documentar` vive en OpenCode y sincroniza `02-DOCS` con el vault; el handoff es `progress/<slug>.md` más git.
