import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { catalogOf, expansionOf } from '@testing/catalog-fixture';
import { of } from 'rxjs';
import { legacyLink } from './legacy-link.guard';

@Component({ template: '' })
class Page {}

const CATALOG = catalogOf([expansionOf('Box;9;50;;;ES;;;box')]);

describe('legacyLink', () => {
  const visit = async (url: string) => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', pathMatch: 'full', component: Page, canActivate: [legacyLink] },
          { path: 'juegos/:game/:expansion', component: Page },
        ]),
        { provide: CatalogRepository, useValue: { load: () => of(CATALOG) } },
      ],
    });
    const router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    return router.url;
  };

  beforeEach(() => localStorage.clear());

  it('sends an old link to the page of its expansion', async () => {
    expect(await visit('/#base')).toBe('/juegos/pokemon/base');
  });

  it.each(['/', '/#nothing'])('leaves %s on the home page', async (url) => {
    expect(await visit(url)).toBe(url);
  });
});
