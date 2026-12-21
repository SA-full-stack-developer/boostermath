import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { HOME_UPDATED, SITE_PAGES } from '../src/app/core/seo/site-pages.ts';
import { checkRobots, checkSitemap, checkStructuredData, run } from './check-site.mjs';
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

const ORIGIN = 'https://boostermath.com.es';
const crumbs = (...trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['BoosterMath', ''], ...trail].map(([name, path], index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name,
    item: address(path),
  })),
});
const organization = {
  '@type': 'Organization',
  url: `${ORIGIN}/`,
  logo: `${ORIGIN}/logo.png`,
};
const dataset = {
  '@type': 'Dataset',
  url: address('metodologia'),
  distribution: { '@type': 'DataDownload', contentUrl: `${ORIGIN}/data/games.json` },
};
const graphsOf = (games) => ({
  '': [
    { '@type': 'WebSite', url: `${ORIGIN}/` },
    { '@type': 'WebApplication', url: `${ORIGIN}/` },
    organization,
    dataset,
  ],
  sobre: [organization],
  metodologia: [dataset],
  ...Object.fromEntries(
    games.flatMap(({ id, name, expansions }) => [
      [
        `juegos/${id}`,
        [
          crumbs([name, `juegos/${id}`]),
          {
            '@type': 'ItemList',
            itemListElement: expansions.map((expansion, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: expansion.name,
              url: address(`juegos/${id}/${expansion.id}`),
            })),
          },
        ],
      ],
      ...expansions.map((expansion) => [
        `juegos/${id}/${expansion.id}`,
        [crumbs([name, `juegos/${id}`], [expansion.name, `juegos/${id}/${expansion.id}`])],
      ]),
    ]),
  ),
});
const block = (graph) =>
  `<script type="application/ld+json">${JSON.stringify({ '@graph': graph })}</script>`;
const listOf = (games, path) =>
  games
    .filter(({ id }) => path === `juegos/${id}`)
    .map(
      ({ id, expansions }) =>
        `<main><ul>${expansions.map((expansion) => `<li><a href="/juegos/${id}/${expansion.id}"><b>${expansion.name}</b></a></li>`).join('')}</ul></main>`,
    )
    .join('');
const described = (games, path, { extra = '', date = '', graph = graphsOf(games)[path] } = {}) =>
  html(address(path), extra + (graph ? block(graph) : ''), date).replace(
    '</body>',
    `${listOf(games, path)}</body>`,
  );

const games = [
  {
    id: 'g',
    name: 'Juego',
    expansions: [
      { id: 'a', name: 'Primera' },
      { id: 'b', name: 'Segunda' },
    ],
  },
];
const paths = ['', 'sobre', 'metodologia', 'faq', 'juegos/g', 'juegos/g/a', 'juegos/g/b'];

const writer = (dist) => (file, text) => {
  mkdirSync(dirname(join(dist, file)), { recursive: true });
  writeFileSync(join(dist, file), text);
};

const describedSite = () => {
  const dist = mkdtempSync(join(tmpdir(), 'dist-'));
  const write = writer(dist);
  for (const path of paths) write(join(path, 'index.html'), described(games, path));
  write('logo.png', '');
  write('data/games.json', '[]');
  return { dist, catalog: games };
};
const problemsOfPage = (path, options, context = describedSite()) =>
  checkStructuredData({ path, ...readPage(described(games, path, options)) }, context);
const changed = (path, change) => {
  const graph = JSON.parse(JSON.stringify(graphsOf(games)[path]));
  change(graph);
  return problemsOfPage(path, { graph });
};
const namesFile = (problems, path, text) => {
  assert.equal(problems.length, 1, problems.join('\n'));
  assert.ok(problems[0].startsWith(`${path ? `${path}/` : ''}index.html: `), problems[0]);
  assert.match(problems[0], text);
};

test('accepts the structured data of each kind of page', () => {
  const context = describedSite();
  for (const path of paths) assert.deepEqual(problemsOfPage(path, {}, context), [], path);
});

test('reads a list whose links live in a component inside each item', () => {
  const { listed } = readPage(
    html(address('juegos/g'), '', '').replace(
      '</body>',
      '<main><ul><li><app-booster-pack><a href="/juegos/g/a"><b>Primera</b></a></app-booster-pack></li></ul></main></body>',
    ),
  );
  assert.deepEqual(listed, [{ name: 'Primera', href: '/juegos/g/a' }]);
});

test('rejects a forbidden type at any depth and names the page', () => {
  for (const type of ['Product', 'Offer', 'AggregateRating', 'Review', 'FAQPage', 'SearchAction']) {
    const problems = changed('sobre', ([node]) => {
      node.potentialAction = [{ deeper: { '@type': ['Thing', type] } }];
    });
    namesFile(problems, 'sobre', new RegExp(`forbidden type ${type}`));
  }
});

test('rejects an address that is not published', () => {
  for (const [path, key] of [
    ['sobre', 'url'],
    ['sobre', 'logo'],
    ['juegos/g/a', 'item'],
    ['metodologia', 'contentUrl'],
  ]) {
    const problems = changed(path, (graph) => {
      graph[0][key] = `${ORIGIN}/nope/`;
    });
    assert.ok(
      problems.some((problem) => problem.endsWith(`${ORIGIN}/nope/, which is not published`)),
      `${key}: ${problems}`,
    );
  }
  for (const url of [`${ORIGIN}/juegos`, 'https://other.test/logo.png']) {
    const problems = changed('sobre', ([node]) => {
      node.logo = url;
    });
    namesFile(problems, 'sobre', /is not published/);
  }
});

test('rejects a list with another order or other names than the visible expansions', () => {
  namesFile(
    changed('juegos/g', ([, list]) => {
      list.itemListElement.reverse();
    }),
    'juegos/g',
    /visible expansions/,
  );
  namesFile(
    changed('juegos/g', ([, list]) => {
      list.itemListElement[0].name = 'Otra';
    }),
    'juegos/g',
    /visible expansions/,
  );
});

test('rejects a breadcrumb that does not lead from the home to the page', () => {
  for (const path of ['juegos/g', 'juegos/g/a']) {
    namesFile(
      changed(path, ([trail]) => {
        trail.itemListElement.shift();
      }),
      path,
      /breadcrumb/,
    );
  }
});

test('rejects a page with other types than its own', () => {
  namesFile(
    changed('', (graph) => {
      graph.pop();
    }),
    '',
    /declares the types/,
  );
  namesFile(problemsOfPage('faq', { graph: [organization] }).slice(0, 1), 'faq', /blocks/);
});

test('rejects a page without its block, with two or with one that is not JSON', () => {
  namesFile(problemsOfPage('sobre', { graph: null }).slice(0, 1), 'sobre', /0 blocks/);
  namesFile(
    problemsOfPage('sobre', { extra: block([organization]) }).slice(0, 1),
    'sobre',
    /2 blocks/,
  );
  namesFile(
    problemsOfPage('faq', { extra: '<script type="application/ld+json">{</script>' }),
    'faq',
    /not JSON/,
  );
});

test('rejects structured data on a page hidden from search engines', () => {
  const extra = '<meta name="robots" content="noindex">';
  namesFile(problemsOfPage('sobre', { extra }).slice(0, 1), 'sobre', /blocks/);
  assert.deepEqual(problemsOfPage('sobre', { extra, graph: null }), []);
});

const publish = () => {
  const dist = mkdtempSync(join(tmpdir(), 'dist-'));
  const write = writer(dist);
  const published = readCatalog();
  const pages = expectedPages(published, SITE_PAGES, HOME_UPDATED);
  const page = (path, options) =>
    described(published, path, {
      date: pages.find((entry) => entry.path === path).lastmod,
      ...options,
    });
  for (const { path } of pages) write(join(path, 'index.html'), page(path));
  write('logo.png', '');
  write('data/games.json', '[]');
  write('sitemap.xml', sitemapXml(pages));
  write('robots.txt', robots());
  return { dist, write, page };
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
  const { dist, write, page } = publish();
  const image = '<meta property="og:image" content="https://boostermath.com.es/share.png">';
  write('index.html', page('', { extra: image }));
  const [code, output] = quiet(() => run({ dist }));
  assert.equal(code, 1);
  assert.equal(
    output,
    'index.html: the image https://boostermath.com.es/share.png is not published',
  );
  write('share.png', '');
  assert.equal(quiet(() => run({ dist }))[0], 0);
});

test('fails a published site with a forbidden type and names the page', () => {
  const { dist, write, page } = publish();
  write(
    'sobre/index.html',
    page('sobre', { graph: [{ ...organization, brand: { '@type': 'Offer' } }] }),
  );
  const [code, output] = quiet(() => run({ dist }));
  assert.equal(code, 1);
  assert.equal(output, 'sobre/index.html: declares the forbidden type Offer');
});
