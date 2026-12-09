import { Injector, runInInjectionContext, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { imageRules, nameRules, releaseRules } from './catalog-edit.types';

const errorsOf = <T>(value: T, rules: Parameters<typeof form<T>>[1]) => {
  const model = signal(value);
  const entry = runInInjectionContext(TestBed.inject(Injector), () => form(model, rules));
  return (next: T) => {
    model.set(next);
    return entry()
      .errors()
      .map(({ message }) => message);
  };
};

describe('catalog edit rules', () => {
  it('AC4 asks for a name and trims it', () => {
    const check = errorsOf('', (path) => nameRules(path, () => ['Pokémon']));
    expect(check('')).toEqual(['common.form.required']);
    expect(check('   ')).toEqual(['common.form.required']);
    expect(check(' Lorcana ')).toEqual([]);
  });

  it('AC4 allows 120 characters and refuses 121', () => {
    const check = errorsOf('', (path) => nameRules(path));
    expect(check('x'.repeat(120))).toEqual([]);
    expect(check('x'.repeat(121))).toEqual(['common.form.tooLong']);
  });

  it('AC4 refuses a game name already taken, ignoring case and spaces', () => {
    const check = errorsOf('', (path) => nameRules(path, () => ['Pokémon']));
    expect(check(' pokémon ')).toEqual(['catalog.edit.game.taken']);
  });

  it('AC4 accepts only web links, uploads or the image already kept', () => {
    const check = errorsOf('', (path) => imageRules(path, () => 'assets/juegos/pokemon.webp'));
    expect(check('')).toEqual([]);
    expect(check('https://example.com/a.png')).toEqual([]);
    expect(check('data:image/webp;base64,AAAA')).toEqual([]);
    expect(check('assets/juegos/pokemon.webp')).toEqual([]);
    for (const wrong of [
      'ftp://example.com/a.png',
      'javascript:alert(1)',
      'data:image/svg+xml;utf8,<svg/>',
      'assets/otra.webp',
    ])
      expect(check(wrong)).toEqual(['common.image.invalidLink']);
  });

  it('AC4 asks for a region and a valid date in each release', () => {
    const model = signal({ region: '', date: '' });
    const entry = runInInjectionContext(TestBed.inject(Injector), () => form(model, releaseRules));
    const messages = () => [
      ...entry
        .region()
        .errors()
        .map(({ message }) => message),
      ...entry
        .date()
        .errors()
        .map(({ message }) => message),
    ];
    expect(messages()).toEqual(['common.form.required', 'catalog.edit.expansion.invalidDate']);
    model.set({ region: 'Europa', date: '2026-02-30' });
    expect(messages()).toEqual(['catalog.edit.expansion.invalidDate']);
    model.set({ region: 'Europa', date: '2026-02-28' });
    expect(messages()).toEqual([]);
  });
});
