import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { TOOLS_FORM_SCHEMA, rateRules, toolsRules } from './tools.types';

const messages = (state: { errors(): readonly { message?: string }[] }) =>
  state.errors().map(({ message }) => message);

describe('toolsRules', () => {
  const entry = (change: Partial<typeof TOOLS_FORM_SCHEMA>) => {
    const model = signal({ ...TOOLS_FORM_SCHEMA, ...change });
    return TestBed.runInInjectionContext(() => form(model, toolsRules));
  };

  it('AC4 shows no error while the fields are empty', () => {
    expect(entry({})().valid()).toBe(true);
    expect(entry({ packs: ' ', price: ' ', amount: ' ' })().valid()).toBe(true);
  });

  it.each(['9', ' 12 '])('AC4 takes %o packs', (packs) => {
    expect(entry({ packs }).packs().valid()).toBe(true);
  });

  it.each(['0', '1,5', '-3', 'abc'])('AC4 rejects %o packs', (packs) => {
    expect(messages(entry({ packs }).packs())).toEqual(['tools.calculator.invalidPacks']);
  });

  it.each(['0', '-3', 'abc', '1,555'])('AC4 rejects a price or amount of %o', (text) => {
    expect(messages(entry({ price: text }).price())).toEqual(['tools.calculator.invalidPrice']);
    expect(messages(entry({ amount: text }).amount())).toEqual(['tools.converter.invalidAmount']);
  });
});

describe('rateRules', () => {
  const rate = (text: string) => {
    const model = signal(text);
    return TestBed.runInInjectionContext(() => form(model, rateRules));
  };

  it.each(['7,4925', '1.499,01'])('AC11 takes %o', (text) => {
    expect(rate(text)().valid()).toBe(true);
  });

  it.each(['', ' '])('AC11 asks for a rate when it is %o', (text) => {
    expect(messages(rate(text)())).toEqual(['common.form.required']);
  });

  it.each(['0', 'x', '7,49251'])('AC11 rejects %o', (text) => {
    expect(messages(rate(text)())).toEqual(['tools.rates.invalid']);
  });
});
