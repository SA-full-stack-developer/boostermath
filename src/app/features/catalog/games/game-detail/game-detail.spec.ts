import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { UserDataRepository } from '@core/data/user/user-data.repository';
import { Announcer } from '@shared/services/announcer/announcer';
import { ConfirmDialog } from '@shared/ui/dialog/confirm-dialog/confirm-dialog';
import { catalogOf } from '@testing/catalog-fixture';
import { stubShowModal } from '@testing/dialog';
import { provideTestTranslate } from '@testing/translate';
import { of } from 'rxjs';
import { CatalogEditor } from '../../shared/catalog-editor';
import { GameDetail } from './game-detail';

const [POKEMON] = catalogOf().games;

describe('GameDetail', () => {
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
    const store = TestBed.inject(CatalogStore);
    await store.whenLoaded();
    const { library } = TestBed.inject(UserDataRepository);
    if (isOwn) library.save({ ...library.value(), games: [POKEMON] });
    const announce = vi.spyOn(TestBed.inject(Announcer), 'announce');
    const fixture = TestBed.createComponent(GameDetail);
    fixture.componentRef.setInput('game', store.findGame(POKEMON.id));
    await fixture.whenStable();
    const buttons = [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')];
    const removal = isOwn ? 'Borrar juego' : 'Ocultar juego';
    buttons.find((button) => button.textContent?.trim() === removal)?.click();
    await fixture.whenStable();
    fixture.debugElement.query(By.directive(ConfirmDialog)).triggerEventHandler('confirmed');
    expect(announce).toHaveBeenCalledExactlyOnceWith(kind);
  });

  it('[coleccion-expansiones] AC4c names the own collections when deleting and opens their window', async () => {
    stubShowModal();
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        provideRouter([]),
        { provide: CatalogRepository, useValue: { load: () => of(catalogOf()) } },
      ],
    });
    const store = TestBed.inject(CatalogStore);
    await store.whenLoaded();
    const { library } = TestBed.inject(UserDataRepository);
    library.save({
      ...library.value(),
      games: [{ ...POKEMON, id: 'lorcana', name: 'Lorcana' }],
      collections: [{ id: 'promos', gameId: 'lorcana', name: 'Promos', logo: '' }],
    });
    const fixture = TestBed.createComponent(GameDetail);
    fixture.componentRef.setInput('game', store.findGame('lorcana'));
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const press = async (name: string) => {
      [...element.querySelectorAll('button')]
        .find((button) => button.textContent?.trim() === name)
        ?.click();
      await fixture.whenStable();
    };
    await press('Borrar juego');
    expect(element.textContent).toContain('También se borrarán sus colecciones: Promos.');
    await press('Cancelar');
    await press('Colecciones');
    expect(element.querySelector('dialog')?.getAttribute('aria-label')).toBe('Colecciones');
  });
});
