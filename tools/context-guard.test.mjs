import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LIMIT, contextTokens, warning } from './context-guard.mjs';

const call = (usage) => JSON.stringify({ type: 'assistant', message: { usage } });

test('reads the last assistant call and adds every input kind', () => {
  const jsonl = [
    call({ input_tokens: 1, cache_read_input_tokens: 10 }),
    JSON.stringify({ type: 'user', message: { content: 'hola' } }),
    call({ input_tokens: 2, cache_read_input_tokens: 100, cache_creation_input_tokens: 30 }),
    '{"usage": partial line',
  ].join('\n');
  assert.equal(contextTokens(jsonl), 132);
});

test('an empty transcript is zero', () => {
  assert.equal(contextTokens(''), 0);
});

test('warns only from the limit up', () => {
  assert.equal(warning(LIMIT - 1), '');
  assert.match(warning(LIMIT), /\/clear.*\/resume-session/);
  assert.match(warning(220_400), /220 k/);
});
