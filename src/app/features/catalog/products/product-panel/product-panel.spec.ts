import { DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { Finding } from '@core/data/finding/finding';
import { UserDataRepository } from '@core/data/user/user-data.repository';
import { TranslateService } from '@ngx-translate/core';
import { Announcer } from '@shared/services/announcer/announcer';
import { ConfirmDialog } from '@shared/ui/dialog/confirm-dialog/confirm-dialog';
import { SaveOutcome } from '@shared/ui/form/save-notice/save-outcome';
import { catalogOf, expansionOf } from '@testing/catalog-fixture';
import { stubShowModal } from '@testing/dialog';
import { provideTestTranslate } from '@testing/translate';
import { firstValueFrom, of } from 'rxjs';
import { FindingEditor } from '../../findings/finding-editor';
import { FindingAction, FindingList } from '../../findings/finding-list/finding-list';
import { ProductEditor } from '../product-editor';
import { ProductItem } from '../product-item/product-item';
import { ProductPanel } from './product-panel';

const EXPANSION = expansionOf('Box;9;50;;;ES;;;box');
const CATALOG = catalogOf([EXPANSION]);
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
const TARGET = { index: 0, finding: FINDING };

describe('ProductPanel', () => {
  const render = async () => {
    stubShowModal();
    const productEditor = {
      setMark: vi.fn(() => 'saved' as const),
      deleteProduct: vi.fn(() => 'saved' as const),
      restoreProduct: vi.fn(() => 'saved' as const),
      setAllExtras: (...change: Parameters<ProductEditor['setAllExtras']>) =>
        TestBed.runInInjectionContext(() => new ProductEditor()).setAllExtras(...change),
    };
    const findingEditor = {
      setAvailable: vi.fn(() => 'saved' as const),
      remove: vi.fn(() => 'saved' as const),
    };
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        { provide: CatalogRepository, useValue: { load: () => of(CATALOG) } },
        { provide: ProductEditor, useValue: productEditor },
        { provide: FindingEditor, useValue: findingEditor },
      ],
    });
    await firstValueFrom(TestBed.inject(TranslateService).use('es'));
    const store = TestBed.inject(CatalogStore);
    await store.whenLoaded();
    const fixture = TestBed.createComponent(ProductPanel);
    const product = store.view(EXPANSION).products[0];
    const announce = vi.spyOn(TestBed.inject(Announcer), 'announce');
    const outcome = new SaveOutcome(TestBed.inject(Announcer));
    fixture.componentRef.setInput('expansion', EXPANSION);
    fixture.componentRef.setInput('row', {
      product,
      isObtained: false,
      isEdited: false,
      isOwn: false,
      findings: [],
    });
    fixture.componentRef.setInput('settings', { ideal: 5, max: 7, rates: {} });
    fixture.componentRef.setInput('outcome', outcome);
    await fixture.whenStable();
    return { fixture, productEditor, findingEditor, outcome, product, announce };
  };
  const item = ({ debugElement }: ComponentFixture<ProductPanel>) =>
    debugElement.query(By.directive(ProductItem));
  const emit = async (
    fixture: ComponentFixture<ProductPanel>,
    from: DebugElement,
    name: string,
    value: unknown,
  ) => {
    from.triggerEventHandler(name, value);
    await fixture.whenStable();
  };
  const listAction = async (fixture: ComponentFixture<ProductPanel>, action: FindingAction) => {
    await emit(fixture, item(fixture), 'findingsOpened', undefined);
    await emit(
      fixture,
      fixture.debugElement.query(By.directive(FindingList)),
      'findingAction',
      action,
    );
  };
  const confirm = ({ debugElement }: ComponentFixture<ProductPanel>) =>
    debugElement.query(By.directive(ConfirmDialog));

  it('AC11 opens the findings only when the card asks for them and tells the card its collection', async () => {
    const { fixture } = await render();
    expect(fixture.debugElement.query(By.directive(FindingList))).toBeNull();
    expect(item(fixture).componentInstance.collection()).toBe(EXPANSION.name);
    await emit(fixture, item(fixture), 'findingsOpened', undefined);
    expect(fixture.debugElement.query(By.directive(FindingList))).not.toBeNull();
  });

  it('AC11 opens the findings in add mode when asked to add the first finding, and tells the page when they close', async () => {
    const { fixture } = await render();
    const closed = vi.fn();
    fixture.componentInstance.findingsClosed.subscribe(closed);
    fixture.componentRef.setInput('addFinding', true);
    await fixture.whenStable();
    const list = fixture.debugElement.query(By.directive(FindingList));
    expect(list.componentInstance.startAdding()).toBe(true);
    await emit(fixture, list, 'closed', undefined);
    expect(fixture.debugElement.query(By.directive(FindingList))).toBeNull();
    expect(closed).toHaveBeenCalledOnce();
  });

  it('goes straight to the new finding form only when the product has no findings', async () => {
    const { fixture, product } = await render();
    const startsAdding = async (findings: readonly (typeof TARGET)[]) => {
      fixture.componentRef.setInput('row', {
        product,
        isObtained: false,
        isEdited: false,
        isOwn: false,
        findings,
      });
      await emit(fixture, item(fixture), 'findingsOpened', undefined);
      const list = fixture.debugElement.query(By.directive(FindingList));
      const isAdding = list.componentInstance.startAdding();
      await emit(fixture, list, 'closed', undefined);
      return isAdding;
    };
    expect(await startsAdding([])).toBe(true);
    expect(await startsAdding([TARGET])).toBe(false);
  });

  it('says where the card went when the obtained mark changes', async () => {
    const { fixture, product } = await render();
    const notify = vi.spyOn(TestBed.inject(Announcer), 'notify');
    const mark = (name: string, isOn: boolean) =>
      emit(fixture, item(fixture), 'markChange', { mark: name, isOn });
    await mark('obtained', true);
    fixture.componentRef.setInput('obtainedNotices', { off: 'gone' });
    await mark('obtained', true);
    await mark('favorite', false);
    expect(notify).not.toHaveBeenCalled();
    await mark('obtained', false);
    expect(notify).toHaveBeenCalledExactlyOnceWith('gone', product.name);
  });

  it('AC12 closes the findings when the list asks to close', async () => {
    const { fixture } = await render();
    await emit(fixture, item(fixture), 'findingsOpened', undefined);
    await emit(fixture, fixture.debugElement.query(By.directive(FindingList)), 'closed', undefined);
    expect(fixture.debugElement.query(By.directive(FindingList))).toBeNull();
  });

  it('saves the extras flag and keeps the rest of the product', async () => {
    const { fixture, product } = await render();
    const data = TestBed.inject(UserDataRepository).expansion('base');
    const stored = data.value();
    data.save({
      ...stored,
      rates: { USD: 1.1 },
      products: {
        [product.id]: { isFavorite: true, notes: 'nota' },
        otro: { priority: 2 },
      },
    });
    await emit(fixture, item(fixture), 'extrasChange', true);
    expect(data.value()).toEqual({
      ...stored,
      rates: { USD: 1.1 },
      products: {
        [product.id]: { isFavorite: true, notes: 'nota', hasExtras: true },
        otro: { priority: 2 },
      },
    });
  });

  it('reports a failed extras save and keeps the change on screen', async () => {
    const { fixture, outcome } = await render();
    const data = TestBed.inject(UserDataRepository).expansion('base');
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    await emit(fixture, item(fixture), 'extrasChange', true);
    setItem.mockRestore();
    expect(outcome.result()).toBe('failed');
    expect(Object.values(data.value().products)).toContainEqual(
      expect.objectContaining({ hasExtras: true }),
    );
  });

  it('settles an availability change without opening a dialog', async () => {
    const { fixture, findingEditor, outcome, announce } = await render();
    await listAction(fixture, {
      kind: 'available',
      target: TARGET,
      isAvailable: false,
    });
    expect(findingEditor.setAvailable).toHaveBeenCalledWith(EXPANSION, TARGET, false);
    expect(outcome.result()).toBe('saved');
    expect(announce).not.toHaveBeenCalled();
    expect(confirm(fixture)).toBeNull();
  });

  it('AC14 gives the focus back to the availability button after the list moves its row', async () => {
    const { fixture } = await render();
    const target = document.createElement('button');
    target.id = 'base/box:finding-0:available';
    document.body.append(target);
    await listAction(fixture, { kind: 'available', target: TARGET, isAvailable: false });
    expect(document.activeElement).toBe(target);
    target.remove();
  });

  it('asks for confirmation before deleting a finding and then removes it', async () => {
    const { fixture, findingEditor, outcome } = await render();
    await listAction(fixture, { kind: 'delete', target: TARGET });
    expect(findingEditor.remove).not.toHaveBeenCalled();
    expect(outcome.result()).toBeNull();
    await emit(fixture, confirm(fixture), 'confirmed', undefined);
    expect(findingEditor.remove).toHaveBeenCalledWith(EXPANSION, TARGET);
    expect(confirm(fixture)).toBeNull();
    expect(outcome.result()).toBe('saved');
  });

  it('closes the dialog and removes the product', async () => {
    const { fixture, productEditor, outcome, product } = await render();
    await emit(fixture, item(fixture), 'action', 'remove');
    await emit(fixture, confirm(fixture), 'confirmed', undefined);
    expect(productEditor.deleteProduct).toHaveBeenCalledWith(EXPANSION, product.id);
    expect(confirm(fixture)).toBeNull();
    expect(outcome.result()).toBe('saved');
  });

  it('closes the dialog and restores the product', async () => {
    const { fixture, productEditor, outcome, product } = await render();
    await emit(fixture, item(fixture), 'action', 'restore');
    await emit(fixture, confirm(fixture), 'confirmed', undefined);
    expect(productEditor.restoreProduct).toHaveBeenCalledWith(EXPANSION, product.id);
    expect(confirm(fixture)).toBeNull();
    expect(outcome.result()).toBe('saved');
  });

  it.each([
    ['remove', 'deleted'],
    ['restore', 'restored'],
  ])('AC6 announces the product after %s', async (action, kind) => {
    const { fixture, announce } = await render();
    await emit(fixture, item(fixture), 'action', action);
    await emit(fixture, confirm(fixture), 'confirmed', undefined);
    expect(announce).toHaveBeenCalledExactlyOnceWith(kind);
  });

  it('AC6 announces a deleted finding', async () => {
    const { fixture, announce } = await render();
    await listAction(fixture, { kind: 'delete', target: TARGET });
    await emit(fixture, confirm(fixture), 'confirmed', undefined);
    expect(announce).toHaveBeenCalledExactlyOnceWith('deleted');
  });
});
