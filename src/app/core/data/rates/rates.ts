import { DEFAULT_RATES } from '@core/data/catalog/catalog';
import { parsePrice } from '@core/domain/pricing/price-format';
import { StoredDefinition } from '@core/storage/stored-data';
import { Guarded, isNumber, isObjectOf, isRecordOf } from '@core/utils/type-guards';

export const RATE_CURRENCIES = ['CNY', 'JPY', 'KRW', 'TWD', 'HKD'] as const;
export type RateCurrency = (typeof RATE_CURRENCIES)[number];

export const PUBLISHED_RATES = [
  DEFAULT_RATES,
  { CNY: 7.4925, JPY: 177.58, KRW: 1496.54, TWD: 36.8, HKD: 8.7859 },
  { CNY: 7.524, JPY: 177.58, KRW: 1499.01, TWD: 36.8, HKD: 8.8316 },
];

const isSavedRates = isObjectOf({ edits: isRecordOf(isNumber) }, {});
type SavedRates = Guarded<typeof isSavedRates>;

export const RATES: StoredDefinition<SavedRates> = {
  key: 'boostermath.v2.rates',
  version: 1,
  initial: { edits: {} },
  isValid: isSavedRates,
};

export const parseRate = (text: string) => parsePrice(text, 4);

const isRate = (value: unknown): value is number => isNumber(value) && value > 0;

export const effectiveRates = (
  reference: Record<string, number> | null,
  inherited: Record<string, number>[],
  edits: Record<string, number>,
  published: Record<string, number>[],
) =>
  RATE_CURRENCIES.reduce(
    (rates, currency) => {
      const inheritedEdit = inherited
        .map((saved) => saved[currency])
        .find((value) => published.every((known) => known[currency] !== value) && isRate(value));
      const chosen = [edits[currency], inheritedEdit, reference?.[currency]].find(isRate);
      return { ...rates, [currency]: chosen ?? DEFAULT_RATES[currency] };
    },
    { ...DEFAULT_RATES },
  );

export const withRate = (saved: SavedRates, currency: RateCurrency, value: number) => ({
  ...saved,
  edits: { ...saved.edits, [currency]: value },
});
