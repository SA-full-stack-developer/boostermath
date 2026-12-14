import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { HOME_UPDATED, SITE_PAGES } from '../src/app/core/seo/site-pages.ts';
import { checkRobots, checkSitemap, run } from './check-site.mjs';
import { readPage } from './seo/read-page.mjs';
import { expectedPages, readCatalog, sitemapXml } from './seo/site.mjs';

const expansion = (id, updated) => ({ file: `${id}.json`, id, updated });
const catalog = () => [
  { id: 'g', expansions: [expansion('old', '2026-01-05'), expansion('new', '2026-03-01')] },
  { id: 'h', expansions: [expansion('solo', '2026-02-01')] },
];
const sitePages = [{ path: 'sobre', updated: '2026-04-01' }];
const expected = () => expectedPages(catalog(), sitePages, '2026-01-01');

const html = (url, extra = '', date = '') =>
  `<!doctype html><html lang="es"><head><link rel="canonical" href="${url}">${extra}</head><body>${date && `<time data-updated datetime="${date}"></time>`}</body></html>`;
const address = (path) => `https://boostermath.com.es/${path ? `${path}/` : ''}`;
const published = () =>
  expected().map(({ path, lastmod }) => ({
    path,
    ...readPage(html(address(path), '', lastmod)),
  }));
const startingWith = (problems, start) => problems.filter((problem) => problem.startsWith(start));

test('lists the home, the site pages, each game and its expansions with their dates', () => {
  assert.deepEqual(expected(), [
    { path: '', lastmod: '2026-03-01' },
    { path: 'sobre', lastmod: '2026-04-01' },
    { path: 'juegos/g', lastmod: '2026-03-01' },
    { path: 'juegos/g/old', lastmod: '2026-01-05' },
    { path: 'juegos/g/new', lastmod: '2026-03-01' },
    { path: 'juegos/h', lastmod: '2026-02-01' },
    { path: 'juegos/h/solo', lastmod: '2026-02-01' },
  ]);
});

test('dates the home with its own text when that is newer than the catalog', () => {
  assert.equal(expectedPages(catalog(), [], '2026-05-01')[0].lastmod, '2026-05-01');
});

test('lists an expansion added to the catalog', () => {
  const games = catalog();
  games[1].expansions.push(expansion('extra', '2026-06-01'));
  const paths = expectedPages(games, [], '2026-01-01').map(({ path }) => path);
  assert.ok(paths.includes('juegos/h/extra'));
});

test('names the file of an expansion without date', () => {
  const games = catalog();
  delete games[1].expansions[0].updated;
  assert.throws(() => expectedPages(games, [], '2026-01-01'), /solo\.json/);
});

test('names a game without expansions, which would have no date', () => {
  assert.throws(() => expectedPages([{ id: 'empty', expansions: [] }], [], '2026-01-01'), /empty/);
});

test('reads the catalog in its order and names the file it cannot read', () => {
  const dir = mkdtempSync(join(tmpdir(), 'site-'));
  const write = (name, value) => writeFileSync(join(dir, name), JSON.stringify(value));
  write('games.json', [{ id: 'g', expansions: ['b.json', 'a.json'] }]);
  write('b.json', { id: 'b' });
  write('a.json', { id: 'a' });
  assert.deepEqual(readCatalog(dir)[0].expansions, [
    { file: 'b.json', id: 'b' },
    { file: 'a.json', id: 'a' },
  ]);
  writeFileSync(join(dir, 'a.json'), '{');
  assert.throws(() => readCatalog(dir), /a\.json/);
});

test('writes absolute addresses with a trailing slash and their dates', () => {
  const xml = sitemapXml(expected());
  assert.match(
    xml,
    /^<\?xml version="1\.0" encoding="UTF-8"\?>\n<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">\n/,
  );
  assert.ok(xml.includes('<loc>https://boostermath.com.es/</loc><lastmod>2026-03-01</lastmod>'));
  assert.ok(
    xml.includes(
      '<loc>https://boostermath.com.es/juegos/g/old/</loc><lastmod>2026-01-05</lastmod>',
    ),
  );
});

test('writes the same list for the same content', () => {
  assert.equal(sitemapXml(expected()), sitemapXml(expected()));
});

test('accepts a list that matches the published pages', () => {
  const hidden = {
    path: 'hidden',
    ...readPage(html(address('hidden'), '<meta name="robots" content="noindex">')),
  };
  assert.deepEqual(checkSitemap(sitemapXml(expected()), [...published(), hidden], expected()), []);
});

test('rejects an extra entry and names its address', () => {
  const xml = sitemapXml([...expected(), { path: 'favorites', lastmod: '2026-01-01' }]);
  const problems = checkSitemap(xml, published(), expected());
  assert.ok(startingWith(problems, 'https://boostermath.com.es/favorites/: ').length);
});

test('rejects a listed page without canonical and names its address', () => {
  const pages = published();
  pages[1].canonical = [];
  const problems = checkSitemap(sitemapXml(expected()), pages, expected());
  assert.deepEqual(startingWith(problems, 'https://boostermath.com.es/sobre/: ').length, 1);
  assert.equal(problems.length, 1);
});

test('rejects a listed page hidden from search engines', () => {
  const pages = published();
  pages[1].robots = ['noindex, follow'];
  const problems = checkSitemap(sitemapXml(expected()), pages, expected());
  assert.equal(startingWith(problems, 'https://boostermath.com.es/sobre/: ').length, 1);
});

test('rejects an indexable page that is not listed and names its file', () => {
  const pages = [...published(), { path: 'glosario', ...readPage(html(address('glosario'))) }];
  const problems = checkSitemap(sitemapXml(expected()), pages, expected());
  assert.equal(problems.length, 1);
  assert.ok(problems[0].startsWith('glosario/index.html: '));
});

test('rejects a date that differs from the content or from the visible one', () => {
  const stale = expected();
  stale[1].lastmod = '2020-01-01';
  assert.ok(
    startingWith(checkSitemap(sitemapXml(stale), published(), expected()), address('sobre')).length,
  );
  const pages = published();
  pages[1] = {
    path: 'sobre',
    ...readPage(
      html(address('sobre'), '').replace(
        '<body>',
        '<body><time data-updated datetime="2020-01-01"></time>',
      ),
    ),
  };
  const problems = checkSitemap(sitemapXml(expected()), pages, expected());
  assert.equal(problems.length, 1);
  assert.ok(problems[0].startsWith(`${address('sobre')}: `));
});

test('rejects a listed page without a visible date and names its address', () => {
  const pages = published();
  pages[1].updated = [];
  const problems = checkSitemap(sitemapXml(expected()), pages, expected());
  assert.deepEqual(problems, [`${address('sobre')}: shows no date`]);
});

test('rejects addresses outside the site, with parameters or without trailing slash', () => {
  for (const loc of [
    'https://other.test/',
    'https://boostermath.com.es/?a=1/',
    'https://boostermath.com.es/sobre',
  ]) {
    const xml = sitemapXml(expected()).replace('https://boostermath.com.es/sobre/', loc);
    assert.ok(
      startingWith(checkSitemap(xml, published(), expected()), `${loc}: is not`).length,
      loc,
    );
  }
});

test('rejects a published list that differs from a freshly generated one', () => {
  const problems = checkSitemap(sitemapXml(expected().reverse()), published(), expected());
  assert.equal(problems.length, 1);
  assert.ok(problems[0].startsWith('sitemap.xml: '));
});

const robots = () => readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8');

test('accepts the real robots file', () => {
  assert.deepEqual(checkRobots(robots()), []);
});

test('rejects a training bot that is not blocked and names it', () => {
  const problems = checkRobots(
    robots().replace('User-agent: CCBot\nDisallow: /', 'User-agent: CCBot\nAllow: /'),
  );
  assert.equal(problems.length, 1);
  assert.ok(problems[0].startsWith('robots.txt: CCBot '));
});

test('rejects a blocked search bot and names it', () => {
  const problems = checkRobots(`${robots()}\nUser-agent: PerplexityBot\nDisallow: /\n`);
  assert.equal(problems.length, 1);
  assert.ok(problems[0].startsWith('robots.txt: PerplexityBot '));
});

test('rejects a robots file without the list', () => {
  const problems = checkRobots(robots().replace(/^Sitemap:.*$/m, ''));
  assert.equal(problems.length, 1);
  assert.ok(problems[0].startsWith('robots.txt: '));
});

const publish = () => {
  const dist = mkdtempSync(join(tmpdir(), 'dist-'));
  const write = (file, text) => {
    mkdirSync(dirname(join(dist, file)), { recursive: true });
    writeFileSync(join(dist, file), text);
  };
  const pages = expectedPages(readCatalog(), SITE_PAGES, HOME_UPDATED);
  for (const { path, lastmod } of pages)
    write(join(path, 'index.html'), html(address(path), '', lastmod));
  write('sitemap.xml', sitemapXml(pages));
  write('robots.txt', robots());
  return { dist, write };
};

const quiet = (fn) => {
  const { error, log } = console;
  const lines = [];
  console.error = console.log = (line) => lines.push(line);
  try {
    return [fn(), lines.join('\n')];
  } finally {
    Object.assign(console, { error, log });
  }
};

test('passes a published site and fails one with a page without canonical', () => {
  const { dist, write } = publish();
  assert.equal(quiet(() => run({ dist }))[0], 0);
  write('index.html', '<!doctype html><html><head></head><body></body></html>');
  const [code, output] = quiet(() => run({ dist }));
  assert.equal(code, 1);
  assert.match(output, /^https:\/\/boostermath\.com\.es\/: /);
});

test('fails a site without list', () => {
  const dist = mkdtempSync(join(tmpdir(), 'dist-'));
  const [code, output] = quiet(() => run({ dist }));
  assert.equal(code, 1);
  assert.match(output, /sitemap\.xml: missing/);
});

test('fails a site without the image of its preview and names it', () => {
  const { dist, write } = publish();
  const [{ lastmod }] = expectedPages(readCatalog(), SITE_PAGES, HOME_UPDATED);
  const image = '<meta property="og:image" content="https://boostermath.com.es/share.png">';
  write('index.html', html(address(''), image, lastmod));
  const [code, output] = quiet(() => run({ dist }));
  assert.equal(code, 1);
  assert.equal(
    output,
    'index.html: the image https://boostermath.com.es/share.png is not published',
  );
  write('share.png', '');
  assert.equal(quiet(() => run({ dist }))[0], 0);
});
