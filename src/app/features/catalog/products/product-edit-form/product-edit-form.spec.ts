import { TestBed } from '@angular/core/testing';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { TranslateService } from '@ngx-translate/core';
import { catalogOf, expansionOf } from '@testing/catalog-fixture';
import { stubShowModal } from '@testing/dialog';
import { provideTestTranslate } from '@testing/translate';
import { firstValueFrom } from 'rxjs';
import { of } from 'rxjs';
import { ProductEditor } from '../product-editor';
import { ProductEditForm } from './product-edit-form';

const EXPANSION = expansionOf('Box;9;50;Promo:2;;ES;;https://img.test/box.png;box');
const CATALOG = catalogOf([EXPANSION]);

describe('ProductEditForm', () => {
  const render = async (result: 'saved' | 'failed', isEditing = false) => {
    stubShowModal();
    const editor = {
      createProduct: vi.fn(() => ({ result, id: 'base/own-caja' })),
      editProduct: vi.fn(() => result),
    };
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        { provide: CatalogRepository, useValue: { load: () => of(CATALOG) } },
        { provide: ProductEditor, useValue: editor },
      ],
    });
    await firstValueFrom(TestBed.inject(TranslateService).use('es'));
    const store = TestBed.inject(CatalogStore);
    await store.whenLoaded();
    const fixture = TestBed.createComponent(ProductEditForm);
    fixture.componentRef.setInput('expansion', EXPANSION);
    if (isEditing) fixture.componentRef.setInput('product', store.view(EXPANSION).products[0]);
    const closed = vi.fn();
    fixture.componentInstance.closed.subscribe(closed);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const box = (label: string) =>
      [...element.querySelectorAll('input, select, textarea')].find(
        (control) => (control as HTMLInputElement).labels?.[0]?.textContent?.trim() === label,
      ) as HTMLInputElement;
    const type = async (label: string, text: string) => {
      box(label).value = text;
      box(label).dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    const send = async () => {
      element.querySelector('form')?.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };
    return { fixture, element, editor, closed, box, type, send };
  };

  it('AC1 creates a product from what is written and closes', async () => {
    const { editor, closed, type, send } = await render('saved');
    await type('Nombre', ' Caja ');
    await type('Sobres', '36');
    await type('PVP', '150');
    await send();
    expect(editor.createProduct).toHaveBeenCalledWith(
      EXPANSION,
      expect.objectContaining({ name: 'Caja', packs: 36, pvp: { amount: 150, currency: 'EUR' } }),
    );
    expect(closed).toHaveBeenCalledOnce();
  });

  it('AC6 gives the price per pack and the verdict of what is written', async () => {
    const { element, type } = await render('saved');
    const card = () => element.querySelector('.product-edit-form__card') as HTMLElement;
    expect(card().textContent).toContain('PVP desconocido');
    expect(card().textContent).not.toMatch(/€\/sobre|Compra|Aceptable|Caro/);
    await type('Sobres', '6');
    await type('PVP', '30');
    expect(card().textContent).toMatch(/5,00\s€\/sobre/);
    expect(card().textContent).toContain('Compra');
  });

  it('emits created before closed, inside the submit', async () => {
    const { fixture, closed, type, send } = await render('saved');
    const order: string[] = [];
    closed.mockImplementation(() => order.push('closed'));
    fixture.componentInstance.created.subscribe((id) => order.push(`created:${id}`));
    await type('Nombre', 'Caja');
    await type('Sobres', '36');
    await send();
    expect(order).toEqual(['created:base/own-caja', 'closed']);
  });

  it('AC3 opens a catalog product with its values and saves the same fields', async () => {
    const { editor, box, send } = await render('saved', true);
    expect(box('Nombre').value).toBe('Box');
    expect(box('Euros').value).toBe('2');
    await send();
    expect(editor.editProduct).toHaveBeenCalledWith(EXPANSION, 'base/box', {
      name: 'Box',
      packs: 9,
      pvp: { amount: 50, currency: 'EUR' },
      extras: [{ description: 'Promo', values: [{ euros: 2 }] }],
      origin: '',
      language: 'ES',
      date: '',
      image: 'https://img.test/box.png',
    });
  });

  it('AC5 refuses a name already in the expansion and saves nothing', async () => {
    const { element, editor, closed, type, send } = await render('saved');
    await type('Nombre', 'box');
    await type('Sobres', '1');
    await send();
    expect(element.textContent).toContain('Ya hay un producto con ese nombre en esta expansión.');
    expect(editor.createProduct).not.toHaveBeenCalled();
    expect(closed).not.toHaveBeenCalled();
  });

  it('AC9 stays open with what was written when it cannot save', async () => {
    const { element, closed, box, type, send } = await render('failed');
    await type('Nombre', 'Caja');
    await type('Sobres', '1');
    await send();
    expect(closed).not.toHaveBeenCalled();
    expect(box('Nombre').value).toBe('Caja');
    expect(element.textContent).toContain('No se ha podido guardar.');
  });
});
