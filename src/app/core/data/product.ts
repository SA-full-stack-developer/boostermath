import {
  Guarded,
  isArrayOf,
  isNumber,
  isObjectOf,
  isOptional,
  isString,
} from '@core/utils/type-guards';
import { safeLink } from '@core/utils/safe-url';

export const PRODUCT_LANGUAGES = ['ES', 'EN', 'JP', 'KO', 'ZH'] as const;

const PRODUCT_SHAPE = {
  name: isString,
  packs: isNumber,
  pvp: isOptional(isObjectOf({ amount: isNumber, currency: isString }, {})),
  extras: isArrayOf(
    isObjectOf(
      {
        description: isString,
        values: isArrayOf(isObjectOf({ euros: isNumber }, { language: isString })),
      },
      {},
    ),
  ),
  origin: isString,
  language: isString,
  date: isString,
  image: isString,
};

export const isProductFields = isObjectOf(PRODUCT_SHAPE, {});
export const isProductEdits = isObjectOf({}, PRODUCT_SHAPE);
export type ProductFields = Guarded<typeof isProductFields>;

export const changedFields = (fields: ProductFields, original: ProductFields) =>
  Object.fromEntries(
    Object.entries(fields).filter(
      ([key, value]) =>
        JSON.stringify(value) !== JSON.stringify(original[key as keyof ProductFields]),
    ),
  ) as Partial<ProductFields>;

export const parseNumber = (text: string) => {
  const value = parseFloat(text.replace(',', '.'));
  return Number.isFinite(value) ? value : null;
};

const parsePvp = (text: string) => {
  const [, amountText = text, currency = 'EUR'] =
    /^([\d.,]+)\s*([A-Za-z]{3})$/.exec(text.trim()) ?? [];
  const amount = parseNumber(amountText);
  return amount === null ? null : { amount, currency: currency.toUpperCase() };
};

const parseExtra = (text: string) => {
  const colon = text.lastIndexOf(':');
  if (colon < 0) return [];
  const valueText = text.slice(colon + 1);
  const byLanguage = [...valueText.matchAll(/([A-Za-z]{2})\s*=\s*([\d.,]+)/g)].flatMap(
    ([, language, amount]) => {
      const euros = parseNumber(amount);
      return euros === null ? [] : [{ language: language.toUpperCase(), euros }];
    },
  );
  const euros = parseNumber(valueText);
  const values = byLanguage.length || euros === null ? byLanguage : [{ euros }];
  return values.length ? [{ description: text.slice(0, colon).trim(), values }] : [];
};

const guessLanguage = (name: string) => {
  if (/ JP\b/.test(name)) return 'JP';
  if (/ KR\b/.test(name)) return 'KO';
  return / (CN|TW)\b/.test(name) ? 'ZH' : 'ES';
};

export const parseProducts = (csv: string, dates: Record<string, string> = {}) =>
  csv
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .flatMap((line) => {
      const [name, packsText = '', pvp = '', extras = '', origin = '', ...rest] = line.split(';');
      const [language = '', date = '', image = '', slug = ''] = rest.map((text) => text.trim());
      const packs = parseNumber(packsText);
      if (!name || packs === null || packs < 0) return [];
      const fields = {
        name,
        packs,
        pvp: parsePvp(pvp),
        extras: extras.split('|').flatMap(parseExtra),
        origin: origin.trim(),
        language: language.toUpperCase() || guessLanguage(name),
        date: Object.hasOwn(dates, name) ? dates[name] : date,
        image: safeLink(image),
      };
      return [{ slug, fields }];
    });
