import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { JSDOM } from 'jsdom';
import { SITE_PAGES } from '../src/app/core/seo/site-pages.ts';
import { readPage } from './seo/read-page.mjs';
import { readCatalog, SITE_ORIGIN } from './seo/site.mjs';

const DIST = new URL('../dist/boostermath/browser/', import.meta.url);
const HOME_URL = `${SITE_ORIGIN}/`;
const HOME_TITLE = 'BoosterMath: precio real por sobre de productos TCG';
const HOME_DESCRIPTION =
  'BoosterMath te ayuda a saber si un producto TCG está caro o barato según su precio real por sobre.';
const SHARE_PREVIEW = {
  'og:type': ['website'],
  'og:site_name': ['BoosterMath'],
  'og:locale': ['es_ES'],
  'og:image': [`${SITE_ORIGIN}/share.png`],
  'og:image:width': ['1200'],
  'og:image:height': ['630'],
  'og:image:alt': ['Logotipo de BoosterMath junto a su nombre'],
  'twitter:card': ['summary_large_image'],
};

const EXPECTED = {
  'index.html': {
    lang: 'es',
    title: [HOME_TITLE],
    description: [HOME_DESCRIPTION],
    canonical: [HOME_URL],
    alternates: [],
    'og:title': [HOME_TITLE],
    'og:description': [HOME_DESCRIPTION],
    'og:url': [HOME_URL],
    ...SHARE_PREVIEW,
    robots: [],
  },
};

const readHtml = (path) => readFileSync(new URL(path, DIST), 'utf8');

const readCatalogPages = () =>
  readCatalog().flatMap((game) =>
    game.expansions.map(({ id, name, csv }) => ({
      path: `juegos/${game.id}/${id}/`,
      heading: name,
      names: csv
        .split('\n')
        .filter((line) => line.trim() && !line.startsWith('#'))
        .map((line) => line.split(';')[0]),
    })),
  );

export const redirectProblems = (file, html, game) => {
  const refresh =
    html && new JSDOM(html).window.document.querySelector('meta[http-equiv="refresh"]');
  return refresh?.content === `0; url=/?juego=${game}`
    ? []
    : [`${file}: does not redirect to the home with the game chosen`];
};

const checkRedirect = ({ id }) => {
  const file = `juegos/${id}/index.html`;
  return redirectProblems(file, existsSync(new URL(file, DIST)) && readHtml(file), id);
};

const readPublished = (path) => {
  const file = `${path}index.html`;
  if (!existsSync(new URL(file, DIST))) return { file };
  const html = readHtml(file);
  const { document } = new JSDOM(html).window;
  const headings = [...document.querySelectorAll('h1')].map((item) => item.textContent.trim());
  return { file, html, document, headings, page: readPage(html) };
};

const publicChecks = (path, { page }) => {
  const [title = ''] = page.title;
  const [description = ''] = page.description;
  const url = HOME_URL + path;
  return [
    [page.lang === 'es', 'is not in Spanish'],
    [page.title.length === 1 && title && title.length <= 60, `has the title "${title}"`],
    [
      page.description.length === 1 && description && description.length <= 160,
      `has the description "${description}"`,
    ],
    [isDeepStrictEqual(page.canonical, [url]), `has the canonical ${page.canonical}`],
    [isDeepStrictEqual(page['og:title'], [title]), 'has another og:title'],
    [isDeepStrictEqual(page['og:description'], [description]), 'has another og:description'],
    [isDeepStrictEqual(page['og:url'], [url]), 'has another og:url'],
    ...Object.entries(SHARE_PREVIEW).map(([tag, value]) => [
      isDeepStrictEqual(page[tag], value),
      `has another ${tag}`,
    ]),
    [page.robots.length === 0, 'is hidden from search engines'],
    [!/\{\{/.test(title + description), 'has a name without filling in'],
  ];
};

const problemsOf = (file, checks) =>
  checks.flatMap(([isRight, problem]) => (isRight ? [] : [`${file}: ${problem}`]));

const firstWords = (main) => {
  const walker = main.ownerDocument.createTreeWalker(main, 4);
  const words = [];
  while (words.length < 200 && walker.nextNode()) {
    const node = walker.currentNode;
    for (const word of node.textContent.split(/\s+/).filter(Boolean)) words.push({ word, node });
  }
  return words.slice(0, 200);
};

const introChecks = (document, name, isDated) => {
  const words = firstWords(document.querySelector('main'));
  const text = words
    .map(({ word }) => word)
    .join(' ')
    .toLowerCase();
  return [
    [text.includes('precio por sobre'), 'does not explain the price per pack at the start'],
    [text.includes(name.toLowerCase()), `does not name "${name}" at the start`],
    [
      !isDated || words.some(({ node }) => node.parentElement.closest('time[data-updated]')),
      'shows no update date at the start',
    ],
  ];
};

export const introProblems = (file, document, name, isDated = true) =>
  problemsOf(file, introChecks(document, name, isDated));

export const checkSitePage = ({ path }) => {
  const published = readPublished(`${path}/`);
  const { file, document, headings } = published;
  if (!document) return [`${file}: missing`];
  return problemsOf(file, [
    ...publicChecks(`${path}/`, published),
    [headings.length === 1 && headings[0], `has the headings ${JSON.stringify(headings)}`],
    [document.querySelector('main p')?.textContent.trim(), 'has no text in main'],
  ]);
};

export const checkCatalogPage = ({ path, heading, names }) => {
  const published = readPublished(path);
  const { file, html, document, headings } = published;
  if (!document) return [`${file}: missing`];
  const listed = [...document.querySelectorAll('main li h2, main li a > b')].map((item) =>
    item.textContent.trim(),
  );
  const count = document.getElementById('product-count')?.textContent.trim();
  const expectedCount = names.length === 1 ? '1 producto' : `${names.length} productos`;
  const problems = problemsOf(file, [
    ...publicChecks(path, published),
    [isDeepStrictEqual(headings, [heading]), `has the headings ${JSON.stringify(headings)}`],
    [document.querySelectorAll('.notices p').length === 0, 'shows a notice'],
    [!html.includes('class="finding-list__item"'), 'publishes findings'],
    [!document.querySelector('main [aria-pressed="true"]:not([id$=":extras"])'), 'publishes marks'],
    [isDeepStrictEqual(listed, names), 'does not follow the catalog order'],
    [!names.length || count === expectedCount, `has the count "${count}"`],
  ]);
  return [...introProblems(file, document, heading, false), ...problems];
};

export const checkCatalog = (games, pages) => [
  ...pages.flatMap(checkCatalogPage),
  ...games.flatMap(checkRedirect),
];

export const findRepeated = (name, pages) => {
  const values = pages.map((page) => page[name][0]);
  return values
    .filter((value, index) => values.indexOf(value) !== index)
    .map((value) => `repeated ${name}: "${value}"`);
};

const checkHome = ([path, expected]) => {
  const actual = readPage(readHtml(path));
  const { document } = new JSDOM(readHtml(path)).window;
  return [
    ...Object.keys(expected)
      .filter((name) => !isDeepStrictEqual(actual[name], expected[name]))
      .map(
        (name) =>
          `${path}: ${name} is ${JSON.stringify(actual[name])}, expected ${JSON.stringify(expected[name])}`,
      ),
    ...introProblems(path, document, 'BoosterMath'),
  ];
};

export const run = () => {
  const catalogPages = readCatalogPages();
  const publicPaths = [
    '',
    ...SITE_PAGES.map(({ path }) => `${path}/`),
    ...catalogPages.map(({ path }) => path),
  ];
  const published = publicPaths
    .map((path) => `${path}index.html`)
    .filter((file) => existsSync(new URL(file, DIST)))
    .map((file) => readPage(readHtml(file)));
  const privateProblems = ['favorites', 'wishlist', 'obtained', 'calendar', 'news']
    .filter((path) => existsSync(new URL(path, DIST)))
    .map((path) => `${path}: is prerendered`);
  const problems = [
    ...Object.entries(EXPECTED).flatMap(checkHome),
    ...privateProblems,
    ...SITE_PAGES.flatMap(checkSitePage),
    ...checkCatalog(readCatalog(), catalogPages),
    ...findRepeated('title', published),
    ...findRepeated('description', published),
  ];
  if (problems.length > 0) {
    console.error(problems.join('\n'));
    return 1;
  }
  console.log(`The metadata of ${publicPaths.length} pages matches.`);
  return 0;
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) process.exit(run());
