import { SchemaPath, SchemaPathTree, applyEach, validate } from '@angular/forms/signals';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { ProductFields } from '@core/data/product/product';
import { NOTES_LIMIT } from '@core/data/product/product-edit';
import { RATE_CURRENCIES } from '@core/data/rates/rates';
import { parsePrice } from '@core/domain/pricing/price-format';
import { isDay } from '@core/utils/day';
import { parseWholeNumber } from '@core/utils/whole-number';
import { markRequired, requiredError } from '@core/validators/required';
import { nameRules } from '../shared/catalog-edit.types';

export const ORIGIN_LIMIT = 300;

export const PVP_CURRENCIES = ['EUR', ...RATE_CURRENCIES] as const;

export interface ExtraForm {
  description: string;
  values: { language: string; euros: string }[];
}

export const PRODUCT_FORM_SCHEMA = {
  name: '',
  packs: '',
  pvpAmount: '',
  pvpCurrency: 'EUR',
  origin: '',
  language: 'ES',
  date: '',
  extras: [],
} as const satisfies Record<string, string | readonly ExtraForm[]>;

export type ProductForm = {
  -readonly [
    Key in keyof typeof PRODUCT_FORM_SCHEMA
  ]: (typeof PRODUCT_FORM_SCHEMA)[Key] extends string ? string : ExtraForm[];
};

const ZERO = /^0+(?:,0{1,2})?$/;

const parseEuros = (text: string) => (ZERO.test(text.trim()) ? 0 : parsePrice(text));
const amountText = (amount: number) => String(amount).replace('.', ',');

export const toProductForm = (fields: ProductFields) => ({
  name: fields.name,
  packs: String(fields.packs),
  pvpAmount: fields.pvp ? amountText(fields.pvp.amount) : '',
  pvpCurrency: fields.pvp?.currency ?? PRODUCT_FORM_SCHEMA.pvpCurrency,
  origin: fields.origin,
  language: fields.language,
  date: fields.date,
  extras: fields.extras.map(({ description, values }) => ({
    description,
    values: values.map(({ language = '', euros }) => ({ language, euros: amountText(euros) })),
  })),
});

export const toProductFields = (entry: ProductForm, image: string) => {
  const amount = entry.pvpAmount.trim() ? parsePrice(entry.pvpAmount) : null;
  return {
    name: entry.name.trim(),
    packs: Number(entry.packs.trim()),
    pvp: amount === null ? null : { amount, currency: entry.pvpCurrency },
    extras: entry.extras.map(({ description, values }) => ({
      description: description.trim(),
      values: values.map(({ language, euros }) => {
        const value = parseEuros(euros) ?? 0;
        return language ? { language, euros: value } : { euros: value };
      }),
    })),
    origin: entry.origin.trim(),
    language: entry.language,
    date: entry.date,
    image,
  } satisfies ProductFields;
};

export const notesRules = (path: SchemaPath<string>) =>
  validate(path, ({ value }) =>
    value().trim().length > NOTES_LIMIT
      ? { kind: 'maxLength', message: 'catalog.edit.product.tooLongNotes' }
      : null,
  );

export const productRules = (
  path: SchemaPathTree<ProductForm>,
  taken: () => readonly string[] = () => [],
) => {
  nameRules(path.name, taken, 'catalog.edit.product.taken');
  markRequired(path.packs);
  validate(path.packs, ({ value }) =>
    parseWholeNumber(value()) === null
      ? { kind: 'packs', message: 'catalog.edit.product.invalidPacks' }
      : null,
  );
  validate(path.pvpAmount, ({ value }) =>
    !value().trim() || parsePrice(value()) !== null
      ? null
      : { kind: 'pvp', message: 'catalog.edit.product.invalidPvp' },
  );
  validate(path.origin, ({ value }) =>
    value().trim().length > ORIGIN_LIMIT
      ? { kind: 'maxLength', message: 'catalog.edit.product.tooLongOrigin' }
      : null,
  );
  validate(path.date, ({ value }) =>
    !value() || isDay(value())
      ? null
      : { kind: 'day', message: 'catalog.edit.expansion.invalidDate' },
  );
  applyEach(path.extras, (extra) => {
    markRequired(extra.description);
    validate(extra.description, ({ value }) => (value().trim() ? null : requiredError()));
    validate(extra.values, ({ value }) => {
      if (!value().length) return { kind: 'values', message: 'catalog.edit.product.noValues' };
      const languages = value()
        .map(({ language }) => language)
        .filter(Boolean);
      return new Set(languages).size < languages.length
        ? { kind: 'language', message: 'catalog.edit.product.repeatedLanguage' }
        : null;
    });
    applyEach(extra.values, (entry) => {
      markRequired(entry.euros);
      validate(entry.euros, ({ value }) =>
        parseEuros(value()) === null
          ? { kind: 'euros', message: 'catalog.edit.product.invalidEuros' }
          : null,
      );
    });
  });
};

type Product = ReturnType<CatalogStore['view']>['products'][number];

const NEW_PRODUCT = {
  id: '',
  hasExtras: true,
  asset: '',
  photo: '',
  isFavorite: false,
  priority: null,
  isWished: false,
  isObtained: false,
  notes: '',
} as const;

export const toPreview = (entry: ProductForm, product: Product | null, placeholder: string) => {
  const fields = toProductFields(entry, product?.image ?? '');
  return {
    ...(product ?? NEW_PRODUCT),
    ...fields,
    name: fields.name || placeholder,
    packs: parseWholeNumber(entry.packs) ?? 0,
  };
};
