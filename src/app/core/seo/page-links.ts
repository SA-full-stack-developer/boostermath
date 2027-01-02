import { Dictionary } from '@core/i18n/dictionaries';
import { SITE_PAGES, SitePageGroup, SitePageKey } from './site-pages';

export const pageLinks = (dictionary: Dictionary, pages = SITE_PAGES) => {
  const labels: Partial<Record<SitePageKey, string>> = dictionary.common.footer;
  return pages.map(({ key, path }) => ({ path: `/${path}`, label: labels[key] }));
};

export const footerGroups = (dictionary: Dictionary) => {
  const { common } = dictionary;
  const labels: Record<SitePageGroup, string> = {
    tools: common.tools,
    info: common.footer.label,
    legal: common.footer.legalGroup,
  };
  return (['tools', 'info', 'legal'] as const).map((key) => ({
    key,
    label: labels[key],
    links: pageLinks(
      dictionary,
      SITE_PAGES.filter(({ group }) => group === key),
    ),
  }));
};
