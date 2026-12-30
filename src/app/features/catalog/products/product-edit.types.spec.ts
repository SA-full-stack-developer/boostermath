import { Injector, runInInjectionContext, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { ProductFields, changedFields } from '@core/data/product/product';
import { computeExtras } from '@core/domain/pricing/price-rule';
import {
  PRODUCT_FORM_SCHEMA,
  ProductForm,
  productRules,
  toPreview,
  toProductFields,
  toProductForm,
} from './product-edit.types';

const fields = (change: Partial<ProductFields> = {}) => ({
  name: 'Caja de sobres',
  packs: 36,
  pvp: { amount: 150.5, currency: 'EUR' },
  extras: [
    { description: 'Carta promo', values: [{ euros: 2 }] },
    { description: 'Dados', values: [{ euros: 3 }] },
  ],
  origin: 'Tienda oficial',
  language: 'JP',
  date: '2026-01-01',
  image: 'https://img.test/box.webp',
  ...change,
});
const entry = (change: Partial<ProductForm> = {}) => ({
  ...PRODUCT_FORM_SCHEMA,
  name: 'Caja',
  packs: '36',
  extras: [],
  ...change,
});

const messagesOf = (taken: readonly string[] = []) => {
  const model = signal(entry());
  const tree = runInInjectionContext(TestBed.inject(Injector), () =>
    form(model, (path) => productRules(path, () => taken)),
  );
  return (change: Partial<ProductForm>) => {
    model.set(entry(change));
    return tree()
      .errorSummary()
      .map(({ message }) => message);
  };
};

describe('product form', () => {
  it('AC3 gives back a catalog product unchanged when nothing is edited', () => {
    const original = fields();
    const back = toProductFields(toProductForm(original), original.origin);
    expect(changedFields(back, original)).toEqual({});
  });

  it('AC3 keeps the price of each language of an extra while it is not edited', () => {
    const values = [
      { language: 'ES', euros: 5 },
      { language: 'EN', euros: 6 },
    ];
    const original = { ...fields(), language: 'ES', extras: [{ description: 'Promo', values }] };
    const written = toProductForm(original);
    const extrasOf = (next: typeof written) => toProductFields(next, '', original).extras;
    expect(extrasOf(written)).toEqual(original.extras);
    expect(extrasOf({ ...written, language: 'EN' })[0].values).toEqual([{ euros: 5 }]);
    const [extra] = written.extras;
    expect(extrasOf({ ...written, extras: [{ ...extra, euros: '7' }] })[0].values).toEqual([
      { euros: 7 },
    ]);
    expect(extrasOf({ ...written, extras: [{ ...extra, description: 'Otra' }] })[0].values).toEqual(
      [{ euros: 5 }],
    );
  });

  it('AC1 reads what is written, with comma decimals and thousands', () => {
    const next = toProductFields(
      entry({
        name: '  Caja de sobres ',
        packs: '36',
        pvpAmount: '1.500,50',
        pvpCurrency: 'JPY',
        language: 'ES',
        extras: [{ description: ' Carta promo ', euros: '2' }],
      }),
    );
    expect(next).toEqual({
      name: 'Caja de sobres',
      packs: 36,
      pvp: { amount: 1500.5, currency: 'JPY' },
      extras: [{ description: 'Carta promo', values: [{ euros: 2 }] }],
      origin: '',
      language: 'ES',
      date: '',
      image: '',
    });
  });

  it('AC3b turns an empty PVP into no PVP', () => {
    expect(toProductFields(entry({ pvpAmount: ' ' })).pvp).toBeNull();
  });

  it('AC4 keeps one value per extra, the one of the product language', () => {
    const values = [
      { language: 'ES', euros: 2 },
      { language: 'JP', euros: 3 },
    ];
    const next = toProductFields(
      toProductForm(fields({ extras: [{ description: 'Dados', values }] })),
    );
    expect(next.extras).toEqual([{ description: 'Dados', values: [{ euros: 3 }] }]);
    expect(computeExtras(next.extras, 'EN', true)).toBe(3);
  });

  it('AC5 asks for a unique name, ignoring case and spaces', () => {
    const check = messagesOf(['Caja de sobres']);
    expect(check({ name: '  ' })).toEqual(['common.form.required']);
    expect(check({ name: 'x'.repeat(121) })).toEqual(['common.form.tooLong']);
    expect(check({ name: ' caja DE sobres ' })).toEqual(['catalog.edit.product.taken']);
    expect(check({ name: 'Otra caja' })).toEqual([]);
  });

  it('AC5 asks for a whole number of packs, 0 or more', () => {
    const check = messagesOf();
    for (const wrong of ['', '-1', '1,5', 'abc', '99999999999999999999'])
      expect(check({ packs: wrong })).toEqual(['catalog.edit.product.invalidPacks']);
    expect(check({ packs: '0' })).toEqual([]);
  });

  it('AC5 accepts an empty PVP or an amount above 0', () => {
    const check = messagesOf();
    expect(check({ pvpAmount: '' })).toEqual([]);
    expect(check({ pvpAmount: '12,50' })).toEqual([]);
    for (const wrong of ['0', 'abc', '-3'])
      expect(check({ pvpAmount: wrong })).toEqual(['catalog.edit.product.invalidPvp']);
  });

  it('AC5 checks the date', () => {
    const check = messagesOf();
    expect(check({ date: '2026-02-30' })).toEqual(['catalog.edit.expansion.invalidDate']);
    expect(check({ date: '' })).toEqual([]);
  });

  it('AC5 checks each extra and its value', () => {
    const check = messagesOf();
    const extra = (description: string, euros: string) => ({ extras: [{ description, euros }] });
    expect(check(extra('Promo', '0'))).toEqual([]);
    expect(check(extra('Promo', '0,00'))).toEqual([]);
    expect(check(extra(' ', '2'))).toEqual(['common.form.required']);
    expect(check(extra('Promo', '-2'))).toEqual(['catalog.edit.product.invalidEuros']);
  });
});

describe('product preview', () => {
  const saved = {
    ...fields(),
    id: 'caja',
    hasExtras: false,
    asset: '/box.webp',
    photo: 'data:photo',
    isFavorite: true,
    priority: 2,
    isWished: true,
    isObtained: true,
    notes: 'Sellada',
  };
  const preview = (change: Partial<ProductForm> = {}, product: typeof saved | null = null) =>
    toPreview(entry(change), product);

  it('AC6 shows the same fields that are saved when everything is valid', () => {
    const written = entry({
      name: ' Caja ',
      pvpAmount: '90',
      extras: [{ description: 'Promo', euros: '2' }],
    });
    expect(toPreview(written, null)).toMatchObject(toProductFields(written));
  });

  it('AC6 counts invalid packs as 0 and an invalid or empty PVP as none', () => {
    expect(preview({ packs: 'x' }).packs).toBe(0);
    expect(preview({ packs: '1,5' }).packs).toBe(0);
    expect(preview({ pvpAmount: 'x' }).pvp).toBeNull();
    expect(preview({ pvpAmount: '' }).pvp).toBeNull();
    expect(preview({ pvpAmount: '0' }).pvp).toBeNull();
  });

  it('AC7 keeps the photo, image, asset and extras switch when editing', () => {
    expect(preview({ name: 'Otra' }, saved)).toMatchObject({
      id: 'caja',
      name: 'Otra',
      photo: 'data:photo',
      image: saved.image,
      asset: '/box.webp',
      hasExtras: false,
    });
  });

  it('AC6 counts the extras of a new product, with no photo or asset', () => {
    expect(preview()).toMatchObject({ hasExtras: true, photo: '', asset: '', image: '' });
  });
});
