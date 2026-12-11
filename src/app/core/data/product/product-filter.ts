import { PriceSettings, priceFacts } from '@core/domain/pricing/product-price';
import { StoredDefinition } from '@core/storage/stored-data';
import { isDay } from '@core/utils/day';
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
  lists: ['expansion', 'favorite', 'wished', 'obtained'],
} as const satisfies Record<string, readonly string[]>;

export type ProductSort = (typeof PRODUCT_FILTER_SCHEMA.sorts)[number];
export type ProductStatus = (typeof PRODUCT_FILTER_SCHEMA.statuses)[number];
export type ExtraKind = (typeof PRODUCT_FILTER_SCHEMA.extras)[number];
export type ListKind = (typeof PRODUCT_FILTER_SCHEMA.lists)[number];

const isPackCount = (data: unknown): data is number =>
  isNumber(data) && Number.isInteger(data) && data >= 0;

const isProductFilter = isObjectOf(
  {
    sort: isOneOf(PRODUCT_FILTER_SCHEMA.sorts),
    statuses: isArrayOf(isOneOf(PRODUCT_FILTER_SCHEMA.statuses)),
    languages: isArrayOf(isString),
    packs: isArrayOf(isPackCount),
    extras: isArrayOf(isOneOf(PRODUCT_FILTER_SCHEMA.extras)),
  },
  {},
);
export type ProductFilter = Guarded<typeof isProductFilter>;

export const DEFAULT_FILTER: ProductFilter = {
  sort: 'list',
  statuses: [],
  languages: [],
  packs: [],
  extras: [],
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
  priority: product.priority,
  isFavorite: product.isFavorite,
  isWished: product.isWished,
  isObtained: product.isObtained,
  hasFindings: findings.length > 0,
  isAvailable: findings.some(({ isAvailable }) => isAvailable),
  extras: extraKindsOf(product),
  ...priceFacts(
    product,
    findings.map(({ price }) => price),
    settings,
  ),
});
export type ProductFacts = ReturnType<typeof productFacts>;

export const matchesSearch = ({ foldedName }: ProductFacts, text: string) =>
  foldedName.includes(foldText(text));

export const filterOptions = (facts: readonly ProductFacts[]) => {
  const languages = new Set(facts.map(({ language }) => language));
  const extras = new Set(facts.flatMap((item) => item.extras));
  return {
    languages: [...new Set([...PRODUCT_LANGUAGES, ...languages])].filter((language) =>
      languages.has(language),
    ),
    packs: [...new Set(facts.map(({ packs }) => packs))].filter(isPackCount).sort((a, b) => a - b),
    extras: PRODUCT_FILTER_SCHEMA.extras.filter((kind) => extras.has(kind)),
  };
};

export const effectiveFilter = (
  filter: ProductFilter,
  options: ReturnType<typeof filterOptions>,
) => ({
  ...filter,
  languages: filter.languages.filter((language) => options.languages.includes(language)),
  packs: filter.packs.filter((packs) => options.packs.includes(packs)),
  extras: filter.extras.filter((kind) => options.extras.includes(kind)),
});

export const activeCount = ({ statuses, languages, packs, extras }: ProductFilter) =>
  statuses.length + languages.length + packs.length + extras.length;

const STATUS_FACTS = {
  favorite: 'isFavorite',
  wished: 'isWished',
  obtained: 'isObtained',
  findings: 'hasFindings',
  available: 'isAvailable',
  ideal: 'isIdeal',
} as const satisfies Record<ProductStatus, keyof ProductFacts>;

const matchesFilter = (
  facts: ProductFacts,
  { statuses, languages, packs, extras }: ProductFilter,
) =>
  (!languages.length || languages.includes(facts.language)) &&
  (!packs.length || packs.includes(facts.packs)) &&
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
