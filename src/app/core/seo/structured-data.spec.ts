import {
  aboutGraph,
  expansionGraph,
  gameGraph,
  homeGraph,
  methodologyGraph,
} from './structured-data';

const ORIGIN = 'https://boostermath.com.es';
const PUBLISHER = { '@id': `${ORIGIN}/#organization` };
const GAME = { id: 'g', name: 'Game' };
const WEBSITE = {
  '@type': 'WebSite',
  '@id': `${ORIGIN}/#website`,
  name: 'BoosterMath',
  url: `${ORIGIN}/`,
  inLanguage: 'es',
  publisher: PUBLISHER,
};
const APP = {
  '@type': 'WebApplication',
  '@id': `${ORIGIN}/#app`,
  name: 'BoosterMath',
  url: `${ORIGIN}/`,
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'Any',
  isAccessibleForFree: true,
  inLanguage: 'es',
  publisher: PUBLISHER,
};
const ORGANIZATION = {
  '@type': 'Organization',
  '@id': `${ORIGIN}/#organization`,
  name: 'BoosterMath',
  url: `${ORIGIN}/`,
  logo: `${ORIGIN}/logo.png`,
};
const DATASET = {
  '@type': 'Dataset',
  '@id': `${ORIGIN}/#dataset`,
  name: 'Catálogo de BoosterMath',
  description:
    'Juegos, expansiones y productos de cartas coleccionables, con su PVP, sus extras y sus límites por sobre.',
  url: `${ORIGIN}/metodologia/`,
  dateModified: '2026-01-02',
  creator: PUBLISHER,
  isAccessibleForFree: true,
  distribution: {
    '@type': 'DataDownload',
    encodingFormat: 'application/json',
    contentUrl: `${ORIGIN}/data/games.json`,
  },
};
const crumbs = (...trail: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, path], index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name,
    item: ORIGIN + path,
  })),
});

describe('structured data', () => {
  it('AC5 declares the website, the app, the organization and the dataset on the home', () => {
    expect(homeGraph('2026-01-02')).toEqual([WEBSITE, APP, ORGANIZATION, DATASET]);
  });

  it('declares only the organization on the about page', () => {
    expect(aboutGraph()).toEqual([ORGANIZATION]);
  });

  it('declares only the dataset on the methodology page', () => {
    expect(methodologyGraph('2026-01-02')).toEqual([DATASET]);
  });

  it('declares no date for the dataset while the catalog is unknown', () => {
    const [dataset] = methodologyGraph('');
    expect(dataset).not.toHaveProperty('dateModified');
  });

  it('AC6 leads from the home to the game and lists its expansions in the given order', () => {
    const expansions = [
      { id: 'b', name: 'Second' },
      { id: 'a', name: 'First' },
    ];
    expect(gameGraph(GAME, expansions)).toEqual([
      crumbs(['BoosterMath', '/'], ['Game', '/juegos/g/']),
      {
        '@type': 'ItemList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Second', url: `${ORIGIN}/juegos/g/b/` },
          { '@type': 'ListItem', position: 2, name: 'First', url: `${ORIGIN}/juegos/g/a/` },
        ],
      },
    ]);
  });

  it('leads from the home to the game and the expansion', () => {
    expect(expansionGraph(GAME, { id: 'a', name: 'First' })).toEqual([
      crumbs(['BoosterMath', '/'], ['Game', '/juegos/g/'], ['First', '/juegos/g/a/']),
    ]);
  });
});
