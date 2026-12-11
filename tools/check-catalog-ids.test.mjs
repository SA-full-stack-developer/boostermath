import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { collectIds, compareIds, run } from './check-catalog-ids.mjs';

const CSV = '# header\nBox A;36;100;;;ES;2026-01-01;;box-a\nBox B;1;5;;;ES;2026-01-01;;box-b\n';

const fixture = (csv = CSV) => {
  const dir = mkdtempSync(join(tmpdir(), 'catalog-ids-'));
  const write = (name, value) => writeFileSync(join(dir, name), JSON.stringify(value));
  write('games.json', [{ id: 'g', name: 'G', expansions: ['e.json'] }]);
  write('e.json', { id: 'e', csv });
  return { dir, reference: join(dir, 'reference.json'), write };
};

const quiet = (fn) => {
  const { error, warn, log } = console;
  console.error = console.warn = console.log = () => {};
  try {
    return fn();
  } finally {
    Object.assign(console, { error, warn, log });
  }
};

test('passes against the real catalog and its reference', () => {
  assert.equal(
    quiet(() => run()),
    0,
  );
});

test('collects game, expansion and product ids sorted', () => {
  const { dir } = fixture();
  assert.deepEqual(collectIds(dir), [
    'expansion:e',
    'game:g',
    'product:e/box-a',
    'product:e/box-b',
  ]);
  rmSync(dir, { recursive: true });
});

test('fails when a reference id disappears', () => {
  const { dir, reference, write } = fixture();
  quiet(() => run({ dataDir: dir, referencePath: reference, update: true }));
  write('e.json', { id: 'e', csv: CSV.replace('box-b', '') });
  assert.equal(
    quiet(() => run({ dataDir: dir, referencePath: reference })),
    1,
  );
  assert.deepEqual(
    compareIds(collectIds(dir), JSON.parse(readFileSync(reference, 'utf8'))).missing,
    ['product:e/box-b'],
  );
  rmSync(dir, { recursive: true });
});

test('does not fail on a new id', () => {
  const { dir, reference, write } = fixture();
  quiet(() => run({ dataDir: dir, referencePath: reference, update: true }));
  write('e.json', { id: 'e', csv: `${CSV}Box C;1;5;;;ES;2026-01-01;;box-c\n` });
  assert.equal(
    quiet(() => run({ dataDir: dir, referencePath: reference })),
    0,
  );
  rmSync(dir, { recursive: true });
});

test('--update adds new ids and never removes', () => {
  const { dir, reference, write } = fixture();
  quiet(() => run({ dataDir: dir, referencePath: reference, update: true }));
  write('e.json', { id: 'e', csv: CSV.replace('box-b', 'box-c') });
  quiet(() => run({ dataDir: dir, referencePath: reference, update: true }));
  assert.deepEqual(JSON.parse(readFileSync(reference, 'utf8')), [
    'expansion:e',
    'game:g',
    'product:e/box-a',
    'product:e/box-b',
    'product:e/box-c',
  ]);
  rmSync(dir, { recursive: true });
});

test('fails when the reference file is missing', () => {
  const { dir, reference } = fixture();
  assert.equal(
    quiet(() => run({ dataDir: dir, referencePath: reference })),
    1,
  );
  rmSync(dir, { recursive: true });
});

test('--update with a corrupt reference fails and leaves it untouched', () => {
  const { dir, reference } = fixture();
  writeFileSync(reference, '{not json');
  assert.equal(
    quiet(() => run({ dataDir: dir, referencePath: reference, update: true })),
    1,
  );
  assert.equal(readFileSync(reference, 'utf8'), '{not json');
  rmSync(dir, { recursive: true });
});
