import { readFileSync } from 'node:fs';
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

const problems = Object.entries(EXPECTED).flatMap(([path, expected]) => {
  const actual = readPage(path);
  return Object.keys(expected)
    .filter((name) => !isDeepStrictEqual(actual[name], expected[name]))
    .map(
      (name) =>
        `${path}: ${name} is ${JSON.stringify(actual[name])}, expected ${JSON.stringify(expected[name])}`,
    );
});

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('The home metadata matches.');
