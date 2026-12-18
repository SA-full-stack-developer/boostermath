import { DICTIONARIES } from '@core/i18n/dictionaries';
import { Language } from '@core/i18n/language';
import { SITE_PAGES, SitePageGroup, SitePageKey } from './site-pages';

export const pageLinks = (language: Language, pages = SITE_PAGES) => {
  const labels: Partial<Record<SitePageKey, string>> = DICTIONARIES[language].common.footer;
  return pages.map(({ key, path }) => ({ path: `/${path}`, label: labels[key] }));
};

export const footerGroups = (language: Language) => {
  const { common } = DICTIONARIES[language];
  const labels: Record<SitePageGroup, string> = {
    tools: common.tools,
    info: common.footer.label,
    legal: common.footer.legalGroup,
  };
  return (['tools', 'info', 'legal'] as const).map((key) => ({
    key,
    label: labels[key],
    links: pageLinks(
      language,
      SITE_PAGES.filter(({ group }) => group === key),
    ),
  }));
};
