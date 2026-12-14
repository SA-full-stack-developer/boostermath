import { DICTIONARIES } from '@core/i18n/dictionaries';
import { Language } from '@core/i18n/language';
import { SITE_PAGES, SitePageKey } from './site-pages';

export const pageLinks = (language: Language, pages = SITE_PAGES) => {
  const labels: Partial<Record<SitePageKey, string>> = DICTIONARIES[language].common.footer;
  return pages.map(({ key, path }) => ({ path: `/${path}`, label: labels[key] }));
};
