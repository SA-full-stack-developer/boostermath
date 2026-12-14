import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTestTranslate } from '@testing/translate';
import { InfoPage } from './info-page';

describe('InfoPage', () => {
  it.each([
    ['about', ['Organization']],
    ['methodology', ['Dataset']],
    ['faq', []],
  ] as const)('declares the structured data of the %s page', async (key, types) => {
    TestBed.configureTestingModule({ providers: [provideTestTranslate(), provideRouter([])] });
    const fixture = TestBed.createComponent(InfoPage);
    fixture.componentRef.setInput('key', key);
    await fixture.whenStable();
    const script = document.head.querySelector('script[type="application/ld+json"]');
    const data: Record<string, string>[] = JSON.parse(script?.textContent ?? '{}')['@graph'] ?? [];
    expect(data.map((node) => node['@type'])).toEqual(types);
  });
});
