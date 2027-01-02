import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const guide = read('CONTRIBUTING.md');
const docs = Object.fromEntries(
  [
    'AGENTS.md',
    '02-DOCS/wiki/sdd/constitution.md',
    '02-DOCS/wiki/product/arquitectura.md',
    '02-DOCS/wiki/product/documentacion.md',
  ].map((file) => [file, read(file)]),
);

const section = (text, heading) => {
  const level = heading.indexOf(' ');
  const lines = text.split('\n');
  const start = lines.indexOf(heading);
  assert.notEqual(start, -1, `there is no ${heading} section`);
  const end = lines.findIndex(
    (line, index) => index > start && new RegExp(`^#{1,${level}} `).test(line),
  );
  return lines.slice(start, end === -1 ? lines.length : end).join('\n');
};

const inOrder = (text, patterns) => {
  const steps = text.split('\n').filter((line) => /^\d+\. /.test(line));
  assert.equal(steps.length, patterns.length);
  patterns.forEach((pattern, index) => assert.match(steps[index], pattern));
  return steps;
};

const FORMER_RULES = [
  /no (se )?toques? `?main/i,
  /`main` no se toca/i,
  /no se toca hasta el corte/i,
  /(nada|ninguna) contra `main`/i,
  /cambios en `main` antes del corte/i,
  /`main` (publica|conserva) la web (actual|pública)/i,
];

test('[flujo-produccion] AC7 no document keeps the former rules about main', () => {
  for (const [file, text] of Object.entries({ ...docs, 'CONTRIBUTING.md': guide })) {
    for (const rule of FORMER_RULES) {
      assert.doesNotMatch(text, rule, file);
    }
  }
});

test('[flujo-produccion] AC7 the documents say who publishes and how', () => {
  const agents = docs['AGENTS.md'];
  assert.match(agents, /las PR de feature van contra `develop`/);
  assert.match(agents, /Nunca merge, push forzado ni push a `main`/);
  assert.match(agents, /PR de `develop` a `main` solo si el usuario la pide/);
  assert.match(agents, /tras comprobar que Pages sirve `gh-pages`/);
  const article = section(
    docs['02-DOCS/wiki/sdd/constitution.md'],
    '## Artículo 9 — Git y entrega',
  );
  assert.match(article, /`main` es producción\. Integrar en `main` publica la web/);
  assert.match(
    article,
    /`main` solo cambia mediante una PR desde `develop`, que integra el usuario/,
  );
  for (const file of Object.keys(docs).filter((name) => name.startsWith('02-DOCS/wiki/product/'))) {
    assert.match(docs[file], /integrar en `main` publica/i, file);
    assert.match(docs[file], /CONTRIBUTING\.md/, file);
  }
});

test('[flujo-produccion] AC7 the version tag only appears in the first cut', () => {
  const rest = guide.replace(section(guide, '### Primer corte'), '');
  assert.doesNotMatch(rest, /`v\*`/);
  assert.doesNotMatch(rest.slice(rest.indexOf('## Publicar')), /etiqueta/i);
  for (const [file, text] of Object.entries(docs)) {
    assert.doesNotMatch(text, /`v\*`/, file);
  }
});

test('[flujo-produccion] AC8 the first cut lists its requirements and its six steps in order', () => {
  const cut = section(section(guide, '## Publicar'), '### Primer corte');
  assert.match(cut, /`check:perf` en verde/);
  assert.match(cut, /paridad[^.]*aprobada/);
  assert.match(cut, /antes del paso 2 deja la web caída/);
  const steps = inOrder(cut, [
    /etiqueta `v\*` sobre `develop`/,
    /origen de Pages a la rama `gh-pages`/,
    /móvil real/,
    /disparador por etiqueta/,
    /regla de `main`/,
    /PR de `develop` a `main`/,
  ]);
  assert.match(steps[1], /admite la rama `gh-pages`/);
  assert.match(
    steps[2],
    /devuelve el origen a `main`, para y no sigas[^.]*repite desde el paso 1 con una etiqueta nueva/,
  );
  assert.match(steps[3], /solo publica un push a `main`/);
  assert.match(steps[5], /comprueba que Pages sirve `gh-pages`.*integra la PR/i);
});

test('[flujo-produccion] AC8 publishing and going back both pass through develop', () => {
  const publishing = section(guide, '## Publicar');
  inOrder(section(publishing, '### Publicación normal'), [
    /`develop`/,
    /PR de `develop` a `main`/,
    /commit de merge/,
    /`Publish`/,
  ]);
  const back = section(publishing, '### Volver atrás');
  assert.match(back, /[Rr]evierte[^.]*`develop`[^.]*PR a `main`/);
});

test('[flujo-produccion] AC7 the rules of both branches require the twelve checks', () => {
  const setup = section(guide, '## Configurar GitHub');
  assert.match(section(setup, '### Regla de `develop`'), /los doce estados/);
  const main = section(setup, '### Regla de `main`');
  assert.match(main, /los doce estados/);
  assert.match(main, /^- Marca \*\*Require a pull request before merging\*\*/m);
  assert.match(main, /\*\*Merge\*\*/);
  assert.match(main, /no marques \*\*Require branches to be up to date/i);
});
