# BoosterMath

BoosterMath te ayuda a saber si un producto TCG está caro o barato según su precio real por sobre.

Esta rama contiene la nueva app, en Angular. De momento solo tiene una portada en español e inglés. La web pública, [boostermath.com.es](https://boostermath.com.es), sigue siendo la anterior: su código está en `main` y hay una copia de referencia en [`old/`](old/README.md).

## Arrancar

Necesitas [Node.js](https://nodejs.org) 26 y Git.

```bash
git clone --branch develop https://github.com/SA-full-stack-developer/boostermath.git
cd boostermath
npm ci
npm start
```

Abre <http://localhost:4200> para verla en español, o <http://localhost:4200/en/> en inglés.

`npm ci` puede avisar de scripts de instalación bloqueados. No hace falta aprobarlos.

## Comprobar un cambio

Instala una vez el navegador de las pruebas:

```bash
npx playwright install chromium
```

Después lanza todas las comprobaciones:

```bash
npm run check
```

Son las mismas nueve que se ejecutan en GitHub. En [CONTRIBUTING.md](CONTRIBUTING.md) está qué revisa cada una.

## Documentación

Alcance, arquitectura, decisiones y plan: [`02-DOCS/wiki/`](02-DOCS/wiki/index.md).
