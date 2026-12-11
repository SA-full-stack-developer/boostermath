import { TestBed } from '@angular/core/testing';
import { CatalogExpansion, readExpansion } from '@core/data/catalog/catalog';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { DictionaryLoader } from '@core/i18n/dictionary-loader';
import {
  TranslateService,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { firstValueFrom, of } from 'rxjs';
import { ProductEditor } from '../product-editor';
import { ProductNotes } from './product-notes';

const EXPANSION = readExpansion(
  { id: 'base', name: 'Base', rev: 1, csv: 'Box;9;50;;;ES;;;box', finds: [] },
  'pokemon',
) as CatalogExpansion;
const CATALOG = {
  games: [{ id: 'pokemon', name: 'Pokémon', icon: '', image: '' }],
  expansions: [EXPANSION],
  calendar: [],
  news: [],
  missing: [],
  hasGames: true,
  hasAllExpansions: true,
};

describe('ProductNotes', () => {
  const render = async (result: 'saved' | 'failed') => {
    HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    });
    const editor = { setNotes: vi.fn(() => result) };
    TestBed.configureTestingModule({
      providers: [
        provideTranslateService({ loader: provideTranslateLoader(DictionaryLoader) }),
        { provide: CatalogRepository, useValue: { load: () => of(CATALOG) } },
        { provide: ProductEditor, useValue: editor },
      ],
    });
    await firstValueFrom(TestBed.inject(TranslateService).use('es'));
    const store = TestBed.inject(CatalogStore);
    await store.whenLoaded();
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
    return { element, editor, closed, box, write, send };
  };

  it('AC8 saves the trimmed notes and closes', async () => {
    const { editor, closed, write } = await render('saved');
    await write('  Comprado en la feria  ');
    expect(editor.setNotes).toHaveBeenCalledWith(EXPANSION, 'base/box', 'Comprado en la feria');
    expect(closed).toHaveBeenCalledOnce();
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
