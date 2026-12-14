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

export const SITE_PAGES: readonly SitePage[] = [];
