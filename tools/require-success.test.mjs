import assert from 'node:assert/strict';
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
