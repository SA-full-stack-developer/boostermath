import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, submit } from '@angular/forms/signals';
import { TranslateService } from '@ngx-translate/core';
import { provideTestTranslate } from '@testing/translate';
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

const EXTRA = (description: string) => ({ description, euros: '1' });

describe('ExtrasField', () => {
  const render = async (initial: ExtraForm[]) => {
    TestBed.configureTestingModule({
      providers: [provideTestTranslate()],
    });
    await firstValueFrom(TestBed.inject(TranslateService).use('es'));
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.model.update((model) => ({ ...model, extras: initial }));
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const button = (name: string) =>
      [...element.querySelectorAll('button')].find(
        (candidate) =>
          (candidate.getAttribute('aria-label') ?? candidate.textContent?.trim()) === name,
      ) as HTMLButtonElement;
    const press = async (name: string) => {
      button(name).click();
      await fixture.whenStable();
    };
    const extras = (): ExtraForm[] =>
      JSON.parse(JSON.stringify(fixture.componentInstance.model().extras));
    return { fixture, element, button, press, extras };
  };

  it('AC4 adds an empty extra', async () => {
    const { press, extras } = await render([]);
    await press('Añadir extra');
    expect(extras()).toEqual([{ description: '', euros: '' }]);
  });

  it('AC4 AC12 removes the right extra and moves the focus to «Añadir extra»', async () => {
    const { button, press, extras } = await render([EXTRA('A'), EXTRA('B')]);
    await press('Quitar extra 1');
    expect(extras().map(({ description }) => description)).toEqual(['B']);
    expect(document.activeElement).toBe(button('Añadir extra'));
  });

  it('AC5 shows the error of an extra without value', async () => {
    const { fixture, element } = await render([{ description: 'A', euros: 'x' }]);
    await submit(fixture.componentInstance.entry, async () => undefined);
    await fixture.whenStable();
    expect(element.textContent).toContain('Escribe un importe en euros, 0 o más.');
  });
});
