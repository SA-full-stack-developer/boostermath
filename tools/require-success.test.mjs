import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { isSuccess, run } from './require-success.mjs';

test('CI-3 passes only when every result is success', () => {
  assert.equal(isSuccess(['success']), true);
});

test('CI-3 fails on failure, cancelled and skipped', () => {
  for (const result of ['failure', 'cancelled', 'skipped']) {
    assert.equal(isSuccess([result]), false, result);
  }
});

test('CI-3 fails on an empty result or no result at all', () => {
  assert.equal(isSuccess(['']), false);
  assert.equal(isSuccess([]), false);
});

test('CI-3 fails when one of several results is not success', () => {
  assert.equal(isSuccess(['success', 'skipped']), false);
});

test('CI-3 run returns the exit code and names the bad result', () => {
  const errors = [];
  const original = console.error;
  console.error = (message) => errors.push(message);
  try {
    assert.equal(run(['success']), 0);
    assert.equal(run(['skipped']), 1);
    assert.equal(run([]), 1);
  } finally {
    console.error = original;
  }
  assert.equal(errors.length, 2);
  assert.match(errors[0], /skipped/);
});

test('CI-3 isSuccess is strict: only the exact string success passes', () => {
  const bad = [
    'unknown',
    'neutral',
    'timed_out',
    'SUCCESS',
    ' success',
    'success ',
    'unsuccess',
    'success-ish',
  ];
  for (const result of bad) {
    assert.equal(isSuccess([result]), false, result);
  }
  assert.equal(isSuccess(['success', 'success']), true);
  assert.equal(isSuccess(['success', 'success', 'failure']), false);
  assert.equal(isSuccess(['failure', 'success']), false);
  assert.equal(isSuccess([]), false);
});

const script = fileURLToPath(new URL('./require-success.mjs', import.meta.url));
const cli = (args, options = {}) =>
  spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', ...options });

test('CI-3 CLI exits 0 only with success', () => {
  const ok = cli(['success']);
  assert.equal(ok.status, 0);
  assert.match(ok.stdout, /success/);
  assert.equal(cli(['success', 'success']).status, 0);
});

test('CI-3 CLI exits 1 on any other result, empty string or no argument', () => {
  for (const args of [
    ['failure'],
    ['cancelled'],
    ['skipped'],
    ['neutral'],
    ['timed_out'],
    [''],
    [],
    ['success', 'failure'],
  ]) {
    const result = cli(args);
    assert.equal(result.status, 1, JSON.stringify(args));
    assert.match(result.stderr, /did not all succeed/);
  }
});

test('CI-3 CLI entry guard works with an absolute and a relative path', () => {
  const dir = dirname(script);
  const relative = spawnSync(process.execPath, ['require-success.mjs', 'failure'], {
    cwd: dir,
    encoding: 'utf8',
  });
  assert.equal(relative.status, 1);
  assert.equal(
    spawnSync(process.execPath, ['require-success.mjs', 'success'], { cwd: dir }).status,
    0,
  );
  assert.equal(cli(['success']).status, 0);
  assert.equal(cli(['failure']).status, 1);
});
