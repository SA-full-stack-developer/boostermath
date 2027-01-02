import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CatalogExpansion, readExpansion } from '@core/data/catalog/catalog';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { TranslateService } from '@ngx-translate/core';
import { catalogOf } from '@testing/catalog-fixture';
import { provideTestTranslate } from '@testing/translate';
import { firstValueFrom, of } from 'rxjs';
import { ToolsCalculator } from './tools-calculator';

const released = (id: string, date: string, collectionId?: string, gameId = 'pokemon') => ({
  ...(readExpansion(
    { id, name: id, csv: '', finds: [], rel: [['Europa', date]] },
    gameId,
  ) as CatalogExpansion),
  collectionId,
});
const CATALOG = {
  ...catalogOf(
    [
      released('loose', '2026-01-01'),
      released('mega', '2025-01-01', 'mega'),
      released('lorcana-one', '2024-01-01', undefined, 'lorcana'),
    ],
    [
      { id: 'pokemon', name: 'Pokémon', icon: '', image: '' },
      { id: 'lorcana', name: 'Lorcana', icon: '', image: '' },
    ],
  ),
  collections: [{ id: 'mega', gameId: 'pokemon', name: 'Megaevolución', logo: '' }],
};

describe('ToolsCalculator', () => {
  beforeEach(() => localStorage.clear());

  it('[coleccion-expansiones] AC11 groups the expansions and keeps the first choice', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        { provide: CatalogRepository, useValue: { load: () => of(CATALOG) } },
        provideRouter([]),
      ],
    });
    await firstValueFrom(TestBed.inject(TranslateService).use('es'));
    await TestBed.inject(CatalogStore).whenLoaded();
    const fixture = TestBed.createComponent(ToolsCalculator);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const trigger = element.querySelector('[aria-haspopup]') as HTMLButtonElement;
    expect(trigger.textContent).toContain('Pokémon · loose');
    trigger.click();
    await fixture.whenStable();
    const groups = [...element.querySelectorAll('[role="group"]')].map((group) => [
      group.getAttribute('aria-label'),
      ...[...group.querySelectorAll('[role="option"]')].map(({ textContent }) =>
        textContent?.trim(),
      ),
    ]);
    expect(groups).toEqual([
      ['Pokémon · Megaevolución', 'Pokémon · mega'],
      ['Pokémon · Otras expansiones', 'Pokémon · loose'],
      ['Lorcana', 'Lorcana · lorcana-one'],
    ]);
  });
});
