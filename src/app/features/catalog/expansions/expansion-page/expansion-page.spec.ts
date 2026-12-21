import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { UserDataRepository } from '@core/data/user/user-data.repository';
import es from '@core/i18n/es.json';
import { TranslateService } from '@ngx-translate/core';
import { Announcer } from '@shared/services/announcer/announcer';
import { catalogOf, expansionOf } from '@testing/catalog-fixture';
import { stubShowModal } from '@testing/dialog';
import { provideTestTranslate } from '@testing/translate';
import { firstValueFrom, of } from 'rxjs';
import { CatalogEditor } from '../../shared/catalog-editor';
import { PackOpening } from '../../shared/pack-opening';
import { ExpansionPage } from './expansion-page';

const EXPANSION = expansionOf('Box;9;50;;;ES;;;box');
const CATALOG = catalogOf([EXPANSION]);

describe('ExpansionPage', () => {
  const render = async (
    catalog = CATALOG,
    id = 'base',
    load = () => of(catalog),
    isDealt = false,
  ) => {
    stubShowModal();
    const editor = {
      isEdited: () => true,
      restoreExpansion: vi.fn(() => 'saved' as const),
      deleteExpansion: vi.fn(() => 'saved' as const),
    };
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        provideRouter([]),
        { provide: CatalogRepository, useValue: { load } },
        { provide: CatalogEditor, useValue: editor },
      ],
    });
    await firstValueFrom(TestBed.inject(TranslateService).use('es'));
    if (isDealt) vi.spyOn(TestBed.inject(PackOpening), 'takeDeal').mockReturnValue(true);
    const { library } = TestBed.inject(UserDataRepository);
    const own = {
      ...CATALOG.expansions[0],
      id: 'own',
      name: 'Own',
      query: '',
      releases: [],
    };
    library.save({ ...library.value(), expansions: [own] });
    await TestBed.inject(CatalogStore).whenLoaded();
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const announce = vi.spyOn(TestBed.inject(Announcer), 'announce');
    const fixture = TestBed.createComponent(ExpansionPage);
    fixture.componentRef.setInput('game', catalog.games[0].id);
    fixture.componentRef.setInput('expansion', id);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const click = async (name: string) => {
      const buttons = [...element.querySelectorAll('button')];
      buttons
        .filter((button) => button.textContent?.trim() === name)
        .at(-1)
        ?.click();
      await fixture.whenStable();
    };
    return { element, announce, click, fixture };
  };

  beforeEach(() => localStorage.clear());

  afterEach(() => localStorage.clear());

  it('4b-4 ends the deal with the last card of the last block, not of the first', async () => {
    const two = catalogOf([expansionOf('Box;9;50;;;ES;;;box\nTin;4;20;;;ES;;;tin')]);
    const { element, fixture } = await render(two, 'base', () => of(two), true);
    const data = TestBed.inject(UserDataRepository).expansion('base');
    data.save({ ...data.value(), products: { 'base/tin': { isObtained: true } } });
    await fixture.whenStable();
    const deck = element.querySelector('.expansion-page__deck');
    const [pending, obtained] = [...element.querySelectorAll<HTMLElement>('.product-list__item')];
    expect(deck?.classList).toContain('expansion-page__deck--dealing');
    pending.dispatchEvent(new Event('animationend'));
    await fixture.whenStable();
    expect(deck?.classList).toContain('expansion-page__deck--dealing');
    obtained.dispatchEvent(new Event('animationend'));
    await fixture.whenStable();
    expect(deck?.classList).not.toContain('expansion-page__deck--dealing');
  });

  it('4a-7 remembers the visit only where the game page reads it', async () => {
    await render();
    const saved = TestBed.inject(UserDataRepository).library.value();
    const game = CATALOG.games[0].id;
    expect(saved.lastExpansions).toEqual({ [game]: 'base' });
    expect(saved.game).toBe(game);
    expect(saved.expansion).toBe('');
  });

  it('AC11 summarises the catalog data, not the limits the user changed', async () => {
    const expansion = { ...EXPANSION, updated: '2026-02-01', ratesNote: 'Note' };
    const { element, fixture } = await render(catalogOf([expansion]));
    const data = TestBed.inject(UserDataRepository).expansion('base');
    data.save({ ...data.value(), ideal: 1 });
    await fixture.whenStable();
    expect(element.textContent).toContain(
      'Base: 1 producto. Precio por sobre: ideal 6,00 € y máximo 7,50 €.',
    );
    expect(element.textContent).toContain('Note');
    expect(element.querySelector('time[data-updated]')?.getAttribute('datetime')).toBe(
      '2026-02-01',
    );
  });

  it('declares the way to the expansion with catalog names', async () => {
    const { fixture } = await render();
    const { library } = TestBed.inject(UserDataRepository);
    library.save({
      ...library.value(),
      expansionEdits: { base: { ...EXPANSION, name: 'Edited' } },
    });
    await fixture.whenStable();
    const [{ itemListElement }] = JSON.parse(
      document.head.querySelector('script[type="application/ld+json"]')?.textContent ?? '{}',
    )['@graph'];
    expect(itemListElement.map(({ name }: { name: string }) => name)).toEqual([
      'BoosterMath',
      'Pokémon',
      'Base',
    ]);
  });

  it('AC6 renders its own save outcome, outside an injection context', async () => {
    const { element } = await render();
    expect(element.querySelector('h1')).not.toBeNull();
  });

  it('AC6 announces the restored expansion', async () => {
    const { announce, click } = await render();
    await click('Restaurar');
    await click('Restaurar');
    expect(announce).toHaveBeenCalledExactlyOnceWith('restored');
  });

  it('AC6 announces the deleted expansion', async () => {
    const { announce, click } = await render(CATALOG, 'own');
    await click('Borrar expansión');
    await click('Borrar');
    expect(announce).toHaveBeenCalledExactlyOnceWith('deleted');
  });

  it('AC7 writes the missing catalog error in a status region that was already there', async () => {
    let catalog = CATALOG;
    const { element, fixture } = await render(CATALOG, 'base', () => of(catalog));
    const regions = [...element.querySelectorAll('[role="status"]')];
    expect(element.textContent).not.toContain(es.data.result.noCatalog);
    catalog = { ...CATALOG, hasAllExpansions: false };
    await TestBed.inject(CatalogStore).reload();
    await fixture.whenStable();
    const notice = [...element.querySelectorAll('.notice')].find((item) =>
      item.textContent?.includes(es.data.result.noCatalog),
    );
    expect(regions).toContain(notice?.closest('[role="status"]'));
  });
});
