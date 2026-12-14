import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findPending } from './check-release.mjs';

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
