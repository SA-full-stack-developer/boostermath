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
  releases: [{ region: 'EU', date: '2024-05-01' }],
  gameId: 'pokemon',
  isOwn: true,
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
              { id: 'pokemon', name: 'Pokémon' },
              { id: 'magic', name: 'Magic' },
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
    const pickGame = async (id: string) => {
      const select = element.querySelector('select') as HTMLSelectElement;
      select.value = id;
      select.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    const send = async () => {
      element.querySelector('form')?.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };
    return { element, editor, router, closed, announce, input, write, press, pickGame, send };
  };

  it('adds and removes releases by index', async () => {
    const { input, press, element } = await render({
      ...OWN,
      releases: [
        { region: 'EU', date: '2024-05-01' },
        { region: 'JP', date: '2024-06-01' },
      ],
    });
    expect(input('Región 2').value).toBe('JP');
    await press('Añadir fecha');
    expect(input('Región 3').value).toBe('');
    await press('Quitar fecha 1');
    expect(input('Región 1').value).toBe('JP');
    expect(element.querySelectorAll('input[type="date"]')).toHaveLength(2);
    expect(input('Región 3')).toBeUndefined();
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

  it('trims name, series and region when it saves', async () => {
    const { editor, input, write, send } = await render(OWN);
    await write(input('Nombre'), '  Nueva  ');
    await write(input('Serie (opcional)'), '  Otra  ');
    await write(input('Región 1'), '  JP  ');
    await send();
    expect(editor.editExpansion).toHaveBeenCalledWith('mine', {
      name: 'Nueva',
      series: 'Otra',
      logo: '',
      releases: [{ region: 'JP', date: '2024-05-01' }],
      gameId: 'pokemon',
    });
  });

  it('creates with the game id, closes and goes to the new expansion', async () => {
    const { editor, router, closed, input, write, send } = await render(null);
    await write(input('Nombre'), '  Nueva  ');
    await send();
    expect(editor.createExpansion).toHaveBeenCalledWith('pokemon', {
      name: 'Nueva',
      series: '',
      logo: '',
      releases: [],
      gameId: 'pokemon',
    });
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
      expect.objectContaining({ gameId: 'magic' }),
    );
    expect(router.navigate).toHaveBeenCalledWith(['/juegos', 'magic', 'mine']);
  });

  it('sends no game id when the expansion is not its own', async () => {
    const { element, editor, router, send } = await render({ ...OWN, isOwn: false });
    expect(element.querySelector('select')).toBeNull();
    await send();
    const [, fields] = editor.editExpansion.mock.calls[0] as unknown as [string, object];
    expect(fields).not.toHaveProperty('gameId');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('does not close or navigate when the name is empty', async () => {
    const { editor, router, closed, input, write, send } = await render(OWN);
    await write(input('Nombre'), '   ');
    await send();
    expect(editor.editExpansion).not.toHaveBeenCalled();
    expect(closed).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
