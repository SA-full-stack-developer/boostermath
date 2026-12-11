import { Injector, runInInjectionContext, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { ProductFields, changedFields } from '@core/data/product/product';
import { computeExtras } from '@core/domain/pricing/price-rule';
import {
  PRODUCT_FORM_SCHEMA,
  ProductForm,
  productRules,
  toProductFields,
  toProductForm,
} from './product-edit.types';

const fields = (change: Partial<ProductFields> = {}) => ({
  name: 'Caja de sobres',
  packs: 36,
  pvp: { amount: 150.5, currency: 'EUR' },
  extras: [
    { description: 'Carta promo', values: [{ euros: 2 }] },
    {
      description: 'Dados',
      values: [
        { language: 'ES', euros: 2 },
        { language: 'JP', euros: 3 },
      ],
    },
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
    const back = toProductFields(toProductForm(original), original.image);
    expect(changedFields(back, original)).toEqual({});
  });

  it('AC1 reads what is written, with comma decimals and thousands', () => {
    const next = toProductFields(
      entry({
        name: '  Caja de sobres ',
        packs: '36',
        pvpAmount: '1.500,50',
        pvpCurrency: 'JPY',
        origin: ' Tienda ',
        language: 'ES',
        extras: [{ description: ' Carta promo ', values: [{ language: '', euros: '2' }] }],
      }),
      '',
    );
    expect(next).toEqual({
      name: 'Caja de sobres',
      packs: 36,
      pvp: { amount: 1500.5, currency: 'JPY' },
      extras: [{ description: 'Carta promo', values: [{ euros: 2 }] }],
      origin: 'Tienda',
      language: 'ES',
      date: '',
      image: '',
    });
  });

  it('AC3b turns an empty PVP into no PVP', () => {
    expect(toProductFields(entry({ pvpAmount: ' ' }), '').pvp).toBeNull();
  });

  it('AC4 keeps the value of each language and the price uses it', () => {
    const form = toProductForm(fields());
    form.extras[1].values[1].euros = '4';
    const next = toProductFields(form, '');
    expect(computeExtras(next.extras, 'JP', true)).toBe(6);
    expect(computeExtras(next.extras, 'EN', true)).toBe(4);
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

  it('AC5 limits the origin and checks the date', () => {
    const check = messagesOf();
    expect(check({ origin: 'x'.repeat(300) })).toEqual([]);
    expect(check({ origin: 'x'.repeat(301) })).toEqual(['catalog.edit.product.tooLongOrigin']);
    expect(check({ date: '2026-02-30' })).toEqual(['catalog.edit.expansion.invalidDate']);
    expect(check({ date: '' })).toEqual([]);
  });

  it('AC5 checks each extra and its values', () => {
    const check = messagesOf();
    const extra = (description: string, values: ProductForm['extras'][number]['values']) => ({
      extras: [{ description, values }],
    });
    expect(check(extra('Promo', [{ language: '', euros: '0' }]))).toEqual([]);
    expect(check(extra('Promo', [{ language: '', euros: '0,00' }]))).toEqual([]);
    expect(
      check(
        extra('Promo', [
          { language: '', euros: '1' },
          { language: '', euros: '2' },
        ]),
      ),
    ).toEqual([]);
    expect(check(extra(' ', [{ language: '', euros: '2' }]))).toEqual(['common.form.required']);
    expect(check(extra('Promo', []))).toEqual(['catalog.edit.product.noValues']);
    expect(check(extra('Promo', [{ language: '', euros: '-2' }]))).toEqual([
      'catalog.edit.product.invalidEuros',
    ]);
    expect(
      check(
        extra('Promo', [
          { language: 'JP', euros: '2' },
          { language: 'JP', euros: '3' },
        ]),
      ),
    ).toEqual(['catalog.edit.product.repeatedLanguage']);
  });
});
