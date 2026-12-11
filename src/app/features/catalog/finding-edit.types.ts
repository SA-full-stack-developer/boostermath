import { SchemaPathTree, validate } from '@angular/forms/signals';
import { Finding } from '@core/data/finding/finding';
import { PRODUCT_LANGUAGES } from '@core/data/product/product';
import { NOTES_LIMIT } from '@core/data/product/product-edit';
import { parsePrice } from '@core/domain/pricing/price-format';
import { isWebLink } from '@core/utils/safe-url';

export const SHOP_LIMIT = 80;

export const FINDING_FORM_SCHEMA = {
  shop: '',
  price: '',
  language: 'ES',
  url: '',
  isAvailable: true,
  notes: '',
} as const satisfies Record<string, string | boolean>;

export type FindingForm = {
  -readonly [
    Key in keyof typeof FINDING_FORM_SCHEMA
  ]: (typeof FINDING_FORM_SCHEMA)[Key] extends boolean ? boolean : string;
};

export const toFindingForm = (finding: Finding) => ({
  shop: finding.shop,
  price: String(finding.price).replace('.', ','),
  language: finding.language,
  url: finding.url,
  isAvailable: finding.isAvailable,
  notes: finding.notes,
});

export const toFindingFields = (entry: FindingForm, productId: string) =>
  ({
    productId,
    shop: entry.shop.trim(),
    price: parsePrice(entry.price) ?? 0,
    url: entry.url.trim(),
    isAvailable: entry.isAvailable,
    language: entry.language,
    notes: entry.notes.trim(),
  }) satisfies Omit<Finding, 'history' | 'updatedAt'>;

export const findingRules = (path: SchemaPathTree<FindingForm>) => {
  validate(path.shop, ({ value }) => {
    const shop = value().trim();
    if (!shop) return { kind: 'required', message: 'common.form.required' };
    return shop.length > SHOP_LIMIT
      ? { kind: 'maxLength', message: 'catalog.edit.finding.tooLongShop' }
      : null;
  });
  validate(path.price, ({ value }) =>
    parsePrice(value()) === null
      ? { kind: 'price', message: 'catalog.edit.product.invalidPvp' }
      : null,
  );
  validate(path.language, ({ value }) =>
    (PRODUCT_LANGUAGES as readonly string[]).includes(value())
      ? null
      : { kind: 'language', message: 'catalog.edit.finding.invalidLanguage' },
  );
  validate(path.url, ({ value }) => {
    const url = value().trim();
    return !url || (isWebLink(url) && URL.canParse(url))
      ? null
      : { kind: 'link', message: 'catalog.edit.finding.invalidUrl' };
  });
  validate(path.notes, ({ value }) =>
    value().trim().length > NOTES_LIMIT
      ? { kind: 'maxLength', message: 'catalog.edit.product.tooLongNotes' }
      : null,
  );
};
