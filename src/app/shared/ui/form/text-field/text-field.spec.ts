import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, required, submit } from '@angular/forms/signals';
import { provideTranslateService } from '@ngx-translate/core';
import { TextField } from './text-field';

@Component({
  imports: [FormField, TextField],
  template: `<app-text-field label="Nombre" [formField]="entry.name" />`,
})
class Host {
  readonly model = signal({ name: '' });
  readonly entry = form(this.model, (path) =>
    required(path.name, { message: 'common.form.required' }),
  );
}

@Component({
  imports: [FormField, TextField],
  template: `<app-text-field label="Notas" type="multiline" [formField]="entry.notes" />`,
})
class Notes {
  readonly model = signal({ notes: '' });
  readonly entry = form(this.model, (path) =>
    required(path.notes, { message: 'common.form.required' }),
  );
}

describe('TextField', () => {
  const render = async () => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const input = element.querySelector('input') as HTMLInputElement;
    const error = () => element.querySelector('[role="status"]')?.textContent?.trim();
    return { fixture, host: fixture.componentInstance, input, error };
  };

  it('AC1 writes what is typed into the form', async () => {
    const { fixture, host, input } = await render();
    input.value = 'Lorcana';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(host.model().name).toBe('Lorcana');
  });

  it('AC4 shows the error next to the field once it is left', async () => {
    const { fixture, input, error } = await render();
    expect(input.labels?.[0]?.textContent).toContain('Nombre');
    expect(error()).toBe('');
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(error()).toBe('Este campo es obligatorio.');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const status = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
    expect(input.getAttribute('aria-describedby')).toBe(status.id);
  });

  it('AC13 tells it is required and can take the focus', async () => {
    const { fixture, input } = await render();
    expect(input.getAttribute('aria-required')).toBe('true');
    fixture.debugElement.children[0].componentInstance.focus();
    expect(document.activeElement).toBe(input);
  });

  it('AC4 shows the error when the form is sent empty', async () => {
    const { fixture, host, error } = await render();
    expect(await submit(host.entry, async () => undefined)).toBe(false);
    await fixture.whenStable();
    expect(error()).toBe('Este campo es obligatorio.');
  });

  it('AC8 takes several lines when it is multiline', async () => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(Notes);
    await fixture.whenStable();
    const area = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    expect(area.labels?.[0]?.textContent).toContain('Notas');
    area.value = 'Uno\nDos';
    area.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(fixture.componentInstance.model().notes).toBe('Uno\nDos');
    fixture.debugElement.children[0].componentInstance.focus();
    expect(document.activeElement).toBe(area);
    area.value = '';
    area.dispatchEvent(new Event('input'));
    area.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    const status = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
    expect(area.getAttribute('aria-invalid')).toBe('true');
    expect(area.getAttribute('aria-describedby')).toBe(status.id);
  });
});
