import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';
import { HOME_UPDATED, SITE_PAGES } from '../src/app/core/seo/site-pages.ts';
import { readPage } from './seo/read-page.mjs';
import { addressOf, expectedPages, readCatalog, SITE_ORIGIN, sitemapXml } from './seo/site.mjs';

const DIST = fileURLToPath(new URL('../dist/boostermath/browser', import.meta.url));
const TRAINING_BOTS = ['GPTBot', 'ClaudeBot', 'CCBot', 'Google-Extended'];
const SEARCH_BOTS = [
  'Googlebot',
  'Bingbot',
  'OAI-SearchBot',
  'PerplexityBot',
  'Claude-SearchBot',
  '*',
];
const SITEMAP_LINE = `Sitemap: ${SITE_ORIGIN}/sitemap.xml`;

const readGroups = (text) => {
  const groups = new Map();
  let agents = [];
  let hasRules = false;
  for (const line of text.split('\n')) {
    const [, field, value] = line.replace(/#.*/, '').match(/^\s*([\w-]+)\s*:\s*(.*?)\s*$/) ?? [];
    const name = field?.toLowerCase();
    if (name === 'user-agent') {
      if (hasRules) agents = [];
      hasRules = false;
      agents.push(value.toLowerCase());
      if (!groups.has(value.toLowerCase())) groups.set(value.toLowerCase(), []);
    } else if (name === 'allow' || name === 'disallow') {
      hasRules = true;
      for (const agent of agents) if (value) groups.get(agent).push(`${name} ${value}`);
    }
  }
  return groups;
};

export const checkRobots = (text) => {
  const groups = readGroups(text);
  const rulesOf = (bot) => groups.get(bot.toLowerCase()) ?? [];
  return [
    ...TRAINING_BOTS.filter(
      (bot) =>
        !rulesOf(bot).includes('disallow /') ||
        rulesOf(bot).some((rule) => rule.startsWith('allow')),
    ).map((bot) => `robots.txt: ${bot} is not blocked`),
    ...SEARCH_BOTS.filter(
      (bot) =>
        !rulesOf(bot).includes('allow /') ||
        rulesOf(bot).some((rule) => rule.startsWith('disallow')),
    ).map((bot) => `robots.txt: ${bot} is not fully allowed`),
    ...(text.split('\n').includes(SITEMAP_LINE) ? [] : [`robots.txt: lacks "${SITEMAP_LINE}"`]),
  ];
};

const fileOf = (path) => `${path ? `${path}/` : ''}index.html`;

const isHidden = ({ robots }) => robots.some((value) => value.includes('noindex'));

const readEntries = (xml) =>
  [
    ...new JSDOM(xml, { contentType: 'application/xml' }).window.document.querySelectorAll('url'),
  ].map((url) => ({
    loc: url.querySelector('loc')?.textContent ?? '',
    lastmod: url.querySelector('lastmod')?.textContent ?? '',
  }));

const checkEntry = ({ loc, lastmod }, publishedPages, expected) => {
  if (!loc.startsWith(`${SITE_ORIGIN}/`) || !loc.endsWith('/') || /[?#]/.test(loc)) {
    return [`${loc}: is not a page address of the site`];
  }
  const page = publishedPages.find(({ path }) => addressOf(path) === loc);
  if (!page) return [`${loc}: is listed and not published`];
  const content = expected.find(({ path }) => addressOf(path) === loc);
  return [
    [!isHidden(page), 'is listed and hidden from search engines'],
    [page.canonical.join() === loc, `has the canonical "${page.canonical.join()}"`],
    [content, 'is listed and is not in the catalog or the site pages'],
    [!content || content.lastmod === lastmod, `has the date ${lastmod} in the list`],
    [page.updated.length, 'shows no date'],
    [page.updated.every((date) => date === lastmod), `shows another date than ${lastmod}`],
  ].flatMap(([isRight, problem]) => (isRight ? [] : [`${loc}: ${problem}`]));
};

export const checkSitemap = (xml, publishedPages, expected) => {
  const entries = readEntries(xml);
  const listed = new Set(entries.map(({ loc }) => loc));
  return [
    ...entries.flatMap((entry) => checkEntry(entry, publishedPages, expected)),
    ...publishedPages
      .filter(
        (page) => page.canonical.length && !isHidden(page) && !listed.has(addressOf(page.path)),
      )
      .map(({ path }) => `${fileOf(path)}: is indexable and not in sitemap.xml`),
    ...(xml === sitemapXml(expected) ? [] : ['sitemap.xml: differs from a freshly generated one']),
  ];
};

const isPublished = (url, dist) =>
  url.startsWith(`${SITE_ORIGIN}/`) && existsSync(join(dist, url.slice(SITE_ORIGIN.length)));

const checkImages = (publishedPages, dist) =>
  publishedPages.flatMap((page) =>
    page['og:image']
      .filter((url) => !isPublished(url, dist))
      .map((url) => `${fileOf(page.path)}: the image ${url} is not published`),
  );

const readPublished = (dist) =>
  readdirSync(dist, { recursive: true })
    .filter((file) => basename(file) === 'index.html')
    .map((file) => ({
      path: dirname(file).replaceAll('\\', '/').replace(/^\.$/, ''),
      ...readPage(readFileSync(join(dist, file), 'utf8')),
    }));

export const run = ({ dist = DIST } = {}) => {
  const read = (file) =>
    existsSync(join(dist, file)) ? readFileSync(join(dist, file), 'utf8') : '';
  const xml = read('sitemap.xml');
  const expected = expectedPages(readCatalog(), SITE_PAGES, HOME_UPDATED);
  const published = readPublished(dist);
  const problems = [
    ...checkRobots(read('robots.txt')),
    ...(xml ? checkSitemap(xml, published, expected) : ['sitemap.xml: missing']),
    ...checkImages(published, dist),
  ];
  if (problems.length) {
    console.error(problems.join('\n'));
    return 1;
  }
  console.log(`The sitemap and the bot rules match ${expected.length} pages.`);
  return 0;
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(run());
