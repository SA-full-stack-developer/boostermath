import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const BLOCK = `export const total = (values: number[], factor: number) => {
  let sum = 0;
  for (const value of values) {
    sum += value * factor;
  }
  const average = values.length > 0 ? sum / values.length : 0;
  return { sum, average, count: values.length };
};
`;

const OTHER = `export const label = (name: string, tags: string[]) => {
  const parts = tags.map((tag) => tag.trim().toLowerCase());
  return name.length > 0 ? name + ':' + parts.join(',') : parts.join('|');
};
`;

const scan = (first, second) => {
  const dir = mkdtempSync(join(tmpdir(), 'check-dup-'));
  try {
    writeFileSync(join(dir, 'a.ts'), first);
    writeFileSync(join(dir, 'b.ts'), second);
    return spawnSync(
      process.execPath,
      [join(root, 'node_modules/jscpd/run-jscpd.js'), '--config', join(root, '.jscpd.json'), dir],
      { cwd: root, encoding: 'utf8' },
    );
  } finally {
    rmSync(dir, { recursive: true });
  }
};

test('fails when two files share a duplicated block', () => {
  const { status, stdout } = scan(BLOCK, BLOCK);
  assert.notEqual(status, 0, stdout);
  assert.match(stdout, /Clone found/);
});

test('passes when the files differ', () => {
  const { status, stdout } = scan(BLOCK, OTHER);
  assert.equal(status, 0, stdout);
});

test('passes against the real source tree', () => {
  const { status, stdout } = spawnSync(
    process.execPath,
    [join(root, 'node_modules/jscpd/run-jscpd.js')],
    {
      cwd: root,
      encoding: 'utf8',
    },
  );
  assert.equal(status, 0, stdout);
});
