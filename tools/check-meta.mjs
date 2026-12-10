import { existsSync, readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { JSDOM } from 'jsdom';

const DIST = new URL('../dist/boostermath/browser/', import.meta.url);
const HOME_URL = 'https://boostermath.com.es/';
const HOME_TITLE = 'BoosterMath: precio real por sobre de productos TCG';
const HOME_DESCRIPTION =
  'BoosterMath te ayuda a saber si un producto TCG está caro o barato según su precio real por sobre.';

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
    robots: [],
  },
};

const readPage = (path) => {
  const { document } = new JSDOM(readFileSync(new URL(path, DIST), 'utf8')).window;
  const attributes = (selector, name) =>
    [...document.querySelectorAll(selector)].map((element) => element.getAttribute(name));
  return {
    lang: document.documentElement.lang,
    title: [...document.querySelectorAll('head > title')].map((element) => element.textContent),
    description: attributes('meta[name="description"]', 'content'),
    canonical: attributes('link[rel="canonical"]', 'href'),
    alternates: [...document.querySelectorAll('link[rel="alternate"]')]
      .map((link) => `${link.getAttribute('hreflang')} ${link.getAttribute('href')}`)
      .sort(),
    'og:title': attributes('meta[property="og:title"]', 'content'),
    'og:description': attributes('meta[property="og:description"]', 'content'),
    'og:url': attributes('meta[property="og:url"]', 'content'),
    robots: attributes('meta[name="robots"]', 'content'),
  };
};

const readData = (file) =>
  JSON.parse(readFileSync(new URL(`../public/data/${file}`, import.meta.url), 'utf8'));
const games = readData('games.json').map((game) => ({
  ...game,
  expansions: game.expansions.map(readData),
}));
const catalogPages = games.flatMap((game) => [
  {
    path: `juegos/${game.id}/`,
    heading: game.name,
    names: game.expansions.map(({ name }) => name),
  },
  ...game.expansions.map(({ id, name, csv }) => ({
    path: `juegos/${game.id}/${id}/`,
    heading: name,
    isExpansion: true,
    names: csv
      .split('\n')
      .filter((line) => line.trim() && !line.startsWith('#'))
      .map((line) => line.split(';')[0]),
  })),
]);

const checkCatalogPage = ({ path, heading, names, isExpansion = false }) => {
  const file = `${path}index.html`;
  if (!existsSync(new URL(file, DIST))) return [`${file}: missing`];
  const page = readPage(file);
  const html = readFileSync(new URL(file, DIST), 'utf8');
  const { document } = new JSDOM(html).window;
  const headings = [...document.querySelectorAll('h1')].map((item) => item.textContent.trim());
  const listed = [...document.querySelectorAll('main li h2, main li a > b')].map((item) =>
    item.textContent.trim(),
  );
  const [title = ''] = page.title;
  const [description = ''] = page.description;
  const url = HOME_URL + path;
  const count = document.getElementById('product-count')?.textContent.trim();
  const expectedCount = names.length === 1 ? '1 producto' : `${names.length} productos`;
  return [
    [page.lang === 'es', 'is not in Spanish'],
    [isDeepStrictEqual(headings, [heading]), `has the headings ${JSON.stringify(headings)}`],
    [isDeepStrictEqual([...listed].sort(), [...names].sort()), 'does not list its catalog'],
    [page.title.length === 1 && title && title.length <= 60, `has the title "${title}"`],
    [
      page.description.length === 1 && description && description.length <= 160,
      `has the description "${description}"`,
    ],
    [isDeepStrictEqual(page.canonical, [url]), `has the canonical ${page.canonical}`],
    [isDeepStrictEqual(page['og:title'], [title]), 'has another og:title'],
    [isDeepStrictEqual(page['og:description'], [description]), 'has another og:description'],
    [isDeepStrictEqual(page['og:url'], [url]), 'has another og:url'],
    [page.robots.length === 0, 'is hidden from search engines'],
    [!/\{\{/.test(title + description), 'has a name without filling in'],
    [document.querySelectorAll('.notices p').length === 0, 'shows a notice'],
    [!html.includes('class="finding-list__item"'), 'publishes findings'],
    [!document.querySelector('main [aria-pressed="true"]'), 'publishes marks'],
    [!isExpansion || isDeepStrictEqual(listed, names), 'does not follow the catalog order'],
    [!isExpansion || !names.length || count === expectedCount, `has the count "${count}"`],
  ].flatMap(([isRight, problem]) => (isRight ? [] : [`${file}: ${problem}`]));
};

const findRepeated = (name) => {
  const values = ['index.html', ...catalogPages.map(({ path }) => `${path}index.html`)]
    .filter((file) => existsSync(new URL(file, DIST)))
    .map((file) => readPage(file)[name][0]);
  return values
    .filter((value, index) => values.indexOf(value) !== index)
    .map((value) => `repeated ${name}: "${value}"`);
};

const homeProblems = Object.entries(EXPECTED).flatMap(([path, expected]) => {
  const actual = readPage(path);
  return Object.keys(expected)
    .filter((name) => !isDeepStrictEqual(actual[name], expected[name]))
    .map(
      (name) =>
        `${path}: ${name} is ${JSON.stringify(actual[name])}, expected ${JSON.stringify(expected[name])}`,
    );
});

const privateProblems = ['favorites', 'wishlist', 'obtained', 'calendar', 'news']
  .filter((path) => existsSync(new URL(path, DIST)))
  .map((path) => `${path}: is prerendered`);

const problems = [
  ...homeProblems,
  ...privateProblems,
  ...catalogPages.flatMap(checkCatalogPage),
  ...findRepeated('title'),
  ...findRepeated('description'),
];

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`The metadata of ${catalogPages.length + 1} pages matches.`);
