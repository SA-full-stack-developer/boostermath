import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { findBundleProblems, run } from './check-bundle.mjs';

const ANGULAR_JSON = fileURLToPath(new URL('../angular.json', import.meta.url));

const statsOf = (...inputs) => ({
  outputs: {
    'main-ABC.js': {
      inputs: Object.fromEntries(inputs.map((input) => [input, { bytesInOutput: 1 }])),
    },
    'chunk-XYZ.js': { inputs: { 'src/app/core/i18n/en.json': { bytesInOutput: 1 } } },
  },
});
const SPANISH = 'src/app/core/i18n/es.json';
const MIGRATION = 'src/app/core/migration';

test('BC-2 the initial budget fails the build and warns at 500 kB', () => {
  const initial = JSON.parse(
    readFileSync(ANGULAR_JSON, 'utf8'),
  ).projects.boostermath.architect.build.configurations.production.budgets.find(
    (budget) => budget.type === 'initial',
  );
  assert.equal(initial.maximumError, '500kB');
  assert.equal(initial.maximumWarning, '500kB');
});

test('BC-3 passes when main carries Spanish and nothing else of the heavy modules', () => {
  const stats = statsOf(
    SPANISH,
    `${MIGRATION}/legacy-prefix.ts`,
    'src/app/core/data/backup/backup-merge.ts',
  );
  assert.deepEqual(findBundleProblems({ stats }), []);
});

test('BC-3 fails when the English dictionary enters main', () => {
  assert.deepEqual(findBundleProblems({ stats: statsOf(SPANISH, 'src/app/core/i18n/en.json') }), [
    'main: src/app/core/i18n/en.json must not be in the initial bundle',
  ]);
});

test('BC-3 and BC-4 fail for the legacy converter, the merge and the legacy data', () => {
  for (const file of ['convert-legacy.ts', 'merge-data.ts', 'legacy-data.ts']) {
    assert.deepEqual(findBundleProblems({ stats: statsOf(SPANISH, `${MIGRATION}/${file}`) }), [
      `main: ${MIGRATION}/${file} must not be in the initial bundle`,
    ]);
  }
});

test('BC-3 fails when Spanish is missing from main', () => {
  assert.deepEqual(findBundleProblems({ stats: statsOf(`${MIGRATION}/legacy-prefix.ts`) }), [
    `main: ${SPANISH} must be in the initial bundle`,
  ]);
});

test('BC-3 fails when there is no main output to read', () => {
  assert.deepEqual(findBundleProblems({ stats: { outputs: {} } }), [
    'stats: there is no main output',
  ]);
});

test('BC-3 run fails with a message when the stats file is missing', () => {
  const dir = mkdtempSync(join(tmpdir(), 'bundle-'));
  try {
    assert.equal(run({ statsFile: join(dir, 'browser-stats.json') }), 1);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test('BC-3 run reads the stats file and passes or fails by its content', () => {
  const dir = mkdtempSync(join(tmpdir(), 'bundle-'));
  const statsFile = join(dir, 'browser-stats.json');
  try {
    writeFileSync(statsFile, JSON.stringify(statsOf(SPANISH)));
    assert.equal(run({ statsFile }), 0);
    writeFileSync(statsFile, JSON.stringify(statsOf(SPANISH, 'src/app/core/i18n/en.json')));
    assert.equal(run({ statsFile }), 1);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

const output = (inputs, imports = []) => ({
  inputs: Object.fromEntries(inputs.map((input) => [input, { bytesInOutput: 1 }])),
  imports,
});
const EN = 'src/app/core/i18n/en.json';
const withChunk = (kind, ...inputs) => ({
  outputs: {
    'main-ABC.js': output(
      [SPANISH],
      [
        { path: 'chunk-SHARED.js', kind },
        { path: 'external.js', kind: 'import-statement', external: true },
      ],
    ),
    'chunk-SHARED.js': output(inputs, [{ path: 'chunk-DEEP.js', kind: 'import-statement' }]),
    'chunk-DEEP.js': output([`${MIGRATION}/merge-data.ts`]),
  },
});

test('BC-3 fails when the English dictionary is in a chunk main imports statically', () => {
  assert.deepEqual(findBundleProblems({ stats: withChunk('import-statement', EN) }), [
    `chunk-SHARED.js: ${EN} must not be in the initial bundle`,
    `chunk-DEEP.js: ${MIGRATION}/merge-data.ts must not be in the initial bundle`,
  ]);
});

test('BC-3 passes when the heavy modules sit in chunks reached only by dynamic import', () => {
  assert.deepEqual(findBundleProblems({ stats: withChunk('dynamic-import', EN) }), []);
});
