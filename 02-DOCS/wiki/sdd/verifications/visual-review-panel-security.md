# visual-review trozo 1, panel ronda 1, lente seguridad y privacidad

Sin hallazgos bloqueantes ni should-fix.

## Atacado
- `icon.ts`/`icon.html`: `name` es `IconName` (union cerrada) y el `@switch` pinta paths estáticos. Sin `innerHTML`, `bypassSecurityTrust*` ni `DomSanitizer` en `src/` (solo `host.innerHTML` en un spec existente). Los usos de `<app-icon>` pasan literales; el único dinámico es `toggle.icon` (product-item.ts:29-31, constantes). Ningún nombre sale de datos importados o del catálogo.
- Peticiones: `index.html` preload de `fonts/barlow-condensed-800.woff2` (relativo, mismo origen); `@font-face` con `/fonts/*.woff2` locales. Sin URL externa nueva.
- Terceros: `public/fonts/OFL.txt` (Barlow, SIL OFL 1.1) y `icon/LICENSE-lucide.txt` (ISC) presentes. `.woff2` con cabecera `wOF2`, 22 KB cada uno (subconjunto). Origen no verificable offline.
- Informes y capturas: grep de rutas Windows, `Users/`, usuario, correo, tokens en `verifications/visual-review*` y en los specs: sin coincidencias. Las capturas salen de `SEED` y `DATA` (nombres ficticios), no de datos reales.
- `e2e/visual-review.capture.spec.ts`: el único `evaluate` con DOM crea un `button` con `textContent` fijo (sin `innerHTML`); escribe solo en `02-DOCS/wiki/sdd/verifications/visual-review/`.

## Notas (nit, no bloquean)
- `check:secrets` no se ejecutó (gitleaks sin binario en win32, ya recogido en el informe de verify); el grep manual no halló secretos.
- No se pudo comprobar offline que los `.woff2` vengan de Google Fonts; conviene anotar el origen en el commit o en `OFL.txt`.

```json findings
[]
```
