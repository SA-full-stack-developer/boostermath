import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import {
  TranslatePipe,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { DictionaryLoader } from './dictionary-loader';
import { languageResolver } from './language-resolver';

@Component({
  imports: [TranslatePipe],
  template: `{{ language }}: {{ 'home.page.tagline' | translate }}`,
})
class Probe {
  protected readonly language: unknown = inject(ActivatedRoute).snapshot.data['language'];
}

describe('languageResolver', () => {
  const SPANISH = 'es: Descubre el precio real de cada sobre.';
  const ENGLISH = 'en: Find out the real price of every booster pack.';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideTranslateService({ loader: provideTranslateLoader(DictionaryLoader) }),
        provideRouter([
          {
            path: '',
            resolve: { language: languageResolver },
            runGuardsAndResolvers: 'always',
            children: [
              { path: '', pathMatch: 'full', component: Probe },
              { path: 'en', pathMatch: 'full', component: Probe },
              { path: '**', component: Probe },
            ],
          },
        ]),
      ],
    });
  });

  it.each([
    ['/', SPANISH],
    ['/x', SPANISH],
    ['/en', ENGLISH],
    ['/en/x', ENGLISH],
  ])('has the dictionary ready when %s renders', async (path, text) => {
    const harness = await RouterTestingHarness.create(path);
    expect(harness.routeNativeElement?.textContent).toBe(text);
  });

  it('follows the address across navigations', async () => {
    const harness = await RouterTestingHarness.create('/');
    await harness.navigateByUrl('/en');
    expect(harness.routeNativeElement?.textContent).toBe(ENGLISH);
    await harness.navigateByUrl('/');
    expect(harness.routeNativeElement?.textContent).toBe(SPANISH);
  });
});
