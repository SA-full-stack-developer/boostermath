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
  const writeExpansion = (data = {}) =>
    write('e.json', { id: 'e', csv, updated: '2026-01-31', ...data });
  write('games.json', [{ id: 'g', name: 'G', expansions: ['e.json'] }]);
  writeExpansion();
  return { dir, reference: join(dir, 'reference.json'), writeExpansion };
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

test('collects the ids of the collections of each game', () => {
  const { dir } = fixture();
  writeFileSync(
    join(dir, 'games.json'),
    JSON.stringify([
      { id: 'g', name: 'G', expansions: ['e.json'], collections: [{ id: 'c', name: 'C' }] },
    ]),
  );
  assert.ok(collectIds(dir).includes('collection:g/c'));
  rmSync(dir, { recursive: true });
});

test('fails when a reference id disappears', () => {
  const { dir, reference, writeExpansion } = fixture();
  quiet(() => run({ dataDir: dir, referencePath: reference, update: true }));
  writeExpansion({ csv: CSV.replace('box-b', '') });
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
  const { dir, reference, writeExpansion } = fixture();
  quiet(() => run({ dataDir: dir, referencePath: reference, update: true }));
  writeExpansion({ csv: `${CSV}Box C;1;5;;;ES;2026-01-01;;box-c\n` });
  assert.equal(
    quiet(() => run({ dataDir: dir, referencePath: reference })),
    0,
  );
  rmSync(dir, { recursive: true });
});

test('--update adds new ids and never removes', () => {
  const { dir, reference, writeExpansion } = fixture();
  quiet(() => run({ dataDir: dir, referencePath: reference, update: true }));
  writeExpansion({ csv: CSV.replace('box-b', 'box-c') });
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

const runWith = (data, update = false) => {
  const { dir, reference, writeExpansion } = fixture();
  quiet(() => run({ dataDir: dir, referencePath: reference, update: true }));
  writeExpansion(data);
  const errors = [];
  const { error, log, warn } = console;
  console.error = (line) => errors.push(line);
  console.log = console.warn = () => {};
  try {
    return { code: run({ dataDir: dir, referencePath: reference, update }), errors };
  } finally {
    Object.assign(console, { error, log, warn });
    rmSync(dir, { recursive: true });
  }
};

for (const [title, updated] of [
  ['is missing', undefined],
  ['has another format', '31/01/2026'],
  ['is not a real day', '2026-02-30'],
  ['is in the future', '9999-01-01'],
])
  test(`fails naming the file when updated ${title}, also with --update`, () => {
    for (const update of [false, true]) {
      const { code, errors } = runWith({ updated }, update);
      assert.equal(code, 1);
      assert.match(errors.join('\n'), /e\.json/);
    }
  });

test('passes with a real past date and with today', () => {
  for (const updated of ['2024-02-29', new Date().toLocaleDateString('sv-SE')])
    assert.equal(runWith({ updated }).code, 0);
});

for (const [title, fxNoteEn] of [
  ['is missing', undefined],
  ['is blank', ' '],
])
  test(`fails naming the file when the English rates note ${title}, also with --update`, () => {
    for (const update of [false, true]) {
      const { code, errors } = runWith({ fxNote: 'Nota', fxNoteEn }, update);
      assert.equal(code, 1);
      assert.match(errors.join('\n'), /fxNoteEn.*e\.json/);
    }
  });

test('passes with a rates note in both languages and without any', () => {
  assert.equal(runWith({ fxNote: 'Nota', fxNoteEn: 'Note' }).code, 0);
  assert.equal(runWith({}).code, 0);
});
