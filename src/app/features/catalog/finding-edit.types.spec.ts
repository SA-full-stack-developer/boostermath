import { Injector, runInInjectionContext, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { Finding } from '@core/data/finding/finding';
import {
  FINDING_FORM_SCHEMA,
  FindingForm,
  SHOP_LIMIT,
  findingRules,
  toFindingFields,
  toFindingForm,
} from './finding-edit.types';

const saved = (change: Partial<Finding> = {}) => ({
  productId: 'p1',
  shop: 'Tienda',
  price: 19.99,
  url: 'https://shop.test/a',
  isAvailable: true,
  language: 'JP',
  notes: 'Nota',
  history: [{ price: 21, at: 5 }],
  updatedAt: 9,
  ...change,
});
const entry = (change: Partial<FindingForm> = {}) => ({
  ...FINDING_FORM_SCHEMA,
  shop: 'Tienda',
  price: '19,99',
  ...change,
});

const messagesOf = () => {
  const model = signal(entry());
  const tree = runInInjectionContext(TestBed.inject(Injector), () =>
    form(model, (path) => findingRules(path)),
  );
  return (change: Partial<FindingForm>) => {
    model.set(entry(change));
    return tree()
      .errorSummary()
      .map(({ message }) => message);
  };
};

describe('finding form', () => {
  it('starts available, in Spanish and empty', () => {
    expect(FINDING_FORM_SCHEMA).toEqual({
      shop: '',
      price: '',
      language: 'ES',
      url: '',
      isAvailable: true,
      notes: '',
    });
  });

  it('reads what is written, trimming and with comma decimals', () => {
    expect(
      toFindingFields(
        entry({ shop: '  Tienda ', price: '1.500,50', url: ' https://a.test ', notes: ' x ' }),
        'p1',
      ),
    ).toEqual({
      productId: 'p1',
      shop: 'Tienda',
      price: 1500.5,
      url: 'https://a.test',
      isAvailable: true,
      language: 'ES',
      notes: 'x',
    });
  });

  it('AC5c shows a saved finding as text with a comma decimal', () => {
    expect(toFindingForm(saved())).toEqual({
      shop: 'Tienda',
      price: '19,99',
      language: 'JP',
      url: 'https://shop.test/a',
      isAvailable: true,
      notes: 'Nota',
    });
    expect(toFindingForm(saved({ price: 0 })).price).toBe('0');
  });

  it('gives the same fields back when nothing is edited', () => {
    expect(toFindingFields(toFindingForm(saved()), 'p1')).toEqual({
      productId: 'p1',
      shop: 'Tienda',
      price: 19.99,
      url: 'https://shop.test/a',
      isAvailable: true,
      language: 'JP',
      notes: 'Nota',
    });
  });

  it('AC4 accepts a valid form', () => {
    expect(messagesOf()({})).toEqual([]);
    expect(messagesOf()({ url: 'https://a.test/x?y=1' })).toEqual([]);
    expect(messagesOf()({ url: 'http://a.test' })).toEqual([]);
  });

  it('rejects a language outside the list and accepts one inside it', () => {
    const messages = messagesOf();
    for (const language of ['', 'FR']) {
      expect(messages({ language })).toEqual(['catalog.edit.finding.invalidLanguage']);
    }
    expect(messages({ language: 'JP' })).toEqual([]);
  });

  it('AC4 rejects an empty or too long shop', () => {
    const messages = messagesOf();
    expect(messages({ shop: '   ' })).toEqual(['common.form.required']);
    expect(messages({ shop: 'a'.repeat(SHOP_LIMIT) })).toEqual([]);
    expect(messages({ shop: 'a'.repeat(SHOP_LIMIT + 1) })).toEqual([
      'catalog.edit.finding.tooLongShop',
    ]);
  });

  it('AC4 and AC5c reject zero, empty and non numeric prices', () => {
    const messages = messagesOf();
    for (const price of ['0', '0,00', '', 'abc', '-3', '1,234']) {
      expect(messages({ price })).toEqual(['catalog.edit.product.invalidPvp']);
    }
  });

  it('AC4 rejects unsafe or malformed links', () => {
    const messages = messagesOf();
    for (const url of ['javascript:alert(1)', 'http://', 'https://', 'ftp://a.test', 'a.test']) {
      expect(messages({ url })).toEqual(['catalog.edit.finding.invalidUrl']);
    }
  });

  it('rejects notes over the limit', () => {
    const messages = messagesOf();
    expect(messages({ notes: 'a'.repeat(1000) })).toEqual([]);
    expect(messages({ notes: 'a'.repeat(1001) })).toEqual(['catalog.edit.product.tooLongNotes']);
  });
});
