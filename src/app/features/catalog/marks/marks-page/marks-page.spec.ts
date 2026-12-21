import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { UserDataRepository } from '@core/data/user/user-data.repository';
import { TranslateService } from '@ngx-translate/core';
import { Announcer } from '@shared/services/announcer/announcer';
import { ConfirmDialog } from '@shared/ui/dialog/confirm-dialog/confirm-dialog';
import { catalogOf, expansionOf } from '@testing/catalog-fixture';
import { stubShowModal } from '@testing/dialog';
import { provideTestTranslate } from '@testing/translate';
import { firstValueFrom, of } from 'rxjs';
import { FindingList } from '../../findings/finding-list/finding-list';
import { ProductItem } from '../../products/product-item/product-item';
import { MarksPage } from './marks-page';

const EXPANSION = expansionOf('Box;9;50;;;ES;;;box');
const CATALOG = catalogOf([EXPANSION]);
const FINDING = {
  productId: 'base/box',
  shop: 'Tienda',
  price: 10,
  url: '',
  isAvailable: true,
  language: 'ES',
  notes: '',
  history: [],
} as const;

describe('MarksPage', () => {
  const render = async () => {
    stubShowModal();
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        provideRouter([]),
        { provide: CatalogRepository, useValue: { load: () => of(CATALOG) } },
      ],
    });
    await firstValueFrom(TestBed.inject(TranslateService).use('es'));
    const data = TestBed.inject(UserDataRepository).expansion(EXPANSION.id);
    data.save({
      ...data.value(),
      findings: [{ ...FINDING, history: [] }],
      products: { [FINDING.productId]: { isFavorite: true } },
    });
    await TestBed.inject(CatalogStore).whenLoaded();
    const announce = vi.spyOn(TestBed.inject(Announcer), 'announce');
    const fixture = TestBed.createComponent(MarksPage);
    fixture.componentRef.setInput('kind', 'favorite');
    await fixture.whenStable();
    const trigger = async (
      type: typeof ProductItem | typeof FindingList | typeof ConfirmDialog,
      name: string,
      value?: unknown,
    ) => {
      fixture.debugElement.query(By.directive(type)).triggerEventHandler(name, value);
      await fixture.whenStable();
    };
    return { announce, trigger };
  };

  beforeEach(() => localStorage.clear());

  afterEach(() => localStorage.clear());

  it('AC6 announces a finding deleted from the list', async () => {
    const { announce, trigger } = await render();
    await trigger(ProductItem, 'findingsOpened');
    await trigger(FindingList, 'findingAction', {
      kind: 'delete',
      target: { index: 0, finding: FINDING },
    });
    await trigger(ConfirmDialog, 'confirmed');
    expect(announce).toHaveBeenCalledExactlyOnceWith('deleted');
  });
});
