import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { PriorityChange, PriorityField } from './priority-field';

describe('PriorityField', () => {
  const render = async (value: number | null = 3) => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(PriorityField);
    fixture.componentRef.setInput('productId', 'box');
    fixture.componentRef.setInput('value', value);
    fixture.componentRef.setInput('label', 'Prioridad');
    const changes: PriorityChange[] = [];
    fixture.componentInstance.valueChange.subscribe((change) => changes.push(change));
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const field = element.querySelector('input') as HTMLInputElement;
    const type = (text: string) => {
      field.value = text;
      field.dispatchEvent(new Event('input'));
    };
    const leave = async (next: HTMLElement | null = null) => {
      field.dispatchEvent(new FocusEvent('blur', { relatedTarget: next }));
      await fixture.whenStable();
    };
    const fire = async (name: string) => {
      document.dispatchEvent(new Event(name));
      await fixture.whenStable();
    };
    return { fixture, field, changes, type, leave, fire };
  };

  it('emits at once when the field is left with no pointer pressed', async () => {
    const { field, changes, type, leave } = await render();
    type('7');
    await leave();
    expect(changes).toEqual([{ value: 7, keepFocus: field }]);
  });

  it('defers the commit until the pointer is released', async () => {
    const { changes, type, leave, fire } = await render();
    type('7');
    await fire('pointerdown');
    await leave();
    expect(changes).toEqual([]);
    await fire('pointerup');
    expect(changes).toEqual([{ value: 7, keepFocus: null }]);
    type('9');
    await fire('pointerup');
    expect(changes).toHaveLength(1);
  });

  it('applies a deferred commit when the pointer is cancelled', async () => {
    const { changes, type, leave, fire } = await render();
    type('7');
    await fire('pointerdown');
    await leave();
    await fire('pointercancel');
    expect(changes).toHaveLength(1);
    expect(changes[0].value).toBe(7);
  });

  it('keeps focus on the destination when the focus moves by pointer', async () => {
    const { changes, type, leave, fire } = await render();
    const target = document.createElement('button');
    type('7');
    await fire('pointerdown');
    await leave(target);
    await fire('pointerup');
    expect(changes).toEqual([{ value: 7, keepFocus: target }]);
  });

  it('keeps focus on the field when the focus moves by keyboard', async () => {
    const { field, changes, type, leave, fire } = await render();
    document.dispatchEvent(new Event('keydown'));
    type('7');
    await leave(document.createElement('button'));
    await fire('pointerup');
    expect(changes).toEqual([{ value: 7, keepFocus: field }]);
  });

  it('flags an invalid value and emits nothing', async () => {
    const { field, changes, type, leave, fixture } = await render();
    type('abc');
    await leave();
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(changes).toEqual([]);
    type('4');
    await fixture.whenStable();
    expect(field.getAttribute('aria-invalid')).toBe('false');
  });

  it('emits nothing and restores the text when the value does not change', async () => {
    const { field, changes, type, leave } = await render(3);
    type(' 3 ');
    await leave();
    expect(changes).toEqual([]);
    expect(field.value).toBe('3');
  });
});
