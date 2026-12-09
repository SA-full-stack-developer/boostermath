import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { LimitField } from './limit-field';

const render = async (inputs: Record<string, unknown> = {}) => {
  TestBed.configureTestingModule({ providers: [provideTranslateService()] });
  const fixture = TestBed.createComponent(LimitField);
  const element: HTMLElement = fixture.nativeElement;
  const saved: number[] = [];
  fixture.componentInstance.valueChange.subscribe((value) => saved.push(value));
  fixture.componentRef.setInput('name', 'limit');
  fixture.componentRef.setInput('label', 'Ideal');
  fixture.componentRef.setInput('value', 6);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  await fixture.whenStable();
  const field = element.querySelector('input') as HTMLInputElement;
  const type = async (text: string) => {
    field.value = text;
    field.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };
  const leave = async () => {
    field.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
  };
  const error = () => element.querySelector('[role="status"]')?.textContent?.trim();
  return { fixture, field, saved, type, leave, error };
};

describe('LimitField', () => {
  it('AC6 shows the error only after the field is left', async () => {
    const { field, saved, type, leave, error } = await render();
    await type('6,');
    expect(error()).toBe('');
    expect(field.getAttribute('aria-invalid')).toBe('false');
    await leave();
    expect(error()).toBe('catalog.limits.error');
    expect(field.getAttribute('aria-invalid')).toBe('true');
    await type('6,5');
    expect(error()).toBe('');
    expect(saved).toEqual([6.5]);
  });

  it('hides the error again while typing', async () => {
    const { type, leave, error } = await render();
    await type('x');
    await leave();
    await type('x,');
    expect(error()).toBe('');
  });

  it('rejects an Ideal above the Maximum and keeps the saved one', async () => {
    const { saved, type, leave, error } = await render({ ceiling: 8 });
    await type('8,5');
    await leave();
    expect(error()).toBe('catalog.limits.order');
    expect(saved).toEqual([]);
    await type('8');
    expect(saved).toEqual([8]);
  });

  it('rejects a Maximum below the Ideal', async () => {
    const { saved, type, leave, error } = await render({ value: 8, floor: 6 });
    await type('5');
    await leave();
    expect(error()).toBe('catalog.limits.order');
    expect(saved).toEqual([]);
  });

  it('shows the error when the field is left unchanged but still wrong', async () => {
    const { field, type, leave, error } = await render();
    await type('x');
    await leave();
    await type('x1');
    await type('x');
    await leave();
    expect(error()).toBe('catalog.limits.error');
    expect(field.getAttribute('aria-invalid')).toBe('true');
  });

  it('accepts limits equal to each other', async () => {
    const { saved, type, leave, error } = await render({ floor: 6, ceiling: 6 });
    await type('6');
    await leave();
    expect(error()).toBe('');
    expect(saved).toEqual([6]);
  });

  it('keeps the last right value typed before a wrong one', async () => {
    const { saved, type, leave, error } = await render({ ceiling: 7 });
    for (const text of ['7', '7,', '7,5']) await type(text);
    await leave();
    expect(error()).toBe('catalog.limits.order');
    expect(saved).toEqual([7]);
  });

  it('shows the saved value again when the other limit changes', async () => {
    const { fixture, field, saved, type, leave, error } = await render({ ceiling: 8 });
    await type('9');
    await leave();
    fixture.componentRef.setInput('ceiling', 10);
    await fixture.whenStable();
    expect(field.value).toBe('6,00');
    expect(error()).toBe('');
    expect(saved).toEqual([]);
  });
});
