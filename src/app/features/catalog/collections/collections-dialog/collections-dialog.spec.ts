import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { catalogOf } from '@testing/catalog-fixture';
import { stubShowModal } from '@testing/dialog';
import { provideTestTranslate } from '@testing/translate';
import { savedData } from '@testing/storage';
import { TranslateService } from '@ngx-translate/core';
import { firstValueFrom, of } from 'rxjs';
import { CatalogEditor } from '../../shared/catalog-editor';
import { CollectionsDialog } from './collections-dialog';

const KEY = 'boostermath.v2.library';
const MEGA = { id: 'mega', gameId: 'pokemon', name: 'Megaevolución', logo: '' };

describe('CollectionsDialog', () => {
  const render = async (own: string[] = []) => {
    stubShowModal();
    const catalog = { ...catalogOf(), collections: [MEGA] };
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        { provide: CatalogRepository, useValue: { load: () => of(catalog) } },
      ],
    });
    await firstValueFrom(TestBed.inject(TranslateService).use('es'));
    const store = TestBed.inject(CatalogStore);
    await store.whenLoaded();
    const editor = TestBed.inject(CatalogEditor);
    for (const name of own) editor.createCollection('pokemon', { name, logo: '' });
    const fixture = TestBed.createComponent(CollectionsDialog);
    fixture.componentRef.setInput('game', store.findGame('pokemon'));
    const refresh = async () => {
      fixture.componentRef.setInput('game', store.findGame('pokemon'));
      await fixture.whenStable();
    };
    await refresh();
    const element: HTMLElement = fixture.nativeElement;
    const button = (name: string) =>
      [...element.querySelectorAll('button')].find(
        (item) => (item.getAttribute('aria-label') ?? item.textContent?.trim()) === name,
      ) as HTMLButtonElement;
    const press = async (name: string) => {
      button(name).focus();
      button(name).click();
      await refresh();
    };
    const input = (label: string) =>
      [...element.querySelectorAll('label')]
        .find((item) => item.querySelector('span')?.textContent?.trim() === label)
        ?.querySelector('input') as HTMLInputElement;
    const write = async (label: string, text: string) => {
      input(label).value = text;
      input(label).dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    const save = async () => {
      element.querySelector('form')?.dispatchEvent(new Event('submit'));
      await refresh();
    };
    const names = () => [...element.querySelectorAll('li b')].map((node) => node.textContent);
    return { element, editor, store, button, press, input, write, save, names };
  };

  const LINK = 'Enlace de la imagen (http o https)';
  const stored = () => savedData(KEY).collections;

  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('[coleccion-expansiones] AC7 lists only the own collections', async () => {
    const { names, element } = await render(['Promos']);
    expect(names()).toEqual(['Promos']);
    expect(element.textContent).not.toContain('Megaevolución');
  });

  it('[coleccion-expansiones] AC4c creates a collection without expansions', async () => {
    const { press, write, save, names, element } = await render();
    expect(element.textContent).toContain('Todavía no tienes colecciones propias');
    await press('Nueva colección');
    await write('Nombre', '  Promos ');
    await write(LINK, 'https://example.com/logo.png');
    await save();
    expect(stored()).toEqual([
      { id: 'promos', gameId: 'pokemon', name: 'Promos', logo: 'https://example.com/logo.png' },
    ]);
    expect(names()).toEqual(['Promos']);
  });

  it('[coleccion-expansiones] AC5 changes the name and logo of an own collection', async () => {
    const { press, input, write, save, names, store } = await render(['Promos']);
    await press('Editar Promos');
    expect(input('Nombre').value).toBe('Promos');
    await write('Nombre', 'Especiales');
    await write(LINK, 'https://example.com/otro.png');
    await save();
    expect(names()).toEqual(['Especiales']);
    expect(store.findGame('pokemon')?.collections.find(({ isOwn }) => isOwn)).toMatchObject({
      id: 'promos',
      name: 'Especiales',
      logo: 'https://example.com/otro.png',
    });
  });

  it('[coleccion-expansiones] AC5 saves a new logo keeping the same name', async () => {
    const { press, write, save } = await render(['Promos']);
    await press('Editar Promos');
    await write(LINK, 'https://example.com/otro.png');
    await save();
    expect(stored()).toMatchObject([{ name: 'Promos', logo: 'https://example.com/otro.png' }]);
  });

  it('[coleccion-expansiones] AC6 deletes after confirming and keeps the expansions', async () => {
    const { editor, press, names, element } = await render(['Promos']);
    editor.createExpansion('pokemon', { name: 'Uno', logo: '', collectionId: 'promos' });
    await press('Borrar Promos');
    expect(element.textContent).toContain('quedan sin colección');
    await press('Cancelar');
    expect(names()).toEqual(['Promos']);
    expect(savedData(KEY).expansions[0].collectionId).toBe('promos');
    await press('Borrar Promos');
    await press('Borrar');
    expect(names()).toEqual([]);
    expect(savedData(KEY).expansions).toMatchObject([{ name: 'Uno' }]);
    expect(savedData(KEY).expansions[0]).not.toHaveProperty('collectionId');
  });

  it.each([
    ['', 'Nombre', 'obligatorio'],
    ['x'.repeat(121), 'Nombre', '120'],
    [' megaevolución ', 'Nombre', 'Ya hay una colección con ese nombre.'],
    ['otra', 'Nombre', 'Ya hay una colección con ese nombre.'],
  ])('[coleccion-expansiones] AC4c refuses the name %j', async (name, label, message) => {
    const { press, write, save, element } = await render(['Otra']);
    await press('Nueva colección');
    await write(label, name);
    await save();
    expect(element.textContent).toContain(message);
    expect(stored()).toHaveLength(1);
  });

  it('[coleccion-expansiones] AC4c refuses a logo that is not a web link', async () => {
    const { press, write, save, element } = await render();
    await press('Nueva colección');
    await write('Nombre', 'Promos');
    await write(LINK, 'nada');
    await save();
    expect(element.textContent).toContain('El enlace debe empezar por');
    expect(savedData(KEY)?.collections ?? []).toEqual([]);
  });

  it('[coleccion-expansiones] AC6 says so when the change cannot be saved', async () => {
    const { press, names, element } = await render(['Promos']);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    await press('Borrar Promos');
    await press('Borrar');
    expect(element.textContent).toContain(
      'No se ha podido guardar. Revisa el espacio del navegador e inténtalo de nuevo.',
    );
    await press('Cancelar');
    expect(names()).toEqual(['Promos']);
  });

  it('[coleccion-expansiones] AC6 forgets the failed save when another action opens', async () => {
    const { press, element } = await render(['Promos']);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    await press('Borrar Promos');
    await press('Borrar');
    await press('Cancelar');
    await press('Borrar Promos');
    expect(element.textContent).not.toContain('No se ha podido guardar');
  });

  it('[coleccion-expansiones] AC4c keeps the focus inside the window on each change', async () => {
    const { press, write, save, button, input } = await render(['Promos']);
    expect(document.activeElement).toBe(button('Editar Promos'));
    await press('Editar Promos');
    expect(document.activeElement).toBe(input(LINK).closest('form')?.querySelector('input'));
    await press('Cancelar');
    expect(document.activeElement).toBe(button('Editar Promos'));
    await press('Nueva colección');
    await write('Nombre', 'Dos');
    await save();
    expect(document.activeElement).toBe(button('Nueva colección'));
    await press('Borrar Dos');
    expect(document.activeElement).toBe(button('Cancelar'));
    await press('Borrar');
    expect(document.activeElement).toBe(button('Nueva colección'));
  });

  it('[coleccion-expansiones] AC6 describes what is deleted on the focused button', async () => {
    const { press } = await render(['Promos']);
    await press('Borrar Promos');
    const id = document.activeElement?.getAttribute('aria-describedby') ?? '';
    const description = document.getElementById(id)?.textContent;
    expect(description).toContain('Promos');
    expect(description).toContain('quedan sin colección');
  });

  it.each(['Editar Promos', 'Borrar Promos'])(
    '[coleccion-expansiones] AC4c returns to the list with Escape after %s',
    async (action) => {
      const { press, names, element, button } = await render(['Promos']);
      const escape = () => {
        const event = new KeyboardEvent('keydown', {
          key: 'Escape',
          bubbles: true,
          cancelable: true,
        });
        document.activeElement?.dispatchEvent(event);
        return event.defaultPrevented;
      };
      expect(escape()).toBe(false);
      await press(action);
      expect(escape()).toBe(true);
      await TestBed.inject(ApplicationRef).whenStable();
      expect(element.querySelector('form, [aria-describedby]')).toBeNull();
      expect(names()).toEqual(['Promos']);
      expect(document.activeElement).toBe(button(action));
    },
  );
});
