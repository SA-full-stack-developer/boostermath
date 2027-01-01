import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { TranslateService } from '@ngx-translate/core';
import { Announcer } from '@shared/services/announcer/announcer';
import { stubShowModal } from '@testing/dialog';
import { provideTestTranslate } from '@testing/translate';
import { firstValueFrom } from 'rxjs';
import { CatalogEditor } from '../../shared/catalog-editor';
import { ExpansionForm } from './expansion-form';

const OWN = {
  id: 'mine',
  name: 'Mia',
  series: 'Serie',
  logo: '',
  releases: [{ region: 'Europa', date: '2024-05-01' }],
  gameId: 'pokemon',
};

describe('ExpansionForm', () => {
  const render = async (expansion: Record<string, unknown> | null) => {
    stubShowModal();
    const editor = {
      createExpansion: vi.fn(() => ({ result: 'saved' as const, id: 'nueva' })),
      editExpansion: vi.fn(() => 'saved' as const),
    };
    const router = { navigate: vi.fn(async () => true) };
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        { provide: CatalogEditor, useValue: editor },
        { provide: Router, useValue: router },
        {
          provide: CatalogStore,
          useValue: {
            games: signal([
              {
                id: 'pokemon',
                name: 'Pokémon',
                collections: [{ id: 'mega', name: 'Megaevolución' }],
              },
              { id: 'magic', name: 'Magic', collections: [{ id: 'core', name: 'Core' }] },
            ]),
          },
        },
      ],
    });
    await firstValueFrom(TestBed.inject(TranslateService).use('es'));
    const announce = vi.spyOn(TestBed.inject(Announcer), 'announce');
    const fixture = TestBed.createComponent(ExpansionForm);
    fixture.componentRef.setInput('gameId', 'pokemon');
    fixture.componentRef.setInput('expansion', expansion);
    const closed = vi.fn();
    fixture.componentInstance.closed.subscribe(closed);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const input = (label: string) =>
      [...element.querySelectorAll('label')]
        .find((item) => item.querySelector('span')?.textContent?.trim() === label)
        ?.querySelector('input') as HTMLInputElement;
    const write = async (field: HTMLInputElement, text: string) => {
      field.value = text;
      field.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    const press = async (name: string) => {
      const button = [...element.querySelectorAll('button')].find(
        ({ textContent }) => textContent?.trim() === name,
      );
      button?.click();
      await fixture.whenStable();
    };
    const select = (label: string) =>
      [...element.querySelectorAll('label')]
        .find((item) => item.querySelector('span')?.textContent?.trim() === label)
        ?.querySelector('select') as HTMLSelectElement;
    const pick = async (label: string, value: string) => {
      select(label).value = value;
      select(label).dispatchEvent(new Event('input'));
      select(label).dispatchEvent(new Event('change'));
      await fixture.whenStable();
    };
    const pickGame = (id: string) => pick('Juego', id);
    const choices = () => [...select('Colección').options].map(({ text }) => text.trim());
    const chooseNew = () => pick('Colección', [...select('Colección').options].at(-1)?.value ?? '');
    const group = () =>
      [...element.querySelectorAll('fieldset')].find(
        (item) => item.querySelector('legend')?.textContent?.trim() === 'Nueva colección',
      );
    const writeNew = async (label: string, text: string) => {
      const field = [...(group()?.querySelectorAll('label') ?? [])]
        .find((item) => item.querySelector('span')?.textContent?.trim() === label)
        ?.querySelector('input') as HTMLInputElement;
      await write(field, text);
    };
    const send = async () => {
      element.querySelector('form')?.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };
    return {
      element,
      editor,
      router,
      closed,
      announce,
      input,
      write,
      press,
      pick,
      pickGame,
      select,
      choices,
      chooseNew,
      group,
      writeNew,
      send,
    };
  };

  it('offers a date for each region and keeps the other ones it had', async () => {
    const { input, element } = await render({
      ...OWN,
      releases: [
        { region: 'Japón', date: '2024-06-01' },
        { region: 'JP', date: '2024-07-01' },
      ],
    });
    expect(input('Japón').value).toBe('2024-06-01');
    expect(input('Europa').value).toBe('');
    expect(input('JP').value).toBe('2024-07-01');
    expect(element.querySelectorAll('input[type="date"]')).toHaveLength(5);
  });

  it('saves only the regions that have a date', async () => {
    const { editor, input, write, send } = await render(OWN);
    await write(input('Europa'), '');
    await write(input('Corea'), '2026-03-01');
    await send();
    expect(editor.editExpansion).toHaveBeenCalledWith(
      'mine',
      expect.objectContaining({ releases: [{ region: 'Corea', date: '2026-03-01' }] }),
      undefined,
    );
  });

  it('5a-1 has a single group for the image, with no group inside another', async () => {
    const { element } = await render(OWN);
    const legends = [...element.querySelectorAll('legend')].map((legend) =>
      legend.textContent?.trim(),
    );
    expect(legends.filter((text) => text === 'Imagen')).toHaveLength(1);
    expect(element.querySelectorAll('fieldset fieldset')).toHaveLength(0);
  });

  it('AC6 announces the saved expansion', async () => {
    const { announce, send } = await render(OWN);
    await send();
    expect(announce).toHaveBeenCalledExactlyOnceWith('saved');
  });

  it('trims the name when it saves', async () => {
    const { editor, input, write, send } = await render(OWN);
    await write(input('Nombre'), '  Nueva  ');
    await send();
    expect(editor.editExpansion).toHaveBeenCalledWith(
      'mine',
      {
        name: 'Nueva',
        logo: '',
        releases: [{ region: 'Europa', date: '2024-05-01' }],
        gameId: 'pokemon',
      },
      undefined,
    );
  });

  it('creates with the game id, closes and goes to the new expansion', async () => {
    const { editor, router, closed, input, write, send } = await render(null);
    await write(input('Nombre'), '  Nueva  ');
    await send();
    expect(editor.createExpansion).toHaveBeenCalledWith(
      'pokemon',
      { name: 'Nueva', logo: '', releases: [], gameId: 'pokemon', collectionId: '' },
      undefined,
    );
    expect(editor.editExpansion).not.toHaveBeenCalled();
    expect(closed).toHaveBeenCalledOnce();
    expect(router.navigate).toHaveBeenCalledWith(['/juegos', 'pokemon', 'nueva']);
  });

  it('does not navigate when an edit keeps the game', async () => {
    const { editor, router, closed, send } = await render(OWN);
    await send();
    expect(editor.editExpansion).toHaveBeenCalledOnce();
    expect(closed).toHaveBeenCalledOnce();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('navigates when an edit moves the expansion to another game', async () => {
    const { editor, router, pickGame, send } = await render(OWN);
    await pickGame('magic');
    await send();
    expect(editor.editExpansion).toHaveBeenCalledWith(
      'mine',
      expect.objectContaining({ gameId: 'magic', collectionId: '' }),
      undefined,
    );
    expect(router.navigate).toHaveBeenCalledWith(['/juegos', 'magic', 'mine']);
  });

  it('does not close or navigate when the name is empty', async () => {
    const { editor, router, closed, input, write, send } = await render(OWN);
    await write(input('Nombre'), '   ');
    await send();
    expect(editor.editExpansion).not.toHaveBeenCalled();
    expect(closed).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  const LINK = 'Enlace de la imagen (http o https)';

  it('[coleccion-expansiones] AC4b offers no collection, those of the game and a new one', async () => {
    const { element, choices, select, group } = await render({ ...OWN, collectionId: 'mega' });
    expect(element.textContent).not.toContain('Serie');
    expect(choices()).toEqual(['Sin colección', 'Megaevolución', 'Nueva colección']);
    expect(select('Colección').value).toBe('mega');
    expect(group()).toBeUndefined();
  });

  it('[coleccion-expansiones] AC4 assigns and removes the collection', async () => {
    const { editor, pick, send } = await render(OWN);
    await pick('Colección', 'mega');
    await send();
    expect(editor.editExpansion).toHaveBeenLastCalledWith(
      'mine',
      expect.objectContaining({ collectionId: 'mega' }),
      undefined,
    );
  });

  it('[coleccion-expansiones] AC4 removes the collection it had', async () => {
    const { editor, pick, send } = await render({ ...OWN, collectionId: 'mega' });
    await pick('Colección', '');
    await send();
    expect(editor.editExpansion).toHaveBeenCalledWith(
      'mine',
      expect.objectContaining({ collectionId: '' }),
      undefined,
    );
  });

  it('[coleccion-expansiones] AC4 empties the choice on another game and recovers it', async () => {
    const { editor, pickGame, choices, select, send } = await render({
      ...OWN,
      collectionId: 'mega',
    });
    await pickGame('magic');
    expect(choices()).toEqual(['Sin colección', 'Core', 'Nueva colección']);
    expect(select('Colección').value).toBe('');
    await pickGame('pokemon');
    expect(select('Colección').value).toBe('mega');
    await send();
    expect(editor.editExpansion).toHaveBeenCalledWith(
      'mine',
      expect.not.objectContaining({ collectionId: expect.anything() }),
      undefined,
    );
  });

  it('[coleccion-expansiones] AC4b asks for name and logo and sends them with the expansion', async () => {
    const { editor, input, write, chooseNew, writeNew, send } = await render(null);
    await write(input('Nombre'), 'Uno');
    await chooseNew();
    await writeNew('Nombre', '  Promos ');
    await writeNew(LINK, 'https://example.com/logo.png');
    await send();
    expect(editor.createExpansion).toHaveBeenCalledWith(
      'pokemon',
      expect.not.objectContaining({ collectionId: expect.anything() }),
      { name: 'Promos', logo: 'https://example.com/logo.png' },
    );
  });

  it('[coleccion-expansiones] AC4b accepts a new collection without logo when editing', async () => {
    const { editor, chooseNew, writeNew, send } = await render(OWN);
    await chooseNew();
    await writeNew('Nombre', 'Promos');
    await send();
    expect(editor.editExpansion).toHaveBeenCalledWith('mine', expect.anything(), {
      name: 'Promos',
      logo: '',
    });
  });

  it.each([
    ['an empty name', ' ', '', 'Este campo es obligatorio.'],
    ['a repeated name', ' MEGAEVOLUCIÓN ', '', 'Ya hay una colección con ese nombre.'],
    ['a long name', 'a'.repeat(121), '', '120'],
    ['an invalid image', 'Promos', 'nada', 'El enlace debe empezar por'],
  ])('[coleccion-expansiones] AC4b saves nothing with %s', async (_, name, logo, message) => {
    const { element, editor, closed, chooseNew, writeNew, send } = await render(OWN);
    await chooseNew();
    await writeNew('Nombre', name);
    await writeNew(LINK, logo);
    await send();
    expect(element.textContent).toContain(message);
    expect(editor.editExpansion).not.toHaveBeenCalled();
    expect(closed).not.toHaveBeenCalled();
  });

  it('[coleccion-expansiones] AC4b ignores the new collection once another choice is made', async () => {
    const { editor, pick, chooseNew, send } = await render(OWN);
    await chooseNew();
    await pick('Colección', 'mega');
    await send();
    expect(editor.editExpansion).toHaveBeenCalledWith(
      'mine',
      expect.objectContaining({ collectionId: 'mega' }),
      undefined,
    );
  });

  it('[coleccion-expansiones] AC4b creates nothing when the form is cancelled', async () => {
    const { editor, closed, chooseNew, writeNew, press } = await render(null);
    await chooseNew();
    await writeNew('Nombre', 'Promos');
    await press('Cancelar');
    expect(closed).toHaveBeenCalledOnce();
    expect(editor.createExpansion).not.toHaveBeenCalled();
    expect(editor.editExpansion).not.toHaveBeenCalled();
  });
});
