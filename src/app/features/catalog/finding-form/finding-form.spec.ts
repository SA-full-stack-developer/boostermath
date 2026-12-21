import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Announcer } from '@shared/services/announcer/announcer';
import { expansionOf } from '@testing/catalog-fixture';
import { provideTestTranslate } from '@testing/translate';
import { firstValueFrom } from 'rxjs';
import { FindingEditor } from '../finding-editor';
import { FindingForm } from './finding-form';

const EXPANSION = expansionOf('Box;9;50;;;ES;;;box');

describe('FindingForm', () => {
  const render = async () => {
    const editor = { add: vi.fn(() => 'saved' as const) };
    TestBed.configureTestingModule({
      providers: [provideTestTranslate(), { provide: FindingEditor, useValue: editor }],
    });
    await firstValueFrom(TestBed.inject(TranslateService).use('es'));
    const announce = vi.spyOn(TestBed.inject(Announcer), 'announce');
    const fixture = TestBed.createComponent(FindingForm);
    fixture.componentRef.setInput('expansion', EXPANSION);
    fixture.componentRef.setInput('productId', 'base/box');
    const closed = vi.fn();
    fixture.componentInstance.closed.subscribe(closed);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const write = async (label: string, text: string) => {
      const field = Array.from(element.querySelectorAll('label'))
        .find((candidate) => candidate.textContent?.includes(label))
        ?.querySelector('input') as HTMLInputElement;
      field.value = text;
      field.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    const send = async () => {
      element.querySelector('form')?.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };
    const cancel = async () => {
      Array.from(element.querySelectorAll('button'))
        .find((candidate) => candidate.textContent?.includes('Cancelar'))
        ?.click();
      await fixture.whenStable();
    };
    return { editor, announce, closed, write, send, cancel };
  };

  it('AC6 announces the saved finding', async () => {
    const { editor, announce, write, send } = await render();
    await write('Tienda', 'Tienda');
    await write('Precio', '10');
    await send();
    expect(editor.add).toHaveBeenCalledOnce();
    expect(announce).toHaveBeenCalledExactlyOnceWith('saved');
  });

  it('AC14 closes as saved after a successful save', async () => {
    const { closed, write, send } = await render();
    await write('Tienda', 'Tienda');
    await write('Precio', '10');
    await send();
    expect(closed).toHaveBeenCalledExactlyOnceWith({ isSaved: true });
  });

  it('AC14 closes as not saved when it is cancelled', async () => {
    const { editor, closed, cancel } = await render();
    await cancel();
    expect(closed).toHaveBeenCalledExactlyOnceWith({ isSaved: false });
    expect(editor.add).not.toHaveBeenCalled();
  });

  it('AC15 rejects a link that is not http or https', async () => {
    const { editor, closed, write, send } = await render();
    await write('Tienda', 'Tienda');
    await write('Precio', '10');
    await write('Enlace', 'javascript:alert(1)');
    await send();
    expect(editor.add).not.toHaveBeenCalled();
    expect(closed).not.toHaveBeenCalled();
  });
});
