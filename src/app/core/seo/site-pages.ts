export type SitePageKey =
  | 'calculator'
  | 'glossary'
  | 'faq'
  | 'methodology'
  | 'about'
  | 'legal'
  | 'privacy'
  | 'cookies'
  | 'terms';

export interface SitePage {
  key: SitePageKey;
  path: string;
  updated: string;
  related: SitePageKey[];
}

export const HOME_UPDATED = '2026-12-14';

export const SITE_PAGES: readonly SitePage[] = [
  { key: 'glossary', path: 'glosario', updated: '2026-12-14', related: ['faq', 'methodology'] },
  { key: 'faq', path: 'faq', updated: '2026-12-14', related: ['glossary', 'methodology'] },
  { key: 'methodology', path: 'metodologia', updated: '2026-12-14', related: ['about'] },
  { key: 'about', path: 'sobre', updated: '2026-12-14', related: ['methodology'] },
];
