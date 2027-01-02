import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { RangeFilter } from './range-filter';

describe('RangeFilter', () => {
  const setup = async (value: { min?: number; max?: number } = {}) => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(RangeFilter);
    fixture.componentRef.setInput('name', 'price');
    fixture.componentRef.setInput('label', 'Price');
    fixture.componentRef.setInput('bounds', { min: 10, max: 90 });
    fixture.componentRef.setInput('value', value);
    const changes: unknown[] = [];
    fixture.componentInstance.changed.subscribe((range) => changes.push(range));
    await fixture.whenStable();
    const inputs = [...(fixture.nativeElement as HTMLElement).querySelectorAll('input')];
    const [from, to, fromBox, toBox] = inputs;
    const send = async (input: HTMLInputElement, text: string, type: 'input' | 'change') => {
      input.value = text;
      input.dispatchEvent(new Event(type));
      await fixture.whenStable();
    };
    return { changes, from, to, fromBox, toBox, send };
  };

  it('starts at the bounds, or at the chosen sides', async () => {
    const { from, to, fromBox, toBox } = await setup({ max: 50 });
    expect([from.value, to.value]).toEqual(['10', '50']);
    expect([fromBox.value, toBox.value]).toEqual(['10,00', '50,00']);
  });

  it('shows the amount while sliding and tells it on release', async () => {
    const { changes, from, fromBox, send } = await setup();
    await send(from, '20', 'input');
    expect(fromBox.value).toBe('20,00');
    expect(changes).toEqual([]);
    await send(from, '20', 'change');
    expect(changes).toEqual([{ min: 20 }]);
  });

  it('does not let one handle cross the other', async () => {
    const { from, to, send } = await setup({ min: 40, max: 50 });
    await send(from, '80', 'input');
    expect(from.value).toBe('50');
    await send(to, '10', 'input');
    expect(to.value).toBe('50');
  });

  it('takes a written amount, ordering both sides', async () => {
    const { changes, fromBox, toBox, send } = await setup({ max: 50 });
    await send(fromBox, '60,5', 'change');
    expect([fromBox.value, toBox.value]).toEqual(['50,00', '60,50']);
    expect(changes).toEqual([{ min: 50, max: 60.5 }]);
  });

  it('goes back to the bound when the box is emptied or set to zero', async () => {
    const { changes, fromBox, toBox, send } = await setup({ min: 20, max: 50 });
    await send(fromBox, '', 'change');
    await send(toBox, '0', 'change');
    expect(changes).toEqual([{ max: 50 }, {}]);
    expect([fromBox.value, toBox.value]).toEqual(['10,00', '90,00']);
  });

  it('ignores a text that is not an amount', async () => {
    const { changes, fromBox, send } = await setup({ min: 20 });
    await send(fromBox, 'abc', 'change');
    expect(changes).toEqual([]);
    expect(fromBox.value).toBe('20,00');
  });
});
