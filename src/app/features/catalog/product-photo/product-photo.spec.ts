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
import { ProductPhoto } from './product-photo';

const EXPANSION = expansionOf('Box;9;50;;;ES;;https://img.test/box.png;box');
const CATALOG = catalogOf([EXPANSION]);

describe('ProductPhoto', () => {
  const render = async (result: 'saved' | 'failed') => {
    stubShowModal();
    const editor = { setPhoto: vi.fn(() => result) };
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
    const fixture = TestBed.createComponent(ProductPhoto);
    fixture.componentRef.setInput('expansion', EXPANSION);
    fixture.componentRef.setInput('product', store.view(EXPANSION).products[0]);
    const closed = vi.fn();
    fixture.componentInstance.closed.subscribe(closed);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const link = element.querySelector('input[type="url"]') as HTMLInputElement;
    const send = async () => {
      element.querySelector('form')?.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };
    const write = async (text: string) => {
      link.value = text;
      link.dispatchEvent(new Event('input'));
      await send();
    };
    const remove = async () => {
      const button = [...element.querySelectorAll('button')].find(
        ({ textContent }) => textContent?.trim() === 'Quitar imagen',
      );
      button?.click();
      await send();
    };
    return { element, editor, closed, announce, link, write, remove, send };
  };

  it('AC7 shows the current image and closes without saving when nothing changes', async () => {
    const { editor, closed, link, send } = await render('saved');
    expect(link.value).toBe('https://img.test/box.png');
    await send();
    expect(editor.setPhoto).not.toHaveBeenCalled();
    expect(closed).toHaveBeenCalledOnce();
  });

  it('AC7 saves a new link and closes', async () => {
    const { editor, closed, write } = await render('saved');
    await write('https://img.test/otra.png');
    expect(editor.setPhoto).toHaveBeenCalledWith(
      EXPANSION,
      'base/box',
      'https://img.test/otra.png',
    );
    expect(closed).toHaveBeenCalledOnce();
  });

  it('AC6 announces the saved image', async () => {
    const { announce, write } = await render('saved');
    await write('https://img.test/otra.png');
    expect(announce).toHaveBeenCalledExactlyOnceWith('saved');
  });

  it('AC7 removes the image', async () => {
    const { editor, remove } = await render('saved');
    await remove();
    expect(editor.setPhoto).toHaveBeenCalledWith(EXPANSION, 'base/box', '');
  });

  it('AC7 refuses a wrong link and saves nothing', async () => {
    const { element, editor, closed, write } = await render('saved');
    await write('ftp://img.test/x.png');
    expect(element.textContent).toContain('El enlace debe empezar por http:// o https://.');
    expect(editor.setPhoto).not.toHaveBeenCalled();
    expect(closed).not.toHaveBeenCalled();
  });

  it('AC9 stays open with the link when it cannot save', async () => {
    const { element, editor, closed, link, write, send } = await render('failed');
    await write('https://img.test/otra.png');
    expect(closed).not.toHaveBeenCalled();
    expect(link.value).toBe('https://img.test/otra.png');
    expect(element.textContent).toContain('No se ha podido guardar.');
    await send();
    expect(editor.setPhoto).toHaveBeenNthCalledWith(
      2,
      EXPANSION,
      'base/box',
      'https://img.test/otra.png',
    );
  });
});
