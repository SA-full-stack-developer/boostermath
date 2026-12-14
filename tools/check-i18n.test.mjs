import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  rmdirSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { findLiteralTexts } from './check-i18n.mjs';

const texts = (source, file = 'card.html') =>
  findLiteralTexts(source, file).map(({ text }) => text);

const inline = (metadata) => `@Component({ selector: 'app-card', ${metadata} })\nclass Card {}`;

const ATTRIBUTES = [
  'aria-label',
  'aria-description',
  'aria-placeholder',
  'aria-roledescription',
  'aria-valuetext',
  'title',
  'alt',
  'placeholder',
  'label',
  'heading',
  'message',
  'confirmLabel',
  'restoreLabel',
  'emptyLabel',
];

test('rejects literal text nodes, also inside control flow blocks', () => {
  assert.deepEqual(texts('<p>Hola</p>'), ['Hola']);
  assert.deepEqual(texts('<p>Total: {{ total() }}</p>'), ['Total:']);
  assert.deepEqual(
    texts(
      '@if (a) {<b>Uno</b>} @else {<b>Dos</b>} @for (x of y; track x) {Tres} @empty {Cuatro}' +
        '@switch (s) { @case (1) {Cinco} }' +
        '@defer {Seis} @placeholder {Siete} @loading {Ocho} @error {Nueve}' +
        '<ng-template><i>Diez</i></ng-template><ng-content>Once</ng-content>',
    ).sort(),
    ['Cinco', 'Cuatro', 'Diez', 'Dos', 'Nueve', 'Ocho', 'Once', 'Seis', 'Siete', 'Tres', 'Uno'],
  );
});

test('rejects every literal text attribute, static or bound', () => {
  for (const name of ATTRIBUTES) {
    assert.deepEqual(texts(`<app-x ${name}="Texto"></app-x>`), ['Texto'], name);
    assert.deepEqual(texts(`<app-x [${name}]="'Texto'"></app-x>`), ['Texto'], name);
    assert.deepEqual(texts(`<app-x [attr.${name}]="'Texto'"></app-x>`), ['Texto'], name);
    assert.deepEqual(texts(`<app-x ${name}="Borrar {{ a }}"></app-x>`), ['Borrar'], name);
    assert.deepEqual(texts(`<app-x [${name}]="'a.b' | translate"></app-x>`), [], name);
  }
});

test('rejects literal strings that reach the screen through an expression', () => {
  assert.deepEqual(texts("<p>{{ 'Texto' }}</p>"), ['Texto']);
  assert.deepEqual(texts("<p>{{ a ? 'Sí' : 'No' }}</p>"), ['Sí', 'No']);
  assert.deepEqual(texts("<p>{{ name() ?? 'Nadie' }}</p>"), ['Nadie']);
  assert.deepEqual(texts("<p>{{ 'Total ' + total() }}</p>"), ['Total']);
  assert.deepEqual(texts('<p>{{ `Total ${total()}` }}</p>'), ['Total']);
  assert.deepEqual(texts("<p>{{ 'Texto' | uppercase }}</p>"), ['Texto']);
  assert.deepEqual(texts('<app-x [label]="a ? \'Uno\' : name()" />'), ['Uno']);
});

test('accepts translations, data and attributes without letters', () => {
  assert.deepEqual(
    texts(
      "<p class=\"card\" lang=\"es\">{{ 'a.b' | translate }} {{ (x ? 'a.b' : 'c.d') | translate }}</p>" +
        "<p>{{ price() | percent }} · {{ kind() === 'box' ? count() : total('all') }} %</p>" +
        '<img alt="" [alt]="name()" [title]="\'\'" /><a routerLink="/sets" type="button">{{ name }}</a>' +
        '<input placeholder="0.00" [attr.aria-label]="\'a.b\' | translate: params()" />&nbsp;&times;',
    ),
    [],
  );
});

test('reads inline templates and host attributes in TypeScript', () => {
  const check = (metadata) => texts(inline(metadata), 'card.ts');
  assert.deepEqual(check('template: `<p>Hola</p>`'), ['Hola']);
  assert.deepEqual(check("host: { 'aria-label': 'Texto' }"), ['Texto']);
  assert.deepEqual(check("host: { title: 'Texto' }"), ['Texto']);
  assert.deepEqual(check("host: { '[attr.aria-label]': \"'Texto'\" }"), ['Texto']);
  assert.deepEqual(check("host: { '[attr.aria-label]': \"'a.b' | translate\" }"), []);
  assert.deepEqual(check("host: { class: 'card', role: 'group', '(click)': 'open(\"all\")' }"), []);
  assert.deepEqual(texts("const card = { template: '<p>Hola</p>' };", 'card.ts'), []);
});

test('says which file and line', () => {
  assert.deepEqual(findLiteralTexts('<div>\n  <p>\n    Hola\n  </p>\n</div>', 'a/card.html'), [
    { file: 'a/card.html', line: 3, text: 'Hola' },
  ]);
  assert.deepEqual(findLiteralTexts(inline('\n  template: `\n    <p>Hola</p>\n  `,'), 'card.ts'), [
    { file: 'card.ts', line: 3, text: 'Hola' },
  ]);
  assert.deepEqual(findLiteralTexts(inline("\n  host: {\n    title: 'Texto',\n  },"), 'card.ts'), [
    { file: 'card.ts', line: 3, text: 'Texto' },
  ]);
});

test('reports a template that cannot be parsed instead of passing it', () => {
  const [found] = findLiteralTexts('<p></div>', 'card.html');
  assert.match(found.text, /div/);
});

test('rejects literal strings bound to properties that write content', () => {
  for (const name of ['textContent', 'innerText', 'innerHTML']) {
    assert.deepEqual(texts(`<p [${name}]="'Texto'"></p>`), ['Texto'], name);
    assert.deepEqual(texts(`<p [${name}]="'a.b' | translate"></p>`), [], name);
    assert.deepEqual(texts(inline(`host: { '[${name}]': "'Texto'" }`), 'card.ts'), ['Texto'], name);
  }
});

test('reports an inline template it cannot read instead of skipping it', () => {
  for (const metadata of ['template: TPL', 'template: `<p>${TITLE}</p>`', 'template']) {
    const found = findLiteralTexts(inline(`\n  ${metadata},`), 'card.ts');
    assert.equal(found.length, 1, metadata);
    assert.equal(found[0].line, 2, metadata);
    assert.match(found[0].text, /cannot be analysed/, metadata);
  }
});

test('reports a host it cannot read instead of skipping it', () => {
  for (const metadata of [
    'host: HOST',
    'host',
    'host: { title: TITLE }',
    'host: { title }',
    "host: { '[attr.aria-label]': LABEL }",
    'host: { title: `Borrar ${name}` }',
    'host: { ...SHARED }',
    "host: { [NAME]: 'Texto' }",
  ]) {
    const found = findLiteralTexts(inline(`\n  ${metadata},`), 'card.ts');
    assert.equal(found.length, 1, metadata);
    assert.equal(found[0].line, 2, metadata);
    assert.match(found[0].text, /^host cannot be analysed/, metadata);
  }
});

const runOnTree = (template) => {
  const directory = mkdtempSync(join(tmpdir(), 'check-i18n-'));
  const dictionaries = join(directory, 'src/app/core/i18n');
  const modules = join(directory, 'node_modules');
  const script = join(directory, 'tools/check-i18n.mjs');
  mkdirSync(dictionaries, { recursive: true });
  mkdirSync(join(directory, 'tools'));
  for (const language of ['es', 'en'])
    writeFileSync(join(dictionaries, `${language}.json`), '{"a":{"b":"Texto"}}');
  writeFileSync(join(directory, 'src/app/card.html'), template);
  copyFileSync(fileURLToPath(new URL('check-i18n.mjs', import.meta.url)), script);
  symlinkSync(fileURLToPath(new URL('../node_modules', import.meta.url)), modules, 'junction');
  try {
    return spawnSync(process.execPath, [script], { encoding: 'utf8' });
  } finally {
    unlinkSync(modules);
    rmSync(directory, { recursive: true });
  }
};

test('exits with an error when a source has a text outside the dictionaries', () => {
  const translated = runOnTree("<p>{{ 'a.b' | translate }}</p>");
  assert.equal(translated.status, 0, translated.stderr);
  const literal = runOnTree('<p>Hola</p>');
  assert.notEqual(literal.status, 0);
  assert.match(literal.stderr, /src\/app\/card\.html:1 text outside the dictionaries.*"Hola"/);
});

test('runs when the repository is opened through a link', () => {
  const directory = mkdtempSync(join(tmpdir(), 'check-i18n-'));
  const link = join(directory, 'tools');
  symlinkSync(fileURLToPath(new URL('.', import.meta.url)), link, 'junction');
  try {
    const output = execFileSync(process.execPath, [join(link, 'check-i18n.mjs'), '--help']);
    assert.match(String(output), /check:i18n/);
  } finally {
    unlinkSync(link);
    rmdirSync(directory);
  }
});
