import assert from 'node:assert/strict';
import { test } from 'node:test';
import config from '../playwright.config.ts';

test('[perf-movil] AC7 measures with one worker and no retries', () => {
  const perf = config.projects.find(({ name }) => name === 'perf');
  assert.equal(perf.workers, 1);
  assert.equal(perf.retries, 0);
});
