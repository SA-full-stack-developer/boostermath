import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { JSDOM } from 'jsdom';

const exit = mock.method(process, 'exit', () => {});
const { findRepeated, introProblems } = await import('./check-meta.mjs');
exit.mock.restore();

test('runs nothing when it is only imported', () => {
  assert.equal(exit.mock.callCount(), 0);
});

const page = (title, description) => ({ title: [title], description: [description] });

test('names each repeated title and description', () => {
  const pages = [page('A', 'one'), page('B', 'two'), page('A', 'two')];
  assert.deepEqual(findRepeated('title', pages), ['repeated title: "A"']);
  assert.deepEqual(findRepeated('description', pages), ['repeated description: "two"']);
});

test('passes when no title repeats', () => {
  assert.deepEqual(findRepeated('title', [page('A', 'one'), page('B', 'one')]), []);
});

const SUMMARY = '<p>Base: precio por sobre.</p>';
const DATE = '<p><time data-updated datetime="2026-01-02">2 ene 2026</time></p>';
const FILLER = `<p>${'palabra '.repeat(200)}</p>`;
const problems = (...blocks) =>
  introProblems(
    'x/index.html',
    new JSDOM(`<main>${blocks.join('')}</main>`).window.document,
    'Base',
  );

test('AC11 passes with the summary and the date in the first 200 words', () => {
  assert.deepEqual(problems(SUMMARY, DATE, FILLER), []);
  assert.deepEqual(problems(`<p>${'palabra '.repeat(150)}</p>`, SUMMARY, DATE), []);
});

test('AC11 names a summary that comes after the first 200 words', () => {
  const late = `<p>${'palabra '.repeat(200)}precio por sobre Base</p>`;
  assert.deepEqual(problems(DATE, late), [
    'x/index.html: does not explain the price per pack at the start',
    'x/index.html: does not name "Base" at the start',
  ]);
});

test('AC11 names a date that comes after the first 200 words', () => {
  assert.deepEqual(problems(SUMMARY, FILLER, DATE), [
    'x/index.html: shows no update date at the start',
  ]);
});
