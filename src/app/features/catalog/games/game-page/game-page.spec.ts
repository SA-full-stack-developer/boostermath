import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, provideRouter } from '@angular/router';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { UserDataRepository } from '@core/data/user/user-data.repository';
import { Announcer } from '@shared/services/announcer/announcer';
import { ConfirmDialog } from '@shared/ui/dialog/confirm-dialog/confirm-dialog';
import { catalogOf, expansionOf } from '@testing/catalog-fixture';
import { stubShowModal } from '@testing/dialog';
import { provideTestTranslate } from '@testing/translate';
import { TranslateService } from '@ngx-translate/core';
import { firstValueFrom, of } from 'rxjs';
import { CatalogEditor } from '../../shared/catalog-editor';
import { GamePage } from './game-page';

const [POKEMON] = catalogOf().games;

describe('GamePage', () => {
  it.each([
    [true, 'deleted'],
    [false, 'hidden'],
  ])('AC6 announces the removed game (own: %s)', async (isOwn, kind) => {
    stubShowModal();
    localStorage.clear();
    const catalog = catalogOf([], isOwn ? [] : [POKEMON]);
    const editor = {
      canRemoveGame: () => true,
      expansionsLostWith: () => [],
      hideGame: () => 'saved',
      deleteGame: () => 'saved',
    };
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        provideRouter([]),
        { provide: CatalogRepository, useValue: { load: () => of(catalog) } },
        { provide: CatalogEditor, useValue: editor },
      ],
    });
    await TestBed.inject(CatalogStore).whenLoaded();
    const { library } = TestBed.inject(UserDataRepository);
    if (isOwn) library.save({ ...library.value(), games: [POKEMON] });
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const announce = vi.spyOn(TestBed.inject(Announcer), 'announce');
    const fixture = TestBed.createComponent(GamePage);
    fixture.componentRef.setInput('game', POKEMON.id);
    await fixture.whenStable();
    const buttons = (fixture.nativeElement as HTMLElement).querySelectorAll('button');
    buttons[2].click();
    await fixture.whenStable();
    fixture.debugElement.query(By.directive(ConfirmDialog)).triggerEventHandler('confirmed');
    expect(announce).toHaveBeenCalledExactlyOnceWith(kind);
  });

  it('AC11 summarises only the catalog expansions, with the date and note of the newest', async () => {
    localStorage.clear();
    const expansions = [
      { ...expansionOf(''), id: 'old', updated: '2026-01-01', ratesNote: 'Old note' },
      { ...expansionOf(''), id: 'new', updated: '2026-02-01', ratesNote: 'New note' },
    ];
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        provideRouter([]),
        { provide: CatalogRepository, useValue: { load: () => of(catalogOf(expansions)) } },
      ],
    });
    await firstValueFrom(TestBed.inject(TranslateService).use('es'));
    const { library } = TestBed.inject(UserDataRepository);
    const own = { ...expansions[0], id: 'own', query: '', releases: [], updated: '2999-01-01' };
    library.save({
      ...library.value(),
      expansions: [own],
      gameEdits: { [POKEMON.id]: { ...POKEMON, name: 'Edited' } },
    });
    await TestBed.inject(CatalogStore).whenLoaded();
    const fixture = TestBed.createComponent(GamePage);
    fixture.componentRef.setInput('game', POKEMON.id);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.textContent).toContain('Pokémon: 2 expansiones');
    expect(element.textContent).toContain('New note');
    expect(element.textContent).not.toContain('Old note');
    expect(element.querySelector('time[data-updated]')?.getAttribute('datetime')).toBe(
      '2026-02-01',
    );
    localStorage.clear();
  });

  it('AC6 lists in the structured data only catalog names, in the order shown', async () => {
    localStorage.clear();
    const expansions = [
      {
        ...expansionOf(''),
        id: 'old',
        name: 'Old',
        releases: [{ region: 'ES', date: '2025-01-01' }],
      },
      {
        ...expansionOf(''),
        id: 'new',
        name: 'New',
        releases: [{ region: 'ES', date: '2026-01-01' }],
      },
    ];
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        provideRouter([]),
        { provide: CatalogRepository, useValue: { load: () => of(catalogOf(expansions)) } },
      ],
    });
    const { library } = TestBed.inject(UserDataRepository);
    library.save({
      ...library.value(),
      gameEdits: { [POKEMON.id]: { ...POKEMON, name: 'Edited game' } },
      expansionEdits: { old: { ...expansions[0], name: 'Edited expansion' } },
      expansions: [{ ...expansions[0], id: 'own', name: 'Own' }],
    });
    await TestBed.inject(CatalogStore).whenLoaded();
    const fixture = TestBed.createComponent(GamePage);
    fixture.componentRef.setInput('game', POKEMON.id);
    await fixture.whenStable();
    const data = JSON.parse(
      document.head.querySelector('script[type="application/ld+json"]')?.textContent ?? '{}',
    )['@graph'];
    const names = (node: { itemListElement: { name: string }[] }) =>
      node.itemListElement.map(({ name }) => name);
    expect(data.map(names)).toEqual([
      ['BoosterMath', 'Pokémon'],
      ['New', 'Old'],
    ]);
    localStorage.clear();
  });
});
