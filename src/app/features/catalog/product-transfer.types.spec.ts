import { Injector, runInInjectionContext, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { nameKey } from '@core/utils/name-key';
import {
  NEW_EXPANSION,
  PRODUCT_TRANSFER_FORM_SCHEMA,
  ProductTransferForm,
  productTransferRules,
} from './product-transfer.types';

describe('product transfer rules', () => {
  const errors = (change: Partial<ProductTransferForm>) => {
    const model = signal<ProductTransferForm>({ ...PRODUCT_TRANSFER_FORM_SCHEMA, ...change });
    const entry = runInInjectionContext(TestBed.inject(Injector), () =>
      form(model, productTransferRules),
    );
    return [entry.gameId, entry.expansionId, entry.newName].map((field) =>
      field()
        .errors()
        .map(({ message }) => message),
    );
  };

  it('AC5 asks for a game and an expansion, without checking that it exists', () => {
    expect(errors({})).toEqual([['common.form.required'], ['common.form.required'], []]);
    expect(errors({ gameId: 'pokemon', expansionId: 'gone' })).toEqual([[], [], []]);
  });

  it('AC15 checks the name only for a new expansion', () => {
    const fresh = { gameId: 'pokemon', expansionId: NEW_EXPANSION };
    expect(errors(fresh)[2]).toEqual(['common.form.required']);
    expect(errors({ ...fresh, newName: '   ' })[2]).toEqual(['common.form.required']);
    expect(errors({ ...fresh, newName: 'x'.repeat(120) })[2]).toEqual([]);
    expect(errors({ ...fresh, newName: 'x'.repeat(121) })[2]).toEqual(['common.form.tooLong']);
    expect(errors({ ...fresh, expansionId: 'base', newName: 'x'.repeat(121) })[2]).toEqual([]);
  });

  it('marks a new expansion with a value that no id can have', () => {
    expect(nameKey(NEW_EXPANSION)).not.toBe(NEW_EXPANSION);
  });
});
