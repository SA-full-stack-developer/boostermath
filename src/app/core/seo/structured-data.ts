import { DICTIONARIES } from '@core/i18n/dictionaries';
import { SITE_ORIGIN } from './seo.service';

interface Reference {
  '@id': string;
}

interface Named {
  id: string;
  name: string;
}

interface WebSiteNode {
  '@type': 'WebSite';
  '@id': string;
  name: string;
  url: string;
  inLanguage: string;
  publisher: Reference;
}

interface WebApplicationNode {
  '@type': 'WebApplication';
  '@id': string;
  name: string;
  url: string;
  applicationCategory: string;
  operatingSystem: string;
  isAccessibleForFree: boolean;
  inLanguage: string;
  publisher: Reference;
}

interface OrganizationNode {
  '@type': 'Organization';
  '@id': string;
  name: string;
  url: string;
  logo: string;
}

interface BreadcrumbListNode {
  '@type': 'BreadcrumbList';
  itemListElement: { '@type': 'ListItem'; position: number; name: string; item: string }[];
}

interface ItemListNode {
  '@type': 'ItemList';
  itemListElement: { '@type': 'ListItem'; position: number; name: string; url: string }[];
}

interface DatasetNode {
  '@type': 'Dataset';
  '@id': string;
  name: string;
  description: string;
  url: string;
  dateModified?: string;
  creator: Reference;
  isAccessibleForFree: boolean;
  distribution: { '@type': 'DataDownload'; encodingFormat: string; contentUrl: string };
}

export type StructuredNode =
  | WebSiteNode
  | WebApplicationNode
  | OrganizationNode
  | BreadcrumbListNode
  | ItemListNode
  | DatasetNode;

const { common, seo } = DICTIONARIES.es;
const HOME_URL = `${SITE_ORIGIN}/`;
const PUBLISHER = { '@id': `${SITE_ORIGIN}/#organization` };

const ORGANIZATION: OrganizationNode = {
  '@type': 'Organization',
  ...PUBLISHER,
  name: common.brand,
  url: HOME_URL,
  logo: `${SITE_ORIGIN}/logo.png`,
};

const WEBSITE: WebSiteNode = {
  '@type': 'WebSite',
  '@id': `${SITE_ORIGIN}/#website`,
  name: common.brand,
  url: HOME_URL,
  inLanguage: 'es',
  publisher: PUBLISHER,
};

const APP: WebApplicationNode = {
  '@type': 'WebApplication',
  '@id': `${SITE_ORIGIN}/#app`,
  name: common.brand,
  url: HOME_URL,
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'Any',
  isAccessibleForFree: true,
  inLanguage: 'es',
  publisher: PUBLISHER,
};

const gameUrl = ({ id }: Named) => `${SITE_ORIGIN}/juegos/${id}/`;

const breadcrumb = (trail: { name: string; url: string }[]): BreadcrumbListNode => ({
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: common.brand, url: HOME_URL }, ...trail].map(
    ({ name, url }, index) => ({ '@type': 'ListItem', position: index + 1, name, item: url }),
  ),
});

export const aboutGraph = (): StructuredNode[] => [ORGANIZATION];

export const methodologyGraph = (updated: string): StructuredNode[] => [
  {
    '@type': 'Dataset',
    '@id': `${SITE_ORIGIN}/#dataset`,
    ...seo.dataset,
    url: `${SITE_ORIGIN}/metodologia/`,
    ...(updated && { dateModified: updated }),
    creator: PUBLISHER,
    isAccessibleForFree: true,
    distribution: {
      '@type': 'DataDownload',
      encodingFormat: 'application/json',
      contentUrl: `${SITE_ORIGIN}/data/games.json`,
    },
  },
];

export const homeGraph = (updated: string) => [
  WEBSITE,
  APP,
  ...aboutGraph(),
  ...methodologyGraph(updated),
];

export const gameGraph = (game: Named, expansions: Named[]): StructuredNode[] => [
  breadcrumb([{ name: game.name, url: gameUrl(game) }]),
  {
    '@type': 'ItemList',
    itemListElement: expansions.map(({ id, name }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      url: `${gameUrl(game)}${id}/`,
    })),
  },
];

export const expansionGraph = (game: Named, expansion: Named): StructuredNode[] => [
  breadcrumb([
    { name: game.name, url: gameUrl(game) },
    { name: expansion.name, url: `${gameUrl(game)}${expansion.id}/` },
  ]),
];
