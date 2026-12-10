import { parseWebLink } from '@core/utils/safe-url';
import { NAME_LIMIT, readNews } from './catalog';
import { removeOwn, splitHidden } from './own-list';
import { NEWS } from './user-data';

export { hideKey as hideSite, restoreHidden as restoreAll } from './own-list';

export type News = typeof NEWS.initial;
export type Site = News['mine'][number];
export type NewsItem = ReturnType<typeof visibleSites>[number];

type CatalogSites = NonNullable<ReturnType<typeof readNews>>;

const siteKey = ({ url }: Site) => url;

const domain = (href: string) => new URL(href).hostname.replace(/^www\./, '');

const toItems = (sites: readonly Site[], isOwn: boolean) =>
  sites.flatMap(({ name, url }) => {
    const href = parseWebLink(url);
    return href ? [{ key: url, name: name.trim() || domain(href), url: href, isOwn }] : [];
  });

export const visibleSites = (catalog: CatalogSites, saved: News) => [
  ...toItems(splitHidden(catalog, saved.hidden, siteKey).visible, false),
  ...toItems(saved.mine, true),
];

export const takenUrls = (catalog: CatalogSites, saved: News) =>
  visibleSites(catalog, saved).map(({ url }) => url);

export const hiddenCount = (catalog: CatalogSites, saved: News) =>
  splitHidden(catalog, saved.hidden, siteKey).hiddenCount;

export const addSite = (saved: News, catalog: CatalogSites, fields: Site) => {
  const href = parseWebLink(fields.url);
  const name = fields.name.trim();
  if (!href || name.length > NAME_LIMIT) return 'invalid';
  if (takenUrls(catalog, saved).includes(href)) return 'duplicate';
  return { ...saved, mine: [...saved.mine, { name: name || domain(href), url: href }] };
};

export const removeSite = (saved: News, url: string) =>
  removeOwn(saved, (site: Site) => site.url === url);
