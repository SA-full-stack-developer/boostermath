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

export type SitePageGroup = 'tools' | 'info' | 'legal';

export interface SitePage {
  key: SitePageKey;
  group: SitePageGroup;
  path: string;
  updated: string;
  related: SitePageKey[];
}

export const HOME_UPDATED = '2026-12-14';

export const SITE_PAGES: readonly SitePage[] = [
  {
    key: 'calculator',
    group: 'tools',
    path: 'calculadora',
    updated: '2026-12-14',
    related: ['methodology'],
  },
  {
    key: 'glossary',
    group: 'tools',
    path: 'glosario',
    updated: '2026-12-14',
    related: ['faq', 'methodology'],
  },
  {
    key: 'faq',
    group: 'info',
    path: 'faq',
    updated: '2026-12-14',
    related: ['glossary', 'methodology'],
  },
  {
    key: 'methodology',
    group: 'info',
    path: 'metodologia',
    updated: '2026-12-14',
    related: ['about'],
  },
  { key: 'about', group: 'info', path: 'sobre', updated: '2026-12-14', related: ['methodology'] },
  {
    key: 'legal',
    group: 'legal',
    path: 'aviso-legal',
    updated: '2026-12-14',
    related: ['privacy', 'terms'],
  },
  {
    key: 'privacy',
    group: 'legal',
    path: 'privacidad',
    updated: '2026-12-14',
    related: ['cookies', 'legal'],
  },
  { key: 'cookies', group: 'legal', path: 'cookies', updated: '2026-12-21', related: ['privacy'] },
  {
    key: 'terms',
    group: 'legal',
    path: 'condiciones',
    updated: '2026-12-14',
    related: ['legal', 'methodology'],
  },
];
