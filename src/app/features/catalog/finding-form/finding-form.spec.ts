import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Announcer } from '@shared/services/announcer/announcer';
import { expansionOf } from '@testing/catalog-fixture';
import { stubShowModal } from '@testing/dialog';
import { provideTestTranslate } from '@testing/translate';
import { firstValueFrom } from 'rxjs';
import { FindingEditor } from '../finding-editor';
import { FindingForm } from './finding-form';

const EXPANSION = expansionOf('Box;9;50;;;ES;;;box');

describe('FindingForm', () => {
  const render = async () => {
    stubShowModal();
    const editor = { add: vi.fn(() => 'saved' as const) };
    TestBed.configureTestingModule({
      providers: [provideTestTranslate(), { provide: FindingEditor, useValue: editor }],
    });
    await firstValueFrom(TestBed.inject(TranslateService).use('es'));
    const announce = vi.spyOn(TestBed.inject(Announcer), 'announce');
    const fixture = TestBed.createComponent(FindingForm);
    fixture.componentRef.setInput('expansion', EXPANSION);
    fixture.componentRef.setInput('productId', 'base/box');
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const write = async (selector: string, text: string) => {
      const field = element.querySelector(selector) as HTMLInputElement;
      field.value = text;
      field.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    const send = async () => {
      element.querySelector('form')?.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };
    return { editor, announce, write, send };
  };

  it('AC6 announces the saved finding', async () => {
    const { editor, announce, write, send } = await render();
    await write('input[type="text"]', 'Tienda');
    await write('.finding-form__row input', '10');
    await send();
    expect(editor.add).toHaveBeenCalledOnce();
    expect(announce).toHaveBeenCalledExactlyOnceWith('saved');
  });
});
