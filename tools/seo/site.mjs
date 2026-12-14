import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SITE_ORIGIN = 'https://boostermath.com.es';

const DATA = fileURLToPath(new URL('../../public/data', import.meta.url));

export const readCatalog = (dataDir = DATA) => {
  const readJson = (file) => {
    try {
      return JSON.parse(readFileSync(join(dataDir, file), 'utf8'));
    } catch (error) {
      throw new Error(`${file}: cannot be read (${error.message})`, { cause: error });
    }
  };
  return readJson('games.json').map((game) => ({
    ...game,
    expansions: game.expansions.map((file) => ({ file, ...readJson(file) })),
  }));
};

const latest = (dates) => dates.toSorted().at(-1);

const dateOf = ({ file, updated }) => {
  if (!updated) throw new Error(`${file}: has no "updated" date`);
  return updated;
};

export const expectedPages = (catalog, sitePages, homeUpdated) => {
  const games = catalog.flatMap(({ id, expansions }) => {
    if (!expansions.length) throw new Error(`games.json: the game "${id}" has no expansions`);
    const pages = expansions.map((expansion) => ({
      path: `juegos/${id}/${expansion.id}`,
      lastmod: dateOf(expansion),
    }));
    return [
      { path: `juegos/${id}`, lastmod: latest(pages.map(({ lastmod }) => lastmod)) },
      ...pages,
    ];
  });
  return [
    { path: '', lastmod: latest([homeUpdated, ...games.map(({ lastmod }) => lastmod)]) },
    ...sitePages.map(({ path, updated }) => ({ path, lastmod: updated })),
    ...games,
  ];
};

export const addressOf = (path) => `${SITE_ORIGIN}/${path ? `${path}/` : ''}`;

export const sitemapXml = (pages) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pages.map(
      ({ path, lastmod }) =>
        `  <url><loc>${addressOf(path)}</loc><lastmod>${lastmod}</lastmod></url>`,
    ),
    '</urlset>',
    '',
  ].join('\n');
