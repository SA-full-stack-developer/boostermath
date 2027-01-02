import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, required } from '@angular/forms/signals';
import { provideTranslateService } from '@ngx-translate/core';
import { SelectField } from './select-field';

@Component({
  imports: [FormField, SelectField],
  template: `<app-select-field
    label="Idioma"
    emptyLabel="Cualquiera"
    [options]="options()"
    [formField]="entry.language"
  />`,
})
class Host {
  readonly options = signal(['ES', 'EN', 'JP']);
  readonly model = signal({ language: 'EN' });
  readonly entry = form(this.model, (path) =>
    required(path.language, { message: 'common.form.required' }),
  );
}

describe('SelectField', () => {
  const render = async (language = 'EN') => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.model.set({ language });
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const select = element.querySelector('select') as HTMLSelectElement;
    const labels = () => [...select.options].map(({ textContent }) => textContent?.trim());
    return { fixture, host: fixture.componentInstance, select, labels };
  };

  it('AC5 shows the options with their label and the current value selected', async () => {
    const { select, labels } = await render();
    expect(select.labels?.[0]?.textContent).toContain('Idioma');
    expect(labels()).toEqual(['Cualquiera', 'ES', 'EN', 'JP']);
    expect(select.value).toBe('EN');
  });

  it('AC5 writes the chosen option into the form', async () => {
    const { fixture, host, select } = await render();
    select.value = 'JP';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(host.model().language).toBe('JP');
  });

  it('keeps a current value that is not in the list', async () => {
    const { select, labels } = await render('FR');
    expect(labels()).toEqual(['Cualquiera', 'ES', 'EN', 'JP', 'FR']);
    expect(select.value).toBe('FR');
  });

  it('AC12 shows the error once left empty and can take the focus', async () => {
    const { fixture, select } = await render('');
    select.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(select.getAttribute('aria-invalid')).toBe('true');
    expect(fixture.nativeElement.querySelector('[role="status"]').textContent.trim()).toBe(
      'Este campo es obligatorio.',
    );
    fixture.debugElement.children[0].componentInstance.focus();
    expect(document.activeElement).toBe(select);
  });
});

@Component({
  imports: [SelectField],
  template: `<app-select-field
    label="Expansión"
    name="expansion"
    emptyLabel="Elige"
    [options]="['a', 'b', 'c', 'new']"
    [groups]="groups"
    value="c"
  />`,
})
class GroupedHost {
  readonly groups = [
    { label: 'Megaevolución', options: ['a', 'b'] },
    { label: 'Otras expansiones', options: ['c'] },
  ];
}

describe('SelectField with groups', () => {
  it('[coleccion-expansiones] AC11 names each group and leaves the other options outside', async () => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(GroupedHost);
    await fixture.whenStable();
    const select = (fixture.nativeElement as HTMLElement).querySelector(
      'select',
    ) as HTMLSelectElement;
    const groups = [...select.querySelectorAll('optgroup')].map((group) => [
      group.label,
      ...[...group.querySelectorAll('option')].map(({ value }) => value),
    ]);
    expect(groups).toEqual([
      ['Megaevolución', 'a', 'b'],
      ['Otras expansiones', 'c'],
    ]);
    expect([...select.options].map(({ value }) => value)).toEqual(['', 'a', 'b', 'c', 'new']);
    expect(select.value).toBe('c');
  });
});
