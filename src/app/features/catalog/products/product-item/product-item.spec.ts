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
  const mount = async (
    isStatic: boolean,
    settings: { ideal: number; max: number; rates: object },
  ) => {
    const store = TestBed.inject(CatalogStore);
    const fixture = TestBed.createComponent(ProductItem);
    fixture.componentRef.setInput('product', store.view(EXPANSION).products[0]);
    fixture.componentRef.setInput('settings', settings);
    fixture.componentRef.setInput('isStatic', isStatic);
    fixture.componentRef.setInput('collection', EXPANSION.name);
    await fixture.whenStable();
    return fixture;
  };
  const render = async (isStatic = false, settings = { ideal: 5, max: 7, rates: {} }) => {
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        provideRouter([]),
        { provide: CatalogRepository, useValue: { load: () => of(CATALOG) } },
      ],
    });
    await firstValueFrom(TestBed.inject(TranslateService).use('es'));
    await TestBed.inject(CatalogStore).whenLoaded();
    return mount(isStatic, settings);
  };
  const perPack = (fixture: ComponentFixture<ProductItem>) =>
    /[\d.,]+\s€\/sobre/.exec(host(fixture).textContent ?? '')?.[0];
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

  describe('as a static preview', () => {
    it('AC5 shows only the front, with no controls, ids, live region or link', async () => {
      const fixture = await render(true);
      const element = host(fixture);
      expect(element.querySelectorAll('[role="group"]')).toHaveLength(1);
      expect(element.querySelector('button, input, a, select, textarea, [tabindex]')).toBeNull();
      expect(element.querySelector('[id], [role="status"], h1, h2, h3')).toBeNull();
      expect(element.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe(
        'Vista previa de la carta',
      );
    });

    it('AC5 does not turn when it is clicked', async () => {
      const fixture = await render(true);
      const name = Array.from(host(fixture).querySelectorAll('span')).find(
        (span) => span.textContent === 'Box',
      );
      await click(fixture, name as Element);
      expect(host(fixture).querySelectorAll('[role="group"]')).toHaveLength(1);
      expect((faces(fixture)[0] as HTMLElement).inert).toBe(false);
    });

    it('AC6 gives the verdict of the PVP and the same price per pack as the card', async () => {
      const fixture = await render(true);
      const text = host(fixture).textContent ?? '';
      expect(text).toContain('Compra');
      expect(text).not.toContain('Escribe un precio');
      const normal = await mount(false, { ideal: 5, max: 7, rates: {} });
      expect(perPack(fixture)).toBeDefined();
      expect(perPack(fixture)).toBe(perPack(normal));
    });

    it('AC6 gives no verdict when the limits are 0', async () => {
      const fixture = await render(true, { ideal: 0, max: 0, rates: {} });
      expect(host(fixture).textContent).not.toMatch(/Compra|Aceptable|Caro/);
    });
  });
});
