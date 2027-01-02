import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { findPending, run } from './check-release.mjs';

const clean = {
  dictionaries: { 'es.json': { pages: { legal: { title: 'Aviso legal', sections: [] } } } },
  pages: { 'aviso-legal/index.html': '<p>Nombre: Ana</p>' },
};

test('AC21 passes when nothing is pending', () => {
  assert.deepEqual(findPending(clean), []);
});

test('AC21 names the dictionary keys and the pages that keep a gap', () => {
  const paragraphs = ['Nombre: [PENDIENTE: nombre del titular]', 'Sin huecos'];
  assert.deepEqual(
    findPending({
      dictionaries: {
        'es.json': { pages: { legal: { sections: [{ paragraphs }] } } },
        'en.json': { pages: { legal: { intro: '[PENDING: owner email]' } } },
      },
      pages: {
        'aviso-legal/index.html': '<p>[PENDIENTE: nombre del titular]</p>',
        'legal/index.html': '<p>[PENDING: owner name]</p>',
        'faq/index.html': '<p>pendiente de PENDING</p>',
      },
    }),
    [
      'es.json: pages.legal.sections.0.paragraphs.0',
      'en.json: pages.legal.intro',
      'aviso-legal/index.html',
      'legal/index.html',
    ],
  );
});

test('AC21 fails when there is no published page to read', () => {
  assert.deepEqual(findPending({ ...clean, pages: {} }), [
    'dist: there is no published page to read',
  ]);
});

const runOn = (changes = {}) => {
  const root = mkdtempSync(join(tmpdir(), 'release-'));
  const files = {
    'i18n/es.json': '{ "title": "Aviso legal" }',
    'i18n/en.json': '{ "title": "Legal notice" }',
    'dist/aviso-legal/index.html': '<p>Nombre: Ana</p>',
    ...changes,
  };
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  }
  const lines = [];
  const { error, log } = console;
  console.error = console.log = (line) => lines.push(line);
  try {
    const code = run({ dictionariesDir: join(root, 'i18n'), distDir: join(root, 'dist') });
    return { code, output: lines.join('\n') };
  } finally {
    Object.assign(console, { error, log });
    rmSync(root, { recursive: true });
  }
};

test('AC21 the gate ends well when nothing is pending', () => {
  assert.equal(runOn().code, 0);
});

for (const [file, text, named] of [
  ['i18n/es.json', '{ "title": "[PENDIENTE: titular]" }', 'es.json: title'],
  ['i18n/en.json', '{ "title": "[PENDING: owner]" }', 'en.json: title'],
  ['dist/legal/index.html', '<p>[PENDING: owner]</p>', 'legal/index.html'],
])
  test(`AC21 the gate ends with an error on a gap in ${file}`, () => {
    const { code, output } = runOn({ [file]: text });
    assert.equal(code, 1);
    assert.ok(output.includes(named), output);
  });
