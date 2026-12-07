import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { JSDOM } from 'jsdom';

const DIST = new URL('../dist/boostermath/browser/', import.meta.url);
const SPANISH_URL = 'https://boostermath.com.es/';
const ENGLISH_URL = 'https://boostermath.com.es/en/';
const ALTERNATES = [`en ${ENGLISH_URL}`, `es ${SPANISH_URL}`, `x-default ${SPANISH_URL}`];

const page = (lang, title, description, url) => ({
  lang,
  title: [title],
  description: [description],
  canonical: [url],
  alternates: ALTERNATES,
  'og:title': [title],
  'og:description': [description],
  'og:url': [url],
  robots: [],
});

const EXPECTED = {
  'index.html': page(
    'es',
    'BoosterMath: precio real por sobre de productos TCG',
    'BoosterMath te ayuda a saber si un producto TCG está caro o barato según su precio real por sobre.',
    SPANISH_URL,
  ),
  'en/index.html': page(
    'en',
    'BoosterMath: real price per TCG booster pack',
    'BoosterMath helps you tell whether a TCG product is cheap or expensive by its real price per booster pack.',
    ENGLISH_URL,
  ),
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
console.log('The metadata matches in both home pages.');
