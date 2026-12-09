import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, submit } from '@angular/forms/signals';
import { DictionaryLoader } from '@core/i18n/dictionary-loader';
import {
  TranslateService,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { ExtraForm, productRules, PRODUCT_FORM_SCHEMA, ProductForm } from '../product-edit.types';
import { ExtrasField } from './extras-field';

@Component({
  imports: [ExtrasField],
  template: `<app-extras-field [field]="entry.extras" />`,
})
class Host {
  readonly model = signal<ProductForm>({ ...PRODUCT_FORM_SCHEMA, extras: [] });
  readonly entry = form(this.model, (path) => productRules(path, () => []));
}

const EXTRA = (description: string, ...languages: string[]) => ({
  description,
  values: languages.map((language) => ({ language, euros: '1' })),
});

describe('ExtrasField', () => {
  const render = async (initial: ExtraForm[]) => {
    TestBed.configureTestingModule({
      providers: [provideTranslateService({ loader: provideTranslateLoader(DictionaryLoader) })],
    });
    await firstValueFrom(TestBed.inject(TranslateService).use('es'));
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.model.update((model) => ({ ...model, extras: initial }));
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const button = (name: string) =>
      [...element.querySelectorAll('button')].find(
        ({ textContent }) => textContent?.trim() === name,
      ) as HTMLButtonElement;
    const press = async (name: string) => {
      button(name).click();
      await fixture.whenStable();
    };
    const extras = (): ExtraForm[] =>
      JSON.parse(JSON.stringify(fixture.componentInstance.model().extras));
    return { fixture, element, button, press, extras };
  };

  it('AC4 adds an extra with one empty value', async () => {
    const { press, extras } = await render([]);
    await press('Añadir extra');
    expect(extras()).toEqual([{ description: '', values: [{ language: '', euros: '' }] }]);
  });

  it('AC4 adds a value to the right extra', async () => {
    const { press, extras } = await render([EXTRA('A', 'ES'), EXTRA('B', 'ES')]);
    await press('Añadir valor al extra 2');
    expect(extras().map(({ values }) => values.length)).toEqual([1, 2]);
  });

  it('AC4 AC12 removes the right extra and moves the focus to «Añadir extra»', async () => {
    const { button, press, extras } = await render([EXTRA('A', 'ES'), EXTRA('B', 'ES')]);
    await press('Quitar extra 1');
    expect(extras().map(({ description }) => description)).toEqual(['B']);
    expect(document.activeElement).toBe(button('Añadir extra'));
  });

  it('AC4 AC12 removes the right value and keeps the focus in its extra', async () => {
    const { button, press, extras } = await render([EXTRA('A', 'ES'), EXTRA('B', 'ES', 'EN')]);
    await press('Quitar valor 1 del extra 2');
    expect(extras()[1].values).toEqual([{ language: 'EN', euros: '1' }]);
    expect(extras()[0].values).toHaveLength(1);
    expect(document.activeElement).toBe(button('Añadir valor al extra 2'));
  });

  it('AC5 shows the errors of an extra without values and with a repeated language', async () => {
    const { fixture, element } = await render([EXTRA('A'), EXTRA('B', 'ES', 'ES')]);
    await submit(fixture.componentInstance.entry, async () => undefined);
    await fixture.whenStable();
    expect(element.textContent).toContain('Añade al menos un valor.');
    expect(element.textContent).toContain('Este idioma ya tiene valor en este extra.');
  });
});
