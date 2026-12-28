import assert from 'node:assert/strict';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { after, mock, test } from 'node:test';
import { JSDOM } from 'jsdom';

const exit = mock.method(process, 'exit', () => {});
const { checkSitePage, findRepeated, introProblems, redirectProblems } =
  await import('./check-meta.mjs');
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

const TEMP = 'check-meta-test';
const TEMP_DIR = new URL(`../dist/boostermath/browser/${TEMP}/`, import.meta.url);
const sitePageProblems = (main) => {
  mkdirSync(TEMP_DIR, { recursive: true });
  writeFileSync(new URL('index.html', TEMP_DIR), `<html><body><main>${main}</main></body></html>`);
  return checkSitePage({ path: TEMP });
};
const hasNoText = (main) =>
  sitePageProblems(main).some((problem) => problem.endsWith('has no text in main'));

after(() => rmSync(TEMP_DIR, { recursive: true, force: true }));

test('5c-9 finds the introduction inside a block of main', () => {
  assert.equal(hasNoText('<h1>Title</h1><div><p>Intro text</p></div>'), false);
});

test('5c-9 still names a main without any paragraph', () => {
  assert.equal(hasNoText('<h1>Title</h1><div><h2>Only a heading</h2></div>'), true);
  assert.equal(hasNoText('<h1>Title</h1><div><p>   </p></div>'), true);
});

test('accepts only a game address that redirects to the home with that game', () => {
  const page = (url) => `<meta http-equiv="refresh" content="0; url=${url}">`;
  assert.deepEqual(redirectProblems('f', page('/?juego=g'), 'g'), []);
  for (const html of [false, '<main></main>', page('/'), page('/?juego=h')]) {
    assert.equal(redirectProblems('f', html, 'g').length, 1);
  }
});
