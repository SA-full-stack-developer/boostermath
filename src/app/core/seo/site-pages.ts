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
  { key: 'calculator', path: 'calculadora', updated: '2026-12-14', related: ['methodology'] },
  { key: 'glossary', path: 'glosario', updated: '2026-12-14', related: ['faq', 'methodology'] },
  { key: 'faq', path: 'faq', updated: '2026-12-14', related: ['glossary', 'methodology'] },
  { key: 'methodology', path: 'metodologia', updated: '2026-12-14', related: ['about'] },
  { key: 'about', path: 'sobre', updated: '2026-12-14', related: ['methodology'] },
  { key: 'legal', path: 'aviso-legal', updated: '2026-12-14', related: ['privacy', 'terms'] },
  { key: 'privacy', path: 'privacidad', updated: '2026-12-14', related: ['cookies', 'legal'] },
  { key: 'cookies', path: 'cookies', updated: '2026-12-14', related: ['privacy'] },
  { key: 'terms', path: 'condiciones', updated: '2026-12-14', related: ['legal', 'methodology'] },
];
