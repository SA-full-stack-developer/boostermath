import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { evaluateRule, loadFixtures, runEvals } from './run-evals.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

const workspace = (files) => {
  const root = mkdtempSync(join(tmpdir(), 'evals-'));
  for (const [path, content] of Object.entries(files)) {
    const full = join(root, path);
    mkdirSync(join(full, '..'), { recursive: true });
    writeFileSync(full, content);
  }
  return root;
};

test('a text rule reports missing, forbidden and unmatched content', () => {
  const root = workspace({ 'doc.md': '# Guía\nnombre: demo\n' });
  try {
    assert.deepEqual(
      evaluateRule(root, {
        file: 'doc.md',
        contains: ['Guía'],
        notContains: ['prohibido'],
        matches: ['^nombre: demo$'],
        notMatches: ['^deuda'],
      }),
      [],
    );
    assert.deepEqual(
      evaluateRule(root, {
        file: 'doc.md',
        contains: ['falta'],
        notContains: ['Guía'],
        matches: ['^otra$'],
        notMatches: ['^nombre'],
      }),
      [
        'doc.md: falta "falta"',
        'doc.md: no debe contener "Guía"',
        'doc.md: no cumple /^otra$/',
        'doc.md: no debe cumplir /^nombre/',
      ],
    );
    const brokenPattern = evaluateRule(root, { file: 'doc.md', matches: ['['] });
    assert.equal(brokenPattern.length, 1);
    assert.match(brokenPattern[0], /^doc\.md: patrón inválido \/\[\/ \(/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('missing files, json paths and invalid JSON are handled', () => {
  const root = workspace({
    'package.json': '{"scripts":{"check":"npm run check:style && npm run check:unit"}}',
    'broken.json': '{',
  });
  try {
    assert.deepEqual(evaluateRule(root, { file: 'nope.md', contains: ['x'] }), [
      'nope.md: falta el fichero',
    ]);
    assert.deepEqual(evaluateRule(root, { file: 'nope.md', exists: false }), []);
    assert.deepEqual(
      evaluateRule(root, {
        file: 'package.json',
        jsonPath: 'scripts.check',
        contains: ['check:style', 'check:unit'],
      }),
      [],
    );
    assert.deepEqual(
      evaluateRule(root, { file: 'package.json', jsonPath: 'scripts.nope', contains: ['x'] }),
      ['package.json#scripts.nope: no existe'],
    );
    const brokenJson = evaluateRule(root, { file: 'broken.json', jsonPath: 'a' });
    assert.equal(brokenJson.length, 1);
    assert.match(brokenJson[0], /^broken\.json: JSON inválido \(/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('fixtures are validated, filtered and reported with their issues', () => {
  const root = workspace({
    'doc.md': 'hola\n',
    'tools/evals/fixtures/ok.json': JSON.stringify({
      id: 'ok',
      title: 'pasa',
      rules: [{ file: 'doc.md', contains: ['hola'] }],
    }),
    'tools/evals/fixtures/bad.json': JSON.stringify({
      id: 'bad',
      title: 'falla',
      rules: [{ file: 'doc.md', contains: ['adiós'] }],
    }),
  });
  try {
    const all = runEvals({ root });
    assert.equal(all.passed, false);
    assert.deepEqual(
      all.results.map(({ id, passed, issues }) => ({ id, passed, issues })),
      [
        { id: 'bad', passed: false, issues: ['doc.md: falta "adiós"'] },
        { id: 'ok', passed: true, issues: [] },
      ],
    );
    assert.equal(runEvals({ root, fixtureId: 'ok' }).passed, true);
    assert.throws(() => runEvals({ root, fixtureId: 'nope' }), /fixture desconocida: nope/);
    assert.equal(loadFixtures({ root }).length, 2);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('invalid fixtures fail loudly instead of passing open', () => {
  const cases = [
    ['not json', 'JSON inválido'],
    [JSON.stringify({ id: 'x', title: 't', rules: [] }), 'x: faltan rules'],
    [JSON.stringify({ title: 't', rules: [{}] }), 'falta id'],
  ];
  for (const [content, expected] of cases) {
    const root = workspace({ 'tools/evals/fixtures/x.json': content });
    try {
      assert.throws(() => loadFixtures({ root }), new RegExp(expected));
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }
});

test('the repository fixtures pass on the current harness', () => {
  const summary = runEvals({ root: ROOT });
  assert.deepEqual(
    summary.results.map(({ id }) => id),
    ['harness-guardrails', 'model-policy', 'review-contract', 'skill-triggers', 'verify-gate'],
  );
  assert.deepEqual(
    summary.results.flatMap(({ id, issues }) => issues.map((issue) => `${id}: ${issue}`)),
    [],
  );
  assert.equal(summary.passed, true);
});
