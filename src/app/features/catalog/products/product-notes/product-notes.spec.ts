import { TestBed } from '@angular/core/testing';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { TranslateService } from '@ngx-translate/core';
import { Announcer } from '@shared/services/announcer/announcer';
import { catalogOf, expansionOf } from '@testing/catalog-fixture';
import { stubShowModal } from '@testing/dialog';
import { provideTestTranslate } from '@testing/translate';
import { firstValueFrom, of } from 'rxjs';
import { ProductEditor } from '../product-editor';
import { ProductNotes } from './product-notes';

const EXPANSION = expansionOf('Box;9;50;;;ES;;;box');
const CATALOG = catalogOf([EXPANSION]);

describe('ProductNotes', () => {
  const render = async (result: 'saved' | 'failed') => {
    stubShowModal();
    const editor = { setNotes: vi.fn(() => result) };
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
    const announce = vi.spyOn(TestBed.inject(Announcer), 'announce');
    const fixture = TestBed.createComponent(ProductNotes);
    fixture.componentRef.setInput('expansion', EXPANSION);
    fixture.componentRef.setInput('product', store.view(EXPANSION).products[0]);
    const closed = vi.fn();
    fixture.componentInstance.closed.subscribe(closed);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const box = element.querySelector('textarea') as HTMLTextAreaElement;
    const send = async () => {
      element.querySelector('form')?.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };
    const write = async (text: string) => {
      box.value = text;
      box.dispatchEvent(new Event('input'));
      await send();
    };
    return { element, editor, closed, announce, box, write, send };
  };

  it('AC8 saves the trimmed notes and closes', async () => {
    const { editor, closed, write } = await render('saved');
    await write('  Comprado en la feria  ');
    expect(editor.setNotes).toHaveBeenCalledWith(EXPANSION, 'base/box', 'Comprado en la feria');
    expect(closed).toHaveBeenCalledOnce();
  });

  it('AC6 announces the saved notes', async () => {
    const { announce, write } = await render('saved');
    await write('Nota');
    expect(announce).toHaveBeenCalledExactlyOnceWith('saved');
  });

  it('AC8 refuses more than 1000 characters and saves nothing', async () => {
    const { element, editor, closed, write } = await render('saved');
    await write('x'.repeat(1001));
    expect(element.textContent).toContain('Máximo 1000 caracteres.');
    expect(editor.setNotes).not.toHaveBeenCalled();
    expect(closed).not.toHaveBeenCalled();
  });

  it('AC8 accepts exactly 1000 characters', async () => {
    const { editor, write } = await render('saved');
    await write('x'.repeat(1000));
    expect(editor.setNotes).toHaveBeenCalledWith(EXPANSION, 'base/box', 'x'.repeat(1000));
  });

  it('AC9 stays open with the text when it cannot save', async () => {
    const { element, editor, closed, box, write, send } = await render('failed');
    await write('Nota');
    expect(closed).not.toHaveBeenCalled();
    expect(box.value).toBe('Nota');
    expect(element.textContent).toContain('No se ha podido guardar.');
    await send();
    expect(editor.setNotes).toHaveBeenNthCalledWith(2, EXPANSION, 'base/box', 'Nota');
  });
});
