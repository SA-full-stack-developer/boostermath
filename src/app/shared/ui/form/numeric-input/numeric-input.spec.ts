import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NumericInput, NumericKind } from './numeric-input';

@Component({
  imports: [NumericInput],
  template: '<input [appNumericInput]="kind()" />',
})
class Host {
  readonly kind = signal<NumericKind | undefined>(undefined);
}

async function render(kind?: NumericKind) {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.kind.set(kind);
  await fixture.whenStable();
  return (fixture.nativeElement as HTMLElement).querySelectorAll('input')[0];
}

const accepts = (field: HTMLInputElement, init: InputEventInit) =>
  field.dispatchEvent(new InputEvent('beforeinput', { cancelable: true, ...init }));

const pasted = (text: string) => ({
  dataTransfer: { getData: () => text } as unknown as DataTransfer,
});

describe('NumericInput', () => {
  it('lets a decimal field take only digits and separators', async () => {
    const field = await render('decimal');
    expect(field.getAttribute('inputmode')).toBe('decimal');
    expect(accepts(field, { data: '1.234,5' })).toBe(true);
    expect(accepts(field, { data: 'a' })).toBe(false);
    expect(accepts(field, {})).toBe(true);
  });

  it('lets an integer field take only digits, also when pasting', async () => {
    const field = await render('integer');
    expect(field.getAttribute('inputmode')).toBe('numeric');
    expect(accepts(field, { data: '12' })).toBe(true);
    expect(accepts(field, { data: ',' })).toBe(false);

    const paste = new InputEvent('beforeinput', { cancelable: true });
    Object.defineProperty(paste, 'dataTransfer', { value: pasted('doce').dataTransfer });
    expect(field.dispatchEvent(paste)).toBe(false);
  });

  it('leaves a text field alone', async () => {
    const field = await render();
    expect(field.hasAttribute('inputmode')).toBe(false);
    expect(accepts(field, { data: 'abc' })).toBe(true);
  });
});
