import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { TranslateService } from '@ngx-translate/core';
import { catalogOf, expansionOf } from '@testing/catalog-fixture';
import { provideTestTranslate } from '@testing/translate';
import { firstValueFrom, of } from 'rxjs';
import { ProductItem } from './product-item';

const EXPANSION = expansionOf('Box;9;50;;;ES;;;box');
const CATALOG = catalogOf([EXPANSION]);

describe('ProductItem', () => {
  const render = async () => {
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        provideRouter([]),
        { provide: CatalogRepository, useValue: { load: () => of(CATALOG) } },
      ],
    });
    await firstValueFrom(TestBed.inject(TranslateService).use('es'));
    const store = TestBed.inject(CatalogStore);
    await store.whenLoaded();
    const fixture = TestBed.createComponent(ProductItem);
    fixture.componentRef.setInput('product', store.view(EXPANSION).products[0]);
    fixture.componentRef.setInput('settings', { ideal: 5, max: 7, rates: {} });
    fixture.componentRef.setInput('collection', EXPANSION.name);
    await fixture.whenStable();
    return fixture;
  };
  const host = ({ nativeElement }: ComponentFixture<ProductItem>) => nativeElement as HTMLElement;
  const faces = (fixture: ComponentFixture<ProductItem>) =>
    Array.from(host(fixture).querySelectorAll<HTMLElement>('[role="group"]'));
  const click = async (fixture: ComponentFixture<ProductItem>, target: Element) => {
    target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await fixture.whenStable();
  };
  const type = async (fixture: ComponentFixture<ProductItem>, text: string) => {
    const field = host(fixture).querySelector('input[type="text"]');
    if (!(field instanceof HTMLInputElement)) throw new Error('no price field');
    field.value = text;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
  };
  const status = (fixture: ComponentFixture<ProductItem>) =>
    host(fixture).querySelector('[role="status"]')?.textContent ?? '';

  it('AC9 shows the front and hides the back from the start', async () => {
    const fixture = await render();
    const [front, back] = faces(fixture);
    expect(front.inert).toBe(false);
    expect(back.inert).toBe(true);
  });

  it('AC9 turns when a click lands outside any control and turns back again', async () => {
    const fixture = await render();
    await click(fixture, host(fixture).querySelector('h2') as Element);
    const [front, back] = faces(fixture);
    expect([front.inert, back.inert]).toEqual([true, false]);
    await click(fixture, back.firstElementChild as Element);
    expect([front.inert, back.inert]).toEqual([false, true]);
  });

  it('AC10 places the turn button before the content of the back so Tab stays on it', async () => {
    const fixture = await render();
    const back = faces(fixture)[1];
    const turn = back.querySelector('[data-testid="card-turn"]') as Element;
    const region = back.querySelector('[role="region"]') as Element;
    expect(turn.compareDocumentPosition(region)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it.each(['button', 'input', 'label', 'a'])(
    'AC9 does not turn when the click lands on a %s',
    async (selector) => {
      const fixture = await render();
      const control = document.createElement(selector);
      host(fixture).querySelector('[role="group"]')?.append(control);
      await click(fixture, control);
      const [front, back] = faces(fixture);
      expect([front.inert, back.inert]).toEqual([false, true]);
    },
  );

  it('AC9 does not turn when a click lands inside a control child', async () => {
    const fixture = await render();
    const button = host(fixture).querySelector('button[aria-pressed]') as HTMLElement;
    const inner = document.createElement('span');
    button.append(inner);
    await click(fixture, inner);
    expect(faces(fixture)[1].inert).toBe(true);
  });

  it('AC9 does not turn when a click lands in the scrollable region of the back', async () => {
    const fixture = await render();
    await click(fixture, host(fixture).querySelector('h2') as Element);
    const region = host(fixture).querySelector('[role="region"]') as HTMLElement;
    const text = document.createElement('p');
    region.append(text);
    await click(fixture, text);
    expect(faces(fixture)[0].inert).toBe(true);
    expect(faces(fixture)[1].inert).toBe(false);
  });

  it('offers to subtract the extras on the front only with packs and extras', async () => {
    const fixture = await render();
    const product = fixture.componentInstance.product();
    const toggle = () => host(fixture).querySelector<HTMLButtonElement>('[id$=":extras"]');
    expect(toggle()).toBeNull();
    const changed = vi.fn();
    fixture.componentInstance.extrasChange.subscribe(changed);
    fixture.componentRef.setInput('product', {
      ...product,
      extras: [{ description: 'Promo', values: [] }],
      hasExtras: true,
    });
    await fixture.whenStable();
    expect(toggle()?.getAttribute('aria-pressed')).toBe('true');
    await click(fixture, toggle() as Element);
    expect(changed).toHaveBeenCalledExactlyOnceWith(false);
    expect(faces(fixture)[1].inert).toBe(true);
  });

  it('pulses the rings only when the written price is a buy', async () => {
    const fixture = await render();
    const pulse = () => host(fixture).querySelector('app-rings');
    expect(pulse()).toBeNull();

    await type(fixture, '20');
    const first = pulse();
    expect(first).not.toBeNull();

    await type(fixture, '21');
    expect(pulse()).not.toBeNull();
    expect(pulse()).not.toBe(first);

    await type(fixture, '500');
    expect(pulse()).toBeNull();
  });

  it('AC4 gives a verdict word from the PVP, then from the written price, and none when invalid', async () => {
    const fixture = await render();
    expect(status(fixture)).toContain('Compra');
    await type(fixture, '100');
    expect(status(fixture)).toContain('Caro');
    await type(fixture, '30');
    expect(status(fixture)).toContain('Compra');
    await type(fixture, '60');
    expect(status(fixture)).toContain('Aceptable');
    await type(fixture, 'abc');
    expect(status(fixture)).not.toMatch(/Compra|Aceptable|Caro/);
  });
});
