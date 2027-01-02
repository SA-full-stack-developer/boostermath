import {
  Guarded,
  isArrayOf,
  isBoolean,
  isNumber,
  isObjectOf,
  isOptional,
  isRecordOf,
  isString,
} from '@core/utils/type-guards';
import { Language } from '@core/i18n/language';
import { safeImage, safeLink } from '@core/utils/safe-url';
import { DEFAULT_ENTRY_COLOR } from '@core/data/lists/entry-color';
import { Finding, isRawFinding, readFinding } from '@core/data/finding/finding';
import { ProductFields, parseProducts } from '@core/data/product/product';

export const NAME_LIMIT = 120;
export const DEFAULT_RATES = { CNY: 7.5, JPY: 177.5, KRW: 1499, TWD: 36.8, HKD: 8.83 };
export const DEFAULT_LIMITS = { ideal: 6, max: 7.5 };

export const isRawRelease = (data: unknown): data is [string, string] =>
  isArrayOf(isString)(data) && data.length >= 2;

const RAW_INFO_SHAPE = {
  q: isOptional(isString),
  serie: isOptional(isString),
  logo: isOptional(isString),
  rel: isOptional(isArrayOf(isRawRelease)),
  ok: isOptional(isNumber),
  mx: isOptional(isNumber),
  fx: isOptional(isRecordOf(isNumber)),
};

export const readReleases = (releases: [string, string][]) =>
  releases.map(([region, date]) => ({ region, date }));

export const isInfo = isObjectOf(
  {
    id: isString,
    gameId: isString,
    name: isString,
    query: isString,
    series: isString,
    logo: isString,
    releases: isArrayOf(isObjectOf({ region: isString, date: isString }, {})),
    ideal: isNumber,
    max: isNumber,
    rates: isRecordOf(isNumber),
  },
  { collectionId: isString },
);
export type ExpansionInfo = Guarded<typeof isInfo>;

export interface CatalogExpansion extends ExpansionInfo {
  revision: number;
  ratesNote: string;
  ratesNoteEn?: string;
  logoEn?: string;
  updated?: string;
  formerLogo?: string;
  formerName?: string;
  formerReleases?: ExpansionInfo['releases'];
  shortName?: string;
  products: (ProductFields & { id: string; hasExtras: boolean; asset: string })[];
  findings: Finding[];
}

export const isRawInfo = isObjectOf({ id: isString, name: isString }, RAW_INFO_SHAPE);

export const readInfo = (raw: Guarded<typeof isRawInfo>, gameId: string) => ({
  id: raw.id,
  gameId,
  name: raw.name,
  query: raw.q ?? raw.name,
  series: raw.serie ?? '',
  logo: safeImage(raw.logo ?? ''),
  releases: readReleases(raw.rel ?? []),
  ideal: raw.ok || DEFAULT_LIMITS.ideal,
  max: raw.mx || DEFAULT_LIMITS.max,
  rates: { ...DEFAULT_RATES, ...raw.fx },
});

const isRawExpansion = isObjectOf(
  { id: isString, name: isString, csv: isString, finds: isArrayOf(isRawFinding) },
  {
    ...RAW_INFO_SHAPE,
    rev: isNumber,
    logoEn: isString,
    photos: isBoolean,
    fxNote: isString,
    fxNoteEn: isString,
    updated: isString,
    formerLogo: isString,
    formerName: isString,
    formerRel: isOptional(isArrayOf(isRawRelease)),
    shortName: isString,
    noex: isRecordOf(isBoolean),
    noPhoto: isRecordOf(isBoolean),
    dates: isRecordOf(isString),
  },
);

export const readExpansion = (
  raw: unknown,
  gameId: string,
  collectionId?: string,
): CatalogExpansion | null => {
  if (!isRawExpansion(raw)) return null;
  const products = parseProducts(raw.csv, raw.dates).map(({ slug, fields }) => ({
    ...fields,
    id: slug && `${raw.id}/${slug}`,
    hasExtras: !raw.noex?.[fields.name],
    asset:
      raw.photos && !raw.noPhoto?.[fields.name] ? `assets/productos/${raw.id}/${slug}.webp` : '',
  }));
  const ids = new Set(products.map(({ id }) => id));
  if (ids.has('') || ids.size < products.length) return null;
  return {
    ...readInfo(raw, gameId),
    collectionId,
    revision: raw.rev ?? 1,
    ratesNote: raw.fxNote ?? '',
    ratesNoteEn: raw.fxNoteEn ?? '',
    logoEn: safeImage(raw.logoEn ?? ''),
    updated: raw.updated ?? '',
    formerLogo: raw.formerLogo,
    formerName: raw.formerName,
    formerReleases: raw.formerRel ? readReleases(raw.formerRel) : undefined,
    shortName: raw.shortName,
    products,
    findings: raw.finds.flatMap((finding) => {
      const product = products.find(({ name }) => name === finding.n);
      return product ? [readFinding(finding, product.id)] : [];
    }),
  };
};

export const ratesNoteIn = (
  language: Language,
  expansion?: Pick<CatalogExpansion, 'ratesNote' | 'ratesNoteEn'>,
) => (language === 'en' ? expansion?.ratesNoteEn : expansion?.ratesNote) ?? '';

export const logosIn = (
  language: Language,
  { logo = '', logoEn = '' }: { logo?: string; logoEn?: string },
) => (language === 'en' ? [logoEn, logo] : [logo]);

export const latestUpdate = (dates: string[]) => [...dates].sort().at(-1) ?? '';

const isRawCollection = isObjectOf(
  { id: isString, name: isString, expansions: isArrayOf(isString) },
  { logo: isString, logoEn: isString },
);
const isRawGames = isArrayOf(
  isObjectOf(
    { id: isString, name: isString, expansions: isArrayOf(isString) },
    { icon: isString, img: isString, collections: isArrayOf(isRawCollection) },
  ),
);
const isRawCalendar = isArrayOf(isObjectOf({ d: isString, t: isString }, { c: isString }));
const isRawNews = isArrayOf(isObjectOf({ n: isString, u: isString }, {}));

const areConsistent = ({
  expansions,
  collections = [],
}: {
  expansions: string[];
  collections?: Guarded<typeof isRawCollection>[];
}) => {
  const grouped = collections.flatMap((collection) => collection.expansions);
  return (
    new Set(collections.map(({ id }) => id)).size === collections.length &&
    new Set(grouped).size === grouped.length &&
    grouped.every((file) => expansions.includes(file))
  );
};

export const readGames = (raw: unknown) =>
  isRawGames(raw) && raw.every(areConsistent)
    ? raw.map(({ id, name, icon = '', img, expansions, collections = [] }) => ({
        game: { id, name, icon, image: safeImage(img) },
        collections: collections.map((collection) => ({
          id: collection.id,
          gameId: id,
          name: collection.name,
          logo: safeImage(collection.logo),
          logoEn: safeImage(collection.logoEn),
        })),
        files: expansions.map((file) => ({
          file,
          collectionId: collections.find((collection) => collection.expansions.includes(file))?.id,
        })),
      }))
    : null;

export const readCalendar = (raw: unknown) =>
  isRawCalendar(raw)
    ? raw.map(({ d, t, c = DEFAULT_ENTRY_COLOR }) => ({ date: d, title: t, color: c }))
    : null;

export const readNews = (raw: unknown) =>
  isRawNews(raw)
    ? raw.filter(({ u }) => safeLink(u)).map(({ n, u }) => ({ name: n, url: u }))
    : null;
