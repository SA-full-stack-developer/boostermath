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
  const render = async (count: number): Promise<HTMLButtonElement> => {
    TestBed.configureTestingModule({ providers: [provideTestTranslate()] });
    await firstValueFrom(TestBed.inject(TranslateService).use('es'));
    const fixture: ComponentFixture<FindingSummary> = TestBed.createComponent(FindingSummary);
    fixture.componentRef.setInput('product', PRODUCT);
    fixture.componentRef.setInput('settings', { ideal: 5, max: 7, rates: {} });
    fixture.componentRef.setInput(
      'findings',
      Array.from({ length: count }, (_, index) => ({ index, finding: FINDING })),
    );
    await fixture.whenStable();
    return fixture.nativeElement.querySelector('button');
  };

  it('AC7 names the empty summary by its visible text so the name contains the label (WCAG 2.5.3)', async () => {
    const button = await render(0);
    expect(button.hasAttribute('aria-label')).toBe(false);
    expect(button.textContent).toContain('Añadir hallazgo…');
    expect(button.textContent).toContain('Hallazgos · 0');
  });

  it('AC7 keeps the product name in the accessible name when there are findings', async () => {
    const button = await render(2);
    expect(button.getAttribute('aria-label')).toBe('Hallazgos · 2 de Box');
    expect(button.textContent).toContain('Hallazgos · 2');
  });
});
