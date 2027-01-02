import { PriceSettings, priceFacts } from '@core/domain/pricing/product-price';
import { StoredDefinition } from '@core/storage/stored-data';
import { isDay, localDay } from '@core/utils/day';
import { foldText } from '@core/utils/fold-text';
import {
  Guarded,
  isArrayOf,
  isNumber,
  isObjectOf,
  isOneOf,
  isString,
} from '@core/utils/type-guards';
import type { viewExpansion } from '@core/data/library/expansion-view';
import { Finding } from '@core/data/finding/finding';
import { PRODUCT_LANGUAGES, ProductFields } from './product';

export const PRODUCT_FILTER_SCHEMA = {
  sorts: [
    'list',
    'bestPerPack',
    'worstPerPack',
    'pvpPerPack',
    'pvpLow',
    'pvpHigh',
    'fewerPacks',
    'morePacks',
    'name',
    'oldest',
    'newest',
    'priority',
  ],
  statuses: ['favorite', 'wished', 'obtained', 'findings', 'available', 'ideal'],
  extras: [
    'coin',
    'playmat',
    'sleeves',
    'dice',
    'promo',
    'jumbo',
    'figure',
    'poster',
    'stickers',
    'album',
    'box',
    'energy',
    'deck',
  ],
  verdicts: ['ok', 'wa', 'ko', 'none'],
  releases: ['released', 'upcoming'],
  lists: ['expansion', 'favorite', 'wished', 'obtained'],
} as const satisfies Record<string, readonly string[]>;

export type ProductSort = (typeof PRODUCT_FILTER_SCHEMA.sorts)[number];
export type ProductStatus = (typeof PRODUCT_FILTER_SCHEMA.statuses)[number];
export type ExtraKind = (typeof PRODUCT_FILTER_SCHEMA.extras)[number];
export type ListKind = (typeof PRODUCT_FILTER_SCHEMA.lists)[number];
export type ReleaseState = (typeof PRODUCT_FILTER_SCHEMA.releases)[number];

const isPackCount = (data: unknown): data is number =>
  isNumber(data) && Number.isInteger(data) && data >= 0;

const isPriceRange = isObjectOf({}, { min: isNumber, max: isNumber });
export type PriceRange = Guarded<typeof isPriceRange>;

const isProductFilter = isObjectOf(
  {
    sort: isOneOf(PRODUCT_FILTER_SCHEMA.sorts),
    statuses: isArrayOf(isOneOf(PRODUCT_FILTER_SCHEMA.statuses)),
    languages: isArrayOf(isString),
    packs: isArrayOf(isPackCount),
    extras: isArrayOf(isOneOf(PRODUCT_FILTER_SCHEMA.extras)),
  },
  {
    verdicts: isArrayOf(isOneOf(PRODUCT_FILTER_SCHEMA.verdicts)),
    releases: isArrayOf(isOneOf(PRODUCT_FILTER_SCHEMA.releases)),
    pvp: isPriceRange,
    perPack: isPriceRange,
  },
);
export type ProductFilter = Guarded<typeof isProductFilter>;

export const DEFAULT_FILTER: Required<ProductFilter> = {
  sort: 'list',
  statuses: [],
  languages: [],
  packs: [],
  extras: [],
  verdicts: [],
  releases: [],
  pvp: {},
  perPack: {},
};

export const LIST_FILTERS: StoredDefinition<Record<ListKind, ProductFilter>> = {
  key: 'boostermath.v2.list-filters',
  version: 1,
  initial: {
    expansion: DEFAULT_FILTER,
    favorite: DEFAULT_FILTER,
    wished: DEFAULT_FILTER,
    obtained: DEFAULT_FILTER,
  },
  isValid: isObjectOf(
    {
      expansion: isProductFilter,
      favorite: isProductFilter,
      wished: isProductFilter,
      obtained: isProductFilter,
    },
    {},
  ),
};

const EXTRA_PATTERNS = {
  coin: /moneda|coin/i,
  playmat: /tapete|playmat|alfombrilla/i,
  sleeves: /funda|sleeve/i,
  dice: /dado|contador|marcador|damage/i,
  promo: /promo/i,
  jumbo: /jumbo|gigante/i,
  figure: /figura/i,
  poster: /p[oó]ster/i,
  stickers: /pegatina|sticker/i,
  album: /[aá]lbum|carpeta|binder/i,
  box: /lata|expositor|deck box|estuche|\bcaja\b/i,
  energy: /energ[ií]a/i,
  deck: /mazo|deck/i,
} satisfies Record<ExtraKind, RegExp>;

export const extraKindsOf = ({ name, extras }: Pick<ProductFields, 'name' | 'extras'>) => {
  const text = [...extras.map(({ description }) => description), name].join(' | ');
  return PRODUCT_FILTER_SCHEMA.extras.filter((kind) => EXTRA_PATTERNS[kind].test(text));
};

const releaseOf = (date: string) => {
  if (!isDay(date)) return null;
  return date > localDay(new Date()) ? 'upcoming' : 'released';
};

type ListedProduct = Pick<
  ReturnType<typeof viewExpansion>['products'][number],
  | 'name'
  | 'packs'
  | 'pvp'
  | 'extras'
  | 'language'
  | 'hasExtras'
  | 'date'
  | 'priority'
  | 'isFavorite'
  | 'isWished'
  | 'isObtained'
>;

export const productFacts = (
  product: ListedProduct,
  findings: readonly Finding[],
  settings: PriceSettings,
) => ({
  name: product.name,
  foldedName: foldText(product.name),
  language: product.language,
  packs: product.packs,
  date: product.date,
  release: releaseOf(product.date),
  priority: product.priority,
  isFavorite: product.isFavorite,
  isWished: product.isWished,
  isObtained: product.isObtained,
  hasFindings: findings.length > 0,
  isAvailable: findings.some(({ isAvailable }) => isAvailable),
  extras: extraKindsOf(product),
  ...priceFacts(
    product,
    [...findings]
      .sort((a, b) => Number(b.isAvailable) - Number(a.isAvailable))
      .map(({ price }) => price),
    settings,
  ),
});
export type ProductFacts = ReturnType<typeof productFacts>;

export const matchesSearch = ({ foldedName }: ProductFacts, text: string) =>
  foldedName.includes(foldText(text));

const boundsOf = (values: readonly (number | null)[]) => {
  const known = values.filter((value) => value !== null);
  if (!known.length) return null;
  const min = Math.floor(Math.min(...known));
  return { min, max: Math.max(Math.ceil(Math.max(...known)), min + 1) };
};
export type PriceBounds = NonNullable<ReturnType<typeof boundsOf>>;

const verdictChoice = ({ verdict }: ProductFacts) => verdict ?? 'none';

export const filterOptions = (facts: readonly ProductFacts[]) => {
  const languages = new Set(facts.map(({ language }) => language));
  const extras = new Set(facts.flatMap((item) => item.extras));
  const verdicts = new Set(facts.map(verdictChoice));
  const releases = new Set(facts.map(({ release }) => release));
  return {
    languages: [...new Set([...PRODUCT_LANGUAGES, ...languages])].filter((language) =>
      languages.has(language),
    ),
    packs: [...new Set(facts.map(({ packs }) => packs))].filter(isPackCount).sort((a, b) => a - b),
    extras: PRODUCT_FILTER_SCHEMA.extras.filter((kind) => extras.has(kind)),
    verdicts: PRODUCT_FILTER_SCHEMA.verdicts.filter((verdict) => verdicts.has(verdict)),
    releases: PRODUCT_FILTER_SCHEMA.releases.filter((release) => releases.has(release)),
    pvp: boundsOf(facts.map(({ pvp }) => pvp)),
    perPack: boundsOf(facts.map(({ perPack }) => perPack)),
  };
};

const within = <T>(chosen: readonly T[] = [], available: readonly T[]) =>
  chosen.filter((value) => available.includes(value));

const rangeWithin = ({ min, max }: PriceRange = {}, bounds: PriceBounds | null) =>
  bounds
    ? {
        ...(min !== undefined && min > bounds.min && { min }),
        ...(max !== undefined && max < bounds.max && { max }),
      }
    : {};

export const effectiveFilter = (
  filter: ProductFilter,
  options: ReturnType<typeof filterOptions>,
) => ({
  ...filter,
  languages: within(filter.languages, options.languages),
  packs: within(filter.packs, options.packs),
  extras: within(filter.extras, options.extras),
  verdicts: within(filter.verdicts, options.verdicts),
  releases: within(filter.releases, options.releases),
  pvp: rangeWithin(filter.pvp, options.pvp),
  perPack: rangeWithin(filter.perPack, options.perPack),
});

const isNarrowing = ({ min, max }: PriceRange) => min !== undefined || max !== undefined;

export const activeCount = (filter: Required<ProductFilter>) =>
  filter.statuses.length +
  filter.languages.length +
  filter.packs.length +
  filter.extras.length +
  filter.verdicts.length +
  filter.releases.length +
  [filter.pvp, filter.perPack].filter(isNarrowing).length;

const STATUS_FACTS = {
  favorite: 'isFavorite',
  wished: 'isWished',
  obtained: 'isObtained',
  findings: 'hasFindings',
  available: 'isAvailable',
  ideal: 'isIdeal',
} as const satisfies Record<ProductStatus, keyof ProductFacts>;

const inRange = (value: number | null, range: PriceRange) =>
  !isNarrowing(range) ||
  (value !== null && value >= (range.min ?? 0) && value <= (range.max ?? Infinity));

const matchesFilter = (
  facts: ProductFacts,
  {
    statuses,
    languages,
    packs,
    extras,
    verdicts = [],
    releases = [],
    pvp = {},
    perPack = {},
  }: ProductFilter,
) =>
  (!languages.length || languages.includes(facts.language)) &&
  (!packs.length || packs.includes(facts.packs)) &&
  (!verdicts.length || verdicts.includes(verdictChoice(facts))) &&
  (!releases.length || releases.some((release) => release === facts.release)) &&
  inRange(facts.pvp, pvp) &&
  inRange(facts.perPack, perPack) &&
  statuses.every((status) => facts[STATUS_FACTS[status]]) &&
  extras.every((kind) => facts.extras.includes(kind));

const descending = (value: number | null) => (value === null ? null : -value);

const releaseTime = ({ date }: ProductFacts) => (isDay(date) ? Date.parse(date) : null);

const SORT_VALUES: Record<Exclude<ProductSort, 'name'>, (facts: ProductFacts) => number | null> = {
  list: () => null,
  bestPerPack: ({ perPack }) => perPack,
  worstPerPack: ({ perPack }) => descending(perPack),
  pvpPerPack: ({ pvpPerPack }) => pvpPerPack,
  pvpLow: ({ pvp }) => pvp,
  pvpHigh: ({ pvp }) => descending(pvp),
  fewerPacks: ({ packs }) => packs || null,
  morePacks: ({ packs }) => descending(packs || null),
  oldest: releaseTime,
  newest: (facts) => descending(releaseTime(facts)),
  priority: ({ isFavorite, priority }) =>
    isFavorite ? (priority ?? Number.MAX_SAFE_INTEGER) : null,
};

const compareValues = (a: number | null, b: number | null) =>
  a === null || b === null ? Number(a === null) - Number(b === null) : a - b;

export const refineRows = <T>(
  rows: readonly T[],
  factsOf: (row: T) => ProductFacts,
  { text, filter, language }: { text: string; filter: ProductFilter; language: string },
) => {
  const { sort } = filter;
  const collator = new Intl.Collator(language);
  const compare =
    sort === 'name'
      ? (a: ProductFacts, b: ProductFacts) => collator.compare(a.name, b.name)
      : (a: ProductFacts, b: ProductFacts) =>
          compareValues(SORT_VALUES[sort](a), SORT_VALUES[sort](b));
  return rows
    .map((row) => ({ row, facts: factsOf(row) }))
    .filter(({ facts }) => matchesSearch(facts, text) && matchesFilter(facts, filter))
    .sort((a, b) => compare(a.facts, b.facts))
    .map(({ row }) => row);
};
