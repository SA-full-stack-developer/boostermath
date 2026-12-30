import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Finding } from '@core/data/finding/finding';
import { provideTestTranslate } from '@testing/translate';
import { firstValueFrom } from 'rxjs';
import { FindingSummary } from './finding-summary';

const PRODUCT = { id: 'base/box', name: 'Box', price: 9, language: 'ES' } as never;
const FINDING: Finding = {
  productId: 'base/box',
  shop: 'Tienda',
  price: 10,
  url: '',
  isAvailable: true,
  language: 'ES',
  notes: '',
  history: [],
};

describe('FindingSummary', () => {
  const render = async (
    count: number,
    findings: readonly Finding[] = Array.from({ length: count }, () => FINDING),
    product = PRODUCT,
  ): Promise<HTMLElement> => {
    TestBed.configureTestingModule({ providers: [provideTestTranslate()] });
    await firstValueFrom(TestBed.inject(TranslateService).use('es'));
    const fixture: ComponentFixture<FindingSummary> = TestBed.createComponent(FindingSummary);
    fixture.componentRef.setInput('product', product);
    fixture.componentRef.setInput('settings', { ideal: 5, max: 7, rates: {} });
    fixture.componentRef.setInput(
      'findings',
      findings.map((finding, index) => ({ index, finding })),
    );
    await fixture.whenStable();
    return fixture.nativeElement;
  };
  const summaryButton = async (count: number) =>
    (await render(count)).querySelector('button') as HTMLButtonElement;
  const lines = async (findings: readonly Finding[]) => {
    const element = await render(findings.length, findings, {
      id: 'base/box',
      name: 'Box',
      price: 9,
      packs: 9,
      language: 'ES',
    } as never);
    return findings.map((_, index) =>
      element.querySelector(`[id="base/box:summary-${index}"]`)?.textContent?.replace(/\s+/g, ' '),
    );
  };

  it('AC7 names the empty summary by its visible text so the name contains the label (WCAG 2.5.3)', async () => {
    const button = await summaryButton(0);
    expect(button.hasAttribute('aria-label')).toBe(false);
    expect(button.textContent?.trim()).toBe('Añadir hallazgo');
    expect(button.classList).toContain('button');
  });

  it('AC7 keeps the product name in the accessible name when there are findings', async () => {
    const button = await summaryButton(2);
    expect(button.getAttribute('aria-label')).toBe('Hallazgos · 2 de Box');
    expect(button.textContent).toContain('Hallazgos · 2');
  });

  it('AC12 gives each line the verdict word of its own price', async () => {
    const [ok, wa, ko] = await lines([
      { ...FINDING, price: 30 },
      { ...FINDING, price: 60 },
      { ...FINDING, price: 100 },
    ]);
    expect(ok).toContain('Compra');
    expect(wa).toContain('Aceptable');
    expect(ko).toContain('Caro');
  });

  it('AC1 shows the available findings first', async () => {
    const element = await render(3, [
      { ...FINDING, shop: 'Alfa', isAvailable: false },
      { ...FINDING, shop: 'Beta' },
      { ...FINDING, shop: 'Gamma' },
    ]);
    const shops = Array.from(element.querySelectorAll('[data-testid="finding-shop"]'), (shop) =>
      shop.textContent?.trim(),
    );
    expect(shops).toEqual(['Beta', 'Gamma', 'Alfa']);
  });

  it('AC12 marks only the unavailable line', async () => {
    const [available, unavailable] = await lines([FINDING, { ...FINDING, isAvailable: false }]);
    expect(available).not.toContain('no disp.');
    expect(unavailable).toContain('no disp.');
  });
});
