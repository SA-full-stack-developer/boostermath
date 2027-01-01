import { TestBed } from '@angular/core/testing';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { TranslateService } from '@ngx-translate/core';
import { Announcer } from '@shared/services/announcer/announcer';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { catalogOf, expansionOf } from '@testing/catalog-fixture';
import { stubShowModal } from '@testing/dialog';
import { provideTestTranslate } from '@testing/translate';
import { firstValueFrom, of } from 'rxjs';
import { ProductTransferEditor } from '../product-transfer-editor';
import { ProductTransferForm } from './product-transfer-form';

const EXPANSION = expansionOf('Box;9;50;;;ES;;;box');
const CATALOG = catalogOf([EXPANSION]);

describe('ProductTransferForm', () => {
  const render = async (mode: 'copy' | 'move') => {
    stubShowModal();
    const product = () => TestBed.inject(CatalogStore).view(EXPANSION).products[0];
    const editor = {
      destinations: () => [
        {
          id: 'pokemon',
          name: 'Pokémon',
          collections: [{ id: 'mega', name: 'Megaevolución', isOwn: false }],
          expansions: [
            { id: 'loose', name: 'Loose' },
            { id: 'other', name: 'Other', collectionId: 'mega' },
          ],
        },
      ],
      snapshot: () => ({ product: product(), findings: [] }),
      transfer: vi.fn(() => ({
        result: 'saved' as const,
        gameId: 'pokemon',
        gameName: 'Pokémon',
        expansionId: 'other',
        name: 'Box',
        expansionName: 'Other',
      })),
    };
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        { provide: CatalogRepository, useValue: { load: () => of(CATALOG) } },
        { provide: ProductTransferEditor, useValue: editor },
      ],
    });
    await firstValueFrom(TestBed.inject(TranslateService).use('es'));
    await TestBed.inject(CatalogStore).whenLoaded();
    const announce = vi.spyOn(TestBed.inject(Announcer), 'announce');
    const outcome = new SaveOutcome(TestBed.inject(Announcer));
    const fixture = TestBed.createComponent(ProductTransferForm);
    fixture.componentRef.setInput('expansion', EXPANSION);
    fixture.componentRef.setInput('product', product());
    fixture.componentRef.setInput('mode', mode);
    fixture.componentRef.setInput('notice', outcome);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const send = async () => {
      const select = element.querySelectorAll('select')[1];
      select.value = 'other';
      select.dispatchEvent(new Event('change'));
      await fixture.whenStable();
      element.querySelector('form')?.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };
    return { announce, element, outcome, send };
  };

  it('[coleccion-expansiones] AC11 groups the destinations by collection', async () => {
    const { element } = await render('copy');
    const select = element.querySelectorAll('select')[1];
    const groups = [...select.querySelectorAll('optgroup')].map((group) => [
      group.label,
      ...[...group.querySelectorAll('option')].map(({ value }) => value),
    ]);
    expect(groups).toEqual([
      ['Megaevolución', 'other'],
      ['Otras expansiones', 'loose'],
    ]);
    expect([...select.options].map(({ value }) => value)).toEqual(['', 'other', 'loose', '+new']);
  });

  it.each([
    ['copy', 'catalog.transfer.copied'],
    ['move', 'catalog.transfer.moved'],
  ] as const)('AC6 shows the %s notice without announcing it again', async (mode, message) => {
    const { announce, outcome, send } = await render(mode);
    await send();
    expect(outcome.notice()?.message).toBe(message);
    expect(announce).not.toHaveBeenCalled();
  });
});
