import { parseWebLink } from '@core/utils/safe-url';
import { NAME_LIMIT, readNews } from '@core/data/catalog/catalog';
import { removeOwn, splitHidden } from './own-list';
import { NEWS } from '@core/data/user/user-data';

export { hideKey as hideSite, restoreHidden as restoreAll } from './own-list';

export type News = typeof NEWS.initial;
export type Site = News['mine'][number];

type CatalogSites = NonNullable<ReturnType<typeof readNews>>;

const siteKey = ({ url }: Site) => url;

const domain = (href: string) => new URL(href).hostname.replace(/^www\./, '');

export const initial = (name: string) =>
  [...(name.match(/[\p{L}\p{N}]/u)?.[0] ?? name).toUpperCase()][0] ?? '';

const toItems = (sites: readonly Site[], isOwn: boolean) =>
  sites.flatMap(({ name, url }) => {
    const href = parseWebLink(url);
    if (!href) return [];
    const shown = name.trim() || domain(href);
    return [{ key: url, name: shown, url: href, initial: initial(shown), isOwn }];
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
